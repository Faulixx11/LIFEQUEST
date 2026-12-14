import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {daylight,regionAtmosphere,environmentController,atlasWater} from '../src/world-atmosphere.js'
import {wilds,generateChunk} from '../src/wilds.js'

test('automatic daylight cycles with simulation time; manual time stays fixed',()=>{
 assert.equal(daylight(0,6,true).hour,6)
 assert.equal(daylight(360,6,true).hour,12)
 assert.equal(daylight(1080,6,true).hour,0)
 assert.equal(daylight(1440,6,true).hour,6)
 assert.ok(daylight(360,6,true).day>daylight(1080,6,true).day)
 for(const manual of ['Tag','Abend','Nacht'])assert.deepEqual(daylight(0,12,false,manual),daylight(9000,12,false,manual))
})

test('regional atmosphere transitions continuously and low mode stays bounded',()=>{
 const scene=new T.Scene();scene.fog=new T.FogExp2(0,0);scene.background=new T.Color()
 const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight(),sunvector=new T.Vector3()
 const sky={material:{uniforms:{haze:{value:new T.Color()},zenith:{value:new T.Color()},night:{value:0}}}}
 const player={x:0,z:0},biomeAt=x=>({id:x>0?'marsh':'coast'})
 const env=environmentController({scene,sun,hemi,sky,sunvector,low:true,weather:'Regen',initialHour:12,automatic:true,biomeAt})
 env.update(300,0,player)
 assert.equal(env.state.hour,12)
 const old=scene.fog.density
 player.x=1;env.update(300,.01,player)
 const step=scene.fog.density
 assert.ok(step>old&&step-old<.001)
 for(let i=0;i<100;i++)env.update(300,.1,player)
 assert.ok(scene.fog.density>step&&scene.fog.density<=.036)
 assert.equal(env.state.region,'marsh')
 assert.ok(Math.abs(sunvector.length()-1)<1e-8)
 assert.ok(scene.background.equals(scene.fog.color))
 env.update(1020,1,player)
 assert.equal(env.state.hour,0)
 assert.ok(sky.material.uniforms.night.value>.9)
 assert.ok(sun.intensity<1)
 assert.notDeepEqual(regionAtmosphere('coast'),regionAtmosphere('marsh'))
})

test('shared water uniforms animate world-coordinate shading in both quality modes',()=>{
 for(const low of [true,false]){
  const fx=atlasWater(low)
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'}
  fx.material.onBeforeCompile(shader)
  assert.ok(shader.vertexShader.includes('modelMatrix*vec4(position,1.0)'))
  assert.ok(shader.fragmentShader.includes('atlasWaterWorld.xz'))
  assert.equal(shader.fragmentShader.includes('float ripple='),!low)
  fx.update(12,.4)
  assert.equal(shader.uniforms.atlasTime.value,12)
  assert.equal(shader.uniforms.atlasDay.value,.4)
  fx.material.dispose()
 }
})

test('streamed water shares one material; visual updates preserve height and generated sites',()=>{
 const scene=new T.Scene(),village={height:()=>2,inside:()=>true,environment:{day:.6},update(){}}
 const s={wilds:{seed:86603,open:true,collected:[]}}
 const map=wilds({scene,village,s,low:true,weather:'Sonne'})
 const player={x:-315,z:214}
 const y=map.height(player.x,player.z),before=generateChunk(-10,7,86603)
 map.stream(player)
 const materials=new Set()
 scene.traverse(o=>{if(o.isMesh&&o.material?.customProgramCacheKey?.()==='atlas-water-low-v1')materials.add(o.material)})
 assert.equal(materials.size,1)
 const material=[...materials][0],shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'}
 material.onBeforeCompile(shader)
 map.update(5,.1,player)
 assert.equal(shader.uniforms.atlasTime.value,5)
 assert.equal(shader.uniforms.atlasDay.value,.6)
 assert.equal(map.height(player.x,player.z),y)
 assert.deepEqual(generateChunk(-10,7,86603),before)
 assert.equal(map.inside(player.x,player.z),false)
})
