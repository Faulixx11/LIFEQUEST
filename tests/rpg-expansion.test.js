import test from 'node:test'
import assert from 'node:assert/strict'
import {initRpg,stats,equipment} from '../src/reality.js'
import {blueprints,quote,craft,activeSets,claim} from '../src/forge.js'
import {goods,recipes,transact,travel,marketRegion,regionalPrice,initEconomy,economyPage} from '../src/economy.js'
import {familyItems,familyBlueprints,familySets,regionalMaterials,regionalMarkets,workshopTalents,chronicleChests,milestoneItems,extraArtifacts,regionalCommissions,provisions} from '../src/rpg-content.js'
import {progress} from '../src/archive.js'
function fresh(){const s={history:[],xp:0,coins:100,wood:5,stone:5,skills:{},receipts:{},zone:'green',wilds:{visited:['moon']}};initRpg(s);return s}
const fund=s=>{s.coins=10000;s.wood=s.stone=100;s.rpg.essence=1000;for(const k of Object.keys(s.pack))s.pack[k]=100;for(const k of Object.keys(s.rpg.materials))s.rpg.materials[k]=100}
test('52 new craftable IDs, 13 sets and six unique chronicle rewards use actual gear contracts',()=>{
 assert.equal(Object.keys(familyBlueprints).length,52)
 assert.equal(familySets.length,13)
 assert.equal(Object.keys(milestoneItems).length,6)
 const s=fresh(),r=s.rpg
 for(const [id,[price,materials]] of Object.entries(familyBlueprints)){
  assert.equal(equipment[id],familyItems[id]);assert.equal(blueprints[id],familyBlueprints[id])
  assert.ok(Object.keys(materials).every(k=>Object.hasOwn(r.materials,k)))
  r.essence=price-1;Object.assign(r.materials,materials)
  const before=structuredClone(r);assert.equal(craft(r,id),false);assert.deepEqual(r,before)
  r.essence++;assert.ok(quote(r,id).ready);assert.ok(craft(r,id));assert.equal(craft(r,id),false)
 }
 for(const [name,ids,effect] of familySets){
  for(const id of ids)r[equipment[id][0]]=id
  assert.ok(activeSets(r).some(x=>x[0]===name));stats(s)
  for(const [k,n] of Object.entries(effect))assert.ok(Number.isFinite(r[k])&&r[k]>=n)
 }
})
test('new regional materials and recipes are atomic and reference known goods',()=>{
 for(const id of Object.keys(regionalMaterials))assert.ok(goods[id])
 for(const [id,[,cost,reward]] of Object.entries(recipes)){
  assert.ok(Object.keys({...cost,...reward}).every(k=>Object.hasOwn(goods,k)))
  const s=fresh();fund(s);s.artifacts.crown=true
  assert.ok(transact(s,'craft',id),id)
  const [key]=Object.keys(cost)
  if(Object.hasOwn(s.pack,key))s.pack[key]=0
  else if(Object.hasOwn(s.rpg.materials,key))s.rpg.materials[key]=0
  else if(key==='essence')s.rpg.essence=0
  else s[key]=0
  const before=structuredClone(s);assert.equal(transact(s,'craft',id),false,id);assert.deepEqual(s,before)
 }
})
test('regional prices are always higher than resale, even with all discounts',()=>{
 const s=fresh();fund(s);s.wilds.visited=Object.keys(regionalMarkets)
 Object.assign(s.artifacts,{artisan_seal:true,talent_trade1:true,talent_trade2:true})
 for(const [region,[,stock]] of Object.entries(regionalMarkets))for(const id of stock){
  const price=regionalPrice(s,id,region);assert.ok(price>Math.floor(goods[id][1]/2))
  const before=s.coins;assert.ok(transact(s,'localBuy',id,region));assert.ok(transact(s,'sell',id));assert.ok(s.coins<before)
 }
 s.wilds.visited=[];assert.equal(marketRegion(s,'astral'),'green')
})
test('chronicle rewards never expire or spend points; old chest indexes remain untouched',()=>{
 const s=fresh();s.rpg.treasure=1000
 for(const [id,level,points,,item] of chronicleChests){
  s.xp=0;assert.equal(transact(s,'chronicle',id),false)
  while(progress(s.xp).level<level)s.xp+=1
  s.rpg.treasure=points-1;assert.equal(transact(s,'chronicle',id),false)
  s.rpg.treasure=points;assert.ok(transact(s,'chronicle',id));assert.ok(s.rpg.owned.includes(item))
  assert.equal(s.rpg.treasure,points);assert.deepEqual(s.rpg.opened,{})
  const copy=structuredClone(s);assert.equal(transact(s,'chronicle',id),false);assert.deepEqual(s,copy)
 }
 const copy=JSON.parse(JSON.stringify(s));initRpg(copy);assert.deepEqual(copy,s)
})
test('workshop prerequisites, avatar-only effects and old save initialization',()=>{
 const s=fresh();fund(s);s.xp=100000
 assert.equal(transact(s,'talent','trail3'),false)
 for(const id of Object.keys(workshopTalents)){assert.ok(transact(s,'talent',id));assert.equal(transact(s,'talent',id),false)}
 for(const id of Object.keys(extraArtifacts))assert.ok(transact(s,'restore',id))
 s.survival.food=s.survival.water=100
 travel(s,100,'frost')
 assert.equal(s.survival.food,100-100/16*.8*.9)
 assert.ok(Math.abs(s.survival.water-(100-100/12*.8*.9))<1e-8)
 const before=structuredClone(s);travel(s,0,'sun');assert.deepEqual(s,before)
 s.survival.food=0;s.pack.water=0;assert.ok(transact(s,'rest'));assert.equal(s.survival.food,65);assert.equal(s.pack.water,6)
 const gold=s.coins;assert.ok(transact(s,'inn'));assert.equal(s.coins,gold-8)
 const ess=s.rpg.essence;assert.ok(transact(s,'craft','virtual_essence'));assert.equal(s.rpg.essence,ess+3)
 delete s.pack.bark;delete s.artifacts.cache_dawn;initEconomy(s);assert.equal(s.pack.bark,0);assert.equal(s.artifacts.cache_dawn,false)
})
test('legacy treasure overflow fails atomically and all RPG menus render valid names',()=>{
 const s=fresh(),r=s.rpg;r.treasure=10;r.materials.ore=Number.MAX_SAFE_INTEGER
 const copy=structuredClone(r);assert.equal(claim(r,0,[10,'','','+ore'.split(' ')],'+ore'),false);assert.deepEqual(r,copy)
 const api={s,nav:label=>label,btn:label=>label,row:(...a)=>a.join(''),card:a=>a,panel:(title,html)=>{assert.doesNotMatch(html,/undefined|NaN/);assert.ok(html.includes('RPG-Chronik')||title==='RPG-Chronik')}}
 for(const page of ['camp','market','artifacts','supplies','chronicle'])assert.ok(economyPage(page,null,api))
})

test('regional commissions share ownership with the forge and spend actual pack goods',()=>{
 for(const [id,[price,materials]] of Object.entries(regionalCommissions)){
  const s=fresh();fund(s);s.rpg.essence=price-1
  const before=structuredClone(s)
  assert.equal(transact(s,'commission',id),false);assert.deepEqual(s,before)
  s.rpg.essence++;assert.ok(transact(s,'commission',id));assert.equal(s.rpg.essence,0)
  assert.equal(quote(s.rpg,id),null);assert.equal(transact(s,'commission',id),false)
  for(const [k,n] of Object.entries(materials))assert.equal((Object.hasOwn(s.pack,k)?s.pack:s.rpg.materials)[k],100-n)
 }
})
test('new supplies affect only avatar values and never consume empty inventory',()=>{
 for(const [id,[,effect]] of Object.entries(provisions)){
  const s=fresh();s.survival.food=s.survival.water=10
  const before=structuredClone(s);assert.equal(transact(s,'use',id),false);assert.deepEqual(s,before)
  s.pack[id]=1;assert.ok(transact(s,'use',id));assert.equal(s.pack[id],0)
  for(const [k,n] of Object.entries(effect))assert.equal(s.survival[k],k==='buff'?n:Math.min(100,10+n))
  assert.equal(s.xp,0);assert.equal(s.rpg.experiences,0)
 }
})
