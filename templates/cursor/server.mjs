import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const files = new Set(['index.html','app.js','style.css','fixture.mjs','cloudy-simulation.js','messages.js','handler.js','logo.png'])
const server = createServer((req,res)=>{
  const name = req.url.split('?')[0].slice(1) || 'index.html'
  if(req.method!=='GET'||!files.has(name))return res.writeHead(404).end()
  const type = {html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',png:'image/png'}[name.split('.').pop()]
  res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
  res.end(readFileSync(new URL(name,import.meta.url)))
})
const host=process.argv.includes('--workspace')?'0.0.0.0':'127.0.0.1'
server.listen(Number(process.env.PORT||3000),host,()=>console.log('Preview http://'+host+':'+server.address().port+'/'))
