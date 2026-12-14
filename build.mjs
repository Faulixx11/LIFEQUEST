import {build} from 'esbuild'
import {readFileSync as read, writeFileSync as write, mkdirSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const {outputFiles}=await build({entryPoints:['src/main.js'],bundle:true,format:'iife',write:false,target:'es2021',minify:true,legalComments:'inline',charset:'utf8'})
const code=outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
const html=read('src/index.html','utf8').replace('/*STYLE*/',()=>read('src/style.css','utf8')).replace('/*GAME*/',()=>code)
mkdirSync('dist',{recursive:true})
write('dist/index.html',html)
const assets=['index.html','app.webmanifest','icon.svg','icon192.png','icon512.png']
for(let a of assets.slice(1))copyFileSync('src/'+a,'dist/'+a)
const hash=createHash('sha256');for(let a of assets)hash.update(read('dist/'+a))
const worker=read('src/sw.js','utf8')
hash.update(worker)
write('dist/sw.js',worker.replace('CACHE_ID',hash.digest('hex').slice(0,12)))
copyFileSync('node_modules/three/LICENSE','dist/Three-LICENSE.txt')
console.log('LIFEQUEST',Math.ceil(html.length/1024),'KB')

