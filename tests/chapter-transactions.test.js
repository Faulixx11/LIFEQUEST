import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,eldoriaChapter,initJourney,canEnter,completeChapter,journeyPage} from '../src/journey.js'
function fresh(){
 const s={zone:'green',boss:true,xp:0,rpg:{experiences:0,essence:0,treasure:0,owned:[],materials:{crystal:0}}}
 initJourney(s);return s
}
function ready(s,c){
 for(const prev of chapters.slice(0,chapters.indexOf(c)))s.journey[prev.id].won=true
 Object.assign(s.journey[c.id],{met:true,key:true,solved:[...c.order]})
 s.zone=c.dungeon
}
test('Unregistered, missing and out-of-order chapters do not enter or pay out',()=>{
 const s=fresh(),coast=chapters[0],peak=chapters[1]
 assert.equal(canEnter(s,undefined),false)
 assert.equal(completeChapter(s,undefined),false)
 if(!chapters.includes(eldoriaChapter)){
  assert.equal(canEnter(s,eldoriaChapter),false)
  assert.equal(completeChapter(s,eldoriaChapter),false)
 }
 Object.assign(s.journey.peak,{met:true,key:true,solved:[...peak.order]})
 assert.equal(canEnter(s,peak),false)
 assert.equal(completeChapter(s,peak),false)
 s.journey.coast.won=true
 assert.equal(canEnter(s,peak),true)
 delete s.journey.peak
 assert.equal(canEnter(s,peak),false)
 assert.equal(completeChapter(s,peak),false)
 assert.equal(canEnter({boss:true},coast),false)
})
test('Completion validates all balances and exact seal order before writing anything',()=>{
 const inserted=!chapters.includes(eldoriaChapter);if(inserted)chapters.push(eldoriaChapter)
 try{
  for(const c of chapters){
   const s=fresh();ready(s,c)
   s.journey[c.id].solved=[...c.order].reverse()
   let before=structuredClone(s)
   assert.equal(completeChapter(s,c),false);assert.deepEqual(s,before)
   s.journey[c.id].solved=[...c.order]
   for(const [obj,k] of [[s,'xp'],[s.rpg,'essence'],[s.rpg,'treasure']]){
    obj[k]=Number.MAX_SAFE_INTEGER;before=structuredClone(s)
    assert.equal(completeChapter(s,c),false);assert.deepEqual(s,before)
    obj[k]=0
   }
   s.rpg.owned.push(c.reward)
   assert.equal(completeChapter(s,c),true)
   assert.deepEqual([s.xp,s.rpg.essence,s.rpg.treasure],[60,15,25])
   assert.equal(s.rpg.owned.filter(i=>i===c.reward).length,1)
   initJourney(s);before=structuredClone(s)
   assert.equal(completeChapter(s,c),false);assert.deepEqual(s,before)
  }
 }finally{if(inserted)chapters.pop()}
})
test('A malformed later chapter never partially replaces an existing save',()=>{
 const s=fresh();s.zone='coast';s.journey.coast.sites.push(0)
 const original=s.journey,sites=original.coast.sites,solved=original.coast.solved
 original.peak.solved=[0]
 const before=structuredClone(s)
 assert.throws(()=>initJourney(s),/Kampagnenstand/)
 assert.equal(s.journey,original);assert.deepEqual(s,before)
 original.peak.solved=[]
 initJourney(s)
 assert.notEqual(s.journey,original);assert.notEqual(s.journey.coast.sites,sites)
 assert.notEqual(s.journey.coast.solved,solved)
 assert.deepEqual(s.journey.coast.sites,[0])
})
function ui(s){
 let buttons=new Map(),output='',saves=0,travels=[]
 const travel=(z,x,v)=>{travels.push([z,x,v]);s.zone=z}
 const api={s,btn:(label,fn)=>{buttons.set(label,fn);return label},card:String,row:(...a)=>a.join(' '),
  nav:label=>label,panel:(title,body)=>{output=title+' '+body},save(){saves++},toast(){},close(){},go(){}}
 return {render(page,arg){buttons=new Map();return journeyPage(page,arg,api,travel)},get buttons(){return buttons},
  get saves(){return saves},get output(){return output},travels}
}
test('Regional NPC and gate callbacks recheck location, chapter reference and unlocks',()=>{
 const s=fresh(),u=ui(s)
 s.zone='peak';assert.equal(u.render('chapterNPC'),true)
 assert.match(u.output,/frei erkundbar/);assert.equal(u.buttons.has('Auftrag annehmen'),false);assert.equal(u.saves,0)
 s.zone='coast';assert.ok(u.render('chapterNPC'))
 const accept=u.buttons.get('Auftrag annehmen')
 accept();accept();assert.equal(u.saves,1)
 s.journey.coast.sites=[0,1]
 assert.ok(u.render('chapterPortal'))
 const enter=u.buttons.get('Versunkene Hallen betreten')
 s.zone='green';enter();assert.equal(u.travels.length,0);assert.equal(s.journey.coast.key,false)
 s.zone='coast';s.journey.coast.sites=[]
 enter();assert.equal(u.travels.length,0)
 s.journey.coast.sites=[0,1];u.render('chapterPortal')
 u.buttons.get('Versunkene Hallen betreten')()
 assert.deepEqual(u.travels,[['tide',0,15]])
 assert.equal(s.journey.coast.key,true)
 assert.equal(u.render('chapterNPC'),false)
 assert.equal(u.render('chapterSeal',99),false)
})
test('Chapter secrets are atomic and visibly one-time; locked travel buttons cannot be reused',()=>{
 const s=fresh(),c=chapters[0],u=ui(s);ready(s,c)
 s.rpg.materials.crystal=Number.MAX_SAFE_INTEGER
 const before=structuredClone(s)
 assert.ok(u.render('chapterSecret'));assert.match(u.output,/nichts verändert/)
 assert.deepEqual(s,before);assert.equal(u.saves,0)
 s.rpg.materials.crystal=0
 u.render('chapterSecret');assert.equal(s.rpg.materials.crystal,3);assert.equal(u.saves,1)
 u.render('chapterSecret');assert.match(u.output,/bereits geborgen/)
 assert.equal(s.rpg.materials.crystal,3);assert.equal(u.saves,1)
 s.journey.coast.won=true;s.hubs=['peak'];s.wilds={open:true};u.render('regions')
 assert.ok(u.buttons.has('Reisen · Stormpeak'))
 const travel=u.buttons.get('Reisen · Stormpeak')
 s.journey.coast.won=false;travel()
 assert.equal(u.travels.length,0)
})
