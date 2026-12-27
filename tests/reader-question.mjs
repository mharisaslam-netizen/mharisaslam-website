import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {randomUUID,createHash} from 'node:crypto';
import {GET, POST} from '../api/enquiry.js';

const origin='https://www.mharisaslam.com', endpoint=origin+'/api/enquiry';
const data={name:'Reader',email:'reader@example.org',question:'Which two controls matter?',topic:'family',paid:true,fax:'',id:randomUUID()};
const request=(overrides={},headers={})=>new Request(endpoint,{method:'POST',
  headers:{origin,'content-type':'application/json',...headers},body:JSON.stringify({...data,...overrides})});

test('Readiness, validation and sender acknowledgement', async t=>{
  const token='a'.repeat(64);
  Object.assign(process.env,{VERCEL_ENV:'production',ENQUIRY_RELAY_TOKEN:token,ENQUIRY_RELAY_URL:'https://script.google.com/macros/s/'+ 'b'.repeat(40)+'/exec',ENQUIRY_PIXEL_ID:'fixture_only'});
  const original=global.fetch;
  t.after(()=>{global.fetch=original});
  assert.equal((await GET(new Request('https://preview.invalid/api/enquiry')).json()).ready,false);
  const settings=await GET(new Request(endpoint)).json();
  assert.deepEqual(settings,{ready:true,pixel:'fixture_only'});
  const state={ENQUIRY_TOKEN_SHA256:createHash('sha256').update(token).digest('hex')};
  const deliveries=[];
  const relay=vm.createContext({
    Utilities:{DigestAlgorithm:{},Charset:{},computeDigest:(_,text)=>Array.from(createHash('sha256').update(text).digest())},
    PropertiesService:{getScriptProperties:()=>({getProperty:key=>state[key],setProperty:(k,v)=>{state[k]=v;}})},
    LockService:{getScriptLock:()=>({tryLock:()=>true,hasLock:()=>true,releaseLock:()=>{}})},
    MailApp:{getRemainingDailyQuota:()=>50,sendEmail:m=>deliveries.push(m)},
    ContentService:{MimeType:{},createTextOutput:value=>({setMimeType:()=>value})}
  });
  vm.runInContext(await readFile(new URL('../scripts/enquiry/Relay.gs',import.meta.url),'utf8'),relay);
  let receipt;
  global.fetch=async(url,options)=>{
    if (options.method==='GET') {
      assert.equal(options.body,undefined);
      assert.equal(url.origin,'https://script.googleusercontent.com');
      return new Response(receipt);
    }
    receipt=relay.doPost({postData:{contents:options.body,length:options.body.length}});
    return Response.redirect('https://script.googleusercontent.com/macros/echo',302);
  };
  for(const bad of [{fax:'bot'},{question:'  '},{id:'wrong'},{topic:'unknown'},{email:'test@example.com\nBcc: bad@example.net'}]) assert.equal((await POST(request(bad))).status,400);
  assert.equal((await POST(request({},{origin:'https://elsewhere.invalid'}))).status,403);
  assert.equal((await POST(request({},{'content-type':'text/plain'}))).status,415);
  assert.equal(deliveries.length,0);
  const result=await POST(request({to:'someone@example.org',assessment:'private'}));
  assert.deepEqual(await result.json(),{id:data.id,fresh:true,accepted:true});
  assert.equal((await (await POST(request())).json()).fresh,false);
  assert.equal(deliveries.length,1);
  assert.equal(deliveries[0].to,'haris@mharisaslam.com');
  assert.equal(deliveries[0].replyTo,data.email);
  assert(!deliveries[0].body.includes('private'));
  assert(!state.RECENT.includes('reader@example.org'));
  relay.MailApp.sendEmail=()=>{throw new Error('offline')};
  assert.equal((await POST(request({id:randomUUID()}))).status,502);
  global.fetch=async()=>Response.redirect('https://example.invalid',302);
  assert.equal((await POST(request({id:randomUUID()}))).status,502);
  global.fetch=async()=>Response.json({accepted:true,id:randomUUID(),fresh:true});
  assert.equal((await POST(request())).status,502);
  assert.equal((await POST(request())).status,429);
  delete process.env.ENQUIRY_RELAY_TOKEN;
  assert.equal((await POST(request())).status,503);
});
