import {createTransactional} from './cloudy-simulation.js'
export const origin='https://preview.example.com'
export const tester='00000000-0000-4000-8000-000000000001'
export const site='00000000-0000-4000-8000-000000000002'
export const settings={APP_ORIGIN:origin,PREVIEW_USER_ID:tester,CLOUDY_WEBSITE:site,
  CLOUDY_FROM:'hello@example.com',CLOUDY_API_KEY:'ce_test_'+'a'.repeat(96),
  SUPABASE_URL:'https://demo.supabase.co',SUPABASE_ANON_KEY:'fixture'}
export function makeFixture(createPreview,overrides={},fault=''){
  const db=new Map(), calls=[]
  const handler=createTransactional(async (website,hash,domain,key,payload)=>{
    const expected=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(settings.CLOUDY_API_KEY)))
    if(website!==site||hash.join()!==expected.join())return {error:'unauthorized'}
    if(domain!=='example.com')return {error:'sender_unverified'}
    const prior=db.get(key.join())
    if(prior&&prior.payload!==payload.join())return {error:'idempotency_conflict'}
    if(!prior)db.set(key.join(),{id:'ce_test_'+crypto.randomUUID(),payload:payload.join()})
    return {id:db.get(key.join()).id,replayed:!!prior}
  })
  const mock=async (url,init)=>{
    calls.push(url)
    if(url===settings.SUPABASE_URL+'/auth/v1/user'){
      if(init.headers.authorization!=='Bearer mock-session')return new Response(null,{status:401})
      return Response.json({id:fault==='stranger'?site:tester,is_anonymous:fault==='anonymous'})
    }
    if(url!=='https://griqkhbqqutrixxlmrts.supabase.co/functions/v1/cloudy-email-transactional')throw Error('Unexpected destination')
    if(fault==='timeout')throw Error('private failure')
    if(fault==='live')return Response.json({state:'queued'})
    if(fault==='limit')return new Response(null,{status:429})
    return handler(new Request(url,init))
  }
  const endpoint=createPreview({...settings,...overrides},mock)
  const run=(body,headers={},method='POST')=>endpoint(new Request('https://demo.supabase.co/functions/v1/cloudy-preview',{
    method,headers:{origin,authorization:'Bearer mock-session','content-type':'application/json',...headers},
    body:method==='POST'?JSON.stringify(body):undefined
  }))
  return {run,db,calls}
}
