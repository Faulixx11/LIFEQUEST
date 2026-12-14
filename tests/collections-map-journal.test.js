import test from 'node:test'
import assert from 'node:assert/strict'
import {mapJournalPage,MAP_JOURNAL_ROUTE} from '../src/collections/map-journal.js'
import {treasureMaps,treasureMapCompleted} from '../src/collections/treasure-maps.js'
const fresh=()=>({boss:false,secret:false,wilds:{collected:[],fragment:false},journey:{coast:{sites:[]},peak:{sites:[]}},xp:2,rpg:{treasure:3}})
function harness(s,arg,options={}){
 let html='',title='',saves=0,controls=[],current=arg
 const api={s,panel(t,h){title=t;html=h},card:x=>x,row:(...a)=>a.join(''),btn:(label,fn)=>{controls.push({label,fn});return '<button>'+label+'</button>'},nav:(label,page,arg)=>{controls.push({label,fn:()=>api.go(page,arg)});return '<button>'+label+'</button>'},save(){saves++},go(page,arg){current=arg;controls=[];mapJournalPage(page,arg,api,options)}}
 const render=()=>{controls=[];return mapJournalPage(MAP_JOURNAL_ROUTE,current,api,options)}
 render()
 return {api,render,get html(){return html},get title(){return title},get saves(){return saves},click(label){const c=controls.find(c=>c.label===label);assert.ok(c,label);c.fn()},has(label){return controls.some(c=>c.label===label)}}
}
test('journal list is gated, route is namespaced and rendering is read-only',()=>{
 const s=fresh(),before=structuredClone(s),h=harness(s,null)
 assert.equal(h.title,'Schatzkarten')
 assert.match(h.html,/Die vergessene Waldkarte/)
 assert.doesNotMatch(h.html,/Karte der Heimkehr/)
 assert.equal(h.saves,0);assert.deepEqual(s,before)
 assert.equal(mapJournalPage('other',null,h.api),false)
 assert.ok(h.has('Karte öffnen'));h.click('Karte öffnen')
 assert.equal(h.title,'Die vergessene Waldkarte')
})
test('keyboard/button path assembles found fragments and only writes accepted actions',()=>{
 const s=fresh();s.wilds={collected:['herb','chest'],fragment:true}
 const h=harness(s,'map:green')
 h.click('Einfügen · Sylvars Spur');h.click('Einfügen · Mondkraut');h.click('Einfügen · Wegtruhe')
 assert.equal(h.saves,3)
 h.click('Reihenfolge prüfen')
 assert.equal(h.saves,3);assert.match(h.html,/Reihenfolge stimmt noch nicht/)
 assert.doesNotMatch(h.html,/Zielhinweis/)
 h.click('Neu ordnen')
 h.click('Einfügen · Mondkraut');h.click('Einfügen · Wegtruhe');h.click('Einfügen · Sylvars Spur')
 h.click('Reihenfolge prüfen')
 assert.equal(h.saves,8);assert.match(h.html,/Zielhinweis/)
 assert.equal(h.has('Neu ordnen'),false);assert.equal(h.has('Reihenfolge prüfen'),false)
 assert.equal(treasureMapCompleted(s,'map:green'),false)
 s.secret=true;h.render()
 assert.match(h.html,/Archiv gefunden/);assert.equal(treasureMapCompleted(s,'map:green'),true)
 assert.equal(s.xp,2);assert.equal(s.rpg.treasure,3)
})
test('hint controls reveal only their level and never save or create state',()=>{
 const s=fresh(),before=structuredClone(s),h=harness(s,'map:green')
 assert.doesNotMatch(h.html,/X 32/)
 h.click('Inschrift-Hilfe');assert.match(h.html,/Reise von Greenhaven nach Osten/)
 assert.doesNotMatch(h.html,/X 32/)
 h.click('Fundorte');assert.match(h.html,/X 32 · Z 10/)
 h.click('Ohne Hinweis');assert.doesNotMatch(h.html,/X 32/)
 assert.deepEqual(s,before);assert.equal(h.saves,0)
})
test('reload renders solved map, optional external routes are explicit and unknown route args safe',()=>{
 const s=fresh();s.wilds={collected:['herb','chest'],fragment:true}
 const h=harness(s,'map:green',{albumRoute:'collections',atlasRoute:'atlas',rewardRoute:'chronicle'})
 for(const title of ['Mondkraut','Wegtruhe','Sylvars Spur'])h.click('Einfügen · '+title)
 h.click('Reihenfolge prüfen')
 assert.ok(h.has('Reisekarte öffnen'));assert.ok(h.has('Entdeckungsalbum'))
 const loaded=JSON.parse(JSON.stringify(s)),again=harness(loaded,'map:green')
 assert.match(again.html,/Zielhinweis/);assert.equal(again.saves,0)
 assert.equal(again.has('Reisekarte öffnen'),false)
 loaded.secret=true
 const complete=harness(loaded,'map:green',{rewardRoute:'chronicle'})
 assert.ok(complete.has('Zur Belohnungsübersicht'))
 const invalid=harness(loaded,{id:'constructor',hint:99,notice:'__proto__'})
 assert.equal(invalid.title,'Schatzkarten')
})
