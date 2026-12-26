// Simulation only. Never accept a live token or forward message content to storage.
const hash = async text => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
const reply = (status, data) => Response.json(data, {status, headers:{'cache-control':'no-store'}});
const reject = (status,error) => reply(status,{error});
const allowed = new Set(['from','to','subject','text','html']);
const maxBytes = 65536;
const address = value => {
  if (typeof value !== 'string' || value.length>254) return false;
  const [local,domain,extra] = value.split('@');
  return !!domain && extra===undefined && local.length<=64 && /^[A-Za-z0-9_+%'=-]+(?:[.][A-Za-z0-9_+%'=-]+)*$/.test(local)
    && domain.includes('.') && domain.split('.').every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(s));
};
async function readMessage(request) {
  const reader=request.body?.getReader();
  if(!reader) return null;
  let text='',bytes=0;
  const decoder=new TextDecoder('utf-8',{fatal:true});
  try {
    for(;;) {
      const {done,value}=await reader.read();
      if(done) break;
      bytes+=value.length;
      if(bytes>maxBytes) throw new RangeError();
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  } finally { await reader.cancel().catch(()=>{}); }
}

export function createTransactional(simulate) {
  return async request=>{
    if(request.method!=='POST')return reject(405,'post_required');
    const auth=request.headers.get('authorization') || '';
    const site=request.headers.get('x-cloudy-website') || '';
    if(!/^Bearer ce_test_[a-f0-9]{96}$/.test(auth) ||
       !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(site) ||
       new URL(request.url).search) return reject(401,'unauthorized');
    const key=request.headers.get('idempotency-key') || '';
    if(!/^[a-zA-Z0-9._:-]{1,128}$/.test(key))return reject(400,'invalid_idempotency_key');
    if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')
      return reject(415,'json_required');
    if(Number(request.headers.get('content-length'))>maxBytes)return reject(413,'too_large');
    let body;
    try { body=await readMessage(request); }
    catch(error){return error instanceof RangeError ? reject(413,'too_large') : reject(400,'invalid_json');}
    if(!body || !address(body.from) || !address(body.to) ||
       Object.keys(body).some(k=>!allowed.has(k)||typeof body[k]!=='string'||!body[k].trim()) ||
       !body.subject || body.subject.length>255 || /[\x00-\x1f\x7f]/.test(body.subject) ||
       !(body.text || body.html))return reject(422,'invalid_message');
    const domain=body.from.split('@')[1].toLowerCase();
    const canonical=JSON.stringify([body.from,body.to,body.subject,body.text,body.html]);
    try {
      const data=await simulate(site,await hash(auth.slice(7)),domain,await hash(key),await hash(canonical));
      switch(data?.error){
        case 'unauthorized': return reject(401,data.error);
        case 'sender_unverified': return reject(403,data.error);
        case 'idempotency_conflict': return reject(409,data.error);
        case 'simulation_limit': return reject(429,data.error);
      }
      if(!/^ce_test_[a-f0-9-]{36}$/.test(data?.id) || typeof data.replayed!=='boolean')throw Error();
      return reply(200,{id:data.id,status:'simulated',replayed:data.replayed,credits_used:0});
    } catch {return reject(503,'unavailable');}
  };
}
