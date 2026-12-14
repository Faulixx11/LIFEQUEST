import test from 'node:test'
import assert from 'node:assert/strict'
import {Group, Scene, Vector3} from 'three'
import {initRpg, stats, equipment, grant, chests} from '../src/reality.js'
import {blueprints, craft, claim, quote, sets, activeSets, signatures, mastery} from '../src/forge.js'
import {battle} from '../src/battle.js'

function fresh() {
  const s={history:[],xp:0}
  initRpg(s)
  return s
}

test('Jedes Rezept ist atomar und lässt sich nur einmal herstellen',()=>{
  for (const [id,[price,materials]] of Object.entries(blueprints)){
    const r=fresh().rpg
    assert.ok(equipment[id])
    Object.assign(r.materials,materials)
    r.essence=price-1
    const before=structuredClone(r)
    assert.equal(craft(r,id),false)
    assert.deepEqual(r,before)
    r.essence++
    assert.equal(craft(r,id),true)
    assert.equal(r.essence,0)
    assert.deepEqual(Object.values(r.materials),[0,0,0,0])
    assert.equal(craft(r,id),false)
    assert.equal(r.owned.filter(item=>item===id).length,1)
  }
})

test('Alte Spielstände, Handwerksrabatte, Setboni und Runen bleiben konsistent',()=>{
  const s=fresh(),r=s.rpg
  delete r.rune
  r.class='Artificer'
  r.skills=['craft']
  r.owned.push('oak','thorn')
  Object.assign(r,{weapon:'thorn',armor:'oak'})
  initRpg(s)
  assert.equal(r.rune,'')
  assert.equal(quote(r,'pulse').cost,4)
  assert.equal(r.vitality,49)
  assert.equal(activeSets(r).length,1)
  r.weapon='spark'
  stats(s)
  assert.equal(r.vitality,20)
  for(const [,ids] of sets)assert.ok(ids.every(id=>Object.hasOwn(equipment,id)))
})

test('Alle Schatzoptionen respektieren Schwellen, feste Wahl und Einmaligkeit',()=>{
  for(const [i,entry] of chests.entries())for(const id of entry[3]){
    const r=fresh().rpg
    r.treasure=entry[0]-1
    assert.equal(claim(r,i,entry,id),false)
    r.treasure++
    assert.equal(claim(r,i,entry,'unknown'),false)
    assert.equal(claim(r,i,entry,id),true)
    if(id.startsWith('+'))assert.equal(r.materials[id.slice(1)],3)
    else assert.ok(r.owned.includes(id))
    const claimed=structuredClone(r)
    assert.equal(claim(r,i,entry,entry[3][0]),false)
    assert.deepEqual(r,claimed)
  }
  const r=fresh().rpg
  r.owned.push('storm')
  r.treasure=30
  claim(r,2,chests[2],'storm')
  assert.equal(r.essence,15)
  assert.equal(r.exchanged[2],true)
})

test('Die ersten zwei Erlebnisse erlauben ein Rezept und alle Profile erreichen den Schlüssel',()=>{
  for(const cat of ['Kreativität','Lernen','Kochen','Entdeckung','Erholung','Bewegung']){
    const s=fresh()
    for(let i=1;i<=5;i++){
      grant(s,{cat})
      if(i===2)assert.equal(craft(s.rpg,'pulse'),true)
    }
    assert.ok(s.rpg.key)
    assert.equal(s.rpg.treasure,50)
    assert.equal(s.rpg.essence,17)
  }
})

test('Klasseneffekte, Meisterschaft und Runen in der echten Kampfschleife',()=>{
  assert.deepEqual(Object.keys(signatures).sort(),Object.keys(mastery).sort())
  for(const role of Object.keys(signatures)){
    const s=fresh()
    Object.assign(s.rpg,{class:role,skills:['mastery'],rune:'gale',pet:'fox'})
    stats(s)
    const scene=new Scene()
    const b=battle({scene,s,player:new Vector3(),hero:new Group(),height:()=>0,
      move(){},sound(){},toast(){},win(){},death(){}})
    b.add('slime',0,1)
    b.add('slime',2,2)
    assert.ok(b.cast(1))
    assert.equal(b.status().stamina,role==='Elementalist'?88:79)
    assert.ok(b.cast(3))
    assert.equal(b.status().cooldowns[1],3)
    assert.equal(b.status().shield,role==='Guardian'?1.4:0)
    assert.equal(b.status().stamina,role==='Explorer'?70:role==='Elementalist'?69:60)
    assert.ok(b.cast(2))
    assert.equal(b.status().cooldowns[1],role==='Mystic'?0:3)
    for(let i=0;i<3;i++){
      assert.ok(b.cast(0))
      for(let j=0;j<5;j++)b.update(i+j/10,.1)
    }
    b.clear()
    assert.equal(scene.children.length,0)
  }
})
