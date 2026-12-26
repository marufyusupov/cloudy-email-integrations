import {createPreview} from './handler.js'
import {makeFixture} from './fixture.mjs'
const {run}=makeFixture(createPreview)
const el=s=>document.querySelector(s)
const [kind,start,retry,status,id,title,to,toggle,plain]=['select','#run','#retry','[role=status]','code','h2','#recipient','#toggle','pre'].map(el)
let frame=el('iframe'),last
function clear(){
  last=null
  retry.disabled=toggle.hidden=frame.hidden=plain.hidden=true
  id.textContent=to.textContent=plain.textContent=''
  title.textContent='Waiting for a simulation'
  status.textContent='Choose an email to begin.'
}
async function simulate(repeat){
  const event=repeat?last.event:crypto.randomUUID()
  kind.disabled=start.disabled=retry.disabled=true
  try{
    const res=await run({template:kind.value,eventId:event})
    const data=await res.json()
    if(!res.ok||data.status!=='simulated'||data.credits_used!==0||data.replayed!==repeat||(repeat&&data.id!==last.id))throw Error()
    last={event,id:data.id}
    status.textContent=(repeat?'Replay confirmed':'Simulated')+' · 0 credits · No delivery'
    id.textContent=data.id
    title.textContent=data.email.subject
    to.textContent='To '+data.email.to
    plain.textContent=data.email.text
    const doc=new DOMParser().parseFromString(data.email.html,'text/html')
    doc.querySelectorAll('a').forEach(a=>a.removeAttribute('href'))
    const next=frame.cloneNode(false)
    next.hidden=false
    next.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \x27none\x27; style-src \x27unsafe-inline\x27">'+doc.documentElement.outerHTML
    frame.replaceWith(next)
    frame=next
    toggle.textContent='Plain text'
    frame.hidden=toggle.hidden=false
    plain.hidden=true
    retry.disabled=false
  }catch{clear();status.textContent='Simulation failed. Check the fixture and run npm test.'}
  finally{kind.disabled=start.disabled=false}
}
kind.onchange=clear
start.onclick=()=>simulate(false)
retry.onclick=()=>simulate(true)
toggle.onclick=()=>{
  frame.hidden=!frame.hidden
  plain.hidden=!frame.hidden
  toggle.textContent=frame.hidden?'Show HTML':'Plain text'
}
