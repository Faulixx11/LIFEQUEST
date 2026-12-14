import test from 'node:test'
import assert from 'node:assert/strict'
import {initGrand,expedition,act,startRun,grandPage} from '../src/grand.js'
import {initJourney} from '../src/journey.js'
function setup(){
 const s={wilds:{seed:15},rpg:{experiences:0,essence:0,treasure:0,owned:[]},seals:[],xp:0,bestiary:[],boss:true}
 initJourney(s);s.journey.coast.won=s.journey.peak.won=true;initGrand(s);assert.ok(startRun(s));return s
}
const answer=(r,map)=>{const a=map[r.at];return(a.rune+r.phase*a.step+(['puzzle','relic'].includes(a.kind)?2*a.step:2))%3}
function approach(s){
 const r=s.grand.run,map=expedition(r.seed)
 for(const i of [21,22,23,24,19]){
  const prior=r.at;assert.ok(act(s,i))
  if(!r.seen.includes(i))return {r,map,prior}
 }
 assert.fail('Expected a pending room')
}
function gate(s){
 const r=s.grand.run,map=expedition(r.seed)
 for(const i of [21,22,23,24,19,18,17,16,15,10,11,12,13,14,9,8,7,6,5,0,1,2,3,4]){
  assert.ok(act(s,i))
  if(i===4)break
  if(!r.seen.includes(i))assert.ok(act(s,answer(r,map)))
 }
 return {r,map}
}
test('An optional retreat preserves the explored route and light, including reload',()=>{
 const s=setup(),{r,prior}=approach(s)
 const before=structuredClone(r),from=r.at
 assert.equal(act(s,{retreat:4}),false)
 assert.equal(act(s,{retreat:prior}),'retreat')
 assert.equal(r.at,prior);assert.equal(r.light,before.light);assert.deepEqual(r.seen,before.seen)
 assert.equal(act(s,{retreat:prior}),false)
 initGrand(structuredClone(s))
 assert.ok(act(s,from));assert.equal(r.at,from)
 assert.equal(r.light,before.light)
})
test('Gate retreat resets only the current trial; returning completes exactly once',()=>{
 const s=setup(),{r,map}=gate(s)
 assert.ok(act(s,answer(r,map)));assert.equal(r.phase,1)
 assert.equal(act(s,{retreat:3}),'retreat');assert.equal(r.phase,0)
 initGrand(structuredClone(s))
 assert.ok(act(s,4))
 for(let i=0;i<2;i++)assert.ok(act(s,answer(r,map)))
 assert.equal(act(s,answer(r,map)),'win')
 assert.equal(s.grand.run,null);assert.equal(s.grand.completed,1);assert.equal(s.grand.mastered,1)
 assert.equal(s.xp,35);assert.equal(s.rpg.treasure,20)
 assert.equal(act(s,0),false)
})
test('Impossible disconnected or prematurely unlocked saved routes are rejected',()=>{
 const s=setup()
 for(const run of [
  {...s.grand.run,seen:[20,0]},
  {...s.grand.run,at:0},
  {...s.grand.run,seen:[20,21,22,23,24,19,14,9],at:4},
 ]){
  const copy=structuredClone(s);copy.grand.run=run
  assert.throws(()=>initGrand(copy),/Expeditionsweg/)
 }
})
test('Completion rejects overflow atomically and can finish later',()=>{
 const s=setup(),{r,map}=gate(s)
 assert.ok(act(s,answer(r,map)));assert.ok(act(s,answer(r,map)))
 s.rpg.treasure=Number.MAX_SAFE_INTEGER
 const copy=structuredClone(s)
 assert.equal(act(s,answer(r,map)),false)
 assert.deepEqual(s,copy)
 s.rpg.treasure=0
 assert.equal(act(s,answer(r,map)),'win')
 assert.equal(s.rpg.treasure,20)
})
test('Stale UI callbacks do not charge twice; discard is confirmed and replay is free',()=>{
 const s=setup(),{r,map}=approach(s),seed=r.seed
 let actions=new Map(),route,saves=0
 const api={s,nav:()=>'',row:(...a)=>a.join(' '),card:String,panel(){},
  btn:(label,fn)=>{actions.set(label,fn);return label},save(){saves++},toast(){},go:(page,arg)=>{route={page,arg}}}
 grandPage('expeditions',null,api)
 const wrong=['Glut','Blatt','Wasser'][(answer(r,map)+1)%3]
 const old=actions.get(wrong),light=r.light
 old();old()
 assert.equal(r.light,light-1);assert.equal(saves,1)
 actions=new Map();grandPage('expeditions',null,api)
 actions.get('Runde verwerfen…')()
 assert.deepEqual(route,{page:'expeditions',arg:{confirmDiscard:true}})
 assert.equal(s.grand.run,r)
 actions=new Map();grandPage('expeditions',route.arg,api)
 actions.get('Weiterspielen')();assert.equal(s.grand.run,r)
 actions=new Map();grandPage('expeditions',{confirmDiscard:true},api)
 const discard=actions.get('Runde verwerfen');discard();discard()
 assert.equal(s.grand.run,null);assert.equal(s.grand.completed,0);assert.equal(s.xp,0);assert.equal(saves,2)
 assert.ok(startRun(s));assert.equal(s.grand.run.seed,seed)
})
