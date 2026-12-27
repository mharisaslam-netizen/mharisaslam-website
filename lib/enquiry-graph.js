import {createHash, scrypt, randomBytes, randomUUID} from 'node:crypto';
import {promisify} from 'node:util';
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
    if (!process.env.LINKEDIN_SESSION_SECRET?.trim()) return null;
    return c;
  } catch {return null;}
}

// The deployment is the confidential client. In addition to the platform's
// sensitive storage, protect the verified delegated grant with a separate,
// memory-hard, per-installation key derived inside this site only.
const derive = promisify(scrypt);
async function grantKey(c,salt) {
  const context=[home,'mail-grant-v2',c.tenant,c.client,c.owner,salt].join('|');
  return derive(process.env.LINKEDIN_SESSION_SECRET,context,32,
    {N:65536,r:8,p:2,maxmem:128*1024*1024});
}
async function encrypt(data,key) {
  return new CompactEncrypt(Buffer.from(JSON.stringify(data)))
    .setProtectedHeader({alg:'dir',enc:'A256GCM'}).encrypt(key);
}
async function decrypt(value,key) {
  const {plaintext}=await compactDecrypt(value,key,
    {keyManagementAlgorithms:['dir'],contentEncryptionAlgorithms:['A256GCM']});
  return JSON.parse(Buffer.from(plaintext).toString('utf8'));
}
export async function sealGrant(c,refresh) {
  const salt=random();
  return salt+'.'+await encrypt({refresh},await grantKey(c,salt));
}
export async function readGrant(c,grant) {
  if (!/^[a-zA-Z0-9_-]{43}\./.test(grant)) error('missing-grant');
  return decrypt(grant.slice(44),await grantKey(c,grant.slice(0,43)));
}
// Only an opaque, doubly encrypted package appears in the installation form.
// The transient wrapping key lives in a Secure HttpOnly owner cookie.
export async function packageGrant(grant) {
  const key=randomBytes(32);
  return {cookie:key.toString('base64url'),pack:await encrypt({grant,expires:Date.now()+900000},key)};
}
export async function unpackGrant(pack,cookie) {
  const {grant,expires}=await decrypt(pack,Buffer.from(cookie,'base64url'));
  if (!(expires>Date.now())) error('expired');
  return grant;
}
export async function start(c) {
  const state=random(), nonce=random(), verifier=random();
  // Host-only, ten-minute, HttpOnly PKCE cookie. No mailbox grant or
  // reusable secret is involved in the public sign-in handshake.
  const cookie=Buffer.from(JSON.stringify({state,nonce,verifier,expires:Date.now()+600000})).toString('base64url');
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
  const binding=JSON.parse(Buffer.from(cookie,'base64url').toString('utf8'));
  if (!(binding.expires>Date.now()) || ![binding.nonce,binding.state,binding.verifier]
    .every(v=>typeof v==='string' && /^[a-zA-Z0-9_-]{43}$/.test(v))) error('state');
  if (!state || state!==binding.state || !code) error('state');
  const result=await redeem(c,{grant_type:'authorization_code',code,redirect_uri:callback,
    code_verifier:binding.verifier});
  const keys=createRemoteJWKSet(new URL(authority+c.tenant+'/discovery/v2.0/keys'));
  await verifyOwner(c,binding.nonce,result.id_token,keys);
  if (!result.refresh_token) error('offline-access');
  const grant=await sealGrant(c,result.refresh_token);
  // Exercise the exact same offline token path used by the production forms.
  const access=await refresh(c,grant);
  return {grant,access};
}

async function refresh(c,grant) {
  const {refresh}=await readGrant(c,grant);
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
