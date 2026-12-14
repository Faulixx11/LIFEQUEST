import test from 'node:test'
import assert from 'node:assert/strict'
import {initRpg,grant,dailyTemplates} from '../src/reality.js'
import {recordActivity,removeActivity} from '../src/activity.js'
import {goods,recipes,initEconomy,gather,fragment,transact,economyPage,regionalPrice} from '../src/economy.js'
import {marketFlags,supplyStatus,resourceSources,regionalFinds,forestKeyReady} from '../src/rpg-supply.js'
import {regionalMaterials,regionalMarkets} from '../src/rpg-content.js'
import {gateNeeds} from '../src/wilds.js'
const fresh=()=>{const s={history:[],xp:0,coins:1000,wood:4,stone:2,skills:{},receipts:{},zone:'green',wilds:{collected:[],visited:['green'],fragment:false,open:false}};initRpg(s);return s}
test('virtual forest route opens the existing gate in either discovery order, without experiences',()=>{
 for(const first of [true,false]){
  const s=fresh()
  assert.equal(transact(s,'forestKey'),false)
  if(first)fragment(s)
  s.wilds.collected.push('herb');gather(s,'herb')
  assert.equal(s.rpg.key,false)
  s.wilds.collected.push('chest');gather(s,'crystal')
  if(!first){assert.equal(s.rpg.key,false);fragment(s)}
  assert.ok(forestKeyReady(s));assert.equal(s.rpg.key,false)
  assert.ok(transact(s,'forestKey'));assert.equal(s.rpg.key,true)
  assert.deepEqual(gateNeeds(s),[]);assert.equal(s.rpg.experiences,0)
  const copy=JSON.parse(JSON.stringify(s));initRpg(copy)
  assert.equal(transact(copy,'forestKey'),false);assert.deepEqual(copy,s)
 }
})
test('eligible old saves can claim the earned key; real alternative stays valid',()=>{
 const s=fresh();s.wilds.collected=['herb','chest'];s.wilds.fragment=true
 initEconomy(s);assert.equal(s.rpg.key,false);assert.ok(transact(s,'forestKey'));assert.ok(s.rpg.key);assert.equal(s.xp,0);assert.equal(s.rpg.treasure,0)
 const real=fresh();for(let i=0;i<5;i++)grant(real,{cat:'Lernen'})
 assert.ok(real.rpg.key);assert.equal(forestKeyReady(real),false)
})
test('finite regional supply persists, expands through virtual progress and has fallback',()=>{
 const s=fresh()
 for(let i=0;i<3;i++){assert.equal(supplyStatus(s,'green').remaining,3-i);assert.ok(transact(s,'localBuy','bark','green'))}
 const before=structuredClone(s);assert.equal(transact(s,'localBuy','wood','green'),false);assert.deepEqual(s,before)
 const copy=JSON.parse(JSON.stringify(s));initRpg(copy);assert.deepEqual(copy,s)
 assert.equal(supplyStatus(copy,'green').remaining,0)
 assert.ok(transact(copy,'buy','bark'));assert.equal(copy.coins,s.coins-goods.bark[1])
 copy.wilds.collected=['herb','chest'];assert.ok(transact(copy,'survey','green'))
 assert.equal(supplyStatus(copy,'green').remaining,3)
 copy.grand={mastered:1};assert.equal(supplyStatus(copy,'green').remaining,6)
 assert.equal(supplyStatus(copy,'moon').remaining,6)
 assert.equal(transact(copy,'localBuy','moon','moon'),false)
})
test('discounted purchases are atomic and cannot be refreshed by activity undo',()=>{
 const s=fresh(),q=dailyTemplates(s).find(q=>q.id==='routine-study')
 const entry=recordActivity(s,q,{uid:'test',on:'2025-03-05'},grant).entry
 assert.ok(transact(s,'localBuy','bark','green'));assert.ok(!removeActivity(s,entry,true))
 const flag=supplyStatus(s,'green').next
 s.pack.bark=Number.MAX_SAFE_INTEGER
 const copy=structuredClone(s);assert.equal(transact(s,'localBuy','bark','green'),false);assert.deepEqual(s,copy)
 assert.equal(s.artifacts[flag],false)
 s.pack.bark=-1;const invalid=structuredClone(s)
 assert.equal(transact(s,'buy','bark'),false);assert.deepEqual(s,invalid)
})
test('all regional materials have independently usable sources and safe discounted resale',()=>{
 assert.equal(new Set(marketFlags).size,marketFlags.length)
 for(const [region,id] of Object.entries(regionalFinds))assert.ok(Object.hasOwn(regionalMaterials,id),region)
 for(const id of Object.keys(regionalMaterials)){
  const source=resourceSources(id,recipes)
  assert.ok(source.regions.length&&source.markets.length&&source.recipes.length,id)
  const s=fresh();for(const key of Object.keys(s.pack))s.pack[key]=20
  for(const key of Object.keys(s.rpg.materials))s.rpg.materials[key]=20
  s.stone=s.wood=20
  assert.ok(transact(s,'craft',source.recipes[0].key),id)
 }
 const s=fresh();s.wilds.visited=Object.keys(regionalMarkets)
 Object.assign(s.artifacts,{artisan_seal:true,talent_trade1:true,talent_trade2:true})
 for(const [region,[,stock]] of Object.entries(regionalMarkets))for(const id of stock)assert.ok(regionalPrice(s,id,region)>Math.floor(goods[id][1]/2))
})
test('resource atlas and finite market display live inventory and reachable actions',()=>{
 const s=fresh();let html=''
 const api={s,nav:label=>label,btn:label=>label,row:(...a)=>a.join(''),card:a=>a,panel:(_,x)=>html=x}
 assert.ok(economyPage('materials',null,api));assert.doesNotMatch(html,/undefined|NaN/);assert.match(html,/Silberrinde/);assert.match(html,/Standardbestellung/)
 for(let i=0;i<3;i++)assert.ok(transact(s,'localBuy','bark','green'))
 assert.ok(economyPage('market','green',api));assert.match(html,/0 \/ 3/);assert.match(html,/Standardbestellung unten möglich/);assert.doesNotMatch(html,/Regional kaufen/)
})

test('the inventory offers a functional virtual key claim for eligible profiles',()=>{
 const s=fresh();s.wilds.collected=['herb','chest'];fragment(s)
 let html='';const buttons=[]
 const api={s,nav:label=>label,btn:(label,fn)=>{buttons.push([label,fn]);return label},row:(...a)=>a.join(''),card:a=>a,panel:(_,x)=>html=x,save(){},go(){},toast(){}}
 assert.ok(economyPage('supplies',null,api));assert.match(html,/Waldschlüssel erhalten/)
 buttons.find(([label])=>label==='Waldschlüssel erhalten')[1]()
 assert.ok(s.rpg.key);assert.deepEqual(gateNeeds(s),[])
})
