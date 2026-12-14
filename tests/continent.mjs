import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chapterHubs} from '../src/world-hubs.js'
import {trials} from '../src/trials.js'

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
const dir=process.env.SCREENS||'test-results'
const url=process.env.GAME_URL||'http://127.0.0.1:4187/'
const errors=[]
await mkdir(dir,{recursive:true})
const read=page=>page.evaluate(async()=>{
 const db=await new Promise(ok=>{const r=indexedDB.open('lifequest-infinity');r.onsuccess=()=>ok(r.result)})
 const raw=await new Promise(ok=>{const r=db.transaction('saves').objectStore('saves').get('current');r.onsuccess=()=>ok(r.result.raw)})
 db.close()
 return JSON.parse(raw)
})
try{
 const boot=await b.newPage()
 await boot.goto(url+'#quick')
 await boot.waitForFunction(()=>document.querySelector('#load').hidden)
 const data=await read(boot)
 await boot.close()
 data.boss=data.met=data.rpg.key=data.wilds.open=data.wilds.fragment=true
 data.weather='Sonne';data.time='Tag';data.quality='Low'
 for(const c of Object.values(data.journey))c.won=c.met=c.key=true
 for(const h of [...chapterHubs,trials[0]]){
  const small=h.id==='coast'
  const p=await b.newPage({viewport:small?{width:390,height:840}:{width:1040,height:620},hasTouch:true,deviceScaleFactor:small?1:.8})
  p.setDefaultTimeout(75000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  data.campPosition={x:h.x,z:h.z+(h.id==='amber'?3:14)}
  await p.addInitScript(({data,logic})=>{
   localStorage.setItem('lifequest-v1',JSON.stringify(data))
   // In software WebGL keep the first two rendered frames for inspection.
   const request=window.requestAnimationFrame.bind(window)
   let draws=0,frame=null
   for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
    const fn=WebGL2RenderingContext.prototype[name]
    WebGL2RenderingContext.prototype[name]=function(...args){
     draws++
     if(!logic)return fn.apply(this,args)
    }
   }
   window.requestAnimationFrame=cb=>request(t=>{
    if(frame===cb)return
    const n=draws
    cb(t)
    if(draws>n){
     window.rendered=(window.rendered??0)+1
     if(window.rendered>=2)frame=cb
    }
   })
  },{data,logic:!!process.env.LOGIC_ONLY})
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>window.rendered>=2)
  await p.screenshot({path:dir+'/'+h.id+'-walk.png'})
  console.log(h.id,await p.locator('#radar span').textContent())
  if(h.id==='amber'){
   await p.locator('#near button').tap()
   await p.getByRole('button',{name:'Prüfung beginnen'}).tap()
   assert.equal(await p.locator('#panel').isVisible(),false)
  }else{
   assert.equal(await p.locator('#radar span').textContent(),h.name)
   await p.locator('#radar').tap()
   const tap=name=>p.locator('#body').getByRole('button',{name,exact:true}).tap()
   await tap('Umgebung')
   await tap('✓ Eldoria')
   await tap('Ziel')
   assert.equal(await p.locator('#body svg[role=img]').count(),1)
   assert.ok((await p.locator("#body svg[role=img]").boundingBox()).height>155)
   await p.screenshot({path:dir+'/'+h.id+'-map.png'})
   await tap('Zu Fuß weiter')
   assert.equal((await read(p)).destination,'eldoria')
   await p.keyboard.press('m')
   await tap('Ziel löschen')
   assert.equal((await read(p)).destination,null)
   await tap('Schreine')
   assert.match(await p.locator('#body').innerText(),/Schreine · 0[/]3/)
  }
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
