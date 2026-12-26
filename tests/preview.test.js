function assert(ok){ if (!ok) throw Error('Assertion failed') }
assert.equal=(a,b)=>{if(a!==b) throw Error('Expected '+b+', received '+a)}
assert.deepEqual=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
import {createPreview} from '../supabase/functions/cloudy-preview/handler.js'
import {makeFixture,site,tester,settings,origin} from './fixture.mjs'
const event={template:'welcome',eventId:crypto.randomUUID()}

for(const template of ['welcome','verification','reset','order']){
  Deno.test(template+' simulates and replays',async()=>{
    const {run,db,calls}=makeFixture(createPreview)
    const body={template,eventId:crypto.randomUUID()}
    const res=await run(body)
    assert.equal(res.status,200)
    assert.equal(res.headers.get('access-control-allow-origin'),origin)
    const data=await res.json()
    assert.equal(data.status,'simulated')
    assert.equal(data.credits_used,0)
    assert.equal(data.replayed,false)
    assert.equal(data.email.to,'reader@example.com')
    assert(data.email.html.includes('https://example.invalid/'))
    assert(data.email.text.includes('https://example.invalid/'))
    assert(!JSON.stringify(data).includes(settings.CLOUDY_API_KEY))
    const replay=await (await run(body)).json()
    assert.deepEqual(replay,{...data,replayed:true})
    assert.equal(db.size,1)
    assert.equal(calls.length,4)
    assert.equal((await run({...body,template:template==='order'?'reset':'order'})).status,409)
  })
}
for(const [name,status,overrides,fault,steps] of [
  ['live key',503,{CLOUDY_API_KEY:'ce_live_'+'a'.repeat(96)},'',0],
  ['missing key',503,{CLOUDY_API_KEY:''},'',0],
  ['unbound user',503,{PREVIEW_USER_ID:''},'',0],
  ['wrong tester',403,{},'stranger',1],
  ['anonymous user',403,{},'anonymous',1],
  ['wrong website',502,{CLOUDY_WEBSITE:tester},'',2],
  ['incorrect test key',502,{CLOUDY_API_KEY:'ce_test_'+'b'.repeat(96)},'',2],
  ['unverified domain',502,{CLOUDY_FROM:'hello@other.example'},'',2],
  ['provider failure',503,{},'timeout',2],
  ['unexpected queued response',502,{},'live',2],
  ['rate limit',429,{},'limit',2]
]){
  Deno.test(name,async()=>{
    const {run,db,calls}=makeFixture(createPreview,overrides,fault)
    const res=await run(event)
    assert.equal(res.status,status)
    assert.equal(db.size,0)
    assert.equal(calls.length,steps)
    assert(!/ce_test_|ce_live_|mock-session|private failure/.test(await res.text()))
  })
}
Deno.test('CORS, session and request checks',async()=>{
 const {run,calls}=makeFixture(createPreview)
 assert.equal((await run(null,{},'OPTIONS')).status,204)
 assert.equal((await run(event,{origin:'https://foreign.example'})).status,403)
 assert.equal((await run(null,{},'GET')).status,405)
 assert.equal((await run(event,{authorization:''})).status,401)
 assert.equal((await run(event,{'content-type':'text/plain'})).status,415)
 for(const bad of [null,{}, {...event,to:'other@example.com'}, {...event,template:'constructor'},
  {...event,template:'a'.repeat(2000)}, {...event,eventId:'invalid'}, {...event,html:'<script>'}]){
  assert.equal((await run(bad)).status,400)
 }
 assert.equal(calls.length,0)
 assert.equal((await run(event,{authorization:'Bearer invalid'})).status,401)
 assert.equal(calls.length,1)
})
