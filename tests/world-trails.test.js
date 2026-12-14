import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {scenicTrails,scenicDistance} from '../src/world-trails.js'
import {roadDistance,pondDistance,waterLevel,regionAnchors} from '../src/world-atlas.js'
import {wilds,landscape,generateChunk,initWilds} from '../src/wilds.js'

const {abs,sin,hypot,min,round,ceil}=Math
const legacy=(x,z)=>min(abs(x-96*round(x/96)-sin(z*.15)),abs(z-10-96*round((z-10)/96)-.8*sin(x*.32)))
const village={height:()=>2,inside:()=>true,update(){}}

test('six permanent alternate trails shorten journeys and connect to the legacy grid',()=>{
 assert.equal(scenicTrails.length,6)
 assert.equal(new Set(scenicTrails.map(t=>t.id)).size,6)
 let length=0
 for(const t of scenicTrails){
  const [a,b]=t.points[0],[c,d]=t.points.at(-1)
  assert.ok(legacy(a,b)<=1&&legacy(c,d)<=1,t.id)
  assert.ok(t.length<.75*(abs(a-c)+abs(b-d)),t.id)
  assert.ok(Object.isFrozen(t.points)&&Object.isFrozen(t.points[0]))
  length+=t.length
 }
 assert.ok(length>810&&length<825)
 for(let x=-144;x<=144;x+=7)for(let z=-144;z<=144;z+=7)assert.equal(roadDistance(x,z),legacy(x,z))
 for(const a of Object.values(regionAnchors)){
  for(let x=-26;x<=26;x+=4)for(let z=-26;z<=26;z+=4)assert.equal(roadDistance(a.x+x,a.z+z),legacy(a.x+x,a.z+z))
 }
 // A distant query with a finite limit never needs to examine a segment.
 assert.equal(scenicDistance(0,0,3),3)
})

test('scenic trails form wide dry walkable corridors across five seeds, including their junctions',t=>{
 let samples=0,maxStep=0
 for(const seed of [86603,713,123456,42,1]){
  const s={wilds:{seed,open:true,collected:[]}}
  const map=wilds({scene:new T.Scene(),village,s,low:true,weather:'Sonne'})
  const h=landscape(village,seed)
  assert.ok(h(-315,214)<waterLevel&&h(474,92)<waterLevel)
  for(const trail of scenicTrails){
   let previous=null
   for(let i=1;i<trail.points.length;i++){
    const [x,z]=trail.points[i-1],[a,b]=trail.points[i]
    const dx=a-x,dz=b-z,d=hypot(dx,dz),steps=ceil(d)
    for(let k=0;k<=steps;k++){
     const u=x+dx*k/steps,v=z+dz*k/steps
     for(const side of [-.85,0,.85]){
      const p=u-side*dz/d,q=v+side*dx/d
      assert.ok(scenicDistance(p,q)<.851)
      assert.ok(roadDistance(p,q)<.851)
      assert.ok(pondDistance(p,q)>8)
      assert.ok(h(p,q)>waterLevel+.35,trail.id+' wet')
      assert.ok(map.inside(p,q),trail.id+' blocked '+p+','+q+' seed '+seed)
      samples++
     }
     if(previous!==null)maxStep=Math.max(maxStep,abs(h(u,v)-previous))
     previous=h(u,v)
    }
   }
  }
  s.wilds.open=false
  assert.equal(map.inside(288,10),false,'no eastern gate bypass')
 }
 assert.ok(maxStep<.5)
 t.diagnostic(samples+' corridor samples; max sampled centreline height step '+maxStep.toFixed(3)+' m')
})

test('scenic route cells retain deterministic placements, valid sites and collected save IDs',()=>{
 const seed=86603,s={wilds:{seed,open:true,collected:['herb','chest','atlas:v1:-7,-7:resource:0'],visited:['green','coast'],fragment:true}}
 const saved=structuredClone(s.wilds)
 initWilds(s);assert.deepEqual(s.wilds,saved)
 const scene=new T.Scene(),map=wilds({scene,village,s,low:true,weather:'Sonne'})
 for(const trail of scenicTrails){
  const cells=new Set()
  for(let i=1;i<trail.points.length;i++){
   const [x,z]=trail.points[i-1],[a,b]=trail.points[i]
   const n=ceil(hypot(a-x,b-z)/4)
   for(let k=0;k<=n;k++)cells.add(round((x+(a-x)*k/n)/32)+','+round((z+(b-z)*k/n)/32))
  }
  for(const key of cells){
   const [i,j]=key.split(',').map(Number)
   const chunk=generateChunk(i,j,seed)
   assert.deepEqual(chunk,generateChunk(i,j,seed))
   for(const p of chunk.sites)assert.ok(map.inside(p.x,p.z),p.id)
  }
  const [x,z]=trail.points[2]
  map.stream({x,z})
  assert.ok(map.streaming.active<=25)
  assert.deepEqual(map.safeSpawn(x,z),{x,z,y:map.height(x,z)})
 }
 assert.deepEqual(s.wilds,saved)
})
