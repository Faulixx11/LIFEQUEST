import test from 'node:test'
import assert from 'node:assert/strict'
import {maps,normalizeResearch,researchMove} from '../src/chapter-research.js'
import {chapters,eldoriaChapter,initJourney,journeyPage} from '../src/journey.js'
function solution(m){
 const queue=[[m.start]], seen=new Set()
 while(queue.length){
  const path=queue.shift(),at=path.at(-1),key=path.join(',')
  if(seen.has(key))continue
  seen.add(key)
  if(at===m.goal){if(path.includes(m.via))return path;continue}
  for(let i=0;i<25;i++)if(Math.abs(i%5-at%5)+Math.abs(Math.floor(i/5)-Math.floor(at/5))===1&&!m.blocked.includes(i)&&!path.includes(i)&&(i!==m.goal||path.includes(m.via)))queue.push([...path,i])
 }
 assert.fail('No route to '+m.title)
}
function fresh(id){
 const s={zone:id,boss:true,xp:0,rpg:{experiences:0,essence:0,treasure:0,owned:[],materials:{crystal:0}}}
 initJourney(s);s.journey.coast.won=true;s.journey.peak.won=true;initJourney(s);s.zone=id;return s
}
test('three cartography maps are solvable, enforce NPC/region, persist path and pay once',()=>{
 const inserted=!chapters.includes(eldoriaChapter);if(inserted)chapters.push(eldoriaChapter)
 try{
  for(const [id,m] of Object.entries(maps)){
   let s=fresh(id);const path=solution(m)
   assert.ok(path.includes(m.via));assert.equal(researchMove(s,id,path[1]),false)
   s.journey[id].met=true
   assert.equal(researchMove(s,id,99),false)
   assert.ok(researchMove(s,id,path[1]));assert.ok(researchMove(s,id,'back'));assert.ok(researchMove(s,id,path[1]));assert.ok(researchMove(s,id,'reset'))
   for(const [index,move] of path.slice(1).entries()){
    assert.equal(researchMove(s,id,move),index===path.length-2?'win':true)
    s=JSON.parse(JSON.stringify(s));initJourney(s)
   }
   assert.equal(s.xp,m.reward.xp);assert.equal(s.rpg.treasure,m.reward.treasure);assert.equal(s.rpg.essence,m.reward.essence);assert.equal(s.rpg.materials.crystal,m.reward.crystal)
   assert.ok(s.journey[id].research.done);assert.equal(researchMove(s,id,'reset'),false);assert.equal(researchMove(s,id,m.goal),false)
   assert.equal(s.rpg.experiences,0)
  }
 }finally{if(inserted)chapters.pop()}
})
test('invalid research data and overflow cannot award or alter progress',()=>{
 const s=fresh('coast'),m=maps.coast,path=solution(m)
 assert.throws(()=>normalizeResearch('coast',{path:[m.start,m.goal],done:true}))
 s.journey.coast.met=true
 for(const move of path.slice(1,-1))assert.ok(researchMove(s,'coast',move))
 s.xp=Number.MAX_SAFE_INTEGER
 const copy=structuredClone(s);assert.equal(researchMove(s,'coast',m.goal),false);assert.deepEqual(s,copy)
 s.zone='peak';assert.equal(researchMove(s,'coast','reset'),false)
})
test('existing NPC menu links the working cartography page, with persistent interactive buttons',()=>{
 const s=fresh('coast');s.journey.coast.met=true;const buttons=[];let html=''
 const api={s,nav:label=>label,btn:(label,fn)=>{buttons.push([label,fn]);return label},row:(...a)=>a.join(''),card:a=>a,panel:(_,x)=>html=x,save(){},go(){},close(){},toast(){}}
 assert.ok(journeyPage('chapterNPC',null,api,()=>{}));assert.match(html,/Kartenforschung/)
 assert.ok(journeyPage('chapterResearch',null,api,()=>{}));assert.match(html,/Stele/);assert.match(html,/Karte neu beginnen/)
 const move=solution(maps.coast)[1];buttons.find(([label])=>label.includes('Feld '+(move+1)+'"'))[1]()
 assert.equal(s.journey.coast.research.path.at(-1),move)
 assert.equal(journeyPage('landmark',99,api,()=>{}),false)
})
