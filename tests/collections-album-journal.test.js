import test from 'node:test'
import assert from 'node:assert/strict'
import {collectionJournalView,collectionAlbumPage,ALBUM_JOURNAL_ROUTE} from '../src/collections/album-journal.js'
import {syncCollections} from '../src/collections/albums.js'
const fresh=()=>({wilds:{collected:[],fragment:false},boss:false,journey:{coast:{sites:[]},peak:{sites:[]}}})
const greenMaps=()=>[{id:'map:green',region:'green',fragments:[
 {id:'map:green:herb',title:'Mondkraut-Skizze',found:true},
 {id:'map:green:chest',title:'Truhen-Skizze',found:false},
 {id:'map:green:sylvar',title:'Sylvar-Skizze',found:false}
]}]
test('map fragments join existing albums without storing duplicate evidence',()=>{
 const s=fresh();s.wilds.collected=['herb'];syncCollections(s)
 const before=structuredClone(s),v=collectionJournalView(s,{},greenMaps())
 assert.deepEqual(v.totals,{discovered:2,total:7})
 assert.equal(v.albums[0].entries.filter(e=>e.kind==='map-fragment').length,3)
 assert.equal(v.albums[0].entries.find(e=>e.id==='map:green:herb').mapId,'map:green')
 assert.deepEqual(s,before)
 assert.equal(collectionJournalView(s).totals.total,4)
})
test('filter does not change totals, invalid filters fall back safely and locked regions remain hidden',()=>{
 const s=fresh(),maps=[...greenMaps(),{id:'map:coast',region:'coast',fragments:[{id:'map:coast:guide',title:'Nami',found:true}]}]
 const v=collectionJournalView(s,{region:'green',kind:'map-fragment',status:'missing'},maps)
 assert.equal(v.albums.length,1);assert.equal(v.albums[0].entries.length,2)
 assert.equal(v.albums[0].total,7);assert.equal(v.totals.total,7)
 assert.deepEqual(collectionJournalView(s,{region:'constructor',kind:'toString',status:'__proto__'}).filters,{region:undefined,kind:undefined,status:'all'})
 assert.throws(()=>collectionJournalView(s,{},[...greenMaps(),...greenMaps()]),/Ungültiges Kartenfragment/)
})
test('album completion includes optional map fragments rather than a second counter',()=>{
 const s=fresh();s.wilds={collected:['herb','chest'],fragment:true};s.boss=true
 const maps=greenMaps()
 assert.equal(collectionJournalView(s,{},maps).albums[0].complete,false)
 maps[0].fragments.forEach(p=>p.found=true)
 const v=collectionJournalView(s,{},maps)
 assert.equal(v.albums[0].complete,true);assert.equal(v.albums[0].discovered,7)
 assert.equal(v.albums[1].id,'coast')
})
test('real panel controls filter and link to a map without saving state',()=>{
 const s=fresh(),before=structuredClone(s),options={maps:greenMaps,mapRoute:'collectionMaps'}
 let html='',title='',controls=[],route
 const api={s,panel(t,h){title=t;html=h},card:x=>x,row:(...a)=>a.join(''),btn:(label,fn)=>{controls.push({label,fn});return '<button>'+label+'</button>'},nav:(label,page,arg)=>{controls.push({label,fn:()=>api.go(page,arg)});return '<button>'+label+'</button>'},go(page,arg){route={page,arg};controls=[];collectionAlbumPage(page,arg,api,options)}}
 const click=label=>{const c=controls.find(c=>c.label===label);assert.ok(c,label);c.fn()}
 assert.equal(collectionAlbumPage(ALBUM_JOURNAL_ROUTE,null,api,options),true)
 assert.equal(title,'Entdeckungsjournal');assert.match(html,/Spuren deiner Reise/)
 click('Kartenfragmente');click('Offen')
 assert.match(html,/Truhen-Skizze/);assert.doesNotMatch(html,/Mondkraut-Skizze/)
 assert.match(html,/1 \/ 7/)
 click('Schatzkarte öffnen')
 assert.deepEqual(route,{page:'collectionMaps',arg:{id:'map:green',hint:0}})
 assert.deepEqual(s,before);assert.equal(collectionAlbumPage('other',null,api),false)
})
