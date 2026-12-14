import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Group,Vector3} from 'three'
import {initRpg} from '../src/reality.js'
import {initFauna,recruit,faunaPage} from '../src/fauna.js'
import {activeBond,battle,faunaPet,pactIds,travelBoost} from '../src/battle.js'

function load(s={history:[],xp:0}){
  initRpg(s)
  initFauna(s)
  return s
}
function exercise(s){
  const scene=new Scene(),wins=[],messages=[]
  const b=battle({s,scene,player:new Vector3(),hero:new Group(),height:()=>0,move(){},sound(){},
    death(){},win:type=>wins.push(type),toast:t=>messages.push(t)})
  const advance=n=>{for(let i=0;i<n;i++)b.update(i*.1,.1)}
  return {...b,scene,wins,messages,advance}
}
test('Legacy pets, field records and new pacts survive a reload independently',()=>{
  const s=load()
  s.rpg.owned.push('wisp')
  s.rpg.pet='wisp'
  s.bestiary.push('wisp')
  load(s)
  assert.deepEqual(s.fauna.seen,['wisp'])
  assert.equal(activeBond(s),null)
  assert.equal(recruit(s,'drake'),false)
  assert.ok(recruit(s,'wisp'))
  assert.equal(recruit(s,'wisp'),false)
  const next=load(JSON.parse(JSON.stringify(s)))
  assert.equal(activeBond(next).id,'wisp')
  assert.ok(next.rpg.owned.includes('wisp'))
  assert.ok(travelBoost(next,'jump')>1)
  assert.equal(travelBoost(next,'run'),1)
})
test('Every species can spawn, be sighted, unload during a warning and accompany the hero',()=>{
  const s=load(),b=exercise(s)
  for(const id of pactIds){
    const actor=b.add(id,0,2,{scale:1.2})
    b.advance(14)
    assert.ok(s.fauna.seen.includes(id))
    assert.ok(b.status().target.warning)
    assert.ok(b.remove(actor))
    assert.equal(b.remove(actor),false)
    assert.equal(b.status().count,0)
    s.bestiary.push(id)
    assert.ok(recruit(s,id))
    const pet=faunaPet(s)
    pet.userData.tick(2)
    const bounds=new Box3().setFromObject(pet,true)
    assert.ok(bounds.max.y>bounds.min.y)
    assert.ok(bounds.min.toArray().every(Number.isFinite))
  }
  b.advance(30)
  assert.equal(b.status().hp,b.status().maxHp)
  b.clear()
  assert.equal(b.scene.children.length,0)
})
test('Sylvar changes phases and awards growth. Mana, targeting and evolution respond to play',()=>{
  const s=load()
  s.bestiary.push('slime')
  recruit(s,'slime')
  s.rpg.aim='facing'
  const b=exercise(s)
  const behind=b.add('owl',0,-2)
  assert.equal(b.status().target,null)
  b.remove(behind)
  b.add('mini',0,3)
  assert.ok(b.cast(1))
  assert.equal(b.status().mana,72)
  const phases=new Set()
  for(let i=0;i<32&&b.status().target;i++){
    phases.add(b.status().target.phase)
    b.cast(0)
    b.advance(5)
  }
  assert.deepEqual([...phases],[1,2,3])
  assert.deepEqual(b.wins,['mini'])
  assert.equal(activeBond(s).level,2)
  b.add('wisp',0,3)
  for(let i=0;i<6;i++){b.cast(0);b.advance(5)}
  assert.equal(activeBond(load(structuredClone(s))).level,3)
  assert.equal(s.fauna.visual,1)
  b.clear()
})
test('A researched creature can be recruited from its actual bestiary button',()=>{
  const s=load(),actions={}
  s.bestiary.push('hare')
  load(s)
  const api={s,row:(...a)=>a.join(''),gr:()=>'',card:x=>x,btn:(label,f)=>{actions[label]=f;return label},
    panel(){},nav(){},toast(){},sound(){},refresh(){},go(){},esc:x=>x}
  assert.equal(faunaPage('other',null,api),false)
  assert.ok(faunaPage('fauna','hare',api))
  actions['Runensiegel öffnen · Verbünden']()
  assert.equal(activeBond(s).id,'hare')
  assert.ok(faunaPage('companions',null,api))
  actions.Pausieren()
  assert.equal(activeBond(s),null)
})
