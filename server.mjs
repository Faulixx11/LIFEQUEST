import http from 'node:http'
import {readFile} from 'node:fs/promises'
const mime={html:'text/html; charset=utf-8',js:'text/javascript',svg:'image/svg+xml',webmanifest:'application/manifest+json',png:'image/png'}
http.createServer(async(req,res)=>{
 let name=new URL(req.url,'http://localhost').pathname.split('/').pop()||'index.html'
 if(!/^[a-zA-Z0-9.-]+$/.test(name)||name.startsWith('.'))return res.writeHead(404).end()
 try{let data=await readFile(new URL('./dist/'+name,import.meta.url));res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]||'text/plain'});res.end(data)}catch{res.writeHead(404).end()}
}).listen(4187,'127.0.0.1',()=>console.log('http://127.0.0.1:4187/'))

