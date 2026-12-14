import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3,Box3} from 'three'
import {initRpg} from '../src/reality.js'
import {initFauna,recruit} from '../src/fauna.js'
import {battle,creature,activeBond} from '../src/battle.js'
import {orvynStats,orvynPattern,orvynTechnique} from '../src/orvyn.js'
import {chooseGuideSite,guideDirection,siteSkill} from '../src/companion-guidance.js'
import {chapters,eldoriaChapter,initJourney,completeChapter} from '../src/journey.js'
import {temple} from '../src/temple.js'

function load(){
  const s={history:[],xp:0,time:'Tag',weather:'Sonne',wilds:{open:true,collected:[],seed:86603}}
  initRpg(s);initFauna(s);return s
}
function exercise(s=load(),options={}){
  const scene=new Scene(),player=new Vector3(),hero=new Group(),messages=[],wins=[]
  let t=0,deaths=0
  const b=battle({s,scene,player,hero,height:()=>0,move(){},sound(){},
    death(){deaths++},win:id=>wins.push(id),toast:m=>messages.push(m),...options})
  return {...b,s,scene,player,hero,messages,wins,deaths:()=>deaths,
    advance:n=>{for(let i=0;i<n;i++)b.update(t+=.1,.1)}}
}
function select(s,id){
  s.bestiary.push(id)
  assert.ok(recruit(s,id))
  return activeBond(s)
}
function dispose(root){root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}

test('Orvyn model is distinct from Elyr and visibly changes in all three stages',()=>{
  const scene=new Scene(),a=creature(scene,'boss','eldoria'),b=creature(scene,'boss')
  const visible=root=>{
    let n=0
    root.traverse(o=>{
      if(!o.isMesh)return
      for(let p=o;p;p=p.parent)if(!p.visible)return
      n++
    })
    return n
  }
  a.pose(0,false,0,0,0,0,1,1);b.pose(0,false,0,0,0,0,1,1)
  assert.notEqual(a.root.children.length,b.root.children.length)
  const counts=[]
  for(let phase=1;phase<=3;phase++){
    a.pose(phase,true,.35,0,0,0,phase,1)
    counts.push(visible(a.root))
    const bounds=new Box3().setFromObject(a.root,true)
    assert.ok(bounds.min.toArray().every(Number.isFinite))
    assert.ok(bounds.max.toArray().every(Number.isFinite))
  }
  assert.ok(counts[0]<counts[1]&&counts[1]<counts[2])
  dispose(scene)
})
test('Orvyn has distinct text and geometry for each phase, with readable warning windows',()=>{
  const p=[1,2,3].map(phase=>orvynPattern(phase))
  assert.equal(new Set(p.map(x=>x.mode)).size,3)
  assert.equal(new Set(p.map(x=>x.warning)).size,3)
  assert.deepEqual(p.map(x=>x.offsets.length),[1,3,5])
  assert.ok(p[0].inner>0)
  assert.ok(p.every(x=>x.duration>=1.5&&x.radius>x.inner))
  assert.notEqual(orvynPattern(2,0).angle,orvynPattern(2,1).angle)
  assert.match(orvynTechnique,/Spiegelring.*Kartenfelder.*Sternbild/)
})
test('Mirror Archive uses the existing gated campaign boss ID and awards its chapter once',()=>{
  const s=load()
  const registered=chapters.some(c=>c.id==='eldoria')
  if(!registered)chapters.push(eldoriaChapter)
  const c=chapters.find(c=>c.id==='eldoria')
  let b
  try{
    s.boss=true;s.zone='green';initJourney(s)
    for(const pre of chapters.slice(0,chapters.indexOf(c)))s.journey[pre.id].won=true
    const j=s.journey.eldoria
    j.met=true;j.key=true
    const solved=j.solved
    const hallScene=new Scene()
    const hall=temple({scene:hallScene,block(){},s,low:true,chapter:c,solved})
    assert.ok(hall.inside(0,-17))
    const messages=[],wins=[]
    s.rpg.power=12;s.rpg.armorBonus=80;s.rpg.difficulty=.5
    b=exercise(s,{dungeon:true,chapter:c,solved,height:hall.height,toast:m=>messages.push(m),
      win:id=>{wins.push(id);assert.ok(completeChapter(s,c))}})
    b.player.set(0,0,10)
    const actor=b.add('boss',0,-17)
    assert.ok(actor)
    assert.equal(b.status().target,null)
    solved.push(...c.order)
    b.player.set(0,0,-13)
    assert.equal(b.status().target.maxHp,orvynStats.hp)
    assert.match(b.status().target.name,/Orvyn/)
    const phases=new Set(),warnings=new Set()
    let last=0,wait=0
    for(let i=0;i<1500&&!j.won;i++){
      const target=b.status().target
      assert.ok(target)
      phases.add(target.phase)
      warnings.add(target.warning)
      if(target.phase!==last){last=target.phase;wait=32}
      if(wait>0)wait--
      else if(i%5===0)b.cast(0)
      b.advance(1)
    }
    assert.ok(j.won)
    assert.deepEqual([...phases],[1,2,3])
    for(const phase of phases)assert.ok(warnings.has(orvynPattern(phase).warning),orvynPattern(phase).warning)
    assert.deepEqual(wins,['boss'])
    assert.equal(b.deaths(),0)
    assert.equal(completeChapter(s,c),false)
    assert.equal(s.rpg.owned.filter(id=>id===c.reward).length,1)
    const copy=JSON.parse(JSON.stringify(s));initJourney(copy)
    assert.ok(copy.journey.eldoria.won)
    dispose(hallScene)
  }finally{
    b?.clear()
    if(!registered)chapters.splice(chapters.indexOf(eldoriaChapter),1)
  }
})
test('Existing companion creature guidance follows actors and cleans up on unload and swap',()=>{
  const s=load();select(s,'briarfox')
  const b=exercise(s)
  const actor=b.add('mossbell',0,15)
  b.advance(1)
  assert.equal(b.status().guide.id,'mossbell')
  assert.match(b.status().guide.text,/15 m · voraus/)
  actor.position.x=5;actor.position.z=15
  b.advance(1)
  assert.match(b.status().guide.text,/16 m/)
  assert.ok(b.remove(actor))
  assert.equal(b.status().guide,null)
  b.advance(55)
  b.add('prismback',0,15);b.advance(1)
  assert.equal(b.status().guide.id,'prismback')
  s.rpg.pet='';b.advance(1)
  assert.equal(b.status().guide,null)
  b.clear();assert.equal(b.scene.children.length,0)
})
test('Guide eligibility rejects unavailable, collected, locked and out-of-range sites',()=>{
  const s=load(),bond=select(s,'briarfox')
  s.wilds.open=false;s.wilds.collected=['taken']
  const p={x:90,z:0},base={label:'Fund',z:0,kind:'resource',reachable:true,available:true}
  const sites=[
    {...base,id:'taken',x:94},
    {...base,id:'blocked',x:98},
    {...base,id:'far',x:60},
    {...base,id:'unreachable',x:95,reachable:false},
    {...base,id:'hidden',x:95,available:false},
    {...base,id:'other',x:96,kind:'camp'},
    {...base,id:'valid',x:85}
  ]
  assert.equal(chooseGuideSite(s,bond,p,sites).id,'valid')
  assert.equal(chooseGuideSite(s,bond,p,sites,new Set(['valid'])),null)
  s.wilds.open=true
  assert.equal(chooseGuideSite(s,bond,p,sites.filter(x=>x.id==='blocked')).id,'blocked')
  assert.equal(siteSkill({...bond,level:5}).range,24)
  assert.equal(guideDirection({x:0,z:0},{x:0,z:10},0),'voraus')
  assert.equal(guideDirection({x:0,z:0},{x:10,z:0},Math.PI),'rechts')
})
test('Optional live site provider creates a real guide, clears on collection, and never grants rewards',()=>{
  const s=load();select(s,'moonpelt')
  let sites=[{id:'relic-1',kind:'relic',label:'Alte Stele',x:0,z:15,available:true,reachable:true}]
  const b=exercise(s,{nearbySites:()=>sites})
  const coins=s.coins,xp=s.xp
  b.advance(1)
  assert.equal(b.status().guide.id,'relic-1')
  assert.ok(b.messages.some(m=>m.includes('Alte Stele')))
  assert.ok(b.scene.children[0].children.length>1)
  assert.equal(s.xp,xp);assert.equal(s.coins,coins);assert.deepEqual(s.wilds.collected,[])
  s.wilds.collected.push('relic-1')
  b.advance(1);assert.equal(b.status().guide,null)
  b.advance(55)
  assert.equal(b.status().guide,null)
  sites=[{id:'landmark-2',kind:'landmark',label:'Lichtbogen',x:12,z:0,available:true,reachable:true}]
  b.advance(6);assert.equal(b.status().guide.id,'landmark-2')
  sites=[];b.advance(6)
  assert.equal(b.status().guide,null)
  assert.deepEqual(b.wins,[])
  b.clear()
})
