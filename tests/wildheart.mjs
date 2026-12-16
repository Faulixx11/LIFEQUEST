import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const dir=process.env.SCREENS||'test-results',url=process.env.GAME_URL||'http://127.0.0.1:4187/'
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
const errors=[]
await mkdir(dir,{recursive:true})
async function read(p){
 return p.evaluate(async()=>{
  const db=await new Promise(ok=>{const r=indexedDB.open('lifequest-infinity');r.onsuccess=()=>ok(r.result)})
  const raw=await new Promise(ok=>{const r=db.transaction('saves').objectStore('saves').get('current');r.onsuccess=()=>ok(r.result.raw)})
  db.close()
  return JSON.parse(raw)
 })
}
async function open(s,mobile=false){
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:768},hasTouch:true})
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(/(GL_INVALID|WebGLProgram: Shader Error)/.test(m.text()))errors.push(m.text())})
 await p.addInitScript(s=>{
  if(s)localStorage.setItem('lifequest-v1',JSON.stringify(s))
  // Retain two real frames per canvas on CPU-only Chromium, keep simulation ticking.
  const draws=new WeakMap(),request=window.requestAnimationFrame.bind(window)
  let seq=0,sceneSeq=0,frozen=null
  window.requestAnimationFrame=cb=>request(t=>{
   if(frozen===cb&&!window.advance){window.requestAnimationFrame(cb);return}
   seq++
   cb(t)
   if(seq===sceneSeq)frozen=cb
  })
  for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   const fn=WebGL2RenderingContext.prototype[name]
   WebGL2RenderingContext.prototype[name]=function(...args){
    if(this.canvas.id==='scene'){
     let counter=draws.get(this)
     if(!counter){counter={n:0,last:-1};draws.set(this,counter)}
     if(counter.last!==seq){counter.last=seq;counter.n++}
     if(counter.n===2)sceneSeq=seq
     if(counter.n>2)return
    }
    return fn.apply(this,args)
   }
  }
 },s)
 await p.goto(url,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>document.querySelector('#objective')?.textContent.length)
 return p
}
try{
 const p=await open(null)
 await p.screenshot({path:dir+'/wild-village.png'})
 await p.evaluate(()=>{window.advance=true})
 await p.locator('[data-nav=capture]').waitFor()
 const data=await read(p)
 data.fauna.observed=[]
 console.log('Feldbegegnung',await p.locator('#near').textContent())
 await p.keyboard.press('g')
 await p.locator('#pulseBar').waitFor()
 await p.screenshot({path:dir+'/wild-catch.png'})
 // Deterministic phase selection on the real Web Animations timeline.
 for(const centre of [.67,.31]){
  await p.locator('#pulseBar i').evaluate((el,n)=>{const a=el.getAnimations()[0];a.pause();a.currentTime=n*a.effect.getTiming().duration},centre)
  await p.getByRole('button',{name:'Band knüpfen'}).tap()
 }
 await p.getByRole('button',{name:'Gemeinsam weiterziehen'}).tap()
 await p.waitForTimeout(300)
 const caught=await read(p)
 assert.equal(caught.rpg.pet,'aether_seedhog')
 assert.deepEqual(caught.wildheart.caught,['seedhog'])
 assert.deepEqual(caught.bestiary,[])
 await p.reload({waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>document.querySelector('#objective')?.textContent.length)
 assert.deepEqual((await read(p)).fauna.bonds.seedhog,{level:1,xp:0})
 await p.close()
 console.log('Fang, aktives Team und Laden OK')
 data.met=true;data.campPosition={x:3.72,z:6.25}
 const phone=await open(data,true)
 await phone.screenshot({path:dir+'/wild-touch.png'})
 await phone.locator('#near [data-nav=interact]').tap()
 await phone.getByRole('button',{name:'Staffel starten'}).waitFor()
 await phone.screenshot({path:dir+'/wild-league.png'})
 await phone.getByRole('button',{name:'Staffel starten'}).tap()
 await phone.evaluate(()=>{window.advance=true})
 await phone.waitForFunction(()=>document.querySelector('#objective')?.textContent.includes('Staffel 1/2'))
 await phone.close()
 console.log('Touch und Ligastart OK')
 data.time='Nacht';data.campPosition={x:0,z:12}
 const night=await open(data)
 await night.screenshot({path:dir+'/wild-night.png'})
 await night.close()
 assert.deepEqual(errors,[])
}finally{await b.close()}
