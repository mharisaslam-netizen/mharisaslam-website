import {createHmac, randomBytes} from 'node:crypto';
import nodemailer from 'nodemailer';

const origins = new Set(['https://www.mharisaslam.com', 'https://mharisaslam.com']);
const mailbox = 'haris@mharisaslam.com';
const headers = {'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow'};
const reply = (data, status=200) => Response.json(data, {status, headers});
const fail = code => reply({accepted:false}, code);
const recent = new Map(), messages = new Map();
const salt = randomBytes(32);
let readiness;

function enabled(request) {
  return process.env.VERCEL_ENV === 'production' && origins.has(new URL(request.url).origin)
    && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(process.env.ENQUIRY_SMTP_CLIENT_ID || '')
    && Boolean(process.env.ENQUIRY_SMTP_REFRESH_TOKEN);
}

async function transport() {
  // This delegated grant is for SMTP submission only. No inbox access.
  const result = await fetch('https://login.microsoftonline.com/mharisaslam.com/oauth2/v2.0/token', {
    method:'POST', redirect:'error', cache:'no-store', signal:AbortSignal.timeout(4500),
    body:new URLSearchParams({
      grant_type:'refresh_token',client_id:process.env.ENQUIRY_SMTP_CLIENT_ID,
      refresh_token:process.env.ENQUIRY_SMTP_REFRESH_TOKEN,
      scope:'https://outlook.office.com/SMTP.Send offline_access'
    })
  });
  if (!result.ok) throw new Error('SMTP authorization unavailable');
  const {access_token:accessToken} = await result.json();
  if (typeof accessToken !== 'string' || !accessToken) throw new Error('Invalid SMTP grant');
  return nodemailer.createTransport({
    host:'smtp.office365.com', port:587, secure:false, requireTLS:true,
    tls:{minVersion:'TLSv1.2',rejectUnauthorized:true},
    connectionTimeout:4000, greetingTimeout:4000, socketTimeout:7500,
    auth:{type:'OAuth2', user:mailbox, accessToken},
    disableFileAccess:true, disableUrlAccess:true, logger:false, debug:false
  });
}

export async function GET(request) {
  if (!enabled(request)) return reply({ready:false});
  // Verify authentication without sending mail. Share the check within this warm instance.
  if (!readiness || readiness.until <= Date.now()) {
    readiness = {until: Date.now()+180000, result:transport().then(t=>t.verify()).catch(()=>false)};
  }
  if (!await readiness.result) return reply({ready:false});
  const pixel = process.env.ENQUIRY_PIXEL_ID || '';
  return reply({ready:true, pixel:/^[a-zA-Z0-9_-]{5,100}$/.test(pixel) ? pixel : null});
}

async function deliver({name,email,question,id,topic,paid}) {
  const sender = await transport();
  const subject = topic === 'family' ? 'Family business question' : 'Retail operations question';
  const confirmed = await sender.sendMail({
    from:mailbox, to:mailbox, envelope:{from:mailbox,to:[mailbox]}, replyTo:email,
    messageId:'<'+id+'@mharisaslam.com>', subject:subject+' ['+id.slice(0,8)+']',
    text:[subject, 'Name: '+name.trim(), 'Reply address: '+email,
      'Oman campaign tag present (unverified): '+(paid?'yes':'no'), 'Reference: '+id, '', question.trim()].join('\n')
  });
  return confirmed.accepted?.length===1 && confirmed.accepted[0].toLowerCase()===mailbox
    && /^250(?: |$)/.test(confirmed.response || '');
}

function valid(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  if (!['family','retail'].includes(data.topic) || typeof data.paid !== 'boolean' || data.fax !== '') return false;
  if (![data.name,data.email,data.question,data.id].every(x=>typeof x === 'string')) return false;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(data.id)) return false;
  if (!data.name.trim() || data.name.length > 90 || /[\x00-\x1f\x7f]/.test(data.name)) return false;
  if (data.email.length > 254 || !/^[\w.+%-]{1,64}@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(data.email)) return false;
  return data.question.trim().length >= 10 && data.question.length <= 1600
    && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(data.question);
}

export async function POST(request) {
  if (!enabled(request)) return fail(503);
  const h = request.headers;
  if (h.get('origin') !== new URL(request.url).origin || (h.has('sec-fetch-site') && h.get('sec-fetch-site') !== 'same-origin')) return fail(403);
  if (!/^application\/json(?:;|$)/i.test(h.get('content-type') || '')) return fail(415);
  if (Number(h.get('content-length')) > 12000) return fail(413);
  let data;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw)>12000) return fail(413);
    data = JSON.parse(raw);
  } catch {return fail(400);}
  if (!valid(data)) return fail(400);
  // Process-local limits only. Retain opaque keys and success flags, never form contents.
  const now = Date.now();
  const client = createHmac('sha256',salt).update(h.get('x-vercel-forwarded-for') || h.get('x-real-ip') || 'unknown').digest('hex');
  for (const map of [recent,messages]) {
    for (const [key,value] of map) if (value.until<=now) map.delete(key);
  }
  const {id} = data;
  const fingerprint = createHmac('sha256',salt).update(JSON.stringify([data.name,data.email,data.question,data.topic,data.paid])).digest('hex');
  const previous = messages.get(id);
  if (previous) {
    if (previous.fingerprint!==fingerprint) return fail(409);
    return await previous.result ? reply({accepted:true, id, fresh:false}) : fail(502);
  }
  const bucket = recent.get(client) || {count:0,until:now+600000};
  if (bucket.count>=5 || recent.size>=3000 || messages.size>=3000) return fail(429);
  bucket.count++;
  recent.set(client,bucket);
  const result = deliver(data).catch(()=>false);
  messages.set(id,{result, fingerprint, until:now+3600000});
  if (!await result) {
    messages.delete(id);
    readiness = undefined;
    return fail(502);
  }
  return reply({accepted:true, id, fresh:true});
}
