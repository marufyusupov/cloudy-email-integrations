// Node 22+. No network transport, credentials, external packages or persistent state.
import {createTransactional} from './handler.mjs'
import assert from 'node:assert/strict'

const examples = new Map([
  ['welcome', ['Welcome to Northstar', 'Your workspace is ready.']],
  ['verification', ['Verify your address', 'Preview only. https://example.invalid/verify']],
  ['reset', ['Reset your password', 'Preview only. https://example.invalid/reset']],
  ['order', ['Your order is confirmed', 'Sample order #1042 is confirmed.']]
])
const [event = 'welcome', ...extra] = process.argv.slice(2)
if (!examples.has(event) || extra.length) {
  console.error('Choose one event name only — welcome, verification, reset or order.')
  process.exit(2)
}
const [subject, text] = examples.get(event)
const message = {from:'hello@example.com', to:'reader@example.com', subject, text}
const records = new Map()
const handle = createTransactional(async (site, _hash, domain, key, payload) => {
  if (domain !== 'example.com') return {error:'sender_unverified'}
  const index = site + ':' + key.join()
  const previous = records.get(index)
  if (previous && previous.digest !== payload.join()) return {error:'idempotency_conflict'}
  const id = previous?.id ?? 'ce_test_' + crypto.randomUUID()
  records.set(index, {id, digest:payload.join()})
  return {id, replayed:!!previous}
})
async function preview(body, status) {
  const response = await handle(new Request('https://example.invalid/simulation', {
    method:'POST', headers:{
      authorization:'Bearer ce_test_' + 'a'.repeat(96),
      'x-cloudy-website':'00000000-0000-4000-8000-000000000002',
      'content-type':'application/json', 'idempotency-key':'example-' + event
    }, body:JSON.stringify(body)
  }))
  assert.equal(response.status, status)
  return response.json()
}
const first = await preview(message, 200)
assert.equal(first.status, 'simulated')
assert.equal(first.credits_used, 0)
assert.equal(first.replayed, false)
const retry = await preview(message, 200)
assert.deepEqual(retry, {...first, replayed:true})
const conflict = await preview({...message, subject:'Changed'}, 409)
assert.equal(conflict.error, 'idempotency_conflict')
assert.equal(records.size, 1)
console.log(JSON.stringify({event, message, first, retry, conflict, records:records.size}, null, 2))
