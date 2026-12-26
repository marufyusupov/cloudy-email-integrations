import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage()
 const errors=[]
 page.setDefaultTimeout(3500)
 const url='http://127.0.0.1:51987/'
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',route=>{
  const r=route.request()
  if(r.url().startsWith(url)&&r.method()==='GET'&&['','app.js','app.css','logo.png','favicon.ico'].includes(r.url().slice(url.length)))return route.continue()
  errors.push('unexpected request '+r.url())
  return route.abort()
 })
 const click=name=>page.getByRole('button',{name}).click()
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:960})
  await page.goto(url)
  for(const [label,title] of [['Welcome','Your workspace is ready'],['Email verification','Confirm your email address'],['Password reset','Choose a new password'],['Order confirmation','Thanks for your order']]){
   await click(new RegExp('^'+label))
   await click('Run simulation')
   await page.getByText('Simulated · 0 credits · No delivery').waitFor()
   await page.frameLocator('iframe').getByText(title).waitFor()
   assert.equal(await page.frameLocator('iframe').locator('[href]').count(),0)
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(label==='Welcome')await page.screenshot({path:'preview-'+width+'.png',fullPage:true})
   await click('Plain text')
   assert((await page.locator('pre').textContent()).includes('example.invalid'))
   await click('Show HTML')
   await click('Retry same event')
   await page.getByText('Replay confirmed · 0 credits · No delivery').waitFor()
  }
  console.log('Four templates with HTML, plain text and retry passed at',width)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
