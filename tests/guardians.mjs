import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const dir=process.env.SCREENS||'test-results'
await mkdir(dir,{recursive:true})
const source=`
import * as T from 'three'
import {battle} from './src/battle.js'
import {chapters} from './src/journey.js'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1500,580)
document.body.append(renderer.domElement)
const scene=new T.Scene(), camera=new T.OrthographicCamera(-7.5,7.5,2.9,-2.9,.1,80)
camera.position.set(0,1.4,18)
camera.lookAt(0,0,0)
scene.background=new T.Color(0x102239)
const sun=new T.DirectionalLight(0xffedd5,2)
sun.position.set(3,6,6)
scene.add(sun,new T.HemisphereLight(0xd0eeff,0xd3c0e0,1.75))
for(const [i,chapter] of [null,...chapters].entries()){
 const fight=battle({scene,s:{seals:[]},height:()=>0,chapter})
 const actor=fight.add('boss',0,0)
 actor.rotation.y=.23
 const bounds=new T.Box3().setFromObject(actor,true)
 const scale=4.7/Math.max(...bounds.getSize(new T.Vector3()).toArray())
 actor.scale.multiplyScalar(scale)
 actor.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale)
 actor.position.x+=5*(i-1)
}
renderer.render(scene,camera)
window.triangles=renderer.info.render.triangles
`
const js=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false})
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1500,height:580}})
 p.on('pageerror',e=>console.error(e.message))
 await p.setContent('<style>body{margin:0}</style>')
 await p.addScriptTag({content:js.outputFiles[0].text})
 assert.ok(await p.evaluate(()=>window.triangles>0))
 await p.screenshot({path:dir+'/guardians.png'})
}finally{await browser.close()}
