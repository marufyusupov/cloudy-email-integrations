import React, { useState } from 'react'
import './cloudy-preview.css'
import {simulateEmail} from './preview.mjs'

const options = [
  ['welcome','Welcome','New account'],
  ['verification','Email verification','Confirm an address'],
  ['reset','Password reset','Recover access'],
  ['order','Order confirmation','Purchase receipt']
]

export default function CloudyPreview({supabase, localDemo=false}) {
  const [kind, select] = useState('welcome')
  const [result, setResult] = useState(null)
  const [event, setEvent] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [plain, setPlain] = useState(false)
  async function run(replay) {
    if (busy) return
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const eventId = replay ? event : crypto.randomUUID()
      setEvent(eventId)
      const data = await simulateEmail(supabase, kind, eventId)
      setResult(data)
    } catch {
      setError('Preview unavailable. Check your session, allowed origin, test key and verified sender. Retry this event after checking setup.')
    } finally { setBusy(false) }
  }
  return <section className="cloudy-lab" aria-label="Cloudy email simulations">
    <div className="cl-head"><div><small>{localDemo?'LOCAL DEMO':'CLOUDY.EMAIL'} · SIMULATION ONLY</small>
      <h1>Email previews</h1><p>Test a customer message without sending it or spending credits.</p></div></div>
    <div className="cl-grid"><div className="cl-panel"><h2>Choose an email</h2>
      {options.map(([id,title,desc])=><button key={id} disabled={busy} className="cl-choice" aria-pressed={kind===id}
        onClick={()=>{if(kind===id)return; select(id);setEvent(null);setResult(null);setError('');setPlain(false)}}>
        {title}<span>{desc}</span></button>)}
      <button disabled={busy} className="cl-primary" onClick={()=>run(false)}>{busy?'Simulating…':'Run simulation'}</button>
      {event&&<button className="cl-retry" disabled={busy} onClick={()=>run(true)}>Retry same event</button>}
      <div role="alert">{error}</div>
    </div><div className="cl-panel">
      <div className="cl-line"><h2>Message preview</h2>{result&&<button onClick={()=>setPlain(!plain)}>{plain?'Show HTML':'Plain text'}</button>}</div>
      <div role="status">{result&&(result.replayed?'Replay confirmed':'Simulated')}{result&&' · 0 credits · No delivery'}</div>
      {result?<><h3>{result.email.subject}</h3><p>From {result.email.from}<br/>To {result.email.to}</p>
        {plain?<pre>{result.email.text}</pre>:<iframe title="Email content" sandbox="" referrerPolicy="no-referrer" srcDoc={'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'">'+result.email.html.replace(/ href="[^"]*"/g,'')}/>}</>:
        <div className="cl-empty"><svg width="72" height="54" viewBox="0 0 72 54" fill="none" stroke="#008fc6" strokeWidth="3"><rect x="6" y="6" width="60" height="42" rx="9"/><path d="M8 12L36 32L64 12"/></svg>
        <h3>{options.find(o=>o[0]===kind)[1]}</h3><p>Run a simulation to see the HTML and plain text for this email.</p></div>}
    </div></div></section>
}
