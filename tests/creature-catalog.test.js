import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Group,Vector3} from 'three'
import {initRpg} from '../src/reality.js'
import {initFauna,recruit,faunaPage} from '../src/fauna.js'
import {activeBond,battle,creature,faunaPet,pactIds,species,travelBoost} from '../src/battle.js'
import {creatureCatalog,newPactIds,optionalBossIds,habitatPool,habitatVariant,creaturePattern,fieldObservation} from '../src/creature-catalog.js'
import {generateChunk,biomeAt,biomes} from '../src/wilds.js'

function load(s={history:[],xp:0}){
  initRpg(s);initFauna(s);return s
}
function exercise(s=load()){
  const scene=new Scene(),player=new Vector3(),hero=new Group(),wins=[],messages=[]
  let saves=0,deaths=0,time=0
  const b=battle({s,scene,player,hero,height:()=>0,move(){},sound(){},
    death(){deaths++},win:id=>wins.push(id),toast:t=>messages.push(t),save(){saves++}})
  const advance=n=>{for(let i=0;i<n;i++)b.update(time+=.1,.1)}
  return {...b,s,scene,player,wins,messages,advance,saves:()=>saves,deaths:()=>deaths}
}
test('22 stable catalog pacts and 3 optional bosses have valid, distinct registry entries',()=>{
  assert.equal(newPactIds.length,22)
  assert.equal(pactIds.length,31)
  assert.equal(optionalBossIds.length,3)
  assert.equal(new Set([...pactIds,...optionalBossIds]).size,34)
  assert.equal(new Set(newPactIds.map(id=>creatureCatalog[id].model)).size,newPactIds.length)
  for(const id of [...newPactIds,...optionalBossIds]){
    const k=species[id]
    assert.match(id,/^[a-z]+$/)
    assert.ok(k.hp>0&&k.damage>0&&k.range>0&&k.h>0)
    assert.ok(k.habitats.length&&k.habitats.every(b=>habitatPool(b,{bosses:!!k.bossTier}).includes(id)))
    assert.ok(k.affinity.every(a=>a>0))
    assert.ok(k.story&&k.place)
  }
  for(const id of optionalBossIds)assert.equal(recruit(load(),id),false)
  for(const biome of biomes)assert.ok(habitatPool(biome.id).length,'missing habitat '+biome.id)
})
test('Every new ID is reachable via the current streamed slot contract, deterministically',()=>{
  const counts=new Map(),sample=new Map()
  for(let i=-20;i<=20;i++)for(let j=-20;j<=20;j++){
    for(const slot of generateChunk(i,j).foes){
      const biome=biomeAt(slot.x,slot.z).id
      const id=habitatVariant(slot.type,biome,slot.x,slot.z)
      assert.equal(id,habitatVariant(slot.type,biome,slot.x,slot.z))
      if(creatureCatalog[id])assert.ok(creatureCatalog[id].habitats.includes(biome))
      counts.set(id,(counts.get(id)||0)+1);sample.set(id,slot)
    }
  }
  for(const id of [...newPactIds,...optionalBossIds])assert.ok(counts.has(id),'missing '+id)
  assert.equal(counts.get('mini'),1)
  assert.equal(habitatVariant('boss','astral',2,3),'boss')
  const s=load(),b=exercise(s)
  for(const id of [...newPactIds,...optionalBossIds]){
    const slot=sample.get(id)
    b.player.set(slot.x,0,slot.z-2)
    const actor=b.add(slot.type,slot.x,slot.z,slot)
    assert.ok(actor)
    assert.equal(b.status().target.name,species[id].name)
    assert.ok(b.remove(actor))
  }
  const slot=sample.get('mossbell')
  b.player.set(slot.x,0,slot.z-2)
  b.add(slot.type,slot.x,slot.z,{...slot,variant:false})
  assert.equal(b.status().target.name,species[slot.type].name)
  b.clear()
})
test('All catalog pacts have finite animated geometry, an evolved silhouette and a final aura',()=>{
  const signatures=new Set()
  for(const id of newPactIds){
    const scene=new Scene(),{root,pose,setEvolution}=creature(scene,id)
    const meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o)})
    assert.ok(meshes.length>4)
    signatures.add(meshes.map(m=>m.geometry.attributes.position.count).join(','))
    const visibleMeshes=()=>meshes.filter(m=>{
      for(let o=m;o;o=o.parent)if(!o.visible)return false
      return true
    }).length
    const base=visibleMeshes()
    setEvolution(3);assert.ok(visibleMeshes()>base)
    const evolved=visibleMeshes()
    setEvolution(5);assert.ok(visibleMeshes()>evolved)
    pose(1,true,.7,.2,0,.1,1,1)
    const bounds=new Box3().setFromObject(root,true)
    assert.ok(bounds.min.toArray().every(Number.isFinite))
    assert.ok(bounds.max.toArray().every(Number.isFinite))
    assert.ok(bounds.getSize(new Vector3()).length()>0)
    for(const m of meshes){m.geometry.dispose();m.material.dispose()}
  }
  assert.equal(signatures.size,newPactIds.length)
})
test('Observation is interruptible, save-safe, reward-free and unlocks recruitment',()=>{
  const s=load(),b=exercise(s)
  b.add('mossbell',0,6)
  b.advance(20)
  assert.ok(!s.fauna.observed.includes('mossbell'))
  assert.match(b.status().target.warning,/Beobachten/)
  b.player.z=-20;b.advance(1)
  b.player.z=0;b.advance(15)
  assert.ok(!s.fauna.observed.includes('mossbell'))
  b.advance(20)
  assert.deepEqual(s.fauna.observed,['mossbell'])
  assert.deepEqual(s.bestiary,[])
  assert.deepEqual(b.wins,[])
  assert.ok(b.saves()>=2)
  const restored=load(JSON.parse(JSON.stringify(s)))
  assert.ok(recruit(restored,'mossbell'))
  assert.ok(!recruit(restored,'mossbell'))
  assert.equal(activeBond(restored).id,'mossbell')
  assert.equal(travelBoost(restored,'run'),species.mossbell.multiplier)
  assert.equal(travelBoost(restored,'jump'),1)
  assert.ok(fieldObservation(species.briarfox,activeBond(restored)).seconds<species.briarfox.observe)
  const pet=faunaPet(restored)
  restored.fauna.bonds.mossbell.level=5;pet.userData.tick(2)
  assert.ok(new Box3().setFromObject(pet,true).max.toArray().every(Number.isFinite))
  b.clear()
})
test('Territorial creatures also have a non-combat discovery band; scouts extend it',()=>{
  const b=exercise()
  b.add('cinderhorn',0,6.5);b.advance(40)
  assert.ok(b.s.fauna.observed.includes('cinderhorn'))
  assert.equal(b.status().hp,b.status().maxHp)
  assert.deepEqual(b.wins,[])
  b.clear()
  const s=load(),c=exercise(s)
  s.bestiary.push('briarfox');assert.ok(recruit(s,'briarfox'))
  assert.equal(fieldObservation(species.mossbell,activeBond(s)).range,11)
  c.add('mossbell',0,10);c.advance(35)
  assert.ok(s.fauna.observed.includes('mossbell'))
  c.clear()
})
test('Optional guardians have three distinct telegraphs and real combat phase transitions',()=>{
  for(const id of optionalBossIds){
    const patterns=[1,2,3].map(p=>creaturePattern(id,p,0))
    assert.equal(new Set(patterns.map(p=>p.mode)).size,3)
    assert.ok(patterns.every(p=>p.radius>p.inner&&p.duration>=1))
    const s=load(),b=exercise(s)
    s.rpg.power=24
    b.add(id,0,2.4)
    const phases=new Set()
    for(let i=0;i<70&&b.status().target;i++){
      phases.add(b.status().target.phase)
      b.cast(0)
      if(b.status().hp<60)b.cast(2)
      b.advance(5)
    }
    assert.deepEqual([...phases],[1,2,3],id)
    assert.deepEqual(b.wins,[id])
    assert.equal(b.deaths(),0)
    assert.ok(b.messages.some(m=>m.includes('Phase 2')))
    assert.ok(b.messages.some(m=>m.includes('Phase 3')))
    assert.ok(!s.boss)
    b.clear();assert.equal(b.scene.children.length,0)
  }
})
test('Observed pacts are recruitable from bestiary; optional guardians are not',()=>{
  const s=load();s.fauna.observed.push('starbloom');s.fauna.seen.push('starbloom','astralregent')
  s.bestiary.push('astralregent')
  let rendered='',actions={}
  const api={s,row:(...a)=>a.join(''),gr:()=>'',card:x=>x,btn:(label,f)=>{actions[label]=f;return label},
    panel:(_,html)=>{rendered=html},nav:()=>'',toast(){},sound(){},refresh(){},go(){},esc:x=>x}
  assert.ok(faunaPage('fauna','starbloom',api))
  assert.match(rendered,/Sternblüte/)
  actions['Runensiegel öffnen · Verbünden']()
  assert.equal(activeBond(s).id,'starbloom')
  actions={}
  assert.ok(faunaPage('fauna','astralregent',api))
  assert.match(rendered,/Drei Prüfungsphasen/)
  assert.equal(actions['Runensiegel öffnen · Verbünden'],undefined)
})
test('Walking animals keep a supporting foot on the floor throughout a stride and at rest',()=>{
  const walkers=['mossbell','briarfox','prismback','cinderhorn','moonpelt','reedshield',
    'seedhog','budtapir','copperboar','foamnewt','sailbeak','sunscarab','frostyak','windhoof','emberpang','nightfan']
  for(const id of walkers){
    const {root,pose,setRoutine,setEvolution}=creature(new Scene(),id)
    const feet=root.children.slice(1)
    const count=id==='sunscarab'?6:['sailbeak','nightfan'].includes(id)?2:4
    assert.equal(feet.length,count,id)
    for(const level of [1,3,5]){
      setEvolution(level)
      const stepping=new Set()
      for(let i=0;i<36;i++){
        const moving=i<12
        setRoutine(!moving)
        pose(i*.1,moving,i<4?.9:0,i>=4&&i<8?.5:0,0,0,1,1)
        if(!moving&&i<35)continue
        const floor=new Box3().setFromObject(root,true).min.y
        assert.ok(Math.abs(floor)<.001,id+' level '+level+' frame '+i+' floor '+floor)
        let supports=0
        for(const foot of feet){
          if(new Box3().setFromObject(foot,true).min.y<.001)supports++
          else stepping.add(foot)
        }
        assert.ok(supports>=(moving?count/2:count),id)
      }
      assert.equal(stepping.size,count,id)
    }
    root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
  }
})
