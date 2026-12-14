import test from 'node:test'
import assert from 'node:assert/strict'
import {initRpg,grant,dailyTemplates} from '../src/reality.js'
import {initJourney,completeChapter,chapters} from '../src/journey.js'
import {initGrand,startRun,expedition,act} from '../src/grand.js'
import {transact,initEconomy,economyPage} from '../src/economy.js'
import {recordActivity,removeActivity} from '../src/activity.js'
import {training,trainingCapacity,trainingStatus,trainingFlags,TRAINING_CAP} from '../src/rpg-training.js'
const fresh=()=>{const s={history:[],xp:0,coins:75,wood:4,stone:2,skills:{},receipts:{},zone:'green',wilds:{seed:15,visited:['green'],collected:[],fragment:false},seals:[],bestiary:[],boss:false};initRpg(s);initJourney(s);initGrand(s);return s}
function finishExpedition(s){
 assert.ok(startRun(s))
 const map=expedition(s.grand.run.seed)
 for(const i of [21,22,23,24,19,18,17,16,15,10,11,12,13,14,9,8,7,6,5,0,1,2,3,4]){
  assert.ok(act(s,i))
  const {kind,rune,step}=map[i]
  while(s.grand.run&&!s.grand.run.seen.includes(i)){
   const phase=s.grand.run.phase
   assert.notEqual(act(s,(rune+phase*step+(['puzzle','relic'].includes(kind)?2*step:2))%3),'miss')
  }
 }
 assert.equal(s.grand.run,null)
}
function earn(s){
 s.wilds.collected=['herb','chest'];s.wilds.fragment=true
 s.boss=true
 for(const c of chapters.filter(c=>['coast','peak'].includes(c.id))){
  Object.assign(s.journey[c.id],{met:true,key:true,sites:[0,1],solved:[...c.order]})
  assert.ok(completeChapter(s,c))
 }
 s.wilds.visited=['green','emerald','plains','crystal','shadow','moon','sun','frost']
 finishExpedition(s)
}
test('all virtual training milestones together provide exactly the existing 12-point budget',()=>{
 let s=fresh()
 assert.equal(Object.values(training).reduce((sum,t)=>sum+t[2],0),TRAINING_CAP)
 for(const id of Object.keys(training)){
  const copy=structuredClone(s);assert.equal(transact(s,'training',id),false);assert.deepEqual(s,copy)
 }
 earn(s)
 const xp=s.xp,essence=s.rpg.essence,treasure=s.rpg.treasure
 for(const id of Object.keys(training)){
  const n=trainingStatus(s,id).award
  const previous=s.rpg.points
  assert.ok(transact(s,'training',id),id);assert.equal(s.rpg.points,previous+n)
  s=JSON.parse(JSON.stringify(s));initRpg(s)
  const copy=structuredClone(s);assert.equal(transact(s,'training',id),false);assert.deepEqual(s,copy)
 }
 assert.equal(s.rpg.points,12);assert.equal(s.rpg.experiences,0);assert.equal(trainingCapacity(s),0)
 assert.deepEqual([s.xp,s.rpg.essence,s.rpg.treasure],[xp,essence,treasure])
})
test('real and virtual points share the cap including spent points and respec',()=>{
 const s=fresh();for(let i=0;i<22;i++)grant(s,{cat:'Lernen'})
 assert.equal(s.rpg.points,11)
 s.rpg.skills=['power','guard'];s.rpg.points-=2
 earn(s)
 assert.equal(trainingStatus(s,'elyr').award,1)
 assert.ok(transact(s,'training','elyr'));assert.equal(trainingCapacity(s),0)
 const copy=structuredClone(s);assert.equal(transact(s,'training','east'),false);assert.deepEqual(s,copy)
 for(let i=0;i<4;i++)grant(s,{cat:'Lernen'})
 assert.equal(s.rpg.points+s.rpg.skills.length,12)
 s.rpg.points+=s.rpg.skills.length;s.rpg.skills=[]
 assert.equal(trainingCapacity(s),0)
 assert.equal(transact(s,'training','atlas'),false)
})
test('duplicate landmarks, invalid expedition counters and invalid talent balances cannot grant points',()=>{
 const s=fresh();s.journey.coast.sites=[0,0]
 assert.equal(transact(s,'training','coast'),false)
 s.grand.completed=1;s.grand.mastered=2
 assert.equal(transact(s,'training','mastery'),false)
 s.grand.completed=-1
 assert.equal(transact(s,'training','expedition'),false)
 s.wilds.collected=['herb','chest']
 for(const value of [-1,NaN,1.5,Number.MAX_SAFE_INTEGER]){
  s.rpg.points=value;const before=structuredClone(s)
  assert.equal(transact(s,'training','east'),false);assert.deepEqual(s,before)
 }
})
test('activity undo cannot erase an independent earned talent claim; migration is additive',()=>{
 const s=fresh();s.wilds.collected=['herb','chest']
 for(const k of trainingFlags)delete s.artifacts[k]
 initEconomy(s);assert.ok(trainingFlags.every(k=>s.artifacts[k]===false))
 const q=dailyTemplates(s).find(q=>q.id==='routine-study')
 const entry=recordActivity(s,q,{uid:'training-undo',on:'2025-03-05'},grant).entry
 assert.ok(transact(s,'training','east'))
 assert.equal(removeActivity(s,entry,true),false)
 assert.equal(s.rpg.points,1);assert.equal(s.artifacts.training_east,true)
})
test('chronicle renders live talent capacity and button can claim only once',()=>{
 const s=fresh();s.wilds.collected=['herb','chest']
 let html='';const buttons=[]
 const api={s,nav:label=>label,btn:(label,fn)=>{buttons.push([label,fn]);return label},row:(...a)=>a.join(''),card:a=>a,panel:(_,x)=>html=x,save(){},go(){},toast(){}}
 assert.ok(economyPage('chronicle',null,api));assert.match(html,/12 weitere Punkte möglich/);assert.match(html,/Abenteuer-Ausbildung/)
 const fn=buttons.find(([label])=>label==='+1 Talentpunkte erhalten')[1]
 fn();fn();assert.equal(s.rpg.points,1)
})
