import test from 'node:test'
import assert from 'node:assert/strict'
import {collectionEntries,initCollections,syncCollections,collectionAlbums} from '../src/collections/albums.js'
const fresh=()=>({wilds:{collected:[],fragment:false},boss:false,journey:{coast:{sites:[]},peak:{sites:[]}},xp:17,rpg:{treasure:3}})
const id=(region,key)=>'collection:'+region+':'+key
test('stable authored IDs, immutable catalog and 4 entries per region',()=>{
 assert.equal(collectionEntries.length,16)
 assert.equal(new Set(collectionEntries.map(e=>e.id)).size,16)
 assert.ok(Object.isFrozen(collectionEntries))
 for(const e of collectionEntries)assert.ok(Object.isFrozen(e))
})
test('legacy saves migrate additively and only true virtual discoveries emit',()=>{
 const s=fresh(),before=structuredClone(s)
 assert.deepEqual(syncCollections(s),[])
 assert.deepEqual(s,{...before,collections:{found:[]}})
 s.wilds.collected=['herb','herb','atlas:v1:2,3:landmark']
 assert.deepEqual(syncCollections(s),[id('green','moonherb')])
 assert.deepEqual(syncCollections(s),[])
 s.wilds.fragment=true
 assert.deepEqual(syncCollections(s),[id('green','sylvar-fragment')])
 assert.equal(s.xp,17);assert.equal(s.rpg.treasure,3)
})
test('reload and revisits preserve records without duplicate events',()=>{
 let s=fresh();s.wilds.collected=['herb','chest'];syncCollections(s)
 s=JSON.parse(JSON.stringify(s));initCollections(s)
 assert.deepEqual(syncCollections(s),[])
 s.wilds.collected=[];assert.deepEqual(syncCollections(s),[])
 assert.equal(collectionAlbums(s)[0].discovered,2)
 s.wilds.collected=['herb','chest'];assert.deepEqual(syncCollections(s),[])
})
test('locked chapters stay hidden, and Eldoria waits for actual registration',()=>{
 const s=fresh()
 s.journey.coast.sites=[0,1];s.journey.peak.sites=[0,1]
 assert.deepEqual(collectionAlbums(s).map(a=>a.id),['green'])
 s.boss=true
 assert.deepEqual(collectionAlbums(s).map(a=>a.id),['green','coast'])
 s.journey.coast.won=true;s.journey.peak.won=true
 assert.deepEqual(collectionAlbums(s).map(a=>a.id),['green','coast','peak'])
 s.journey.eldoria={sites:[0]}
 assert.deepEqual(collectionAlbums(s).map(a=>a.id),['green','coast','peak','eldoria'])
 assert.equal(collectionAlbums(s,{region:'eldoria'})[0].discovered,1)
})
test('filters preserve album totals, hide completed hints and do not mutate',()=>{
 const s=fresh();s.boss=true;s.journey.coast.sites=[0,1]
 const before=structuredClone(s)
 const [album]=collectionAlbums(s,{region:'coast',kind:'vista',status:'found'})
 assert.equal(album.discovered,2);assert.equal(album.total,4)
 assert.deepEqual(album.entries.map(e=>[e.id,e.hint]),[[id('coast','east-beach'),null]])
 assert.ok(collectionAlbums(s,{region:'coast',status:'missing'})[0].entries.every(e=>!e.found&&e.hint))
 assert.deepEqual(s,before)
 assert.throws(()=>collectionAlbums(s,{region:'constructor'}))
 assert.throws(()=>collectionAlbums(s,{kind:'bogus'}))
 assert.throws(()=>collectionAlbums(s,{status:'bogus'}))
})
test('full regional album is recognized once without touching rewards',()=>{
 const s=fresh();s.boss=true;s.journey.coast={sites:[0,1],secret:true,won:true}
 assert.equal(syncCollections(s).filter(x=>x.startsWith('collection:coast:')).length,4)
 assert.equal(collectionAlbums(s,{region:'coast'})[0].complete,true)
 assert.deepEqual(syncCollections(JSON.parse(JSON.stringify(s))),[])
 assert.equal(s.xp,17);assert.equal(s.rpg.treasure,3)
})
test('invalid imported records are rejected atomically',()=>{
 for(const bad of [null,[],{}, {found:[id('green','moonherb'),id('green','moonherb')]},{found:['__proto__']},{found:[7]},{found:'herb'}]){
  const s={...fresh(),collections:bad},before=structuredClone(s)
  assert.throws(()=>syncCollections(s),/Ungültiger Sammlungsstand/)
  assert.deepEqual(s,before)
 }
})
