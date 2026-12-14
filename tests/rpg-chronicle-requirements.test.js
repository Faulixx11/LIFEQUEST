import test from 'node:test'
import assert from 'node:assert/strict'
import {progress,LEVEL_CAP} from '../src/archive.js'
import {initRpg} from '../src/reality.js'
import {economyPage,transact} from '../src/economy.js'
import {chronicleChests} from '../src/rpg-content.js'

function fresh(){
 const s={history:[],xp:0,coins:75,wood:4,stone:2,skills:{},receipts:{},zone:'green'}
 initRpg(s)
 return s
}
const thresholds=[0,0]
for(let level=1;level<LEVEL_CAP;level++){
 const xp=thresholds[level],p=progress(xp)
 assert.equal(p.level,level)
 assert.equal(p.percent,0)
 thresholds[level+1]=xp+p.remaining
}

test('Chronik zeigt nur die fehlenden Freischaltbedingungen',()=>{
 const s=fresh(),[id,level,points,name]=chronicleChests[0]
 let cards=[]
 const api={s,nav:label=>label,btn:label=>label,row:(...a)=>a.join(''),card:html=>html,panel:(_,html)=>{cards.push(html)}}
 const render=()=>{
  cards=[]
  assert.ok(economyPage('chronicle',null,api))
  const html=cards.join('')
  return html.slice(html.indexOf('<h4>'+name+'</h4>'),html.indexOf('<h4>'+chronicleChests[1][3]+'</h4>'))
 }
 s.xp=thresholds[level-1];s.rpg.treasure=points-1
 assert.match(render(),/Noch erforderlich: 1 Stufe · 1 Schatzpunkt/)
 s.xp=thresholds[level]
 assert.match(render(),/Noch erforderlich: 1 Schatzpunkt/)
 assert.doesNotMatch(render(),/Noch erforderlich: 1 Stufe/)
 s.xp=thresholds[level]-1;s.rpg.treasure=points
 assert.match(render(),/Noch erforderlich: 1 Stufe</)
 s.xp=thresholds[level]
 assert.match(render(),/Garantierte Beute erhalten/)
 assert.ok(transact(s,'chronicle',id))
 assert.match(render(),/✓ Erhalten/)
 assert.doesNotMatch(render(),/Garantierte Beute erhalten/)
})

test('Jede Chroniktruhe prüft beide exakten Schwellen atomar',()=>{
 for(const [id,level,points,,item,bonus] of chronicleChests){
  const s=fresh()
  s.xp=thresholds[level]-1;s.rpg.treasure=points
  assert.equal(progress(s.xp).level,level-1)
  let before=structuredClone(s)
  assert.equal(transact(s,'chronicle',id),false)
  assert.deepEqual(s,before)
  s.xp++;s.rpg.treasure--
  assert.equal(progress(s.xp).level,level)
  before=structuredClone(s)
  assert.equal(transact(s,'chronicle',id),false)
  assert.deepEqual(s,before)
  s.rpg.treasure++
  const key=Object.keys(bonus)[0]
  const bag=Object.hasOwn(s.pack,key)?s.pack:key==='essence'?s.rpg:s.rpg.materials
  const previous=bag[key]
  bag[key]=Number.MAX_SAFE_INTEGER
  before=structuredClone(s)
  assert.equal(transact(s,'chronicle',id),false)
  assert.deepEqual(s,before)
  bag[key]=previous
  assert.ok(transact(s,'chronicle',id))
  assert.equal(s.rpg.treasure,points)
  assert.ok(s.rpg.owned.includes(item))
  assert.equal(bag[key],previous+bonus[key])
  const restored=JSON.parse(JSON.stringify(s));initRpg(restored)
  before=structuredClone(restored)
  assert.equal(transact(restored,'chronicle',id),false)
  assert.deepEqual(restored,before)
 }
})
