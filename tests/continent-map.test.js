import test from 'node:test'
import assert from 'node:assert/strict'
import {continentPage,initNavigation,navigation} from '../src/continent-map.js'
import {chapterHubs} from '../src/world-hubs.js'
import {trials} from '../src/trials.js'
import {roadDistance,waterBlend} from '../src/world-atlas.js'

const state=()=>({zone:'green',wilds:{open:true,seed:86603},boss:true})
test('navigation retains known IDs, suspends in dungeons and respects the crystal gate',()=>{
 const s=state(),p={x:72,z:10}
 s.destination='constructor'
 initNavigation(s)
 assert.equal(s.destination,null)
 s.destination='coast'
 initNavigation(s)
 s.zone='temple'
 assert.equal(navigation(s,p),null)
 s.zone='green'
 s.wilds.open=false
 assert.deepEqual(navigation(s,p),['Kristalltor',95,10])
 assert.equal(s.destination,'coast')
 s.wilds.open=true
 assert.deepEqual(navigation(s,p),['Silver Coast',384,10])
 assert.equal(navigation(s,p,()=>false),null)
})

test('follow guided turns across every chapter and trial without wet shortcuts',()=>{
 const s=state(),p={x:0,z:12}
 s.journey={coast:{won:true},peak:{won:true},eldoria:{won:true}}
 const dry=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<48?
  !(Math.abs(x)>6&&Math.abs(x)<26&&z>8&&z<11.5):
  roadDistance(x,z)<3&&waterBlend(x,z,s.wilds.seed)>.2
 for(const end of [...chapterHubs,...trials,{id:'green',x:0,z:12}]){
  s.destination=end.id
  for(let i=0;i<1200;i++){
   const [label,x,z]=navigation(s,p,dry)
   if(label.includes('erreicht'))break
   const d=Math.max(1,Math.hypot(x-p.x,z-p.z))
   p.x+=(x-p.x)/d
   p.z+=(z-p.z)/d
   assert.ok(dry(p.x,p.z))
  }
  assert.ok(Math.hypot(end.x-p.x,end.z-p.z)<2,end.id)
 }
})

test('the map reads the live position and seed, and changes only the destination',()=>{
 const s=state(),p={x:40,z:12}
 let html,saves=0
 const actions={}
 const api={s,position:()=>p,panel:(_,body)=>html=body,go(){},save(){saves++},
  card:v=>v,nav:v=>v,row:(...a)=>a.join(''),btn:(label,fn)=>{actions[label]=fn;return label}}
 assert.equal(continentPage('atlas',null,api),false)
 assert.equal(continentPage('continent',null,api),true)
 assert.match(html,/X 40 \/ Z 12/)
 const first=html
 s.wilds.seed++
 continentPage('continent',null,api)
 assert.notEqual(html,first)
 actions['Silver Coast']()
 assert.equal(s.destination,'coast')
 assert.equal(saves,1)
 assert.deepEqual(p,{x:40,z:12})
 continentPage('continent',{zoom:1,focus:true},api)
 actions['Ziel löschen']()
 assert.equal(s.destination,null)
})
