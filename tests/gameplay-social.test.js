import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3} from 'three'
import {initRpg} from '../src/reality.js'
import {initFauna} from '../src/fauna.js'
import {battle,species} from '../src/battle.js'
import {ecologyProfile,researchIds,normalizeFieldNotes,routineLabels} from '../src/creature-ecology.js'
import {wildlifeRoutines,socialDescription,socialLabels} from '../src/wildlife-social.js'

function entry(id,x,z,{habitat='emerald',y=0,resting=false,focus=false,activity='forage',position,home}={}){
  return {actor:{},id,home:home??{x,z},position:position??{x,y,z},habitat,radius:ecologyProfile(id).radius,
    routine:{x,z,dx:0,dz:0,speed:1,activity:resting?'rest':activity,resting,focus}}
}
function exercise(move){
  const s={history:[],xp:0,time:'Tag',weather:'Sonne'}
  initRpg(s);initFauna(s)
  const scene=new Scene(),player=new Vector3(),hero=new Group()
  const b=battle({s,scene,player,hero,height:()=>0,move,sound(){},toast(){},win(){},death(){assert.fail('unexpected reset')}})
  let time=0
  return {...b,s,scene,player,advance(){b.update(time+=.1,.1)}}
}
test('Every existing field species has a social profile; four distinct group activities and shared rest',()=>{
  for(const id of researchIds)assert.ok(socialDescription(id),id)
  assert.equal(socialDescription('mini'),null)
  for(const [a,b,activity] of [['mossbell','slime','gather'],['owl','rimeveil','chorus'],['prismback','golem','watchmate'],['briarfox','moonpelt','trailmates']]){
    const first=entry(a,0,0),second=entry(b,4,0)
    const result=wildlifeRoutines([first,second])
    assert.equal(result.get(first.actor).activity,activity)
    assert.equal(result.get(second.actor).activity,activity)
    assert.ok(result.get(first.actor).dx>0&&result.get(second.actor).dx<0)
    assert.ok(routineLabels[activity])
    const sleeping=[entry(a,0,0,{resting:true}),entry(b,4,0,{resting:true})]
    const rest=wildlifeRoutines(sleeping)
    assert.ok(sleeping.every(e=>rest.get(e.actor).activity==='sharedrest'&&rest.get(e.actor).resting))
  }
})
test('Snapshot decisions are order independent, use local cells and remain within each habitat anchor',()=>{
  const all=[entry('mossbell',-2,1),entry('reedshield',2,1),entry('slime',-2,-3),entry('hare',1,5),entry('slime',400,400)]
  const forward=wildlifeRoutines(all),reverse=wildlifeRoutines([...all].reverse())
  for(const e of all){
    assert.deepEqual(forward.get(e.actor),reverse.get(e.actor))
    const r=forward.get(e.actor)
    assert.ok(Math.hypot(r.x-e.home.x,r.z-e.home.z)<=e.radius+.000001)
    assert.ok(Math.hypot(r.dx,r.dz)<=r.speed+.000001)
  }
  assert.equal(forward.get(all[4].actor),all[4].routine)
  const many=Array.from({length:600},(_,i)=>entry('slime',i*12,24))
  const local=wildlifeRoutines(many)
  assert.equal(local.size,many.length)
  assert.ok(many.every(e=>local.get(e.actor)===e.routine))
})
test('Social groups exclude solitary, different habitats, height layers, alert and player-focused actors',()=>{
  for(const [a,b] of [
    [entry('cinderhorn',0,0),entry('drake',3,0)],
    [entry('mossbell',0,0),entry('reedshield',3,0,{habitat:'plains'})],
    [entry('mossbell',0,0),entry('reedshield',3,0,{y:4})],
    [entry('mossbell',0,0,{focus:true}),entry('reedshield',3,0)],
    [entry('mossbell',0,0,{activity:'alert'}),entry('reedshield',3,0)],
    [entry('mossbell',0,0,{resting:true}),entry('reedshield',3,0)]
  ]){
    const r=wildlifeRoutines([a,b])
    assert.equal(r.get(a.actor),a.routine)
    assert.equal(r.get(b.actor),b.routine)
  }
})
test('Unrelated nearby creatures make space; distinct coincident anchors separate deterministically',()=>{
  const a=entry('prismback',0,0),b=entry('cinderhorn',.7,0)
  const r=wildlifeRoutines([a,b])
  assert.equal(r.get(a.actor).activity,'space')
  assert.equal(r.get(b.actor).activity,'space')
  assert.ok(r.get(a.actor).dx<0&&r.get(b.actor).dx>0)
  const c=entry('prismback',0,0,{position:{x:.5,z:0}}),d=entry('cinderhorn',1,0,{position:{x:.5,z:0}})
  const overlap=wildlifeRoutines([c,d])
  assert.ok(overlap.get(c.actor).dx<0&&overlap.get(d.actor).dx>0)
})
test('Scene actors actually exhibit social activity, keep their home radii and stop grouping after unload',()=>{
  const b=exercise((p,dx,dz)=>{p.x+=dx;p.z+=dz})
  b.player.set(0,0,-8)
  const a=b.add('mossbell',0,2,{biome:'emerald'})
  const c=b.add('reedshield',0,5,{biome:'emerald'})
  const activities=new Set()
  for(let i=0;i<650;i++){
    b.advance()
    const target=b.status().target
    if(target)activities.add(target.activity)
    assert.ok(Math.hypot(a.position.x,a.position.z-2)<=ecologyProfile('mossbell').radius+.0001)
    assert.ok(Math.hypot(c.position.x,c.position.z-5)<=ecologyProfile('reedshield').radius+.0001)
  }
  assert.ok(activities.has('gather')||activities.has('sharedrest'),JSON.stringify([...activities]))
  assert.ok(b.remove(c));b.advance()
  assert.ok(!Object.hasOwn(socialLabels,b.status().target.activity))
  b.clear();assert.equal(b.scene.children.length,0)
})
test('Partial-axis collision callback cannot move an idle actor into its automatic encounter range',()=>{
  const b=exercise((p,dx)=>{p.x+=dx})
  const reach=species.slime.reach
  const a=b.add('slime',reach+.15,0)
  for(let i=0;i<350;i++){
    b.advance()
    assert.ok(Math.hypot(a.position.x,a.position.z)>=reach-.00001)
  }
  assert.equal(b.status().hp,b.status().maxHp)
  b.clear()
})
test('Social activity field notes survive normalization without expanding the save schema',()=>{
  const s={history:[],xp:0};initRpg(s);initFauna(s)
  s.fauna.observed.push('mossbell')
  s.fauna.fieldNotes.mossbell={activity:'sharedrest',day:'night',weather:'Regen',habitat:'emerald'}
  const restored=JSON.parse(JSON.stringify(s));initRpg(restored);initFauna(restored)
  assert.deepEqual(restored.fauna.fieldNotes,s.fauna.fieldNotes)
  assert.deepEqual(normalizeFieldNotes({mossbell:{activity:'invented',day:'night',weather:'Regen',habitat:'emerald'}},['mossbell']),{})
})
