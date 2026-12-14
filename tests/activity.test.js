import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initRpg, grant, dailyTemplates} from '../src/reality.js'
import {recordActivity, canUndo, removeActivity, editActivity} from '../src/activity.js'
import {quests, suggest} from '../src/quests.js'
import {voyagePage, voyages, campaignSteps} from '../src/voyages.js'

function state(){
 const s={history:[],events:[],skills:{},receipts:{},xp:0,coins:75,wood:4,stone:2}
 initRpg(s)
 return s
}
const log=(s,id,uid,options={})=>recordActivity(s,dailyTemplates(s).find(q=>q.id==='routine-'+id),{on:'2025-03-30',uid,...options},grant)

test('Mehrere Buchungen, einmaliger Bonus und unveränderte Bilanz nach Ladung',()=>{
 const s=state()
 const first=log(s,'study','one',{minutes:22}).entry
 assert.equal(first.reward.gold,20)
 assert.equal(s.xp,25)
 assert.equal(editActivity(first,{minutes:10,note:'Übung',on:first.on}),true)
 assert.equal(log(s,'study','two').entry.xp,0)
 assert.ok(log(s,'study','two').error)
 const loaded=JSON.parse(JSON.stringify(s))
 initRpg(loaded)
 assert.equal(loaded.history[0].minutes,10)
 assert.equal(loaded.history[0].note,'Übung')
 assert.equal(loaded.rpg.experiences,1)
 assert.equal(loaded.rpg.counts['routine-study'],1)
 assert.equal(log(loaded,'study','three',{on:'2025-03-29'}).entry.xp,25)
 assert.equal(loaded.receipts['routine-study'],'2025-03-30')
})
test('Schultag und Einzelunterricht teilen Bonus, Eingaben werden geprüft',()=>{
 const s=state()
 assert.equal(log(s,'school','day').entry.xp,100)
 assert.equal(log(s,'lesson','hour').entry.xp,0)
 for(const on of ['2025-02-29','3000-02-28','gestern'])assert.ok(log(s,'art','bad',{on}).error)
 s.rpg.paused.push('routine-art')
 assert.ok(log(s,'art','paused').error)
 assert.equal(s.history.length,2)
})
test('Rückgängig betrifft nur unveränderte Bilanz, Löschen schützt ausgegebene Rohstoffe',()=>{
 const s=state()
 const first=log(s,'art','one').entry
 assert.ok(canUndo(s,first))
 assert.ok(removeActivity(s,first,true))
 assert.deepEqual(s,state())
 const next=log(s,'art','two').entry
 s.rpg.materials.ore--
 assert.equal(removeActivity(s,next,true),false)
 assert.ok(removeActivity(s,next,false))
 assert.equal(log(s,'art','three').entry.xp,0)
 assert.equal(s.rpg.materials.ore,0)
})
test('Wochenbonus in beiden Zeitrichtungen und ohne Einfluss der Dauer',()=>{
 const s=state()
 const routine={...dailyTemplates(s)[0],repeat:'weekly',id:'habit-test'}
 const add=(uid,on)=>recordActivity(s,routine,{uid,on,minutes:1},grant).entry
 assert.equal(add('one','2025-04-04').xp,100)
 assert.equal(add('two','2025-03-29').xp,0)
 assert.equal(add('three','2025-04-11').xp,100)
})
test('Feedback und Materialfilter wirken vor der Auswahl',()=>{
 const q=quests.find(q=>q.materials==='Papier, Stift')
 assert.equal(suggest([q],{feedback:{[q.id]:'later'}}).length,0)
 assert.equal(suggest([q],{tools:'none'}).length,0)
 assert.equal(suggest([q],{materials:'Papier'}).length,0)
 assert.deepEqual(suggest([q],{tools:'paper',materials:'Papier, Stift'}),[q])
})

test('Kampagnen behalten Wahlwege über das Laden und sperren doppelte Abschlüsse',()=>{
 assert.equal(campaignSteps('Einzelne Zeile'),null)
 assert.equal(campaignSteps('Ein guter Schritt | \nNoch ein Schritt'),null)
 assert.deepEqual(campaignSteps('Suchen | Finden\nSkizzieren'),[['Suchen','Finden'],['Skizzieren']])
 const actions=[]
 const v=voyages[1]
 const api={s:state(),esc:String,nav:()=>'',panel:()=>{},card:x=>x,row:x=>x,save:()=>{},go:()=>{},
  btn:(text,callback)=>{actions.push({text,callback});return ''},
  award:q=>{api.s.receipts[q.id]='2025-01-01';api.s.xp+=q.points;return true}}
 for(let i=0;i<4;i++){
  actions.length=0
  voyagePage(v.id,api)
  actions[i%2].callback()
  api.s=JSON.parse(JSON.stringify(api.s))
  initRpg(api.s)
 }
 assert.deepEqual(api.s.rpg.routes[v.id],[0,1,0,1])
 actions.length=0
 voyagePage(v.id,api)
 actions[0].callback()
 assert.equal(api.s.xp,75)
 actions.length=0
 voyagePage(v.id,api)
 assert.equal(actions.length,0)
})
