import test from 'node:test'
import assert from 'node:assert/strict'
import {equipment,initRpg,stats,chests} from '../src/reality.js'
import {quote,craft} from '../src/forge.js'
import {chapters,eldoriaChapter as c,initJourney,completeChapter} from '../src/journey.js'

test('Eldoria reward is registered, not craftable, and grants its actual equipped bonuses',()=>{
 const s={zone:'green',history:[],xp:0,coins:75,wood:4,stone:2,skills:{},receipts:{},boss:true}
 initRpg(s)
 const id=c.reward
 assert.equal(id,'mirrorcompass')
 assert.equal(equipment[id][0],'charm')
 assert.equal(equipment[id][1],c.item)
 assert.ok(!s.rpg.owned.includes(id))
 assert.equal(quote(s.rpg,id),null)
 assert.equal(craft(s.rpg,id),false)
 assert.ok(!chests.some(chest=>chest[3].includes(id)))
 const base={magicBonus:s.rpg.magicBonus,speed:s.rpg.speed,vitality:s.rpg.vitality}
 const inserted=!chapters.includes(c)
 if(inserted)chapters.push(c)
 try{
  initJourney(s)
  assert.equal(completeChapter(s,c),false)
  s.journey.coast.won=true
  s.journey.peak.won=true
  Object.assign(s.journey.eldoria,{met:true,key:true,solved:[...c.order]})
  assert.ok(completeChapter(s,c))
  assert.equal(s.rpg.owned.filter(item=>item===id).length,1)
  assert.equal(completeChapter(s,c),false)
  s.rpg.charm=id
  stats(s)
  for(const [key,bonus] of Object.entries(equipment[id][4]))assert.equal(s.rpg[key],base[key]+bonus)
  const copy=JSON.parse(JSON.stringify(s))
  initRpg(copy);initJourney(copy)
  assert.equal(copy.rpg.charm,id)
  assert.equal(copy.rpg.owned.filter(item=>item===id).length,1)
  assert.equal(copy.rpg.speedBonus,s.rpg.speedBonus)
  assert.equal(completeChapter(copy,c),false)
  assert.ok(copy.rpg.owned.every(item=>Object.hasOwn(equipment,item)))
 } finally {if(inserted)chapters.pop()}
})
