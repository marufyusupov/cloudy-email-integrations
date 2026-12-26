import {message} from './messages.js'

const endpoint = 'https://griqkhbqqutrixxlmrts.supabase.co/functions/v1/cloudy-email-transactional'
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/

async function readInput(request) {
  const reader = request.body?.getReader()
  if (!reader) throw Error()
  const bytes = new Uint8Array(1024)
  let offset = 0
  try {
    while (true) {
      const {done, value} = await reader.read()
      if (done) break
      if (offset + value.length > bytes.length) throw Error()
      bytes.set(value, offset)
      offset += value.length
    }
  } finally { await reader.cancel().catch(()=>{}) }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,offset)))
}

export function createPreview(env, transport = fetch) {
  return async function preview(req) {
    const origin = req.headers.get('origin')
    const headers = {'Cache-Control':'no-store','Vary':'Origin'}
    const reply = (status,error) => Response.json({error},{status,headers})
    if (origin !== null) {
      if (origin === 'null' || origin !== env.APP_ORIGIN) return reply(403,'origin_denied')
      headers['Access-Control-Allow-Origin'] = origin
      headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
      headers['Access-Control-Allow-Headers'] = 'authorization, apikey, content-type, x-client-info'
    }
    if (req.method === 'OPTIONS') return new Response(null,{status:204,headers})
    if (req.method !== 'POST') return reply(405,'post_required')
    const {CLOUDY_API_KEY:key,CLOUDY_WEBSITE:site,CLOUDY_FROM:from,PREVIEW_USER_ID:user} = env
    if (!/^ce_test_[a-f0-9]{96}$/.test(key) || !uuid.test(site) || !uuid.test(user) ||
        !/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(from) ||
        !env.SUPABASE_ANON_KEY || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(env.SUPABASE_URL))
      return reply(503,'simulation_setup_required')
    const authorization = req.headers.get('authorization')
    if (!/^Bearer [^\s]+$/i.test(authorization)) return reply(401,'login_required')
    if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
      return reply(415,'json_required')
    let input, email
    try {
      input = await readInput(req)
      if (Object.keys(input).length !== 2 || typeof input.eventId !== 'string' ||
          !uuid.test(input.eventId) || typeof input.template !== 'string') throw Error()
      email = message(input.template,from)
    } catch { return reply(400,'invalid_preview') }
    try {
      const auth = await transport(env.SUPABASE_URL+'/auth/v1/user',{
        headers:{authorization,apikey:env.SUPABASE_ANON_KEY},redirect:'error',signal:AbortSignal.timeout(6000)
      })
      if (!auth.ok) return reply(auth.status>=500?503:401,'session_check_failed')
      const identity = await auth.json()
      if (identity.id !== user || identity.is_anonymous) return reply(403,'tester_only')
      const res = await transport(endpoint,{
        method:'POST',redirect:'error',signal:AbortSignal.timeout(10000),
        headers:{'Authorization':'Bearer '+key,'X-Cloudy-Website':site,'Content-Type':'application/json',
          'Idempotency-Key':'preview:'+user+':'+input.eventId},
        body:JSON.stringify(email)
      })
      if (res.status!==200) return reply([409,429].includes(res.status)?res.status:502,
        ({401:'check_key_and_website',403:'verify_sender',409:'event_conflict',429:'simulation_limit'})[res.status] || 'simulation_failed')
      const data = await res.json()
      if (data.status!=='simulated' || data.credits_used!==0 || typeof data.replayed!=='boolean' ||
          typeof data.id!=='string' || !/^ce_test_[a-f0-9-]{36}$/.test(data.id))
        return reply(502,'unexpected_response')
      return Response.json({id:data.id,status:'simulated',credits_used:0,replayed:data.replayed,email},{headers})
    } catch { return reply(503,'preview_unavailable') }
  }
}
