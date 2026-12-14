import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {eldoriaChapter as c,chapters,initJourney,chapterAt,canEnter,journeyPage,completeChapter} from '../src/journey.js'
import {mirrorSealState} from '../src/seal-puzzle.js'
import {temple} from '../src/temple.js'
import {pathFor} from '../src/grand.js'

function solution(stage){
 const queue=[[0,[]]],seen=new Set([0])
 while(queue.length){
  const [value,path]=queue.shift(),state=mirrorSealState(stage,value)
  if(state.ready)return path
  for(const {label,next} of state.moves)if(!seen.has(next)){seen.add(next);queue.push([next,[...path,label]])}
 }
 assert.fail('Unlösbares Siegel '+stage)
}
test('Mirror seals have exactly one solution and every state can reach it',()=>{
 for(let stage=0;stage<3;stage++){
  assert.equal(Array.from({length:8},(_,v)=>mirrorSealState(stage,v)).filter(s=>s.ready).length,1)
  for(let start=0;start<8;start++){
   const queue=[start],seen=new Set(queue)
   while(queue.length){const value=queue.shift();for(const {next} of mirrorSealState(stage,value).moves)if(!seen.has(next)){seen.add(next);queue.push(next)}}
   assert.ok([...seen].some(v=>mirrorSealState(stage,v).ready),stage+':'+start)
  }
  assert.ok(solution(stage).length>=2)
 }
 assert.equal(mirrorSealState(3,0),null)
 assert.equal(mirrorSealState(0,8),null)
})
test('Mirror temple preserves interaction positions and an open, traversable corridor',()=>{
 for(const low of [false,true]){
  const scene=new T.Scene(),walls=[],solved=[]
  const map=temple({scene,block:(x,z,w,d=w)=>walls.push([x,z,w,d]),s:{seals:[]},chapter:c,low,solved})
  const safe=(x,z)=>map.inside(x,z)&&!walls.some(([a,b,w,d])=>Math.abs(a-x)<w+.24&&Math.abs(b-z)<d+.24)
  for(const [x,z] of [[0,15],[0,17],[-5,11],[0,6],[5,11],[13,10],[3.4,6.8],[-4,5],[0,-17]])assert.ok(safe(x,z),x+','+z)
  for(let z=17;z>=-24;z-=.25)assert.ok(safe(0,z),'central corridor '+z)
  for(let x=0;x<=13;x+=.25)assert.ok(safe(x,10),'archive corridor '+x)
  map.update(2,.05);solved.push(...c.order);map.update(3,2)
  assert.ok(scene.children.length>0)
  assert.equal(map.inside(20,0),false)
 }
})
test('Eldoria contract: virtual and real unlock routes, puzzle state and one-time reward on reload',()=>{
 // Exercise the real journey engine with a temporary registry. Production stays unregistered until dependent PRs land.
 const inserted=!chapters.includes(c)
 if(inserted)chapters.push(c)
 try{
  const fresh=()=>({zone:'green',boss:true,xp:0,seals:[],wilds:{fragment:true,open:true},rpg:{key:true,experiences:0,owned:[],essence:0,treasure:0,materials:{crystal:0}}})
  let s=fresh();initJourney(s)
  assert.equal(chapterAt('mirror'),c)
  s.journey.coast.won=true
  s.journey.eldoria.met=true
  s.rpg.experiences=99
  assert.equal(canEnter(s,c),false)
  s.journey.peak.won=true
  assert.equal(canEnter(s,c),true)
  s.rpg.experiences=0;s.zone=c.id
  s.journey.eldoria.met=false
  const buttons=new Map()
  const api={s,panel(){},card:x=>x,row:()=>'',nav:()=>'',btn:(label,fn)=>{buttons.set(label,fn);return ''},save(){},toast(){},close(){},go:(page,arg)=>show(page,arg)}
  const show=(page,arg)=>{buttons.clear();return journeyPage(page,arg,api,z=>{s.zone=z})}
  show('chapterNPC');buttons.get('Auftrag annehmen')()
  assert.equal(canEnter(s,c),false)
  show('landmark',0);show('landmark',1)
  assert.equal(canEnter(s,c),true)
  show('chapterPortal');buttons.get(c.hall+' betreten')()
  assert.equal(s.zone,c.dungeon)
  assert.equal(completeChapter(s,c),false)
  for(const [stage,i] of c.order.entries()){
   show('chapterSeal',i)
   for(const move of solution(stage)){
    buttons.get(move)()
    const reload=structuredClone(s);initJourney(reload)
    assert.equal(reload.journey.eldoria.setting,s.journey.eldoria.setting)
   }
   const confirm=buttons.get('Siegel erwecken');assert.ok(confirm);confirm();confirm()
  }
  assert.deepEqual(s.journey.eldoria.solved,c.order)
  assert.ok(completeChapter(s,c))
  s=structuredClone(s);initJourney(s)
  assert.equal(completeChapter(s,c),false)
  assert.equal(s.xp,60);assert.equal(s.rpg.essence,15);assert.equal(s.rpg.treasure,25)
  assert.deepEqual(s.rpg.owned,[c.reward])
  assert.equal(pathFor(s).at(-1).title,'IV · '+c.title)
  assert.ok(pathFor(s).at(-1).done)
 } finally {if(inserted)chapters.pop()}
})
