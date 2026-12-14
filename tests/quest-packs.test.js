import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {quests,categories,suggest} from '../src/quests.js'
import {questPackRows} from '../src/content/quest-packs/index.js'
import {aetheriaQuestPack} from '../src/content/quest-packs/aetheria.js'

test('Quest-Pakete sind eindeutig, integriert und dokumentiert',()=>{
 assert.equal(aetheriaQuestPack.length,24)
 const ids=new Set()
 for(const [id,cat,min,title,desc,goal] of questPackRows){
  assert.ok(!ids.has(id),id)
  ids.add(id)
  assert.ok(categories.includes(cat),cat)
  assert.ok(Number.isInteger(min)&&min>0)
  assert.ok(title&&desc&&goal)
  const q=quests.find(q=>q.id==='infinity-'+id)
  assert.ok(q,id)
  assert.equal(q.cat,cat)
  assert.equal(q.min,min)
  assert.equal(q.title,title)
  assert.equal(q.challenge,min>=35)
 }
 assert.equal(new Set(quests.map(q=>q.id)).size,quests.length)
 const caps=JSON.parse(readFileSync(new URL('../CAPABILITIES.json',import.meta.url),'utf8'))
 assert.equal(caps.catalog.quests,quests.length)
 assert.equal(caps.catalog.challengesIncluded,quests.filter(q=>q.challenge).length)
})
test('Neue Quest erscheint in der passenden Auswahl',()=>{
 const q=quests.find(q=>q.id==='infinity-aetheria-rest-choice')
 assert.ok(q)
 assert.deepEqual(suggest([q],{}),[q])
})
