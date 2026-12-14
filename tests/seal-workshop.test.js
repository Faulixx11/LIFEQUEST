import test from 'node:test'
import assert from 'node:assert/strict'
import {sealState,sealHint,sealPuzzle,mirrorSealState} from '../src/seal-puzzle.js'
import {chapters,eldoriaChapter,initJourney} from '../src/journey.js'

const ids=['coast','peak','eldoria']
test('Every regional seal has one solution and a legal, finite hint path from every saved state',()=>{
 for(const id of ids)for(let stage=0;stage<3;stage++){
  const states=Array.from({length:8},(_,value)=>sealState(id,stage,value))
  assert.equal(states.filter(s=>s.ready).length,1,id+':'+stage)
  for(const initial of states){
   let state=initial,steps=0
   const h=sealHint(id,stage,state.value)
   if(state.ready){assert.equal(h,null);continue}
   assert.ok(h.steps>=1&&h.steps<=7)
   while(!state.ready){
    const next=sealHint(id,stage,state.value)
    const move=state.moves.find(m=>m.label===next?.label)
    assert.ok(move?.allowed)
    state=sealState(id,stage,move.next)
    steps++;assert.ok(steps<=7)
   }
   assert.equal(steps,h.steps)
  }
 }
 for(const v of [-1,8,NaN,null,1.5,'1'])assert.equal(sealState('coast',0,v),null)
 for(const id of ['green','__proto__',null])assert.equal(sealState(id,0,0),null)
 assert.equal(sealHint('peak',3,0),null)
})
test('Legacy action labels, target values and transitions are unchanged',()=>{
 assert.deepEqual([0,1,2].map(n=>sealState('coast',n,0).target),[3,4,5])
 for(let v=0;v<8;v++){
  assert.deepEqual(sealState('coast',0,v).moves.map(m=>m.next),[v+3,v-2])
  assert.deepEqual(sealState('peak',0,v).moves.map(m=>m.next),[v^6,v^7,v^3])
  for(let stage=0;stage<3;stage++){
   const mirror=mirrorSealState(stage,v),model=sealState('eldoria',stage,v)
   assert.equal(model.ready,mirror.ready)
   assert.deepEqual(model.lights,mirror.lights)
   assert.deepEqual(model.moves.map(({label,next})=>({label,next})),mirror.moves)
  }
 }
})
function setup(id){
 const c=chapters.find(c=>c.id===id)??eldoriaChapter
 const s={zone:c.dungeon,boss:true,journey:{}}
 const j={solved:[],setting:0,key:true};s.journey[c.id]=j
 let buttons=new Map(),output='',saves=0,toasts=[],closes=0
 const api={s,btn:(label,fn)=>{buttons.set(label,fn);return label},card:String,row:(...a)=>a.join(' '),
  panel:(title,body)=>{output=title+' '+body},save(){saves++},toast:t=>toasts.push(t),close(){closes++},
  go:(page,arg)=>{assert.equal(page,'chapterSeal');render(arg)}}
 function render(index=c.order[j.solved.length]){buttons=new Map();return sealPuzzle(c,j,index,api)}
 return {c,s,j,render,get buttons(){return buttons},get output(){return output},get saves(){return saves},get toasts(){return toasts},get closes(){return closes}}
}
test('Water controls provide a labelled state, legal preview and a read-only hint; invalid moves never save',()=>{
 const t=setup('coast')
 assert.ok(t.render())
 assert.match(t.output,/role="meter"/);assert.match(t.output,/aria-valuenow="0"/)
 assert.match(t.output,/Ziel 3/);assert.match(t.output,/Wirkung der Schalter ansehen/)
 t.buttons.get('Hinweis anzeigen')()
 assert.match(t.toasts.at(-1),/Flut \+3/);assert.equal(t.saves,0)
 t.buttons.get('Ebbe −2')()
 assert.equal(t.j.setting,0);assert.equal(t.saves,0)
 t.buttons.get('Flut +3')()
 assert.match(t.output,/aria-valuenow="3"/);assert.match(t.output,/Richtige Stellung/)
 const confirm=t.buttons.get('Siegel erwecken');confirm();confirm()
 assert.deepEqual(t.j.solved,[1]);assert.equal(t.j.setting,0);assert.equal(t.saves,2);assert.equal(t.closes,1)
})
test('Three-light panels expose named states without requiring color; hint and reset do not advance stages',()=>{
 for(const id of ['peak','eldoria']){
  const t=setup(id);t.render()
  assert.match(t.output,/Aktueller Zustand der drei Lichter/)
  assert.match(t.output,/Links/);assert.match(t.output,/Mitte/);assert.match(t.output,/Rechts/)
  assert.match(t.output,/Dunkel/);assert.match(t.output,/Kein Zeitlimit/)
  const h=sealHint(id,0,0);t.buttons.get(h.label)()
  assert.notEqual(t.j.setting,0);assert.equal(t.j.solved.length,0)
  t.buttons.get('Hinweis anzeigen')?.()
  assert.equal(t.saves,1)
  t.buttons.get('Neu beginnen')?.()
  if(!sealState(id,0,t.j.setting).ready)assert.equal(t.j.setting,0)
 }
})
test('Stale panels, wrong seals and old chapter references cannot mutate the current save',()=>{
 const t=setup('coast');t.render()
 const stale=t.buttons.get('Flut +3')
 t.render();stale();assert.equal(t.saves,0)
 const move=t.buttons.get('Flut +3');t.s.zone='coast';move();assert.equal(t.saves,0)
 t.s.zone='tide';t.s.journey.coast={...t.j};move();assert.equal(t.saves,0)
 t.s.journey.coast=t.j;t.render(0)
 assert.match(t.output,/Ein anderes Siegel/);assert.equal(t.buttons.size,0)
 assert.equal(t.render(99),false);assert.equal(t.saves,0)
})
test('Existing saved setting is reconstructed without migration and all three acts complete through actual panel inputs',()=>{
 const inserted=!chapters.includes(eldoriaChapter);if(inserted)chapters.push(eldoriaChapter)
 try{
  for(const c of chapters){
   const t=setup(c.id)
   for(let stage=0;stage<3;stage++){
    t.render(c.order[stage])
    while(!sealState(c.id,stage,t.j.setting).ready){
     const h=sealHint(c.id,stage,t.j.setting);t.buttons.get(h.label)()
     const s={zone:c.dungeon,boss:true,journey:structuredClone(t.s.journey),rpg:{experiences:0}}
     if(c.id!=='coast')s.journey.coast={won:true}
     if(c.id==='eldoria')s.journey.peak={won:true}
     initJourney(s);assert.equal(s.journey[c.id].setting,t.j.setting)
    }
    t.buttons.get('Siegel erwecken')()
   }
   assert.deepEqual(t.j.solved,c.order)
  }
 }finally{if(inserted)chapters.pop()}
})
