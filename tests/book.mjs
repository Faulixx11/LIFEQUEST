import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const dir=process.env.SCREENS||'test-results'
await mkdir(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1140,height:760},deviceScaleFactor:0.75})
 p.setDefaultTimeout(120000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:4187/',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>document.querySelector('#load').hidden)
 await p.evaluate(()=>document.querySelector('#quick [data-nav=menu]').click())
 await p.locator('#folio').waitFor()
 await p.screenshot({path:dir+'/book.png'})
 const links=await p.evaluate(()=>{
  const titles=[]
  const click=selector=>document.querySelector(selector).click()
  const labels=[...document.querySelectorAll('.leafLink')].map(e=>e.ariaLabel)
  for(const name of labels){
   if(name==='Foto')continue
   const item=[...document.querySelectorAll('.leafLink')].find(e=>e.ariaLabel===name)
   item.click()
   if(document.querySelector('#folio')||document.querySelector('#panel').hidden)throw Error('Fehlende Ansicht '+name)
   titles.push(document.querySelector('#title').textContent)
   if(name==='Weltatlas'){
    document.querySelectorAll('#body button').forEach(el=>{if(el.textContent.includes('Ostweg'))el.click()})
    if(!document.querySelector('#body').textContent.includes('Kristalltor'))throw Error('Ostweg fehlt')
   }
   click('#close')
   click('#quick [data-nav=menu]')
  }
  return titles
 })
 console.log(links.join(' · '))
 assert.ok(links.length>=25)
 await p.setViewportSize({width:390,height:800})
 await p.locator('#lookup').fill('Schmiede')
 assert.equal(await p.locator('.leafLink:visible').count(),1)
 await p.screenshot({path:dir+'/book-small.png'})
 assert.deepEqual(errors,[])
}finally{await b.close()}
