import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {weatherTarget,visualWeather} from '../src/world-weather.js'
import {green} from '../src/green.js'
import {generateChunk} from '../src/wilds.js'

test('visual weather respects manual settings, regional climate and deterministic active time',()=>{
 const seed=86603
 for(const mode of ['Sonne','Regen','Schnee'])for(const seconds of [0,90,540,9999]){
  assert.equal(weatherTarget({mode,seed,seconds,region:'glacier',season:'Sommer'}),mode)
 }
 const kinds=(region,season)=>Array.from({length:120},(_,i)=>weatherTarget({mode:'Auto',initial:'Sonne',region,season,seed,seconds:90*(i+1)}))
 assert.deepEqual(kinds('marsh','Sommer'),kinds('marsh','Sommer'))
 assert.ok(kinds('marsh','Sommer').filter(k=>k==='Regen').length>kinds('dunes','Sommer').filter(k=>k==='Regen').length)
 assert.ok(kinds('glacier','Winter').filter(k=>k==='Schnee').length>70)
 assert.ok(!kinds('dunes','Sommer').includes('Schnee'))
 assert.equal(weatherTarget({mode:'Auto',initial:'Regen',seconds:89.999,seed}),'Regen')
})

test('precipitation intensities crossfade with bounded dt and do not advance during a pause',()=>{
 const seed=86603,fx=visualWeather({mode:'Auto',initial:'Schnee',seed,season:'Sommer'})
 const state=fx.update(100,0,'dunes')
 assert.equal(state.snow,1)
 let slot=1
 while(weatherTarget({mode:'Auto',seed,region:'dunes',season:'Sommer',seconds:slot*90})!=='Sonne')slot++
 const time=100+slot*90
 fx.update(time,.1,'dunes')
 assert.ok(state.snow<1&&state.snow>.9)
 const snapshot={...state}
 fx.update(time,0,'dunes')
 assert.deepEqual(state,snapshot)
 for(let i=1;i<=80;i++)fx.update(time+i*.25,.25,'dunes')
 assert.ok(state.snow<.001&&state.rain===0)
 assert.ok(state.cloud>=0&&state.cloud<=1)
 const manual=visualWeather({mode:'Regen',seed})
 assert.equal(manual.update(0,0,'peak').rain,1)
 assert.equal(manual.update(10000,1,'glacier').rain,1)
})

test('Greenhaven renders actual bounded particle buffers and cloud uniforms without changing world state',()=>{
 const ctx=new Proxy({},{get:()=>()=>ctx})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 const scene=new T.Scene(),seed=86603,s={time:'Tag',season:'Sommer',weather:'Auto',quality:'Low',
  wilds:{seed,open:true,collected:['herb'],visited:['green'],fragment:true}}
 const original=structuredClone(s)
 const map=green({scene,block:()=>{},low:true,s})
 const player=new T.Vector3(0,map.height(0,10),10)
 map.update(0,0,player)
 const rain=scene.getObjectByName('atlas-visual-rain'),snow=scene.getObjectByName('atlas-visual-snow')
 assert.ok(rain&&snow)
 assert.equal(rain.geometry.attributes.position.count+snow.geometry.attributes.position.count,1740)
 const rainBuffer=rain.geometry.attributes.position.array
 const sky=scene.children.find(o=>o.material?.uniforms?.overcast)
 assert.ok(sky)
 let slot=1
 const kind=i=>weatherTarget({mode:'Auto',seed,region:'green',season:'Sommer',seconds:90*i})
 while(kind(slot)!=='Regen')slot++
 const t=90*slot
 const before=generateChunk(-8,7,seed),y=map.height(-256,224)
 for(let i=0;i<60;i++)map.update(t+i*.25,.25,player)
 assert.ok(rain.visible&&rain.material.opacity>.64)
 assert.ok(sky.material.uniforms.overcast.value>.9)
 assert.equal(snow.visible,false)
 assert.equal(rain.geometry.attributes.position.array,rainBuffer)
 while(kind(++slot)!=='Sonne'){}
 for(let i=0;i<60;i++)map.update(90*slot+i*.25,.25,player)
 assert.equal(rain.visible,false)
 assert.ok(sky.material.uniforms.overcast.value<.01)
 assert.deepEqual(s,original)
 assert.equal(map.height(-256,224),y)
 assert.deepEqual(generateChunk(-8,7,seed),before)
})
