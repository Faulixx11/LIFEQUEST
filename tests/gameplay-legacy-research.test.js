import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3,Box3} from 'three'
import {initRpg} from '../src/reality.js'
import {initFauna,recruit} from '../src/fauna.js'
import {battle,creature,species,activeBond,pactIds,faunaPet} from '../src/battle.js'
import {legacyRoutineIds,researchIds,ecologyProfile,routineSample,researchWindow} from '../src/creature-ecology.js'

function load(s={history:[],xp:0,time:'Tag',weather:'Sonne'}){
  initRpg(s);initFauna(s);return s
}
function exercise(s=load(),options={}){
  const scene=new Scene(),player=new Vector3(),hero=new Group(),messages=[],wins=[]
  let t=0
  const b=battle({s,scene,player,hero,height:()=>0,move(){},sound(){},death(){},
    win:id=>wins.push(id),toast:m=>messages.push(m),...options})
  return {...b,s,scene,player,messages,wins,advance:n=>{for(let i=0;i<n;i++)b.update(t+=.1,.1)}}
}
const distance=id=>{
  const p=researchWindow(id,species[id],null)
  return (p.min+p.range)/2
}
test('Thirty field pacts have deterministic routines; Sylvar remains a guardian encounter',()=>{
  assert.equal(legacyRoutineIds.length,8)
  assert.equal(researchIds.length,30)
  assert.deepEqual(new Set(researchIds),new Set(pactIds.filter(id=>id!=='mini')))
  assert.equal(ecologyProfile('mini'),null)
  assert.equal(ecologyProfile('constructor'),null)
  for(const id of legacyRoutineIds){
    const p=ecologyProfile(id),home={x:14,z:22},player={x:0,z:0},environment={day:p.preferred,weather:p.weather}
    const args={time:31,seed:42,home,player,environment}
    assert.deepEqual(routineSample(id,args),routineSample(id,args))
    const sample=routineSample(id,args),window=researchWindow(id,species[id],null)
    assert.ok(Math.hypot(sample.x-home.x,sample.z-home.z)<=p.radius+.000001)
    assert.ok(window.min>species[id].reach&&window.range>window.min)
    assert.ok(window.seconds>=3)
  }
})
test('All eight legacy field species can be researched and recruited without a victory',()=>{
  const s=load(),b=exercise(s)
  const xp=s.xp
  for(const id of legacyRoutineIds){
    const actor=b.add(id,0,distance(id))
    b.advance(45)
    assert.ok(s.fauna.observed.includes(id),id)
    assert.ok(s.fauna.fieldNotes[id],id)
    assert.ok(b.remove(actor))
  }
  assert.equal(b.status().hp,b.status().maxHp)
  assert.deepEqual(s.bestiary,[])
  assert.deepEqual(b.wins,[])
  assert.equal(s.xp,xp)
  const restored=load(JSON.parse(JSON.stringify(s)))
  for(const id of legacyRoutineIds)assert.ok(recruit(restored,id),id)
  assert.equal(recruit(restored,'mini'),false)
  b.clear()
})
test('Peaceful resonance grows once per different species even after defeat and reload',()=>{
  let s=load();s.bestiary.push('slime','hare')
  assert.ok(recruit(s,'slime'))
  const xp=s.xp
  let b=exercise(s)
  const observe=id=>{const actor=b.add(id,0,distance(id));b.advance(45);b.remove(actor)}
  observe('hare')
  assert.equal(s.fauna.bonds.slime.xp,1)
  assert.ok(s.fauna.fieldNotes.hare)
  observe('hare');assert.equal(s.fauna.bonds.slime.xp,1)
  b.clear();s=load(JSON.parse(JSON.stringify(s)));b=exercise(s)
  observe('hare');assert.equal(s.fauna.bonds.slime.xp,1)
  observe('owl');assert.equal(activeBond(s).level,2)
  observe('ray');observe('crab')
  assert.equal(activeBond(s).level,3)
  assert.equal(s.fauna.visual,1)
  assert.equal(s.xp,xp)
  assert.deepEqual(b.wins,[])
  b.clear()
})
test('A successful non-damaging spell interrupts ongoing observation',()=>{
  const b=exercise()
  b.add('mossbell',0,6)
  b.advance(20)
  assert.match(b.status().target.warning,/Beobachten/)
  assert.ok(b.cast(2))
  b.advance(18)
  assert.ok(!b.s.fauna.observed.includes('mossbell'))
  b.advance(25)
  assert.ok(b.s.fauna.observed.includes('mossbell'))
  b.clear()
})
test('Idle movement does not cross legacy automatic encounter distance by itself',()=>{
  const b=exercise(load(),{move:(p,dx,dz)=>{p.x+=dx;p.z+=dz}})
  const actor=b.add('slime',0,species.slime.reach+.2)
  for(let i=0;i<350;i++){
    b.advance(1)
    assert.ok(Math.hypot(actor.position.x,actor.position.z)>=species.slime.reach-.00001)
  }
  assert.equal(b.status().hp,b.status().maxHp)
  b.player.copy(actor.position).add(new Vector3(0,0,-2))
  b.advance(14)
  assert.match(b.status().target.warning,/Ausweichen|Zurück/)
  b.clear()
})
test('Legacy rest pose is reversible and does not change model identity',()=>{
  const scene=new Scene(),{root,pose,setRoutine}=creature(scene,'owl')
  pose(0,false,0,0,0,0,1,1)
  const initial=root.children[0].position.y
  setRoutine(true)
  for(let i=0;i<50;i++)pose(0,false,0,0,0,0,1,1)
  assert.ok(root.children[0].position.y<initial-.08)
  setRoutine(false)
  for(let i=0;i<50;i++)pose(0,false,0,0,0,0,1,1)
  assert.ok(Math.abs(root.children[0].position.y-initial)<.001)
  assert.ok(new Box3().setFromObject(root,true).max.toArray().every(Number.isFinite))
  root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
})

test('Actual follower movement, rest and resonance animate the existing companion model',()=>{
  for(const id of ['owl','mossbell']){
    const s=load();s.bestiary.push(id);assert.ok(recruit(s,id))
    const pet=faunaPet(s)
    let time=0
    assert.equal(pet.userData.motion,'idle')
    for(let i=0;i<10;i++){pet.position.x+=.2;pet.userData.tick(time+=.1)}
    assert.equal(pet.userData.motion,'following')
    for(let i=0;i<25;i++)pet.userData.tick(time+=.1)
    assert.equal(pet.userData.motion,'resting')
    s.fauna.bonds[id].xp=1;pet.userData.tick(time+=.1)
    assert.equal(pet.userData.motion,'resonating')
    pet.userData.tick(time)
    assert.equal(pet.userData.motion,'resonating')
    for(let i=0;i<12;i++)pet.userData.tick(time+=.1)
    assert.equal(pet.userData.motion,'resting')
    pet.position.x+=300;pet.userData.tick(time+=.1)
    assert.equal(pet.userData.motion,'idle')
    assert.ok(new Box3().setFromObject(pet,true).max.toArray().every(Number.isFinite))
    pet.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
  }
})
