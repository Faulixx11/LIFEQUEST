import test from 'node:test'
import assert from 'node:assert/strict'
import {allVoyages, voyages, voyagePage, initVoyages} from '../src/voyages.js'
import {longJourneys} from '../src/inspiration.js'
import {categories} from '../src/quests.js'

test('Eight extended campaigns offer voluntary alternative stages',()=>{
 assert.equal(longJourneys.length,8)
 assert.equal(allVoyages.length,18)
 assert.equal(new Set(allVoyages.map(v=>v.id)).size,18)
 assert.deepEqual(allVoyages.slice(0,10),voyages)
 for(const v of longJourneys){
  assert.ok(categories.includes(v.cat))
  assert.ok(v.story.length>100)
  assert.ok(v.steps.length>=6&&v.steps.length<=12)
  for(const a of v.steps) assert.ok(a.length===2&&a[0]!==a[1]&&a.every(x=>x.length>=3&&x.length<=180))
 }
})
test('Every extended route survives reload, permits undo and has bounded one-time rewards',()=>{
 for(const v of longJourneys){
  for(const path of [0,1]){
   let actions=[],awardCount=0
   const api={
    s:{rpg:{materials:{ore:0,thread:0,herb:0,crystal:0}},receipts:{}},
    panel(){},go(){},save(){},esc:String,row:String,card:String,nav:()=>'',btn:(text,f)=>{actions.push({text,f});return ''},
    award(q){if(api.s.receipts[q.id])return false;awardCount++;api.s.receipts[q.id]=true;assert.equal(q.points,75);assert.equal(q.repeat,false);return true}
   }
   function render(){api.s=JSON.parse(JSON.stringify(api.s));initVoyages(api.s.rpg);actions=[];voyagePage(v.id,api)}
   for(let i=0;i<v.steps.length;i++){
    render()
    const first=actions.filter(a=>a.text==='Diese Etappe bestätigen')[path].f
    first();first()
    assert.equal(api.s.rpg.routes[v.id].length,i+1)
    render();actions.find(a=>a.text==='Letzte Wahl zurücknehmen').f()
    render();actions.filter(a=>a.text==='Diese Etappe bestätigen')[path].f()
   }
   assert.deepEqual(api.s.rpg.routes[v.id],Array(v.steps.length).fill(path))
   assert.deepEqual(api.s.rpg.materials,{ore:1,thread:1,herb:1,crystal:1})
   assert.equal(api.s.rpg.stageRewards[v.id],15)
   render()
   const finish=actions.find(a=>a.text==='Kampagne abschließen · 75 XP').f
   finish();finish();render()
   assert.equal(awardCount,1)
   assert.ok(!actions.some(a=>a.text==='Letzte Wahl zurücknehmen'))
  }
 }
})
test('Campaign list exposes new content using the existing daily route',()=>{
 const links=[],rpg={}
 initVoyages(rpg)
 voyagePage('list',{s:{rpg,receipts:{}},panel(){},row:()=>'',card:x=>x,esc:String,nav:(label,page,arg)=>{if(arg?.voyage)links.push(arg.voyage);return ''}})
 for(const v of longJourneys)assert.ok(links.includes(v.id))
})
