import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {biomes,wilds} from '../src/wilds.js'
import {foliagePalette} from '../src/wild-scenery.js'
import {regionAnchors} from '../src/world-atlas.js'

const village={height:()=>2,inside:()=>true,update(){}}

test('every landscape has finite seasonal plant colors',()=>{
 for(const b of biomes)for(const [winter,autumn] of [[false,false],[true,false],[false,true]]){
  const palette=foliagePalette(b,winter,autumn)
  assert.equal(palette.length,4)
  assert.ok(palette.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=0xffffff))
 }
})

test('meadows stay off the avenue, share wind and release private geometry on eviction',()=>{
 const scene=new T.Scene(),s={wilds:{seed:86603,open:true,collected:[]}}
 const map=wilds({scene,village,s,low:true,weather:'Sonne'})
 const hub=regionAnchors.coast
 const before=structuredClone(s)
 map.stream(hub)
 const first=scene.getObjectByName('atlas-meadow:12,0')
 const pos=first.geometry.attributes.position
 assert.ok(pos.count>0&&pos.count<=930*11*3)
 assert.ok(pos.array.every(Number.isFinite))
 for(let i=0;i<pos.count;i++){
  const z=pos.getZ(i)-hub.z
  if(z>=-19&&z<=21)assert.ok(Math.abs(pos.getX(i)-hub.x)>2)
 }
 const soil=scene.getObjectByName('atlas-terrain:12,0').material
 const other=scene.getObjectByName('atlas-meadow:13,0')
 assert.equal(other.material,first.material)
 assert.equal(scene.getObjectByName('atlas-terrain:13,0').material,soil)
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <normal_fragment_begin>'}
 first.material.onBeforeCompile(shader)
 map.update(12,.1,hub)
 assert.equal(shader.uniforms.meadowTime.value,12)
 let released=0,shared=0
 first.geometry.addEventListener('dispose',()=>released++)
 for(const m of [first.material,soil,soil.map])m.addEventListener('dispose',()=>shared++)
 map.stream(regionAnchors.peak)
 assert.equal(released,1)
 assert.equal(shared,0)
 map.stream(hub)
 assert.deepEqual(scene.getObjectByName('atlas-meadow:12,0').geometry.attributes.position.array,pos.array)
 assert.deepEqual(s,before)
})
