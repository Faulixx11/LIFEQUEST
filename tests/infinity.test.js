import {test} from 'node:test'
import assert from 'node:assert/strict'
import {progress} from '../src/archive.js'
import {houses,reputation} from '../src/guilds.js'
import {quests,categories} from '../src/quests.js'
import {initRpg,grant,dailyTemplates} from '../src/reality.js'
import {recordActivity} from '../src/activity.js'

test('Alle alten Level bleiben erhalten, jede Schwelle schaltet genau ein Level frei',()=>{
 let previous=1
 for(let xp=0;xp<=24000;xp++){
  const {level,percent,remaining}=progress(xp)
  assert.ok(level>=Math.min(100,1+Math.floor(xp/100)))
  assert.ok(level===previous||level===previous+1)
  assert.ok(percent>=0&&percent<=100)
  assert.equal(remaining===0,level===150)
  previous=level
 }
})

test('Katalog hat eindeutige IDs und überprüfbare Ziele',()=>{
 assert.equal(new Set(quests.map(q=>q.id)).size,quests.length)
 for(const q of quests){
  assert.ok(categories.includes(q.cat))
  assert.ok(q.goal&&q.desc&&q.title&&q.min>0,q.id)
 }
})

test('Gilden respektieren eigene Zuordnung und zählen nur belohnte Aktivitäten',()=>{
 const entries=[{cat:'Lernen',xp:20},{cat:'Lernen',xp:30,guild:'Werkbund'},{cat:'Lernen',xp:0}]
 assert.equal(reputation(entries,houses[0]).count,1)
 assert.equal(reputation(entries,houses[3]).count,1)
 assert.equal(reputation(entries,houses[0]).rank,1)
})

test('Spielprofile über 30 Tage mit drei Bossen, drei Schreinen und drei Kreaturenarten',()=>{
 for(const id of ['study','art','school']){
  const s={history:[],xp:0,coins:75,wood:4,stone:2,skills:{},receipts:{}}
  initRpg(s)
  const q=dailyTemplates(s).find(t=>t.id==='routine-'+id)
  for(let i=1;i<=30;i++){
   const on='2025-06-'+String(i).padStart(2,'0')
   const result=recordActivity(s,q,{on,uid:'profile-'+i},grant)
   assert.equal(result.entry.xp,q.points)
  }
  const virtual=50+2*60+3*10+3*5
  assert.equal(s.xp,30*q.points)
  assert.equal(s.rpg.key,true)
  console.log(id,s.xp,'XP +',virtual,'virtuell',Math.round(100*s.xp/(s.xp+virtual))+'% real')
 }
})
