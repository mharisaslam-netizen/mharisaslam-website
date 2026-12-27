import { createHmac } from 'node:crypto';

const origins = new Set(['https://www.mharisaslam.com', 'https://mharisaslam.com']);
const deployment = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,180}\/exec$/;
const headers = {'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow'};
const reply = (data, status=200) => Response.json(data, {status, headers});
const fail = code => reply({accepted:false}, code);
const recent = new Map();

function enabled(request) {
  return process.env.VERCEL_ENV === 'production'
    && origins.has(new URL(request.url).origin)
    && deployment.test(process.env.ENQUIRY_RELAY_URL || '')
    && /^[a-f0-9]{64}$/.test(process.env.ENQUIRY_RELAY_TOKEN || '');
}

export function GET(request) {
  const pixel = process.env.ENQUIRY_PIXEL_ID || '';
  return reply(enabled(request) ? {ready:true, pixel:/^[a-zA-Z0-9_-]{5,100}$/.test(pixel) ? pixel : null} : {ready:false});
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
  // Local burst limit with a second durable limit at the single-recipient relay.
  const now = Date.now();
  const token = process.env.ENQUIRY_RELAY_TOKEN;
  const client = createHmac('sha256',token).update(h.get('x-vercel-forwarded-for') || h.get('x-real-ip') || 'unknown').digest('hex');
  for (const [key,value] of recent) if (value.until <= now) recent.delete(key);
  const bucket = recent.get(client) || {count:0,until:now+600000};
  if (bucket.count >= 5 || recent.size >= 3000) return fail(429);
  bucket.count++;
  recent.set(client,bucket);
  const {id, topic, paid, name, email, question} = data;
  try {
    const signal = AbortSignal.timeout(18000);
    let result = await fetch(process.env.ENQUIRY_RELAY_URL,{
      method:'POST', headers:{'Content-Type':'application/json'}, redirect:'manual', signal,
      body:JSON.stringify({id,topic,paid,name:name.trim(),email,question:question.trim(),token})
    });
    // Apps Script returns a one-use response URL. Never forward the POST or its token.
    if ([302,303].includes(result.status)) {
      const target = new URL(result.headers.get('location'));
      if (target.origin !== 'https://script.googleusercontent.com' || target.username || target.password) return fail(502);
      result = await fetch(target, {method:'GET',redirect:'error',signal});
    }
    if (!result.ok) return fail(502);
    const receipt = await result.json();
    if (receipt.accepted !== true || receipt.id !== id || typeof receipt.fresh !== 'boolean') return fail(502);
    return reply({accepted:true, id, fresh:receipt.fresh});
  } catch {return fail(502);}
}
