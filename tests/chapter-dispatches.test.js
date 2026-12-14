import test from 'node:test'
import assert from 'node:assert/strict'
import {chapters,eldoriaChapter,initJourney,journeyPage} from '../src/journey.js'
import {dispatches,normalizeDispatch,dispatchState,dispatchAction,dispatchLinks} from '../src/chapter-dispatches.js'
import {grandPage,initGrand} from '../src/grand.js'
function state(){
 const s={zone:'coast',boss:true,xp:100,wilds:{seed:15,fragment:true,open:true},seals:[0,2,1],rpg:{experiences:0,essence:0,treasure:0,owned:[],key:true}}
 initJourney(s);initGrand(s);return s
}
const load=s=>{const c=JSON.parse(JSON.stringify(s));initJourney(c);initGrand(c);return c}
test('Travel letters require the actual regional story and registered destination',()=>{
 const s=state()
 assert.equal(dispatchState(s,'coast'),null)
 assert.equal(dispatchAction(s,'coast','accept'),false)
 s.journey.coast.won=true
 assert.ok(dispatchState(s,'coast'))
 assert.equal(dispatchAction(s,'coast','accept'),false)
 s.journey.coast.met=true
 assert.equal(dispatchAction(s,'coast','accept'),true)
 assert.equal(dispatchAction(s,'coast','accept'),false)
 assert.equal(dispatchAction(s,'coast','deliver',0),false)
 assert.equal(dispatchAction(s,'coast','return'),false)
 s.zone='storm';s.journey.peak.met=true
 assert.equal(dispatchAction(s,'coast','deliver',0),false)
 s.zone='peak'
 assert.equal(dispatchAction(s,'coast','deliver',2),false)
 assert.ok(dispatchLinks(s,(label,page,arg)=>page+':'+arg.id).includes('chapterDispatch:coast'))
 if(!chapters.includes(eldoriaChapter))assert.equal(dispatchState(s,'peak'),null)
})
test('Both branches are durable, can be paused and cannot duplicate or change the completed reply',()=>{
 for(const choice of [0,1]){
  let s=state()
  s.journey.coast.won=s.journey.coast.met=true
  assert.ok(dispatchAction(s,'coast','accept'))
  s=load(s);s.zone='green'
  assert.equal(dispatchAction(s,'coast','deliver',choice),false)
  s.zone='peak'
  assert.equal(dispatchAction(s,'coast','deliver',choice),false)
  s.journey.peak.met=true
  assert.ok(dispatchAction(s,'coast','deliver',choice))
  s=load(s)
  assert.equal(dispatchState(s,'coast').reply,dispatches.coast.replies[choice])
  assert.equal(dispatchAction(s,'coast','deliver',1-choice),false)
  s.zone='coast'
  assert.equal(dispatchAction(s,'coast','return'),'complete')
  s=load(s)
  assert.equal(dispatchAction(s,'coast','return'),false)
  assert.deepEqual(s.journey.coast.dispatch,{stage:3,choice})
  assert.equal(s.xp,100);assert.equal(s.rpg.essence,0);assert.equal(s.rpg.treasure,0)
 }
})
test('Eldoria dispatches unlock only after the appropriate actual acts, including the return to coast',()=>{
 const inserted=!chapters.includes(eldoriaChapter)
 if(inserted)chapters.push(eldoriaChapter)
 try{
  let s=state();s.journey.coast.won=true;s.zone='peak';s.journey.peak.met=true
  assert.equal(dispatchState(s,'peak'),null)
  s.journey.peak.won=true
  assert.equal(dispatchAction(s,'peak','accept'),true)
  s=load(s);s.zone='eldoria';s.journey.eldoria.met=true
  assert.equal(dispatchAction(s,'peak','deliver',0),true)
  assert.equal(dispatchState(s,'eldoria'),null)
  s.zone='peak';assert.equal(dispatchAction(s,'peak','return'),'complete')
  s.journey.eldoria.won=true;s.zone='eldoria'
  assert.equal(dispatchAction(s,'eldoria','accept'),true)
  s.zone='coast';s.journey.coast.met=true
  assert.equal(dispatchAction(s,'eldoria','deliver',1),true)
  s.zone='eldoria';assert.equal(dispatchAction(s,'eldoria','return'),'complete')
  s=load(s)
  assert.deepEqual(s.journey.peak.dispatch,{stage:3,choice:0})
  assert.deepEqual(s.journey.eldoria.dispatch,{stage:3,choice:1})
 }finally{if(inserted)chapters.pop()}
})
test('Legacy state initializes safely; impossible letter states are rejected',()=>{
 assert.deepEqual(normalizeDispatch('coast',undefined),{stage:0,choice:null})
 for(const raw of [null,[],{stage:4},{stage:0,choice:1},{stage:2},{stage:3,choice:4}]){
  assert.throws(()=>normalizeDispatch('coast',raw),/Reisebrief/)
 }
 const s=state();s.journey.coast.dispatch={stage:3,choice:9}
 assert.throws(()=>initJourney(s),/Reisebrief/)
})
test('Existing NPC, regional map and grand journey links render the new story and guard stale buttons',()=>{
 const s=state();s.journey.coast.won=s.journey.coast.met=true
 let links=[],buttons=new Map(),output='',saves=0
 const api={s,nav:(label,page,arg)=>{links.push({label,page,arg});return label},btn:(label,fn)=>{buttons.set(label,fn);return label},
  card:String,row:(...x)=>x.join(' '),panel:(title,body)=>{output=title+' '+body},save(){saves++},go(){},close(){},toast(){}}
 assert.ok(journeyPage('chapterNPC',null,api,()=>{}))
 assert.ok(links.some(l=>l.page==='chapterDispatch'&&l.arg?.id==='coast'&&l.arg.npc===true))
 assert.ok(journeyPage('chapterDispatch','coast',api,()=>{}))
 assert.ok(!buttons.has('Brief mitnehmen'))
 assert.match(output,/Dies ist dein Journal/)
 assert.ok(journeyPage('chapterDispatch',{id:'coast',npc:true},api,()=>{}))
 const accept=buttons.get('Brief mitnehmen')
 accept();accept();assert.equal(saves,1)
 s.zone='peak';s.journey.peak.met=true;buttons.clear()
 journeyPage('chapterDispatch',{id:'coast',npc:true},api,()=>{})
 const deliver=buttons.get(dispatches.coast.replies[1].label)
 deliver();deliver();assert.equal(saves,2)
 s.zone='coast';buttons.clear()
 journeyPage('chapterDispatch',{id:'coast',npc:true},api,()=>{})
 buttons.get('Antwort überbringen')();assert.equal(saves,3)
 journeyPage('chapterDispatchJournal',null,api,()=>{})
 assert.match(output,/Abgeschlossen/)
 assert.match(output,/häufiger schreiben/)
 links=[];grandPage('grand',null,api)
 assert.ok(links.some(l=>l.page==='chapterDispatchJournal'))
})
