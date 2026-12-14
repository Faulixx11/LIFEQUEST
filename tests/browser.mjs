import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
const url=process.env.GAME_URL||'http://127.0.0.1:4187/'
const errors=[]
const screens=process.env.SCREENS||'test-results'
await mkdir(screens,{recursive:true})
async function open(zone='green',width=720,height=460){
 const context=await browser.newContext({viewport:{width,height}})
 const page=await context.newPage()
 page.setDefaultTimeout(90000)
 if(process.env.FIRST_FRAMES)await page.addInitScript(()=>{
  const request=window.requestAnimationFrame.bind(window)
  // Pause only the GL frame callback. Keep polling and the loading UI alive.
  let draws=0,frames=0,frame=null
  for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   const fn=WebGL2RenderingContext.prototype[name]
   WebGL2RenderingContext.prototype[name]=function(...args){draws++;return fn.apply(this,args)}
  }
  window.requestAnimationFrame=cb=>request(t=>{
   if(frame===cb)return
   const before=draws
   cb(t)
   if(draws>before&&++frames>=2)frame=cb
  })
 })
 if(process.env.LOGIC_ONLY)await page.addInitScript(()=>{for(const draw of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'])WebGL2RenderingContext.prototype[draw]=()=>{}})
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 if(zone!=='green')await page.addInitScript(({zone,raw})=>{
  const data=JSON.parse(raw)
  data.version=2
  data.zone=zone
  data.boss=true
  data.quality='Low'
  data.journey.coast={...data.journey.coast,key:true,met:true,won:['storm','peak','eldoria','mirror'].includes(zone)}
  data.journey.peak={...data.journey.peak,key:true,met:true,won:['eldoria','mirror'].includes(zone)}
  data.journey.eldoria={...data.journey.eldoria,key:true,met:true}
  if(zone==='mirror')data.journey.eldoria.solved=[1,2,0]
  if(zone==='tide')data.journey.coast.solved=[1,2,0]
  if(zone==='storm')data.journey.peak.solved=[2,0,1]
  localStorage.setItem('lifequest-v1',JSON.stringify(data))
 },{zone,raw:seed})
 await page.goto(url,{waitUntil:'domcontentloaded'})
 await ready(page)
 return page
}
async function ready(page){
 await page.waitForFunction(()=>document.querySelector('#load')?.hidden,null,{polling:100})
}
async function snapshot(page,label){
 await page.screenshot({path:screens+'/'+label+'.png'})
 console.log(label,await page.locator('#radar span').allTextContents())
}
const read=page=>page.evaluate(async()=>{
 const db=await new Promise(ok=>{const r=indexedDB.open('lifequest-infinity');r.onsuccess=()=>ok(r.result)})
 const raw=await new Promise(ok=>{const r=db.transaction('saves').objectStore('saves').get('current');r.onsuccess=()=>ok(r.result.raw)})
 db.close()
 return raw
})
let seed
try{
 const p=await open()
 seed=await read(p)
 await snapshot(p,'green')
 await p.evaluate(()=>{
  const click=name=>{
   const button=[...document.querySelectorAll('#body button')].find(x=>x.textContent.trim()===name)
   if(!button)throw Error('Fehlende Aktion '+name)
   button.click()
  }
  document.querySelector('#quickLog').click()
  click('+ Eigene Dauerquest')
  document.querySelector('#form [name=title]').value='Inselbild zeichnen'
  click('Dauerquest erstellen')
  click('Im echten Leben erledigt')
 })
 const booked=JSON.parse(await read(p))
 assert.equal(booked.xp,35)
 assert.equal(booked.rpg.routines[0].title,'Inselbild zeichnen')
 assert.equal(booked.history.length,1)
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await p.context().setOffline(true)
 await p.reload({waitUntil:'domcontentloaded'})
 await ready(p)
 assert.equal(JSON.parse(await read(p)).xp,35)
 console.log('Offline reload, XP and routine OK')
 await p.evaluate(()=>{
  document.querySelector('#quick [data-nav=menu]').click()
  const click=name=>{
   const b=[...document.querySelectorAll('#body button')].find(el=>el.textContent.includes(name))
   if(!b)throw Error('Fehlende Aktion '+name)
   b.click()
  }
  click('Erinnerungen')
  click('+ Erinnerung')
  document.querySelector('#body [name=title]').value='Mein Inselbild'
  click('Eintrag speichern')
  click('In Galerie zeigen')
  click('Galerie öffnen')
 })
 assert.equal(JSON.parse(await read(p)).journal[0].exhibit,true)
 assert.match(await p.locator('#body').innerText(),/Mein Inselbild/)
 await snapshot(p,'gallery')
 await p.context().close()
 for(const zone of ['coast','tide','peak','storm','eldoria','mirror']){
  const area=await open(zone,zone==='coast'?390:720,zone==='coast'?800:460)
  const state=JSON.parse(await read(area))
  const exterior=['coast','peak','eldoria'].includes(zone)
  assert.equal(state.zone,exterior?'green':zone)
  assert.equal(state.version,5)
  if(exterior)assert.ok(state.hubs.includes(zone))
  await snapshot(area,zone)
  await area.context().close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
