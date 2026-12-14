import test from 'node:test'
import assert from 'node:assert/strict'
import {field} from '../src/field.js'
import {initRpg,grant,dailyTemplates,chests} from '../src/reality.js'
import {initWilds,gateNeeds} from '../src/wilds.js'
import {initFauna} from '../src/fauna.js'
import {initJourney,chapters,canEnter,completeChapter} from '../src/journey.js'
import {initGrand,startRun,expedition,act} from '../src/grand.js'
import {surveyAction,surveyMoveAllowed,surveys as maps} from '../src/field-surveys.js'
import {restoreAction,restorations} from '../src/chapter-restoration.js'
import {surveys,surveyed} from '../src/rpg-surveys.js'
import {discoveryContracts,regionalMarkets,chronicleChests} from '../src/rpg-content.js'
import {training} from '../src/rpg-training.js'
import {goods,recipes,transact,regionalPrice,initEconomy,gather,fragment,economyPage} from '../src/economy.js'
import {recordActivity} from '../src/activity.js'
import {progress,LEVEL_CAP} from '../src/archive.js'
import {craft,quote,claim} from '../src/forge.js'

function fresh(){
 const s={style:{skin:'#edb384',hair:'#653421',shirt:'#234956',pants:'#42657f',shoes:'#85492b',cut:0,hat:0},
  zone:'green',quality:'Low',history:[],seals:[],visits:[],xp:0,coins:75,wood:4,stone:2,skills:{},receipts:{},met:true,weather:'Sonne',boss:false}
 initRpg(s);initWilds(s);initEconomy(s);initFauna(s);initJourney(s);initGrand(s)
 return s
}
test('real field movement, inventory claim and virtual gate survive reload without any real-life quest',()=>{
 const s=fresh(),noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx})
 Object.assign(globalThis,{innerWidth:700,innerHeight:600,devicePixelRatio:1,
  document:{createElement:()=>({getContext:()=>ctx})}})
 const renderer={shadowMap:{},setSize:noop,setPixelRatio:noop,render:noop}
 const opened=[],toasts=[]
 const trip=field(renderer,{},s,{busy:()=>false,page:noop,go:id=>opened.push(id),overlay:noop,save:noop,sound:noop,toast:t=>toasts.push(t)})
 function walk(axis,to){
  const pos=trip.position(),dir=Math.sign(to-pos[axis])
  trip.joy(axis==='x'?dir:0,axis==='z'?dir:0)
  for(let i=0;i<160&&dir*(to-pos[axis])>.15;i++)trip.tick(.05)
  trip.joy(0,0)
  assert.ok(Math.abs(to-pos[axis])<.3,pos.toArray().join())
 }
 try{
  trip.start('green')
  walk('x',32);trip.interact()
  walk('x',52);walk('z',17);trip.interact()
  walk('z',10);walk('x',72)
  for(let i=0;i<370&&!s.wilds.fragment;i++){trip.cast(0);trip.cast(1);trip.cast(2);trip.tick(.05)}
  assert.ok(s.wilds.fragment);assert.equal(s.rpg.key,false)
  assert.ok(toasts.some(t=>t.includes('Waldschlüssel im Inventar')))
  const buttons=[]
  const api={s,nav:label=>label,btn:(label,fn)=>{buttons.push([label,fn]);return label},row:(...a)=>a.join(''),card:a=>a,panel:noop,save:noop,go:noop,toast:noop}
  assert.ok(economyPage('supplies',null,api));buttons.find(([label])=>label==='Waldschlüssel erhalten')[1]()
  assert.ok(s.rpg.key);assert.deepEqual(gateNeeds(s),[])
  walk('x',95)
  trip.joy(1,0);for(let i=0;i<30;i++)trip.tick(.05);trip.joy(0,0)
  trip.interact()
  assert.ok(s.wilds.open)
  walk('x',118);trip.interact();assert.equal(opened.pop(),'portal')
  assert.equal(s.rpg.experiences,0);assert.equal(s.history.length,0)
  const copy=JSON.parse(JSON.stringify(s));initWilds(copy);initRpg(copy)
  assert.ok(copy.rpg.key&&copy.wilds.open);assert.deepEqual(gateNeeds(copy),[])
 }finally{trip.stop()}
})

// Certificate for the repeatable exchange subgraph: a non-negative gold
// potential is never increased by purchases, recipes, or resale. This does
// not constrain income from finite discoveries or legitimate new rewards.
test('no repeatable buy/craft/sell chain can manufacture gold, including all regional discounts',()=>{
 const s=fresh();s.wilds.visited=Object.keys(regionalMarkets)
 Object.assign(s.artifacts,{artisan_seal:true,talent_trade1:true,talent_trade2:true,talent_trade3:true,crown:true})
 const values=Object.fromEntries(Object.entries(goods).map(([id,[,price]])=>[id,price?Math.floor(price/2):0]))
 Object.assign(values,{coins:1,wood:3,stone:4,silver:10,token:10})
 const value=bag=>Object.entries(bag).reduce((sum,[id,n])=>{assert.ok(Object.hasOwn(values,id),id);return sum+values[id]*n},0)
 for(const [id,[,price]] of Object.entries(goods))if(price){
  assert.ok(Math.floor(price/2)<=values[id]&&values[id]<=price,id)
  for(const [region,[,stock]] of Object.entries(regionalMarkets))if(stock.includes(id))assert.ok(values[id]<=regionalPrice(s,id,region),region+'/'+id)
 }
 for(const [id,[,cost,reward]] of Object.entries(recipes))assert.ok(value(reward)<=value(cost),id)
 assert.ok(value({essence:3})<=value(recipes.virtual_essence[1]))
})

function mapRoute(id){
 const grid=maps[id].map.join(''),queue=[[grid.indexOf('S')]]
 while(queue.length){
  const path=queue.shift()
  if(grid[path.at(-1)]==='E')return path
  for(let n=0;n<16;n++)if(surveyMoveAllowed(id,path,n))queue.push([...path,n])
 }
 assert.fail('No route '+id)
}
function finishMap(s,id){
 for(const i of mapRoute(id).slice(1))assert.ok(surveyAction(s,id,'move',i))
 assert.ok(surveyAction(s,id,'claim'));assert.equal(surveyAction(s,id,'claim'),false)
}
function finishMosaic(s,id){
 s.zone=id
 for(const [i,n] of restorations[id].initial.entries())for(let j=n;j<4;j++)assert.ok(restoreAction(s,id,'turn',i))
 assert.equal(restoreAction(s,id,'claim'),'win');assert.equal(restoreAction(s,id,'claim'),false)
}
function finishExpedition(s){
 assert.ok(startRun(s))
 const map=expedition(s.grand.run.seed)
 for(const i of [21,22,23,24,19,18,17,16,15,10,11,12,13,14,9,8,7,6,5,0,1,2,3,4]){
  assert.ok(act(s,i))
  const {kind,rune,step}=map[i]
  while(s.grand.run&&!s.grand.run.seen.includes(i)){
   const phase=s.grand.run.phase
   assert.notEqual(act(s,(rune+phase*step+(['puzzle','relic'].includes(kind)?2*step:2))%3),'miss')
  }
 }
 assert.equal(s.grand.run,null)
}
const balances=s=>({xp:s.xp,level:progress(s.xp).level,treasure:s.rpg.treasure,essence:s.rpg.essence,gold:s.coins,talentBudget:s.rpg.points+s.rpg.skills.length,experiences:s.rpg.experiences})
function checkBalances(s){
 for(const n of [s.xp,s.coins,s.wood,s.stone,s.rpg.essence,s.rpg.treasure,s.rpg.points,...Object.values(s.pack),...Object.values(s.rpg.materials)])assert.ok(Number.isSafeInteger(n)&&n>=0)
 assert.ok(s.rpg.points+s.rpg.skills.length<=12)
}
function train(s){for(const id of Object.keys(training))transact(s,'training',id)}
function claimDiscoveries(s){
 for(const id of Object.keys(surveys))if(surveyed(s,id))transact(s,'survey',id)
 for(const id of Object.keys(discoveryContracts))transact(s,'discovery',id)
 train(s);checkBalances(s)
}
function claimChests(s){
 for(const [i,entry] of chests.entries())if(s.rpg.treasure>=entry[0]&&!s.rpg.opened[i])assert.ok(claim(s.rpg,i,entry,entry[3][0]))
 for(const [id,level,points] of chronicleChests)if(progress(s.xp).level>=level&&s.rpg.treasure>=points&&!s.artifacts['cache_'+id])assert.ok(transact(s,'chronicle',id))
}
function buyAndCraft(s,id){
 const plan=quote(s.rpg,id);assert.ok(plan,id)
 for(const [k,n] of plan.missing)for(let i=0;i<n;i++)assert.ok(transact(s,'buy',k),k)
 assert.ok(craft(s.rpg,id),id);assert.equal(craft(s.rpg,id),false)
}
const thresholds=[0,0]
for(let level=1;level<LEVEL_CAP;level++)thresholds[level+1]=thresholds[level]+progress(thresholds[level]).remaining
function projection(s){
 return chronicleChests.map(([id,level,points])=>({id,level,xpGap:Math.max(0,thresholds[level]-s.xp),treasureGap:Math.max(0,points-s.rpg.treasure),
  masteredRuns:Math.max(0,Math.ceil((thresholds[level]-s.xp)/35),Math.ceil((points-s.rpg.treasure)/20))}))
}
function simulate(realCount){
 const s=fresh()
 // Fixture the physical discoveries/early victories using the existing field
 // reward amounts. The test above exercises the actual first field segment.
 s.wilds.collected=['herb','chest'];gather(s,'herb');gather(s,'crystal')
 s.coins+=12;s.rpg.treasure+=5;fragment(s);s.xp+=25;s.rpg.essence+=4
 if(realCount){
  const q=dailyTemplates(s).find(q=>q.id==='routine-study')
  for(let i=1;i<=realCount;i++)assert.equal(recordActivity(s,q,{uid:'profile-'+i,on:'2025-03-'+String(i).padStart(2,'0')},grant).entry.xp,q.points)
 }
 if(!s.rpg.key)assert.ok(transact(s,'forestKey'))
 assert.deepEqual(gateNeeds(s),[]);s.wilds.open=true
 claimDiscoveries(s);finishMap(s,'green');claimChests(s)
 buyAndCraft(s,'pulse')
 const early=balances(s)
 s.boss=true;s.xp+=50;s.rpg.essence+=12;s.rpg.treasure+=20;s.rpg.owned.push('nova')
 for(const c of chapters.filter(c=>['coast','peak'].includes(c.id))){
  Object.assign(s.journey[c.id],{met:true,sites:[0,1]})
  assert.ok(canEnter(s,c));s.journey[c.id].key=true;s.journey[c.id].solved=[...c.order]
  finishMap(s,c.id);finishMosaic(s,c.id)
  assert.ok(completeChapter(s,c));assert.equal(completeChapter(s,c),false)
  claimDiscoveries(s);claimChests(s)
 }
 // Regional discoveries are modeled, not a physical 3D traversal.
 s.wilds.visited=Object.keys(regionalMarkets).filter(id=>!['coast','peak'].includes(id))
 claimDiscoveries(s);claimChests(s)
 buyAndCraft(s,'aeth_verdant_armor')
 const middle=balances(s)
 for(let n=0;n<10;n++){finishExpedition(s);claimDiscoveries(s);claimChests(s)}
 const late=balances(s),forecast=projection(s)
 const copy=JSON.parse(JSON.stringify(s));initWilds(copy);initRpg(copy);initJourney(copy);initGrand(copy)
 assert.deepEqual(balances(copy),late)
 checkBalances(copy)
 assert.ok(copy.rpg.owned.includes('pulse')&&copy.rpg.owned.includes('aeth_verdant_armor'))
 assert.equal(copy.rpg.experiences,realCount)
 assert.equal(late.talentBudget,12)
 return {early,middle,late,forecast}
}
test('virtual and mixed progression profiles exercise actual economy, puzzles, chapters and ten expeditions',()=>{
 const virtual=simulate(0),mixed=simulate(20)
 assert.equal(virtual.late.experiences,0)
 assert.equal(mixed.late.experiences,20)
 assert.ok(virtual.late.level>=virtual.middle.level&&virtual.middle.level>virtual.early.level)
 assert.equal(mixed.late.xp-virtual.late.xp,500)
 // This is a diagnostic forecast, not an instruction to repeat expeditions.
 // Do not cap the forecast at an artificial target; it should reveal remaining imbalance.
 assert.ok(virtual.forecast.at(-1).masteredRuns>0)
 console.log('RPG_BALANCE '+JSON.stringify({virtual,mixed,level150Xp:thresholds[LEVEL_CAP]}))
})
