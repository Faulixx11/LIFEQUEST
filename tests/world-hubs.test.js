import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {wilds,landscape,generateChunk,chunkCollision,biomeAt,initWilds} from '../src/wilds.js'
import {regionAnchors,waterLevel,roadDistance} from '../src/world-atlas.js'
import {chapterHubs,chapterHubAt,chapterWorldPoint,chapterLocalPoint,hubStructuresInChunk,drawHubStructure} from '../src/world-hubs.js'
import {chapters,eldoriaChapter} from '../src/journey.js'
import {frontier} from '../src/frontier.js'

const village={height:()=>2,inside:()=>true,update(){}}
const seed=86603
const data=[...chapters.filter(c=>c.id!=='eldoria'),eldoriaChapter]
function makeMap(worldSeed=seed,low=true,open=true){
 const s={wilds:{seed:worldSeed,open,collected:[]}},scene=new T.Scene()
 return {s,scene,map:wilds({scene,village,s,low,weather:'Sonne'})}
}

test('world chapter coordinates are reversible, accessible and preserve the original chapter contract',()=>{
 assert.deepEqual(chapterHubs.map(h=>h.id),['coast','peak','eldoria'])
 assert.equal(chapterWorldPoint('unknown',0,0),null)
 assert.equal(chapterWorldPoint('coast',NaN,0),null)
 assert.equal(chapterLocalPoint('eldoria',0,Infinity),null)
 assert.equal(chapterHubAt(0,0),null)
 for(const worldSeed of [seed,713,123456]){
  const {map}=makeMap(worldSeed)
  for(const chapter of data){
   const h=chapterHubs.find(h=>h.id===chapter.id)
   const {x,z}=regionAnchors[chapter.id]
   assert.equal(chapterHubAt(x,z),h)
   assert.equal(biomeAt(x,z,worldSeed).id,chapter.id)
   assert.equal(map.chapterWorldPoint(chapter.id,0,0).x,x)
   for(const [u,v] of [[0,0],[0,12],[-2,7],[0,-18],[12,4],[-12,-8],...chapter.landmarks.map(([x,z])=>[x,z]),...chapter.foes.map(([,x,z])=>[x,z])]){
    const p=chapterWorldPoint(chapter.id,u,v)
    assert.deepEqual(chapterLocalPoint(chapter.id,p.x,p.z),{x:u,z:v})
    assert.ok(map.inside(p.x,p.z),chapter.id+':'+u+','+v)
    assert.ok(map.height(p.x,p.z)>waterLevel+.35)
    assert.deepEqual(map.safeSpawn(p.x,p.z),{...p,y:map.height(p.x,p.z)})
   }
   const i=Math.round(x/32),j=Math.round(z/32)
   assert.ok(generateChunk(i,j,worldSeed).sites.some(p=>p.id==='atlas:v1:'+i+','+j+':landmark'&&p.loot==='camp'))
   // A grid flood fill finds a connected walking route from the arrival road
   // to the NPC, chapter landmarks, and portal without using a scene change.
   const todo=[[0,12]],seen=new Set(['0,12'])
   for(let n=0;n<todo.length;n++){
    const [a,b]=todo[n]
    for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
     const u=a+dx,v=b+dz,k=u+','+v
     if(Math.hypot(u,v)>30||seen.has(k)||!map.inside(x+u,z+v))continue
     seen.add(k);todo.push([u,v])
    }
   }
   for(const [u,v] of [[-2,7],[0,-18],...chapter.landmarks.map(([a,b])=>[a,b])])assert.ok(seen.has(u+','+v),chapter.id+' unreachable '+u+','+v)
  }
 }
})

test('coast, mountain and Eldoria connected by continuous walkable terrain and bounded streaming',t=>{
 const {s,map,scene}=makeMap()
 const path=[[0,10],[384,10],[0,10],[0,-374],[576,-374]]
 let distance=0,maxDelta=0,previous=null
 for(let n=1;n<path.length;n++){
  const [a,b]=path[n-1],[x,z]=path[n]
  const len=Math.hypot(x-a,z-b)
  for(let k=0;k<=len;k++){
   const u=a+(x-a)*k/len,v=b+(z-b)*k/len
   assert.ok(map.inside(u,v),'blocked road '+u+','+v)
   const y=map.height(u,v)
   if(previous!==null)maxDelta=Math.max(maxDelta,Math.abs(y-previous))
   previous=y
   if(k%32===0||k===len){
    map.stream({x:u,z:v})
    assert.ok(map.streaming.active<=25)
    assert.ok(map.streaming.collisionCache<=24)
   }
  }
  distance+=len
 }
 assert.equal(distance,1728)
 assert.ok(maxDelta<1.6,'road height step '+maxDelta)
 assert.ok(scene.children.length>0)
 t.diagnostic('CPU chunk mesh max '+map.streaming.maxChunkMs.toFixed(2)+' ms; '+distance+' m sampled route, max sampled 1m height change '+maxDelta.toFixed(3)+' m (no GPU)')
 // A locked gate is still respected, including distant world coordinate restores.
 s.wilds.open=false
 assert.equal(map.inside(384,10),false)
 assert.ok(map.safeSpawn(384,10)?.x<97.6)
})

test('authored hub structures are deterministic, streamed and collide across chunk borders',()=>{
 const {map}=makeMap()
 for(const hub of chapterHubs){
  const found=[]
  for(let i=Math.round(hub.x/32)-2;i<=Math.round(hub.x/32)+2;i++)
   for(let j=Math.round(hub.z/32)-2;j<=Math.round(hub.z/32)+2;j++){
    const structures=hubStructuresInChunk(i,j).filter(p=>p.hub===hub)
    const walls=chunkCollision(i,j,seed)
    for(const p of structures){
     found.push(p.kind)
     assert.ok(walls.some(q=>q.x===p.x&&q.z===p.z&&q.r===p.r))
     assert.equal(map.inside(p.x,p.z),false)
     // Mesh builder actually emits primitives rather than metadata alone.
     const meshes=[]
     drawHubStructure((...args)=>meshes.push(args),map.height,p)
     assert.ok(meshes.length>=4)
     assert.ok(meshes.every(row=>row.slice(2).every(Number.isFinite)))
    }
   }
  assert.equal(found.length,hub.structures.length)
  map.stream({x:hub.x,z:hub.z})
  for(const p of hub.structures)assert.equal(map.inside(hub.x+p.x,hub.z+p.z),false)
 }
 assert.equal(chapterHubs.reduce((n,h)=>n+h.structures.length,0),25)
})

test('original atlas saves and Eldoria fallback scene remain compatible',()=>{
 const s={wilds:{seed:713,collected:['herb','chest','atlas:v1:12,0:landmark'],visited:['green','coast'],fragment:true,open:true}}
 const copy=JSON.parse(JSON.stringify(s))
 initWilds(s);assert.deepEqual(s,copy)
 const scene=new T.Scene(),walls=[]
 const local=frontier({scene,block:(x,z,r)=>walls.push({x,z,r}),low:true,chapter:eldoriaChapter})
 assert.equal(local.worldAnchor,regionAnchors.eldoria)
 assert.ok(scene.children.some(p=>p.isInstancedMesh))
 for(const [x,z] of [[0,12],[-2,7],[0,-18],...eldoriaChapter.landmarks.map(([a,b])=>[a,b])]){
  assert.ok(local.inside(x,z))
  assert.ok(!walls.some(p=>Math.abs(p.x-x)<p.r+.24&&Math.abs(p.z-z)<p.r+.24))
 }
 local.update(1,.016)
})
