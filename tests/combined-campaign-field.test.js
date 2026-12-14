import test from 'node:test'
import assert from 'node:assert/strict'
import {field} from '../src/field.js'
import {initRpg} from '../src/reality.js'
import {initWilds,gateNeeds} from '../src/wilds.js'
import {initEconomy,transact} from '../src/economy.js'
import {initFauna} from '../src/fauna.js'
import {initJourney,chapters,eldoriaChapter,journeyPage,completeChapter} from '../src/journey.js'
import {initGrand,grandPage} from '../src/grand.js'
import {sealState,sealHint} from '../src/seal-puzzle.js'
import {orvynTechnique} from '../src/orvyn.js'

const noop=()=>{}
function initialize(s){initRpg(s);initWilds(s);initEconomy(s);initFauna(s);initJourney(s);initGrand(s)}
test('Combined campaign, RPG and gameplay: regional 3D interactions, continuous dungeon walks, all nine seals, guardian victories and reload',()=>{
 const inserted=!chapters.includes(eldoriaChapter);if(inserted)chapters.push(eldoriaChapter)
 let trip
 const oldGlobals=Object.fromEntries(['innerWidth','innerHeight','devicePixelRatio','document'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]))
 const ctx=new Proxy({},{get:()=>()=>ctx})
 Object.assign(globalThis,{innerWidth:700,innerHeight:600,devicePixelRatio:1,document:{createElement:()=>({getContext:()=>ctx})}})
 const renderer={shadowMap:{},setSize:noop,setPixelRatio:noop,render:noop}
 try{
  const s={style:{skin:'#edb384',hair:'#653421',shirt:'#234956',pants:'#42657f',shoes:'#85492b',cut:0,hat:0},
   zone:'green',quality:'Low',history:[],seals:[0,2,1],visits:[],xp:0,coins:75,wood:4,stone:2,skills:{},receipts:{},met:true,weather:'Sonne',season:'Sommer',time:'Tag',boss:false}
  initialize(s)
  // Early discoveries are fixtures; PR57 separately exercises actual Greenhaven walking.
  s.wilds.collected=['herb','chest'];s.wilds.fragment=true
  assert.ok(transact(s,'forestKey'));assert.deepEqual(gateNeeds(s),[])
  s.wilds.open=true;s.boss=true
  let buttons=new Map(),page='',arg,html='',overlay,messages=[]
  const travel=(z,x,v)=>trip.start(z,x,v)
  const api={s,nav:(label,p,a)=>api.btn(label,()=>go(p,a)),btn:(label,fn)=>{buttons.set(label,fn);return label},
   row:(...a)=>a.join(' '),card:String,panel:(title,body)=>{html=title+' '+body},save:noop,close:noop,
   toast:t=>messages.push(t),go,hud:noop,sparkles:noop}
  function go(p,a){
   page=p;arg=a;buttons=new Map()
   assert.ok(grandPage(p,a,api)||journeyPage(p,a,api,travel),'Unhandled page '+p)
  }
  function click(label){const fn=buttons.get(label);assert.equal(typeof fn,'function',page+' lacks '+label);fn()}
  function createField(){
   s.rpg.power=12;s.rpg.armorBonus=80;s.rpg.difficulty=.5
   trip=field(renderer,{},s,{busy:()=>false,page:()=>'',go,overlay:o=>{overlay=o},save:noop,sound:noop,toast:t=>messages.push(t)})
  }
  function approach(x,z,expected,argExpected){
   // Warp to a checkpoint, then use the real nearest-marker interaction.
   trip.warp(x,z);trip.interact()
   assert.equal(page,expected,s.zone+': '+x+','+z+' at '+trip.position().toArray())
   if(argExpected!==undefined)assert.equal(arg,argExpected)
  }
  function walkTo(x,z){
   // The field's actual joystick, movement substeps, collision and terrain
   // are exercised. No position assignment or warp is used inside dungeons.
   for(let n=0;n<600;n++){
    const p=trip.position(),dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
    if(d<.17){trip.joy(0,0);return}
    const scale=Math.min(1,d/.55)/d
    trip.joy(dx*scale,dz*scale);trip.tick(.04)
   }
   trip.joy(0,0);assert.fail(s.zone+' walk blocked at '+trip.position().toArray()+' -> '+x+','+z)
  }
  function walkRoute(points){for(const [x,z] of points)walkTo(x,z)}
  const dungeonRoutes={
   coast:{
    seals:[
     [[-3.3,15],[-3.3,7.5],[0,7.5]],
     [[5,7.5],[5,9.5]],
     [[5,7.5],[-5,7.5],[-5,9.5]]
    ],
    arena:[[-5,7.5],[1.5,7.5],[1.5,3.5],[0,3.5],[0,-13]]
   },
   peak:{
    seals:[
     [[0,12.5],[5,12.5]],
     [[-5,12.5]],
     [[0,12.5],[0,7.5]]
    ],
    arena:[[1.5,7.5],[1.5,-3.5],[-4.5,-3.5],[-4.5,-9.5],[0,-9.5],[0,-13]]
   },
   eldoria:{
    seals:[
     [[0,7.5]],
     [[5,7.5],[5,9.5]],
     [[5,7.5],[-5,7.5],[-5,9.5]]
    ],
    arena:[[-5,7.5],[1.5,7.5],[1.5,3.5],[0,3.5],[0,-13]]
   }
  }
  createField();trip.start('green',0,12)
  for(const c of chapters){
   go('regions');click('Reisen · '+c.name);assert.equal(s.zone,c.id)
   approach(-2,9,'chapterNPC');click('Auftrag annehmen')
   assert.equal(s.journey[c.id].met,true)
   approach(c.landmarks[0][0],c.landmarks[0][1]+2,'landmark',0)
   approach(c.landmarks[1][0],c.landmarks[1][1]+2,'landmark',1)
   assert.deepEqual(s.journey[c.id].sites,[0,1])
   approach(0,-16,'chapterPortal');click(c.hall+' betreten');assert.equal(s.zone,c.dungeon)
   for(const [stage,i] of c.order.entries()){
    walkRoute(dungeonRoutes[c.id].seals[stage]);trip.interact()
    assert.equal(page,'chapterSeal',c.id+' seal '+i);assert.equal(arg,i)
    while(!sealState(c.id,stage,s.journey[c.id].setting).ready){
     const h=sealHint(c.id,stage,s.journey[c.id].setting);assert.ok(h);click(h.label)
    }
    click('Siegel erwecken')
   }
   assert.deepEqual(s.journey[c.id].solved,c.order)
   walkRoute(dungeonRoutes[c.id].arena)
   let phase=0,wait=0
   for(let i=0;i<2400&&!s.journey[c.id].won;i++){
    const target=overlay?.state?.target
    if(target?.phase&&target.phase!==phase){phase=target.phase;wait=32}
    if(wait>0)wait--
    else if(i%5===0)trip.cast(0)
    trip.tick(.05)
   }
   assert.ok(s.journey[c.id].won,c.boss+' remained undefeated')
   assert.equal(page,'chapterWin')
   assert.equal(s.rpg.owned.filter(id=>id===c.reward).length,1)
   assert.equal(completeChapter(s,c),false)
   click('Zurück · '+c.name)
   assert.equal(s.zone,c.id)
   const saved=JSON.parse(JSON.stringify(s))
   trip.stop();trip=null;Object.assign(s,saved);initialize(s)
   assert.ok(s.journey[c.id].won);assert.equal(s.rpg.owned.filter(id=>id===c.reward).length,1)
   createField();trip.start(s.zone,0,12)
  }
  assert.equal(eldoriaChapter.technique,orvynTechnique)
  assert.equal(s.rpg.experiences,0);assert.equal(s.history.length,0)
  assert.ok(s.rpg.owned.includes('mirrorcompass'))
  go('grand');assert.match(html,/Reisebriefe/)
  assert.match(html,/IV · Die Stadt der verlorenen Karten/)
 }finally{
  trip?.stop()
  if(inserted)chapters.pop()
  for(const [k,d] of Object.entries(oldGlobals))if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]
 }
})
