import test from 'node:test'
import assert from 'node:assert/strict'
import {quests,categories,suggest} from '../src/quests.js'
import {eldoriaQuestPack} from '../src/content/quest-packs/eldoria-atlas.js'
import {greenhavenGuildQuestPack} from '../src/content/quest-packs/greenhaven-atlas.js'
import {silverCoastQuestPack} from '../src/content/quest-packs/silver-coast-atlas.js'
import {stormpeakQuestPack} from '../src/content/quest-packs/stormpeak-atlas.js'
import {starRoadQuestPack} from '../src/content/quest-packs/star-road-atlas.js'
const packs=[eldoriaQuestPack,greenhavenGuildQuestPack,silverCoastQuestPack,stormpeakQuestPack,starRoadQuestPack]
const rows=packs.flat()
test('Atlas: 200 eindeutige, vollständige und kategorisierte Aufgaben',()=>{
 assert.equal(rows.length,200)
 assert.equal(new Set(rows.map(r=>r[0])).size,200)
 assert.equal(new Set(rows.map(r=>r[3])).size,200)
 for(const pack of packs) assert.equal(pack.length,40)
 for(const [id,cat,min,title,desc,goal,materials] of rows){
  assert.match(id,/^rq-[a-z0-9-]+$/)
  assert.ok(categories.includes(cat),cat)
  assert.ok(Number.isInteger(min)&&min>=5&&min<=60,id)
  assert.ok(title.length>4&&desc.length>25&&goal.length>4,id)
  assert.equal(typeof materials,'string')
 }
})
test('Atlas bleibt kompatibel mit Katalog und Auswahl vor und nach zentraler Registrierung',()=>{
 const registered=rows.filter(([id])=>quests.some(q=>q.id==='infinity-'+id))
 assert.ok(registered.length===0||registered.length===200,'Pakete gemeinsam registrieren')
 assert.equal(new Set(quests.map(q=>q.id)).size,quests.length)
 for(const [id,cat,min,title,desc,goal,materials] of registered){
  const q=quests.find(q=>q.id==='infinity-'+id)
  assert.deepEqual([q.cat,q.min,q.title,q.desc,q.goal,q.materials],[cat,min,title,desc,goal,materials])
  assert.deepEqual(suggest([q],{}),[q])
 }
})
