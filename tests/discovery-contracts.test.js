import test from 'node:test'
import assert from 'node:assert/strict'
import {initRpg} from '../src/reality.js'
import {initEconomy,transact,economyPage} from '../src/economy.js'
import {discoveryContracts} from '../src/rpg-content.js'
const fresh=()=>{const s={history:[],xp:0,coins:75,wood:4,stone:2,skills:{},receipts:{},zone:'green',wilds:{collected:[],visited:['green'],fragment:false}};initRpg(s);return s}
const unlock=s=>{s.wilds.collected=['herb','chest'];s.wilds.fragment=true;s.journey=Object.fromEntries(['coast','peak','eldoria'].map(id=>[id,{sites:[0,1]}]));s.grand={completed:1}}
test('virtual discovery rewards are gated and claim once after reload without experiences',()=>{
 let s=fresh()
 for(const id of Object.keys(discoveryContracts)){const before=structuredClone(s);assert.equal(transact(s,'discovery',id),false);assert.deepEqual(s,before)}
 unlock(s)
 let xp=0,points=0
 for(const [id,[,,,x,p,loot]] of Object.entries(discoveryContracts)){
  assert.ok(transact(s,'discovery',id),id);xp+=x;points+=p
  assert.equal(s.xp,xp);assert.equal(s.rpg.treasure,points)
  s=JSON.parse(JSON.stringify(s));initEconomy(s)
  const before=structuredClone(s);assert.equal(transact(s,'discovery',id),false);assert.deepEqual(s,before)
  assert.ok(Object.keys(loot).every(k=>(s.pack[k]??s.rpg.materials[k]??s.rpg[k]??s[k])>0))
 }
 assert.equal(s.rpg.experiences,0);assert.equal(xp,215);assert.equal(points,55)
})
test('overflow rejects the whole discovery transaction',()=>{
 for(const field of ['xp','treasure','herb']){
  const s=fresh();unlock(s)
  if(field==='xp')s.xp=Number.MAX_SAFE_INTEGER
  else if(field==='treasure')s.rpg.treasure=Number.MAX_SAFE_INTEGER
  else s.rpg.materials.herb=Number.MAX_SAFE_INTEGER
  const before=structuredClone(s);assert.equal(transact(s,'discovery','green_trail'),false);assert.deepEqual(s,before)
 }
})
test('legacy flags are initialized and the chronicle exposes rewards via real controls',()=>{
 const s=fresh();delete s.artifacts.discovery_green_trail;initEconomy(s);assert.equal(s.artifacts.discovery_green_trail,false)
 unlock(s);const controls=[];let html=''
 const api={s,nav:()=>'',row:(...a)=>a.join(''),card:a=>a,panel:(_,h)=>html=h,btn:(label,fn)=>{controls.push({label,fn});return label},save(){},go(){},toast(){}}
 assert.ok(economyPage('chronicle',null,api));assert.match(html,/Erkundungsaufträge/);assert.match(html,/Maelis/)
 const claim=controls.find(c=>c.label==='Entdeckungsbeute erhalten').fn;claim();claim();assert.equal(s.xp,20)
})
