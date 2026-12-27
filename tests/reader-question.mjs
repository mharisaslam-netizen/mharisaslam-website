import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {randomUUID} from 'node:crypto';
import {createHash,randomBytes} from 'node:crypto';
import {generateKeyPair,exportJWK,SignJWT} from 'jose';
import {GET as setup,POST as submit} from '../api/enquiry-setup.js';
import {readGrant, publicOrigin, reset} from '../lib/enquiry-graph.js';
import {GET, POST} from '../api/enquiry.js';

const origin='https://www.mharisaslam.com', endpoint=origin+'/api/enquiry';
const mailbox='haris@mharisaslam.com';
const data={name:'Reader',email:'reader@example.org',question:'Which two controls matter?',topic:'family',paid:true,fax:'',id:randomUUID()};
const request=(overrides={},headers={})=>new Request(endpoint,{method:'POST',
  headers:{origin,'content-type':'application/json',...headers},body:JSON.stringify({...data,...overrides})});

test('Production domain and same-origin checks survive an internal Vercel HTTP hop',()=>{
  const via=headers=>publicOrigin(new Request('http://localhost/api/enquiry',{headers}));
  assert.equal(via({host:'www.mharisaslam.com','x-forwarded-proto':'https'}),origin);
  assert.equal(via({host:'mharisaslam.com','x-forwarded-proto':'https'}),'https://mharisaslam.com');
  assert.equal(via({host:'preview.invalid','x-forwarded-host':'www.mharisaslam.com','x-forwarded-proto':'https'}),null);
  assert.equal(via({host:'www.mharisaslam.com.attacker.invalid','x-forwarded-proto':'https'}),null);
  assert.equal(via({host:'www.mharisaslam.com','x-forwarded-proto':'http'}),null);
});

test('Graph binds the verified owner and accepts only one fixed recipient',async t=>{
  const deliveries=[], grants=[];
  const original=global.fetch, env={...process.env};
  t.after(()=>{global.fetch=original;process.env=env;reset();});
  const c={client:randomUUID(),tenant:randomUUID(),owner:randomUUID(),setupUntil:Date.now()+60000};
  const {privateKey,publicKey}=await generateKeyPair('RS256');
  const jwk=await exportJWK(publicKey);
  const microsoft='https://login.microsoftonline.com';
  const tenant=microsoft+'/'+c.tenant;
  const path=origin+'/api/enquiry-setup';
  let failure=false, authorized=true, oid=randomUUID(), auth;
  const oidc='fixture.'+Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+600})).toString('base64url')+'.fixture';
  Object.assign(process.env,{VERCEL_ENV:'production',VERCEL_OIDC_TOKEN:oidc, ENQUIRY_GRAPH_CONFIG:JSON.stringify(c),
    LINKEDIN_SESSION_SECRET:randomBytes(32).toString('hex'),ENQUIRY_RECEIPT_PIXEL_ID:'fixture_only',ENQUIRY_GRAPH_ACCOUNT:''});
  delete process.env.VERCEL_OIDC_TOKEN_FILE;
  global.fetch=async(url,options)=>{
    if (String(url)==='https://oidc.vercel.com/~token') {
      assert.equal(JSON.parse(options.body).aud,'api://AzureADTokenExchange');
      return Response.json({token:'synthetic-site'});
    }
    if (String(url)===tenant+'/discovery/v2.0/keys') return Response.json({keys:[{...jwk,kid:'fixture'}]});
    if (String(url)===tenant+'/oauth2/v2.0/token') {
      const form=options.body;
      grants.push(form.get('grant_type'));
      assert.equal(form.get('client_assertion'),'synthetic-site');
      assert.equal(form.get('scope'),'openid profile offline_access https://graph.microsoft.com/Mail.Send');
      if (!authorized) return new Response('{}',{status:401});
      if (form.get('grant_type')==='authorization_code') {
        assert.equal(createHash('sha256').update(form.get('code_verifier')).digest('base64url'),auth.get('code_challenge'));
        const id_token=await new SignJWT({tid:c.tenant,oid,nonce:auth.get('nonce')})
          .setProtectedHeader({alg:'RS256',kid:'fixture'}).setIssuer(tenant+'/v2.0').setAudience(c.client)
          .setIssuedAt().setExpirationTime('2m').sign(privateKey);
        return Response.json({id_token,access_token:'fixture',refresh_token:'synthetic-grant',scope:'Mail.Send'});
      }
      assert.equal(form.get('refresh_token'),'synthetic-grant');
      return Response.json({access_token:'synthetic',scope:'Mail.Send'});
    }
    assert.equal(url,'https://graph.microsoft.com/v1.0/me/sendMail');
    assert.equal(options.headers.Authorization,'Bearer synthetic');
    assert.equal(options.redirect,'error');
    deliveries.push(JSON.parse(options.body).message);
    if (failure==='timeout') throw new Error('offline');
    return new Response(null,{status:failure==='refused'?403:failure==='incomplete'?200:202});
  };
  const settings=async(url=endpoint)=> (await GET(new Request(url))).json();
  assert.deepEqual(await settings(),{ready:false});
  assert.equal((await POST(request())).status,503);
  assert.equal(setup(new Request(path)).status,200);
  const post=(body,from=origin,cookie='')=>submit(new Request(path,{method:'POST',headers:{origin:from,cookie},body:new URLSearchParams(body)}));
  assert.equal((await post({action:'start'},'https://elsewhere.invalid')).status,404);
  const begin=await post({action:'start'});
  auth=new URL(begin.headers.get('location')).searchParams;
  assert.equal(auth.get('response_mode'),'form_post');
  assert.equal(auth.get('redirect_uri'),path);
  assert.match(begin.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=None/);
  const cookie=begin.headers.get('set-cookie').split(';')[0];
  const cb=state=>post({code:'mock',state},microsoft,cookie);
  assert.equal((await cb('wrong')).status,400);
  assert.equal(grants.length,0);
  const rejected=await cb(auth.get('state'));
  assert.match(await rejected.text(),/stopped at owner/);
  assert.equal(deliveries.length,0);
  oid=c.owner;
  const finish=await cb(auth.get('state'));
  const page=await finish.text();
  const wrap=finish.headers.get('set-cookie').split(';')[0];
  assert.match(page,/accepted the test/);
  assert.doesNotMatch(page,/synthetic-grant|gtag|<script/);
  assert.equal(deliveries.length,1);
  assert.match(deliveries.shift().subject,/TEST ONLY/);
  const pack=page.match(/name="package" value="([^"]+)"/)[1];
  assert.equal((await post({action:'install',package:pack})).status,404);
  const install=await post({action:'install',package:pack},origin,wrap);
  const grant=await install.text();
  assert.equal((await readGrant(c,grant)).refresh,'synthetic-grant');
  await assert.rejects(readGrant(c,pack));
  await assert.rejects(readGrant({...c,owner:randomUUID()},grant));
  process.env.ENQUIRY_GRAPH_ACCOUNT=grant;
  assert.equal(setup(new Request(path)).status,404);
  assert.equal((await post({action:'start'})).status,404);
  assert.deepEqual(await settings('https://preview.invalid/api/enquiry'),{ready:false});
  assert.deepEqual(await settings(),{ready:true,receiptPixel:'fixture_only'});
  for(const bad of [{fax:'bot'},{question:'  '},{id:'wrong'},{topic:'unknown'},{email:'test@example.com\nBcc: bad@example.net'}]) assert.equal((await POST(request(bad))).status,400);
  assert.equal((await POST(request({},{origin:'https://elsewhere.invalid'}))).status,403);
  assert.equal((await POST(request({},{'content-type':'text/plain'}))).status,415);
  assert.equal(deliveries.length,0);
  const responses=await Promise.all([POST(request({to:'someone@example.org',cc:data.email,bcc:data.email,assessment:'private'})),POST(request())]);
  const receipts=await Promise.all(responses.map(r=>r.json()));
  assert.deepEqual(receipts[0],{id:data.id,fresh:true,accepted:true});
  assert.deepEqual(receipts[1],{id:data.id,fresh:false,accepted:true});
  assert.equal((await POST(request({name:'Different'}))).status,409);
  assert.equal(deliveries.length,1);
  assert.deepEqual(deliveries[0].toRecipients,[{emailAddress:{address:mailbox}}]);
  assert.equal(deliveries[0].replyTo,undefined);
  assert.equal(deliveries[0].ccRecipients,undefined);
  assert.equal(deliveries[0].bccRecipients,undefined);
  assert.equal(deliveries[0].body.contentType,'Text');
  assert(deliveries[0].body.content.includes(data.email));
  assert(!deliveries[0].body.content.includes('private'));
  for(failure of ['timeout','refused','incomplete']) {
    const response=await POST(request({id:randomUUID()}));
    assert.equal(response.status,502);
    assert.deepEqual(await response.json(),{accepted:false});
  }
  authorized=false;
  assert.equal((await POST(request({id:randomUUID()}))).status,502);
  assert.deepEqual(await settings(),{ready:false});
  assert.equal((await POST(request({id:randomUUID()}))).status,429);
  assert.equal(deliveries.length,4);
});

test('Receipt page has no input fields, contact details or injected URL values',async()=>{
  const doc=await GET(new Request(endpoint+'?receipt=1&input=visitor%40example.org'));
  assert.match(doc.headers.get('Content-Type'),/text\/html/);
  assert.match(doc.headers.get('X-Robots-Tag'),/noindex/);
  assert.match(doc.headers.get('Cache-Control'),/no-store/);
  assert.equal(doc.headers.get('Referrer-Policy'),'no-referrer');
  const html=await doc.text();
  assert.doesNotMatch(html,/<form|<input|<textarea|visitor|[\w.+-]+@[\w.-]+\.[a-z]+|<iframe|<script[^>]+https:/i);
  assert.doesNotMatch(html,/Thank you for your question/);
  assert.match(html,/id="sent-mark" hidden/);
  assert.match(html,/reader-receipt.js/);
});
