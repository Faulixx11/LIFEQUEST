import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3,Box3} from 'three'
import {initRpg} from '../src/reality.js'
import {initFauna,recruit,faunaPage} from '../src/fauna.js'
import {battle,creature,activeBond} from '../src/battle.js'
import {routineIds,routineSample,ecologyProfile,ecologyEnvironment,companionHint,normalizeFieldNotes} from '../src/creature-ecology.js'
import {newPactIds} from '../src/creature-catalog.js'

function load(s={history:[],xp:0,time:'Tag',weather:'Sonne'}){
  initRpg(s);initFauna(s);return s
}
function exercise(s=load(),move=(p,dx,dz)=>{p.x+=dx;p.z+=dz}){
  const scene=new Scene(),player=new Vector3(),hero=new Group(),messages=[],wins=[]
  let t=0,saves=0
  const b=battle({s,scene,player,hero,height:()=>0,move,sound(){},death(){},win:id=>wins.push(id),toast:m=>messages.push(m),save(){saves++}})
  return {...b,s,scene,player,messages,wins,advance:n=>{for(let i=0;i<n;i++)b.update(t+=.1,.1)},saves:()=>saves}
}
test('Every existing catalog pact has a bounded, reproducible climate-sensitive routine',()=>{
  assert.deepEqual(routineIds,newPactIds)
  const home={x:72,z:21},player={x:0,z:0},position=home
  const signatures=new Set()
  for(const id of routineIds){
    const p=ecologyProfile(id),fav={day:p.preferred,weather:p.weather},other={day:p.preferred==='night'?'day':'night',weather:p.weather==='Regen'?'Sonne':'Regen'}
    let rest=0,otherRest=0
    const points=[]
    for(let time=0;time<120;time+=.2){
      const args={time,seed:42,home,player,position,environment:fav}
      const a=routineSample(id,args)
      assert.deepEqual(a,routineSample(id,args))
      assert.ok(Math.hypot(a.x-home.x,a.z-home.z)<=p.radius+.000001)
      assert.ok(Math.hypot(a.dx,a.dz)<=a.speed+.000001)
      if(a.resting)rest++
      if(routineSample(id,{...args,environment:other}).resting)otherRest++
      if(points.length<4)points.push([a.x,a.z,a.activity])
    }
    assert.ok(rest>0&&otherRest>rest,id)
    signatures.add(JSON.stringify([p,points]))
  }
  assert.equal(signatures.size,routineIds.length)
  assert.deepEqual(ecologyEnvironment({time:'Nacht',weather:'Schnee'}),{day:'night',weather:'Schnee'})
  assert.deepEqual(ecologyEnvironment({time:'Auto',weather:'Auto',season:'Winter'},new Date(2026,11,1,22)),{day:'night',weather:'Schnee'})
})
test('Real scene actors use different routes and obey the existing movement callback',()=>{
  const b=exercise(load(),(p,dx,dz)=>{if(p.x+dx>=0)p.x+=dx;p.z+=dz})
  b.player.set(0,0,-12)
  const moss=b.add('mossbell',3,2),sand=b.add('sandskein',9,2)
  let traveled=false
  for(let i=0;i<500;i++){
    b.advance(1)
    assert.ok(moss.position.x>=0&&sand.position.x>=0)
    assert.ok(Math.hypot(moss.position.x-3,moss.position.z-2)<=1.8001)
    assert.ok(Math.hypot(sand.position.x-9,sand.position.z-2)<=3.3001)
    if(Math.hypot(sand.position.x-9,sand.position.z-2)>.4)traveled=true
  }
  assert.ok(traveled)
  b.clear()
})
test('Streamed duplicate descriptors are idempotent and can unload and reload',()=>{
  const b=exercise(),slot={type:'mossbell',x:20,z:20,scale:1}
  const a=b.add(slot.type,slot.x,slot.z,slot)
  assert.equal(b.add(slot.type,slot.x,slot.z,{...slot}),a)
  assert.equal(b.status().count,1)
  assert.ok(b.remove(a))
  assert.equal(b.status().count,0)
  const c=b.add(slot.type,slot.x,slot.z,{...slot})
  assert.notEqual(c,a)
  assert.equal(b.status().count,1)
  b.clear()
})
test('Observation is reset off-screen; a valid field note survives JSON reload',()=>{
  const s=load(),b=exercise(s,()=>{})
  const slot={type:'mossbell',x:0,z:6,biome:'emerald'}
  b.add(slot.type,slot.x,slot.z,slot)
  b.advance(20)
  b.player.z=-60;b.advance(1)
  b.player.z=0;b.advance(15)
  assert.ok(!s.fauna.observed.includes('mossbell'))
  b.advance(20)
  assert.ok(s.fauna.observed.includes('mossbell'))
  assert.equal(s.fauna.fieldNotes.mossbell.habitat,'emerald')
  assert.equal(s.fauna.fieldNotes.mossbell.day,'day')
  const restored=load(JSON.parse(JSON.stringify(s)))
  assert.deepEqual(restored.fauna.fieldNotes,s.fauna.fieldNotes)
  assert.ok(recruit(restored,'mossbell'))
  assert.deepEqual(b.wins,[])
  assert.deepEqual(normalizeFieldNotes({mossbell:{activity:'<script>',day:'day',weather:'Sonne',habitat:'emerald'}},['mossbell']),{})
  let html=''
  const api={s:restored,row:(...a)=>a.join(''),gr:()=>'',card:x=>x,btn:()=>'',panel:(_,v)=>{html=v},nav:()=>'',toast(){},sound(){},refresh(){},go(){},esc:x=>x}
  faunaPage('fauna','mossbell',api)
  assert.match(html,/Feldnotiz/)
  b.clear()
})
test('Three companion field skills emit a real scene signal and a single text hint per species',()=>{
  for(const [id,kind] of [['briarfox','trail'],['tideglow','light'],['stormfin','wind'],['sailbeak','wind'],['windhoof','trail'],['nightfan','light']]){
    const s=load();s.bestiary.push(id);assert.ok(recruit(s,id))
    const b=exercise(s,()=>{})
    assert.equal(companionHint(activeBond(s)).kind,kind)
    b.add('mossbell',0,15)
    const before=b.scene.children[0].children.length
    b.advance(1)
    assert.ok(b.scene.children[0].children.length>before)
    assert.equal(b.messages.filter(m=>m.includes('Moosglocke')).length,1)
    b.advance(150)
    assert.equal(b.messages.filter(m=>m.includes('Moosglocke')).length,1)
    assert.ok(!s.fauna.seen.includes('mossbell'))
    assert.deepEqual(b.wins,[])
    b.clear()
  }
})
test('Resting model posture interpolates and recovers without changing evolution state',()=>{
  const scene=new Scene(),{root,pose,setRoutine,setEvolution}=creature(scene,'stormfin')
  setEvolution(3)
  pose(0,false,0,0,0,0,1,1)
  const initial=root.children[0].position.y
  setRoutine(true)
  for(let i=0;i<50;i++)pose(0,false,0,0,0,0,1,1)
  assert.ok(root.children[0].position.y<initial-.15)
  setRoutine(false)
  for(let i=0;i<50;i++)pose(0,false,0,0,0,0,1,1)
  assert.ok(Math.abs(root.children[0].position.y-initial)<.001)
  assert.ok(new Box3().setFromObject(root,true).max.toArray().every(Number.isFinite))
  root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
})
