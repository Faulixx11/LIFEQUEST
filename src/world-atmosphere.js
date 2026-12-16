// Rendering-only environment. Time is simulation time; no wall-clock or save mutation.
import * as T from 'three'
import {visualWeather} from './world-weather.js'
const {sin,cos,PI,exp,min,max}=Math
const TAU=2*PI
const clamp=x=>max(0,min(1,x))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
// An automatic day lasts 24 minutes of active simulation; manual time stays fixed.
// initialHour is injected once so the player's selected local time is respected.
export function daylight(seconds,initialHour=12,automatic=false,manual='Tag'){
 const hour=automatic?((initialHour+seconds/60)%24+24)%24:manual==='Nacht'?0:manual==='Abend'?18.5:12
 const angle=(hour-6)/24*TAU
 const day=smooth((sin(angle)+.12)/.65)
 const dusk=clamp(1-Math.abs(sin(angle))/.42)*(1-day*.55)
 return {hour,day,dusk,direction:[-cos(angle)*.76-.53*day,max(.10,sin(angle)),.49]}
}
const defaults=[0xaedfea,1,1,0x8c9ca3]
const profiles={
 coast:[0xa2e1df,1.12,1.04,0x83aeb2],peak:[0xb9c9ed,1.21,.93,0x8798ba],
 frost:[0xc5deed,1.16,.94,0x91acc9],glacier:[0xbedcf1,1.2,.95,0x96aacc],
 shadow:[0x9f87c4,1.24,.92,0x7b6090],moon:[0x9ca5c5,1.24,.85,0x8293b4],
 marsh:[0x9baea0,1.65,.85,0x819779],sun:[0xf2cc99,.84,1.12,0xc3a17c],
 dunes:[0xf2d5a5,.89,1.12,0xbd9e73],dragon:[0xc39c9b,1.14,.9,0x986c79],
 basalt:[0xb2a5b8,1.25,.84,0x877b9a],astral:[0xc2acd6,1.22,.85,0xa18cb7],
 redwood:[0xc6b7a0,1.2,.93,0xa68b76],blossom:[0xe6c6d6,1.07,1,0xc19db2],
 ruins:[0xc3d0c8,1.09,.97,0x91a5a2],crystal:[0xafd6e8,1.1,1.06,0x8eacc7]
}
const col=n=>new T.Color(n)
export function regionAtmosphere(id){return (profiles[id]??defaults).slice()}
export function environmentController({scene,sun,hemi,sky,sunvector,low,weather,initialHour=12,automatic=false,manual='Tag',biomeAt,weatherMode=weather,season,seed}){
 const tint=col(defaults[0]),ground=col(defaults[3])
 let density=1,light=1,lastRegion=null,origin=null
 const state={hour:initialHour,day:1,dusk:0,region:'green'}
 const targets=new Map(),weatherFx=visualWeather({mode:weatherMode,initial:weather,season,seed})
 state.weather=weatherFx.state
 function target(id){
  if(!targets.has(id)){const [fog,d,l,g]=regionAtmosphere(id);targets.set(id,{fog:col(fog),density:d,light:l,ground:col(g)})}
  return targets.get(id)
 }
 return {state,update(t,dt,player){
  const id=biomeAt(player.x,player.z).id,p=target(id)
  const k=lastRegion===null?1:1-exp(-max(0,dt)*1.8)
  lastRegion=id;tint.lerp(p.fog,k);ground.lerp(p.ground,k)
  density=mix(density,p.density,k);light=mix(light,p.light,k)
  origin??=t
  const d=daylight(max(0,t-origin),initialHour,automatic,manual)
  const {rain,snow,cloud}=weatherFx.update(t,dt,id)
  Object.assign(state,{hour:d.hour,day:d.day,dusk:d.dusk,region:id})
  const haze=scene.fog.color
  haze.copy(tint).lerp(col(0x354e79),1-d.day).lerp(col(0xefb49c),d.dusk*.72)
  haze.lerp(col(0x9baebc),.3*d.day*rain).lerp(col(0xc2d5e5),.3*d.day*snow)
  scene.background.copy(haze)
  scene.fog.density=min(.036,(low?.018:.0124)*density*(1+.34*rain+.17*snow)*(1+.22*(1-d.day)))
  sun.color.copy(col(0xafceff)).lerp(col(0xffefcd),d.day).lerp(col(0xffae69),d.dusk)
  sun.intensity=mix(.74,mix(2.87,1.24,rain)*(1-.18*snow),d.day)*light
  hemi.color.copy(col(0x7d9de5)).lerp(col(0xd4eaff),d.day).lerp(col(0xffeded),d.dusk*.5)
  hemi.groundColor.copy(ground).lerp(col(0x697999),1-d.day)
  hemi.intensity=mix(.88,1.56,d.day)
  sunvector.set(...d.direction).normalize()
  sky.material.uniforms.haze.value.copy(haze)
  sky.material.uniforms.zenith.value.copy(col(0x0c103e)).lerp(col(0x1374d7).lerp(col(0x607c9f),cloud),d.day).lerp(col(0x856ba9),d.dusk*.8)
  sky.material.uniforms.night.value=1-d.day
  if(sky.material.uniforms.overcast)sky.material.uniforms.overcast.value=cloud
 }}
}
// Shared shader uses world coordinates, so waves match at chunk edges.
// Surface elevation remains fixed: shader lighting only, no collision changes.
export function atlasWater(low=false){
 const time={value:0},day={value:1}
 const material=new T.MeshStandardMaterial({color:0x42c5ca,roughness:.27,metalness:.08})
 material.onBeforeCompile=shader=>{
  shader.uniforms.atlasTime=time;shader.uniforms.atlasDay=day
  shader.vertexShader='varying vec3 atlasWaterWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\natlasWaterWorld=(modelMatrix*vec4(position,1.0)).xyz;')
  shader.fragmentShader='varying vec3 atlasWaterWorld; uniform float atlasTime,atlasDay;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=atlasWaterWorld.xz;
   float a=sin(dot(p,vec2(.81,.37))+atlasTime*1.7);
   float b=sin(dot(p,vec2(-.29,1.21))-atlasTime*1.1);
   float wave=.5+.25*(a+b);
   float glint=smoothstep(.78,.97,wave);
   diffuseColor.rgb*=.79+.21*wave;
   diffuseColor.rgb+=vec3(.16,.28,.31)*glint*(.25+.75*atlasDay);
   ${low?'':'float ripple=sin(dot(p,vec2(2.4,-1.7))+atlasTime*2.6); diffuseColor.rgb+=vec3(.022,.035,.038)*ripple;'}
  `)
 }
 material.customProgramCacheKey=()=>low?'atlas-water-low-v1':'atlas-water-high-v1'
 return {material,time,day,update(t,light=1){time.value=t;day.value=clamp(light)}}
}
