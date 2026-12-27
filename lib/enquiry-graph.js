import {createHash, hkdfSync, randomBytes, randomUUID} from 'node:crypto';
import {CompactEncrypt, compactDecrypt, createRemoteJWKSet, jwtVerify} from 'jose';
import {getVercelOidcToken} from '@vercel/oidc';

export const mailbox = 'haris@mharisaslam.com';
export const home = 'https://www.mharisaslam.com';
const callback = home+'/api/enquiry-setup';
const scope = 'openid profile offline_access https://graph.microsoft.com/Mail.Send';
const authority = 'https://login.microsoftonline.com/';
const audience = 'api://AzureADTokenExchange';
const guid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const random = () => randomBytes(32).toString('base64url');
const error = code => {throw new Error(code);};

// Vercel may construct request.url from an internal host or HTTP hop.
// Use its public Host and protocol, with an exact allowlist for both APIs.
export function publicOrigin(request) {
  const url=new URL(request.url);
  const h=request.headers;
  const host=(h.get('host') || h.get('x-forwarded-host') || url.host).toLowerCase();
  const proto=h.get('x-forwarded-proto');
  if (proto && proto!=='https') return null;
  if (!proto && url.protocol!=='https:' && process.env.VERCEL!=='1') return null;
  if (host==='www.mharisaslam.com') return home;
  return host==='mharisaslam.com'?'https://mharisaslam.com':null;
}

export function config() {
  if (process.env.VERCEL_ENV !== 'production') return null;
  try {
    const c = JSON.parse(process.env.ENQUIRY_GRAPH_CONFIG);
    if (![c.client,c.tenant,c.owner].every(x=>typeof x==='string' && guid.test(x))) return null;
    if ((process.env.LINKEDIN_SESSION_SECRET || '').length < 24) return null;
    return c;
  } catch {return null;}
}

// This site's session root is never sent to a provider. Derive isolated
// keys for PKCE state, the short install window and the production grant.
function sessionKey(c, purpose) {
  const context = [home,'enquiries-v1',c.client,c.owner,purpose].join('|');
  return Buffer.from(hkdfSync('sha256',process.env.LINKEDIN_SESSION_SECRET,c.tenant,context,32));
}
export function seal(c, purpose, data) {
  return new CompactEncrypt(Buffer.from(JSON.stringify(data)))
    .setProtectedHeader({alg:'dir',enc:'A256GCM'}).encrypt(sessionKey(c,purpose));
}
export async function open(c,purpose,ciphertext) {
  const {plaintext} = await compactDecrypt(ciphertext,sessionKey(c,purpose),
    {keyManagementAlgorithms:['dir'],contentEncryptionAlgorithms:['A256GCM']});
  const data=JSON.parse(Buffer.from(plaintext).toString('utf8'));
  if (purpose!=='grant' && !(data.expires>Date.now())) error('expired');
  return data;
}
export async function start(c) {
  const state=random(), nonce=random(), verifier=random();
  const cookie=await seal(c,'state',{state,nonce,verifier,expires:Date.now()+600000});
  const params=new URLSearchParams({client_id:c.client,redirect_uri:callback,
    response_type:'code',response_mode:'form_post',login_hint:mailbox,scope,state,nonce,
    code_challenge_method:'S256',code_challenge:createHash('sha256').update(verifier).digest('base64url')});
  return {cookie, location:authority+c.tenant+'/oauth2/v2.0/authorize?'+params};
}

async function redeem(c,fields) {
  // Only the production deployment is trusted. No client secret or SMTP password.
  const assertion=await getVercelOidcToken({audience,skipCache:true,jti:randomUUID(),
    signal:AbortSignal.timeout(3500)}).catch(()=>error('site-identity'));
  const result=await fetch(authority+c.tenant+'/oauth2/v2.0/token',{
    method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000),
    body:new URLSearchParams({client_id:c.client,scope,...fields,
      client_assertion_type:'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
      client_assertion:assertion})
  });
  const data=await result.json();
  if (!result.ok) {
    const code=String(data.error_codes?.[0] || '');
    error(/^\d{4,10}$/.test(code)?'AADSTS'+code:'token-exchange');
  }
  if (!data.access_token || !String(data.scope).split(/\s+/).some(s=>/^(?:https:\/\/graph\.microsoft\.com\/)?Mail\.Send$/i.test(s))) error('send-scope');
  return data;
}

export async function verifyOwner(c,nonce,idToken,keys) {
  const {payload}=await jwtVerify(idToken,keys,{algorithms:['RS256'],audience:c.client,
    issuer:authority+c.tenant+'/v2.0',requiredClaims:['exp','iat','nonce','oid','tid'],clockTolerance:30});
  if (payload.nonce!==nonce || payload.oid!==c.owner || payload.tid!==c.tenant) error('owner');
}

export async function connect(c,cookie,state,code) {
  const binding=await open(c,'state',cookie);
  if (!state || state!==binding.state || !code) error('state');
  const result=await redeem(c,{grant_type:'authorization_code',code,redirect_uri:callback,
    code_verifier:binding.verifier});
  const keys=createRemoteJWKSet(new URL(authority+c.tenant+'/discovery/v2.0/keys'));
  await verifyOwner(c,binding.nonce,result.id_token,keys);
  if (!result.refresh_token) error('offline-access');
  const grant=await seal(c,'grant',{refresh:result.refresh_token});
  // Exercise the exact same offline token path used by the production forms.
  const access=await refresh(c,grant);
  return {grant,access};
}

async function refresh(c,grant) {
  const {refresh}=await open(c,'grant',grant);
  if (!refresh) error('missing-grant');
  const token=await redeem(c,{grant_type:'refresh_token',refresh_token:refresh});
  return token.access_token;
}
let pending;
export function reset() {pending=undefined;}
export function ready() {
  if (!pending || pending.until<=Date.now()) {
    const result=refresh(config(),process.env.ENQUIRY_GRAPH_ACCOUNT);
    pending={result,until:Date.now()+180000};
    result.catch(()=>{if (pending?.result===result) pending.until=Date.now()+15000;});
  }
  return pending.result;
}

export async function sendToOwner(access,subject,content) {
  const result=await fetch('https://graph.microsoft.com/v1.0/me/sendMail',{
    method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8500),
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+access},
    body:JSON.stringify({message:{subject,body:{contentType:'Text',content},
      toRecipients:[{emailAddress:{address:mailbox}}],
      internetMessageHeaders:[{name:'x-auto-response-suppress',value:'All'}]},saveToSentItems:false})
  });
  // This is an acknowledgement by Graph. Only inbox verification proves arrival.
  return result.status===202;
}
