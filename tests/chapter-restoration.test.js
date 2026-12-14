import test from 'node:test'
import assert from 'node:assert/strict'
import {restorations,mosaic,normalizeRestoration,restoreAction} from '../src/chapter-restoration.js'
import {chapters,eldoriaChapter,initJourney,journeyPage} from '../src/journey.js'
function fresh(id){
 const s={zone:'green',boss:true,xp:0,rpg:{experiences:0,essence:0,treasure:0,owned:[],materials:{crystal:0}}}
 initJourney(s);s.journey.coast.won=true;s.journey.peak.won=true;s.zone=id;return s
}
test('three distinct archaeology boards restore via actual tile inputs, persist and pay once',()=>{
 const inserted=!chapters.includes(eldoriaChapter);if(inserted)chapters.push(eldoriaChapter)
 try{
  for(const [id,d] of Object.entries(restorations)){
   let s=fresh(id)
   assert.equal(restoreAction(s,id,'turn',0),false)
   s.journey[id].met=true;assert.equal(restoreAction(s,id,'turn',0),false)
   s.journey[id].sites=[0,1]
   const initial=mosaic(id,s.journey[id].restoration.turns)
   assert.ok(initial.aligned<24);assert.equal(initial.ready,false)
   assert.equal(restoreAction(s,id,'claim'),false);assert.equal(restoreAction(s,id,'turn',9),false)
   assert.ok(restoreAction(s,id,'turn',0));assert.ok(restoreAction(s,id,'reset'))
   for(let i=0;i<9;i++)while(s.journey[id].restoration.turns[i]!==0){
    assert.ok(restoreAction(s,id,'turn',i));s=JSON.parse(JSON.stringify(s));initJourney(s)
   }
   assert.equal(mosaic(id,s.journey[id].restoration.turns).aligned,24)
   assert.equal(restoreAction(s,id,'claim'),'win')
   assert.equal(s.xp,d.reward.xp);assert.equal(s.rpg.essence,d.reward.essence);assert.equal(s.rpg.treasure,d.reward.treasure);assert.equal(s.rpg.materials.crystal,d.reward.crystal)
   s=JSON.parse(JSON.stringify(s));initJourney(s)
   assert.equal(restoreAction(s,id,'claim'),false);assert.equal(restoreAction(s,id,'reset'),false)
   assert.equal(s.rpg.experiences,0)
  }
 }finally{if(inserted)chapters.pop()}
})
test('restoration validation, overflow and region guard',()=>{
 assert.throws(()=>normalizeRestoration('coast',{turns:[0],done:true}))
 assert.throws(()=>normalizeRestoration('coast',{turns:[...restorations.coast.initial],done:true}))
 const s=fresh('coast');Object.assign(s.journey.coast,{met:true,sites:[0,1],restoration:{turns:Array(9).fill(0),done:false}})
 s.xp=Number.MAX_SAFE_INTEGER
 const copy=structuredClone(s)
 assert.equal(restoreAction(s,'coast','claim'),false);assert.deepEqual(s,copy)
 s.zone='peak';assert.equal(restoreAction(s,'coast','turn',0),false)
})
test('NPC retains cartography and adds playable archaeology actions after exploration',()=>{
 const s=fresh('coast');Object.assign(s.journey.coast,{met:true,sites:[0,1]})
 const buttons=[];let html=''
 const api={s,nav:label=>label,btn:(label,fn)=>{buttons.push([label,fn]);return label},row:(...a)=>a.join(''),card:a=>a,panel:(_,x)=>html=x,save(){},go(){},close(){},toast(){}}
 assert.ok(journeyPage('chapterNPC',null,api,()=>{}));assert.match(html,/Kartografenauftrag/);assert.match(html,/Archäologie/)
 assert.ok(journeyPage('chapterRestoration',null,api,()=>{}));assert.match(html,/Kanten verbunden/);assert.match(html,/Platten zurücksetzen/)
 const turn=s.journey.coast.restoration.turns[0]
 buttons.find(([label])=>label.includes('Platte 1,'))[1]()
 assert.equal(s.journey.coast.restoration.turns[0],(turn+1)%4)
 assert.equal(journeyPage('landmark',99,api,()=>{}),false)
})
