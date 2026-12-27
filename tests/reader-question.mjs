import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {randomUUID} from 'node:crypto';
import nodemailer from 'nodemailer';
import {GET, POST} from '../api/enquiry.js';

const origin='https://www.mharisaslam.com', endpoint=origin+'/api/enquiry';
const mailbox='haris@mharisaslam.com';
const data={name:'Reader',email:'reader@example.org',question:'Which two controls matter?',topic:'family',paid:true,fax:'',id:randomUUID()};
const request=(overrides={},headers={})=>new Request(endpoint,{method:'POST',
  headers:{origin,'content-type':'application/json',...headers},body:JSON.stringify({...data,...overrides})});

test('SMTP accepts the fixed recipient before any positive receipt',async t=>{
  const deliveries=[], configs=[], grants=[];
  const original=global.fetch, oldTransport=nodemailer.createTransport;
  t.after(()=>{global.fetch=original;nodemailer.createTransport=oldTransport;});
  let failure=false, authorized=true;
  global.fetch=async(url,options)=>{
    grants.push([url,options]);
    return authorized ? Response.json({access_token:'synthetic'}) : new Response('Unauthorized',{status:401});
  };
  nodemailer.createTransport=config=>{
    configs.push(config);
    return {
      verify:async()=>true,
      sendMail:async m=>{
        deliveries.push(m);
        if (failure==='timeout') throw new Error('offline');
        if (failure==='refused') return {accepted:[],response:'550 denied'};
        if (failure==='incomplete') return {accepted:[mailbox],response:'354 pending'};
        return {accepted:[mailbox],response:'250 2.0.0 accepted'};
      }
    };
  };
  Object.assign(process.env,{VERCEL_ENV:'production',ENQUIRY_SMTP_CLIENT_ID:randomUUID(),
    ENQUIRY_RECEIPT_PIXEL_ID:'fixture_only',ENQUIRY_SMTP_REFRESH_TOKEN:''});
  const settings=async(url=endpoint)=> (await GET(new Request(url))).json();
  assert.deepEqual(await settings(),{ready:false});
  assert.equal((await POST(request())).status,503);
  process.env.ENQUIRY_SMTP_REFRESH_TOKEN='synthetic_test';
  assert.deepEqual(await settings('https://preview.invalid/api/enquiry'),{ready:false});
  assert.equal(grants.length,0);
  assert.deepEqual(await settings(),{ready:true,receiptPixel:'fixture_only'});
  assert.equal(configs[0].host,'smtp.office365.com');
  assert.equal(configs[0].port,587);
  assert(configs[0].requireTLS && configs[0].tls.rejectUnauthorized);
  assert.equal(configs[0].auth.type,'OAuth2');
  assert.equal(configs[0].auth.user,mailbox);
  assert.equal(grants[0][1].body.get('scope'),'https://outlook.office.com/SMTP.Send offline_access');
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
  assert.deepEqual(deliveries[0].envelope,{from:mailbox,to:[mailbox]});
  assert.equal(deliveries[0].to,mailbox);
  assert.equal(deliveries[0].replyTo,data.email);
  assert.equal(deliveries[0].cc,undefined);
  assert.equal(deliveries[0].bcc,undefined);
  assert.equal(deliveries[0].headers['Auto-Submitted'],'auto-generated');
  assert.equal(deliveries[0].headers['X-Auto-Response-Suppress'],'All');
  assert(!deliveries[0].text.includes('private'));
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
