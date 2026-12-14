import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {temple} from '../src/temple.js'
import {chapters} from '../src/journey.js'

function setup(id,low){
 const scene=new T.Scene(),walls=[],solved=[]
 const chapter=chapters.find(c=>c.id===id)
 const map=temple({scene,block:(x,z,w,d=w)=>walls.push([x,z,w,d]),s:{seals:[]},low,chapter,solved})
 const safe=(x,z,closed=false)=>map.inside(x,z)&&!(closed&&Math.abs(z-2)<.55)&&
  !walls.some(([a,b,w,d])=>Math.abs(a-x)<w+.24&&Math.abs(b-z)<d+.24)
 return {scene,walls,solved,chapter,map,safe}
}
function reachable(safe,closed){
 const queue=[[0,15]],seen=new Set(['0,15'])
 for(let i=0;i<queue.length;i++){
  const [x,z]=queue[i]
  for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){
   const a=x+dx,b=z+dz,k=a+','+b
   if(!seen.has(k)&&safe(a,b,closed)){seen.add(k);queue.push([a,b])}
  }
 }
 return seen
}

test('Two regional dungeons are genuinely different walkable layouts',()=>{
 const tide=setup('coast',false),storm=setup('peak',false)
 assert.equal(tide.map.inside(0,11),false,'flooded courtyard basin')
 assert.equal(storm.map.inside(0,11),true,'solid summit courtyard')
 assert.equal(tide.map.inside(0,-7),true,'straight tidal passage')
 assert.equal(storm.map.inside(0,-7),false,'storm dogleg has no central shortcut')
 assert.equal(storm.map.inside(-5,-7),true,'west bridge')
 assert.equal(tide.map.inside(-5,-7),false,'tidal neck is narrower')
 assert.equal(tide.map.inside(NaN,0),false)
 assert.equal(storm.map.inside(100,100),false)
 assert.notEqual(reachable(tide.safe,false).size,reachable(storm.safe,false).size)
})

test('All seals, enemies, side archive, entrance and boss arena stay reachable with correct gate behavior',()=>{
 for(const id of ['coast','peak'])for(const low of [false,true]){
  const {scene,solved,map,safe,chapter}=setup(id,low)
  const closed=reachable(safe,true),opened=reachable(safe,false)
  for(const [x,z] of [[0,15],[0,17],[-5,11],[0,6],[5,11],[13,10],[3.4,6.8],[-4,5],[0,3]]){
   assert.ok(safe(x,z,true),id+' exact point '+x+','+z)
   const k=Math.round(x*2)/2+','+Math.round(z*2)/2
   assert.ok(closed.has(k),id+' closed route '+k)
  }
  assert.ok(!closed.has('0,-17'),id+' gate must block guardian')
  assert.ok(opened.has('0,-17'),id+' all seals open the guardian route')
  // Preserve a broad, unobstructed movement area for the existing guardian phases.
  for(let i=0;i<36;i++){
   const a=i*Math.PI/18
   assert.ok(safe(Math.cos(a)*6.5,-17+Math.sin(a)*6.5),id+' arena '+i)
  }
  const gate=scene.getObjectByName('regional-seal-gate')
  assert.ok(gate)
  map.update(2,.25);assert.equal(gate.position.y,0)
  solved.push(...chapter.order)
  map.update(3,.25);assert.equal(gate.position.y,-1)
  map.update(4,2);assert.equal(gate.position.y,-6)
  assert.equal(map.height(0,15),0)
 }
})

test('Floor and collision topology are deterministic; geometry is finite and batched',()=>{
 for(const id of ['coast','peak']){
  const high=setup(id,false),low=setup(id,true)
  assert.deepEqual(high.walls,low.walls)
  for(let z=-29;z<20;z++)for(let x=-12;x<17;x++){
   assert.equal(high.map.inside(x+.5,z+.5),low.map.inside(x+.5,z+.5))
  }
  let meshes=0,instances=0
  high.scene.traverse(o=>{
   if(!o.isMesh)return
   meshes++
   if(o.isInstancedMesh){
    instances+=o.count
    assert.ok(o.count>0)
    assert.ok(o.instanceMatrix.array.every(Number.isFinite))
   }
  })
  assert.ok(meshes<115,id+' draw objects '+meshes)
  assert.ok(instances>500&&instances<3500,id+' instances '+instances)
  const architecture=high.scene.getObjectByName(id+'-architecture')
  const inlays=high.scene.getObjectByName(id+'-inlays')
  assert.ok(architecture?.isInstancedMesh&&inlays?.isInstancedMesh)
 }
})
