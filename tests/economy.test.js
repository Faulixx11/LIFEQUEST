import test from 'node:test'
import assert from 'node:assert/strict'
import {initRpg,grant,dailyTemplates} from '../src/reality.js'
import {recordActivity,removeActivity} from '../src/activity.js'
import {goods,initEconomy,gather,fragment,travel,transact,economyPage} from '../src/economy.js'
function fresh(){
 const s={history:[],xp:0,coins:75,wood:4,stone:2,skills:{},receipts:{},wilds:{fragment:false}}
 initRpg(s)
 return s
}
test('Nur Wegstrecke verbraucht Vorräte. Kleidung, Gasthaus und Gratisrast wirken',()=>{
 const s=fresh(),v=s.survival
 travel(s,0,'sun')
 assert.equal(v.water,100)
 travel(s,160,'frost')
 assert.equal(v.food,80)
 s.rpg.armor='moon'
 s.rpg.owned.push('moon')
 initRpg(s)
 travel(s,160,'frost')
 assert.equal(v.food,70)
 travel(s,1e6,'sun')
 assert.deepEqual([v.food,v.water],[0,0])
 s.coins=0
 assert.ok(!transact(s,'inn'))
 assert.ok(transact(s,'rest'))
 assert.deepEqual([v.food,v.water,s.pack.water],[50,100,3])
 assert.ok(transact(s,'use','food'))
 assert.ok(!transact(s,'use','food'))
 s.coins=12
 assert.ok(transact(s,'inn'))
 assert.equal(v.buff,600)
 travel(s,64,'green')
 assert.equal(v.buff,536)
 const saved=JSON.parse(JSON.stringify(s))
 initRpg(saved)
 assert.deepEqual(saved,s)
 saved.pack.food=-1
 assert.throws(()=>initEconomy(saved))
})
test('Rezepte und Artefakte sind atomar und mehrfaches Sammeln dupliziert den Splitter nicht',()=>{
 const s=fresh(),before=structuredClone(s)
 assert.ok(!transact(s,'craft','cook'))
 assert.deepEqual(s,before)
 gather(s,'herb')
 assert.ok(transact(s,'craft','cook'))
 assert.ok(transact(s,'use','stew'))
 assert.equal(s.survival.buff,600)
 gather(s,'herb')
 s.rpg.essence=5
 assert.ok(!transact(s,'restore','heart'))
 fragment(s)
 assert.ok(s.wilds.fragment)
 assert.ok(transact(s,'restore','heart'))
 fragment(s)
 assert.ok(!transact(s,'restore','heart'))
 travel(s,32,'green')
 assert.equal(s.survival.food,99)
 for(const id of ['moon','star','gem','frost','storm','silver','crystal','crystal','token','token','token'])gather(s,id)
 assert.ok(!transact(s,'craft','rune'))
 for(const id of ['eye','compass','crown'])assert.ok(transact(s,'restore',id))
 assert.ok(transact(s,'craft','rune'))
 travel(s,32,'frost')
 assert.equal(s.survival.food,98)
})
test('Handel zahlt keine Gewinne für Rückkäufe und lässt Wasser unverkäuflich',()=>{
 const s=fresh()
 for(const [id,[,price]] of Object.entries(goods)){
  s.coins=100
  assert.equal(transact(s,'buy',id),!!price)
  assert.equal(transact(s,'sell',id),!!price)
  assert.equal(s.coins,price?100-Math.ceil(price/2):100)
 }
 s.coins=0
 assert.ok(!transact(s,'buy','food'))
 assert.ok(!transact(s,'sell','constructor'))
})
test('Reiseprofile erreichen die Talrezepte. Undo schließt ausgegebene Boni aus',()=>{
 for(const cat of ['Lernen','Sprachen','Kochen','Musik','Freizeit','Erholung']){
  const s=fresh(),q=dailyTemplates(s).find(q=>q.cat===cat)??{id:'sample',title:'Test',cat,points:10}
  const before=structuredClone(s)
  const log=uid=>recordActivity(s,q,{uid,on:'2025-03-05'},grant).entry
  const first=log('one')
  assert.equal(s.pack.token,1)
  assert.ok(removeActivity(s,first,true))
  assert.deepEqual(s,before)
  const second=log('two')
  assert.ok(transact(s,'craft','parcel'))
  assert.ok(!removeActivity(s,second,true))
  assert.equal(log('three').xp,0)
  assert.equal(s.pack.token,0)
 }
})
test('Alle vier Buchseiten zeigen gültige Ressourcen',()=>{
 const s=fresh()
 const api={s,nav:()=>'',btn:label=>label,row:(...a)=>a.join(''),card:a=>a,panel:(title,html)=>assert.doesNotMatch(html,/undefined|NaN/)}
 for(const page of ['camp','market','artifacts','supplies'])assert.ok(economyPage(page,null,api))
 assert.ok(!economyPage('daily',null,api))
})
