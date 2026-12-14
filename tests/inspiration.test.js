import test from 'node:test'
import assert from 'node:assert/strict'
import {voyages, voyagePage, initVoyages} from '../src/voyages.js'
import {quests, suggest} from '../src/quests.js'

test('Etappenfunde bleiben nach Laden und Korrektur einmalig',()=>{
 assert.equal(new Set(voyages.map(v=>v.id)).size,10)
 for(const v of voyages){
  const actions=[]
  const api={s:{rpg:{materials:{ore:0,thread:0,herb:0,crystal:0}},receipts:{}},
   panel(){},go(){},save(){},esc:String,row:String,card:String,nav:()=>'',btn:(text,f)=>actions.push({text,f})}
  const press=index=>{
   api.s=JSON.parse(JSON.stringify(api.s))
   initVoyages(api.s.rpg)
   actions.length=0
   voyagePage(v.id,api)
   const action=(index==='undo'?actions.find(x=>x.text==='Letzte Wahl zurücknehmen'):actions[index])
   action.f()
  }
  assert.equal(v.steps.length,4)
  for(const step of v.steps){
   assert.equal(step.length,2)
   press(0)
   press('undo')
   press(1)
  }
  assert.deepEqual(api.s.rpg.materials,{ore:1,thread:1,herb:1,crystal:1})
  assert.deepEqual(api.s.rpg.routes[v.id],[1,1,1,1])
 }
})

test('Materialien müssen vollständig passen, Alternativen sind erlaubt',()=>{
 const q=quests.find(x=>x.id==='infinity-index')
 const options={...q,materials:'Papier, Bleistift oder Stift'}
 assert.deepEqual(suggest([q],{materials:'Computer'}),[])
 assert.deepEqual(suggest([q],{materials:'Computer, Editor'}),[q])
 assert.deepEqual(suggest([q],{place:'out'}),[])
 assert.deepEqual(suggest([options],{materials:'Papier, Stifte'}),[options])
 assert.deepEqual(suggest([options],{materials:'Papier, Klebestift'}),[])
 assert.deepEqual(suggest([options],{materials:'Papier, Sti'}),[])
})
