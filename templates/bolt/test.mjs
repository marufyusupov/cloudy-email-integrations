import assert from 'node:assert/strict'
import {createPreview} from './handler.js'
import {makeFixture} from './fixture.mjs'
globalThis.fetch=()=>{throw Error('External requests disabled')}
const {run,db}=makeFixture(createPreview)
for(const template of ['welcome','verification','reset','order']){
 const input={template,eventId:crypto.randomUUID()}
 const first=await (await run(input)).json()
 assert.equal(first.status,'simulated')
 assert.equal(first.credits_used,0)
 assert.equal(first.replayed,false)
 assert.equal(first.email.to,'reader@example.com')
 assert.match(first.email.text,/example\.invalid/)
 assert.deepEqual(await (await run(input)).json(),{...first,replayed:true})
 assert.equal((await run({...input,template:template==='order'?'reset':'order'})).status,409)
 assert.equal((await run({...input,to:'other@example.com'})).status,400)
 console.log(template,'passed')
}
assert.equal(db.size,4)
assert.equal((await makeFixture(createPreview,{},'live').run({template:'welcome',eventId:crypto.randomUUID()})).status,502)
for(const [fault,status,count] of [['stranger',403,1],['limit',429,2],['timeout',503,2]]){
 const fixture=makeFixture(createPreview,{},fault)
 assert.equal((await fixture.run({template:'welcome',eventId:crypto.randomUUID()})).status,status)
 assert.equal(fixture.calls.length,count)
 assert.equal(fixture.db.size,0)
}
