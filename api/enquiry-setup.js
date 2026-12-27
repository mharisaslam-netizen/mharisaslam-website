// Short-lived, owner-only mailbox installation. No analytics or public form events.
import {config, connect, home, mailbox, open, publicOrigin, seal, sendToOwner, start} from '../lib/enquiry-graph.js';

const base = {'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow',
  'Referrer-Policy':'same-origin', 'X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; style-src 'unsafe-inline'"};
const stateCookie='__Host-enquiry-setup';
const clear=stateCookie+'=; Path=/; Secure; HttpOnly; SameSite=None; Max-Age=0';
const absent=()=>new Response(null,{status:404,headers:base});
function active(request) {
  const c=config();
  return c && publicOrigin(request)===home && !process.env.ENQUIRY_GRAPH_ACCOUNT &&
    Number.isSafeInteger(c.setupUntil) && Date.now()<c.setupUntil ? c : null;
}
function page(title,body,status=200) {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Reader mail setup</title><style>body{font:17px/1.55 system-ui;color:#132a30;background:#f2f6f4;padding:6vw}
main{background:white;margin:auto;max-width:33rem;padding:clamp(18px,6vw,48px);border-radius:18px}
h1{font-size:1.7rem;line-height:1.2}button{background:#00665d;color:white;padding:.9rem 1.2rem;border:0;border-radius:24px;font:inherit;cursor:pointer}</style>
<main><h1>${title}</h1>${body}</main></html>`,{status,headers:{...base,'Content-Type':'text/html; charset=utf-8','Set-Cookie':clear}});
}

export function GET(request) {
  if (!active(request)) {
    // Non-sensitive reason only. Never record a request, form data or any credential.
    if (!process.env.ENQUIRY_GRAPH_ACCOUNT && process.env.VERCEL_ENV!=='preview') {
      const stage=process.env.VERCEL_ENV!=='production'?'environment':
        publicOrigin(request)!==home?'hostname':!process.env.ENQUIRY_GRAPH_CONFIG?'missing-config':
        !process.env.LINKEDIN_SESSION_SECRET?'missing-session':
        process.env.LINKEDIN_SESSION_SECRET.length<24?'short-session':
        !config()?'invalid-config':'window-closed';
      console.warn('Reader setup unavailable',stage);
    }
    return absent();
  }
  return page('Connect reader questions',`<p>Only ${mailbox} can connect. Microsoft will request sign-in and send access. After approval, the site will send one labelled test to this same mailbox. Visitors receive no email.</p>
<form method="post"><button name="action" value="start">Connect Microsoft and test</button></form>`);
}

export async function POST(request) {
  const c=active(request);
  if (!c) return absent();
  if (!/^application\/x-www-form-urlencoded(?:;|$)/i.test(request.headers.get('content-type')||'') ||
      Number(request.headers.get('content-length'))>32768) return absent();
  const origin=request.headers.get('origin');
  try {
    const raw=await request.text();
    if (Buffer.byteLength(raw)>32768) return absent();
    const form=new URLSearchParams(raw);
    if (origin===home && form.get('action')==='start') {
      const {cookie,location}=await start(c);
      return new Response(null,{status:303,headers:{...base,Location:location,
        'Set-Cookie':stateCookie+'='+cookie+'; Path=/; Secure; HttpOnly; SameSite=None; Max-Age=600'}});
    }
    if (origin===home && form.get('action')==='install') {
      const {grant}=await open(c,'install',form.get('package'));
      return new Response(grant,{headers:{...base,'Content-Type':'application/octet-stream',
        'Content-Disposition':'attachment; filename="reader-mail.config"'}});
    }
    if (origin && origin!=='null' && origin!=='https://login.microsoftonline.com') return absent();
    const state=(request.headers.get('cookie')||'').split(/;\s*/).find(x=>x.startsWith(stateCookie+'='));
    if (!state) return absent();
    if (form.has('error')) return page('Microsoft did not approve the connection','<p>No test was sent.</p>',400);
    const {grant,access}=await connect(c,state.slice(stateCookie.length+1),form.get('state'),form.get('code'));
    const pack=await seal(c,'install',{grant,expires:Date.now()+900000});
    // Only a fresh, single-use, verified owner authorization code reaches here.
    const accepted=await sendToOwner(access,'[TEST ONLY] mharisaslam.com reader mail check',
      'Microsoft Graph delivery check for the two reader forms. This is a setup test, not a customer enquiry. No visitor email or conversion event was generated.').catch(()=>false);
    return page(accepted?'Microsoft accepted the test':'Test delivery unconfirmed',
      `<p>Check the owner inbox once. Do not repeat the test. The encrypted configuration can be saved for 15 minutes. It works only on this production site.</p>
      <form method="post"><input type="hidden" name="package" value="${pack}"><button name="action" value="install">Save encrypted configuration</button></form>`);
  } catch(e) {
    const stage=/^(?:AADSTS\d{4,10}|state|owner|expired|site-identity|offline-access|send-scope|token-exchange)$/.test(e.message)?e.message:'verification';
    return page('Connection incomplete','<p>Setup stopped at '+stage+'. No installation was applied.</p>',400);
  }
}
