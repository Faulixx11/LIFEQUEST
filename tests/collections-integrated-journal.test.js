import test from 'node:test'
import assert from 'node:assert/strict'
import {initCollectionState,syncCollectionState,collectionPage,collectionNavigation} from '../src/collections/index.js'
import {collectionJournalView} from '../src/collections/album-journal.js'
import {treasureMapList,treasureMapCompleted} from '../src/collections/treasure-maps.js'
import {initRpg} from '../src/reality.js'
import {initEconomy,transact} from '../src/economy.js'
import {initJourney,journeyPage,completeChapter,chapters} from '../src/journey.js'
const fresh=()=>{
 const s={history:[],xp:0,coins:75,wood:4,stone:2,skills:{},receipts:{},zone:'green',boss:true,
  wilds:{collected:[],visited:['green'],fragment:false},secret:false}
 initRpg(s);initJourney(s);s.zone='coast'
 return s
}
function harness(s){
 let html='',title='',controls=[],saves=0,last
 const api={s,panel(t,h){title=t;html=h},card:x=>x,row:(...a)=>a.join(''),
  btn:(label,fn)=>{controls.push({label,fn});return '<button>'+label+'</button>'},
  nav:(label,page,arg)=>api.btn(label,()=>api.go(page,arg)),
  save(){syncCollectionState(s);saves++},close(){},toast(){},
  go(page,arg){last={page,arg};controls=[];return collectionPage(page,arg,api)}}
 return {api,get title(){return title},get html(){return html},get saves(){return saves},get last(){return last},
  click(label){const c=controls.find(c=>c.label===label);assert.ok(c,label);c.fn()},
  chapter(page,arg){controls=[];return journeyPage(page,arg,api,()=>{})},
  open(page,arg){return api.go(page,arg)}}
}
test('combined save initialization is additive and rejects invalid imports atomically',()=>{
 const s=fresh(),before=structuredClone(s)
 initCollectionState(s)
 assert.deepEqual(s,{...before,collections:{found:[]},collectionMaps:{}})
 const invalid={...fresh(),collectionMaps:null},old=structuredClone(invalid)
 assert.throws(()=>initCollectionState(invalid),/Ungültig/)
 assert.deepEqual(invalid,old)
 const invalidAlbum={...fresh(),collections:{found:['unknown']}},oldAlbum=structuredClone(invalidAlbum)
 assert.throws(()=>initCollectionState(invalidAlbum),/Ungültig/)
 assert.deepEqual(invalidAlbum,oldAlbum)
})
test('actual campaign interactions, both journal routes, archive and existing RPG claim survive reload',()=>{
 let s=fresh();initCollectionState(s)
 const h=harness(s),coast=chapters.find(c=>c.id==='coast')
 assert.ok(h.chapter('chapterNPC',null));h.click('Auftrag annehmen')
 assert.ok(h.chapter('landmark',0));assert.ok(h.chapter('landmark',1))
 assert.equal(treasureMapList(s).find(m=>m.region==='coast').fragmentCount,3)
 h.open('collectionAlbums',{region:'coast',kind:'map-fragment'})
 assert.match(h.html,/Schiffsglocke/);assert.match(h.html,/5 \/ 7/)
 h.click('Schatzkarte öffnen')
 assert.equal(h.title,'Die Karte der Heimkehr')
 h.click('Einfügen · Nami');h.click('Einfügen · Schiffsglocke');h.click('Einfügen · Oststrand');h.click('Reihenfolge prüfen')
 assert.match(h.html,/Zielhinweis/)
 assert.equal(treasureMapCompleted(s,'map:coast'),false)
 assert.equal(s.rpg.experiences,0)
 const xp=s.xp,points=s.rpg.treasure
 assert.ok(transact(s,'discovery','coast_chart'))
 assert.equal(s.xp,xp+35);assert.equal(s.rpg.treasure,points+8)
 const crystal=s.rpg.materials.crystal
 s.journey.coast.key=true;s.zone='tide'
 assert.ok(h.chapter('chapterSecret',null))
 assert.equal(s.rpg.materials.crystal,crystal+3)
 assert.equal(treasureMapCompleted(s,'map:coast'),true)
 s.journey.coast.solved=[...coast.order]
 assert.ok(completeChapter(s,coast));h.api.save()
 h.open('collectionMaps',{id:'map:coast'})
 assert.match(h.html,/Archiv gefunden/)
 h.click('Entdeckungsalbum')
 assert.equal(h.title,'Entdeckungsjournal')
 const album=collectionJournalView(s,{region:'coast'},treasureMapList(s)).albums[0]
 assert.equal(album.complete,true);assert.equal(album.discovered,7);assert.equal(album.total,7)
 assert.match(h.html,/Album vollständig/)
 const before=JSON.parse(JSON.stringify(s));s=JSON.parse(JSON.stringify(s))
 initEconomy(s);initCollectionState(s)
 assert.deepEqual(syncCollectionState(s),[])
 assert.equal(treasureMapCompleted(s,'map:coast'),true)
 assert.equal(transact(s,'discovery','coast_chart'),false)
 assert.equal(s.xp,before.xp);assert.equal(s.rpg.treasure,before.rpg.treasure);assert.equal(s.rpg.materials.crystal,before.rpg.materials.crystal)
 assert.equal(s.rpg.experiences,0)
 const loaded=harness(s);assert.ok(loaded.open('collectionMaps',{id:'map:coast'}));assert.match(loaded.html,/Archiv gefunden/)
 assert.equal(loaded.saves,0)
})
test('navigation entry points are explicit and unrelated routes are untouched',()=>{
 const s=fresh(),h=harness(s),before=structuredClone(s)
 assert.match(collectionNavigation(h.api),/Entdeckungsjournal/)
 h.click('Entdeckungsjournal')
 assert.equal(h.title,'Entdeckungsjournal')
 assert.equal(collectionPage('unrelated',null,h.api),false)
 assert.deepEqual(s,before)
})
