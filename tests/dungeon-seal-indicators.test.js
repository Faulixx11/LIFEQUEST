import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {temple} from '../src/temple.js'
import {chapters,eldoriaChapter} from '../src/journey.js'
import {dungeonSealIndicators} from '../src/dungeon-seal-indicators.js'
const regions=[...chapters.filter(c=>c.id!=='eldoria'),eldoriaChapter]
function build(c,solved,low){
 const scene=new T.Scene(),walls=[]
 const map=temple({scene,block:(...args)=>walls.push(args),s:{seals:[]},chapter:c,solved,low})
 const root=scene.getObjectByName('dungeon-seal-indicators')
 assert.ok(root,c.id)
 return {scene,walls,map,root}
}
function verify(root,solved){
 assert.equal(root.userData.sealCount,solved.length)
 for(let i=0;i<3;i++){
  const group=root.getObjectByName('seal-station-'+i)
  const done=solved.includes(i)
  assert.equal(group.userData.awakened,done)
  assert.equal(group.getObjectByName('waiting-arc').visible,!done)
  assert.equal(group.getObjectByName('complete-ring').visible,done)
  assert.equal(group.getObjectByName('complete-mark').visible,done)
  const gate=root.getObjectByName('gate-slot-'+i)
  assert.equal(gate.userData.charged,i<solved.length)
  assert.equal(gate.getObjectByName('charged-core').visible,i<solved.length)
 }
}
test('Actual regional dungeon scenes reflect each newly awakened seal and the gate count',()=>{
 for(const c of regions)for(const low of [false,true]){
  const solved=[],{root,map,walls}=build(c,solved,low)
  verify(root,solved)
  const before=structuredClone(walls)
  for(const i of c.order){
   solved.push(i);const copy=[...solved];map.update(2+solved.length,.25)
   verify(root,solved);assert.deepEqual(solved,copy);assert.deepEqual(walls,before)
  }
  assert.ok(root.getObjectByName('seal-gate-indicators').position.y>4.7)
 }
})
test('Partially solved old saves are reflected on first construction without an extra update',()=>{
 for(const c of regions){
  for(let n=0;n<=3;n++){
   const saved=c.order.slice(0,n),{root,map}=build(c,saved,true)
   verify(root,saved)
   map.update(180,.05);verify(root,saved)
  }
 }
})
test('Indicators remain bounded read-only geometry, with no unnecessary point lights',()=>{
 for(const c of regions)for(const low of [true,false]){
  const scene=new T.Scene(),solved=[c.order[0]]
  const {root,update}=dungeonSealIndicators({scene,id:c.id,solved,low})
  let meshes=0,lights=0
  root.traverse(o=>{if(o.isMesh){meshes++;assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))}
   if(o.isLight)lights++})
  assert.equal(meshes,15);assert.equal(lights,0)
  const children=root.children.length
  for(let i=0;i<120;i++)update(i/60)
  assert.equal(root.children.length,children)
  verify(root,solved);assert.deepEqual(solved,[c.order[0]])
 }
 assert.throws(()=>dungeonSealIndicators({scene:new T.Scene(),id:'__proto__',solved:[]}))
})
