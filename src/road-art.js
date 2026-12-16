import * as T from 'three'
import {part,rod,gem,ring} from './traveler.js'
import {insideRoad,roadStage} from './story-road.js'
const {cos,sin,PI}=Math

// One revolving celestial instrument per distant crossing. All columns flank
// the two road axes. Its dial and light can be seen above the treeline.
export function astrolabe(b,height){
 const g=new T.Group(),{x,z,tint,i}=b
 const rock=0x203045,gold=0xf9bd61,ivory=0xffeed2
 const base=height(x,z)
 g.position.set(x,base,z)
 const dial=new T.Group()
 g.add(dial);dial.position.y=8.2
 ring(dial,gold,0,0,0,3.8,.115)
 ring(dial,tint,0,0,0,3.57,.055)
 const orbit=ring(dial,ivory,0,0,0,2.7,.07)
 const jewels=[]
 for(let n=0;n<8;n++){
  const a=PI*n/4
  const blade=gem(dial,n===i?tint:gold,cos(a)*3.78,sin(a)*3.78,0,.24,n===i?1.56:.77)
  blade.rotation.z=a+PI/2
  if(n%2){
   const u=6*cos(a),v=6*sin(a),y=height(x+u,z+v)-base
   const h=4.2-y
   rod(g,rock,u,y-.48,v,.98,1.3,1.23)
   rod(g,gold,u,y+.25,v,.83,.2)
   rod(g,rock,u,y+.3+h/2,v,.69,h,.34)
   rod(g,gold,u,4.52,v,.72,.28,.96)
   rod(g,ivory,u,4.8,v,.81,.24,.63)
   jewels.push(gem(g,tint,u,5.6,v,.44,1))
  }
 }
 const core=part(dial,new T.IcosahedronGeometry(1.05,0),tint,0,0,0)
 const open=ring(g,tint,0,.18,0,2.8,.06);open.rotation.x=PI/2
 g.userData.tick=(t,won)=>{
  dial.rotation.y=.27*sin(t*.4)+PI*i/4
  dial.rotation.z=.21*t
  orbit.rotation.y=.76*t
  core.rotation.y=t;core.rotation.x=t*.64;core.scale.setScalar(won?1.45:1)
  jewels.forEach((v,n)=>{v.rotation.y=t;v.position.y=6+sin(t*1.6+n*PI)*.36})
  open.visible=won
 }
 return g
}

// Draw just the nearby boundary, independent of streamed terrain chunks.
// Sample it once per two metres. The same predicate drives collision.
export function frontier(scene,s,height){
 const geometry=new T.BufferGeometry(),positions=new T.Float32BufferAttribute(new Float32Array(2500*3),3)
 geometry.setAttribute('position',positions)
 const lines=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x9bfefa,transparent:true,opacity:.75,depthWrite:false}))
 scene.add(lines);lines.frustumCulled=false
 let prev=''
 return (t,p)=>{
  const stage=roadStage(s)
  lines.visible=stage<6
  if(!lines.visible)return
  lines.material.opacity=.61+.17*sin(t*2.7)
  const x=Math.round(p.x/2)*2,z=Math.round(p.z/2)*2,key=x+','+z+','+stage
  if(key===prev)return
  prev=key
  let n=0
  function ray(x,y,z){positions.setXYZ(n++,x,y,z)}
  function segment(x,z,u,v){
   const y=height(x,z)
   for(const a of [.28,1.16]){
    ray(x-u,y+a,z-v);ray(x+u,y+a,z+v)
   }
   ray(x,y+.08,z);ray(x,y+1.38,z)
   ray(x-.16*u,y+1.54,z-.16*v);ray(x,y+1.86,z)
   ray(x,y+1.86,z);ray(x+.16*u,y+1.54,z+.16*v)
  }
  for(let i=x-12;i<=x+12;i++)for(let j=z-12;j<=z+12;j++){
   const here=insideRoad(stage,i,j)
   if(here!==insideRoad(stage,i+1,j))segment(i+.5,j,0,.5)
   if(here!==insideRoad(stage,i,j+1))segment(i,j+.5,.5,0)
  }
  geometry.setDrawRange(0,n);positions.needsUpdate=true
  lines.visible=n>0
 }
}
