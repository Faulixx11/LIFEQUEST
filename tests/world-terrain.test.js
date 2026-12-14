import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {terrainGeometry,terrainResolution,terrainEdgeLimit} from '../src/world-terrain.js'
import {wilds,landscape,generateChunk} from '../src/wilds.js'

const village={height:()=>2,inside:()=>true,update(){}}
const seed=86603
const height=landscape(village,seed)
const color=(x,z,y)=>new T.Color().setRGB(.4+.1*Math.sin(x),.5+.1*Math.cos(z),.2+.01*y)
function mesh(cx,cz,low,near){return terrainGeometry({cx,cz,low,near,height,color})}
function perimeter(g,axis,fixed){
 const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color
 const rows=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  if((axis==='x'?x:z)!==fixed)continue
  rows.push([axis==='x'?z:x,p.getY(i),n.getX(i),n.getY(i),n.getZ(i),c.getX(i),c.getY(i),c.getZ(i)])
 }
 return rows.sort((a,b)=>a[0]-b[0])
}
function validateSurface(g){
 const p=g.attributes.position,idx=g.index
 let area=0
 for(let i=0;i<idx.count;i+=3){
  const [a,b,c]=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)]
  const twice=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))
  assert.ok(twice>0,'nondegenerate upward triangle')
  area+=twice*.5
 }
 assert.ok(Math.abs(area-1024)<.001,'complete projected 32x32 surface')
 // Every interior edge has two triangles; only true perimeter edges have one.
 const edges=new Map()
 for(let i=0;i<idx.count;i+=3){
  const v=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)]
  for(let k=0;k<3;k++){
   const a=v[k],b=v[(k+1)%3],key=Math.min(a,b)+','+Math.max(a,b)
   edges.set(key,(edges.get(key)||0)+1)
  }
 }
 const {min,max}=g.boundingBox
 let outside=0
 for(const [key,count] of edges){
  assert.ok(count===1||count===2)
  if(count===2)continue
  outside++
  const [a,b]=key.split(',').map(Number)
  assert.ok(['X','Z'].some(axis=>{
   const u=p['get'+axis](a),v=p['get'+axis](b)
   return u===v&&(u===min[axis.toLowerCase()]||u===max[axis.toLowerCase()])
  }),'interior crack '+key)
 }
 assert.equal(outside,g.userData.terrain.edge*4)
}

test('LOD meshes cover the entire chunk with no holes, shared edges or degenerate triangles',()=>{
 for(const low of [true,false]){
  const near=mesh(-256,224,low,true),far=mesh(-256,224,low,false)
  validateSurface(near);validateSurface(far)
  assert.equal(near.userData.terrain.triangles,(low?20:32)**2*2)
  assert.ok(far.userData.terrain.triangles<near.userData.terrain.triangles*.45)
  assert.ok(far.attributes.position.count<near.attributes.position.count*.6)
  assert.equal(terrainResolution(low,false).edge,terrainResolution(low,true).edge)
  near.dispose();far.dispose()
 }
})

test('height, color and normals match exactly across near/far and far/far edges at negative and distant coordinates',()=>{
 for(const low of [true,false])for(const [x,z] of [[-320,224],[384,0],[32768,-65536],[-65536,32768]]){
  for(const near of [true,false]){
   const a=mesh(x,z,low,near),b=mesh(x+32,z,low,false),c=mesh(x,z+32,low,false)
   const right=perimeter(a,'x',x+16),bottom=perimeter(a,'z',z+16)
   assert.equal(right.length,(low?20:32)+1)
   assert.equal(bottom.length,right.length)
   assert.deepEqual(right,perimeter(b,'x',x+16))
   assert.deepEqual(bottom,perimeter(c,'z',z+16))
   a.dispose();b.dispose();c.dispose()
  }
 }
})

function settled(map,player){
 let rounds=0
 while(map.streaming.pending||map.streaming.pendingLod){
  assert.ok(rounds++<60,'streaming failed to settle')
  map.stream(player)
  assert.ok(map.streaming.lastLoaded+map.streaming.lastLodChanges<=map.streaming.budget)
 }
}

test('streaming promotes retained terrain, disposes old geometry and preserves gameplay references',t=>{
 for(const low of [true,false]){
  const scene=new T.Scene(),s={wilds:{seed,open:true,collected:[]}}
  const map=wilds({scene,village,s,low,weather:'Sonne'})
  const start={x:-320,z:224}
  map.stream(start);settled(map,start)
  const before=map.streaming,full=(low?20:32)**2*2*before.active
  assert.equal(before.nearTerrain,9)
  assert.equal(before.farTerrain,before.active-9)
  assert.ok(before.terrainTriangles<full*.7)
  const terrain=scene.getObjectByName('atlas-terrain:-8,7')
  assert.ok(terrain)
  const previous=terrain.geometry
  assert.equal(previous.userData.terrain.near,false)
  let disposed=0;previous.addEventListener('dispose',()=>disposed++)
  const shared=map.sites.filter(p=>Math.abs(p.x+256)<14&&Math.abs(p.z-224)<14)
  const checks=shared.map(p=>[p.x,p.z,map.inside(p.x,p.z)])
  const center=generateChunk(-8,7,seed)
  const next={x:-288,z:224}
  map.stream(next)
  assert.equal(scene.getObjectByName('atlas-terrain:-8,7'),terrain)
  assert.equal(terrain.geometry.userData.terrain.near,true)
  assert.equal(disposed,1)
  assert.ok(map.streaming.lastLodChanges>0)
  for(const p of shared)assert.ok(map.sites.includes(p),'stable site identity')
  for(const [x,z,valid] of checks)assert.equal(map.inside(x,z),valid)
  assert.deepEqual(generateChunk(-8,7,seed),center)
  settled(map,next)
  assert.equal(map.streaming.nearTerrain,9)
  assert.equal(map.streaming.farTerrain,map.streaming.active-9)
  assert.ok(map.streaming.active<=(low?25:49))
  assert.equal(map.stream(next),false)
  t.diagnostic((low?'Low':'High')+': '+before.terrainTriangles+' terrain triangles vs '+full+' all-near ('+(100*(1-before.terrainTriangles/full)).toFixed(1)+'% reduction); CPU mesh max '+map.streaming.maxChunkMs.toFixed(2)+' ms, not FPS')
 }
})

test('long distance restoration retains exact road positions and finite meshes for tested coordinate range',()=>{
 const scene=new T.Scene(),s={wilds:{seed,open:true,collected:['atlas:v1:1024,-2048:resource:0']}}
 const map=wilds({scene,village,s,low:true,weather:'Sonne'})
 for(const player of [{x:32736,z:-65558},{x:-65568,z:32746}]){
  const p=map.safeSpawn(player.x,player.z)
  assert.ok(p&&map.inside(p.x,p.z))
  map.stream(p);settled(map,p)
  assert.equal(map.streaming.active,25)
  assert.ok(map.streaming.collisionCache<=24)
  assert.ok(map.streaming.terrainEdgeCache<=terrainEdgeLimit)
  for(const o of scene.children)if(o.isGroup)o.traverse(m=>{
   if(m.name.startsWith('atlas-terrain:'))assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
  })
 }
 assert.deepEqual(s.wilds.collected,['atlas:v1:1024,-2048:resource:0'])
})

test('perimeter cache is bounded and cached/uncached meshes remain exactly equivalent',()=>{
 const cache=new Map()
 let calls=0
 const counted=(x,z)=>{calls++;return height(x,z)}
 const make=(cx,cz,near,edgeCache)=>terrainGeometry({cx,cz,low:false,near,height:counted,color,edgeCache})
 const first=make(384,224,false,cache),firstCalls=calls
 calls=0
 const second=make(384,224,true,cache),warmCalls=calls
 calls=0
 const uncached=make(384,224,true,undefined)
 assert.ok(warmCalls<calls,'cached boundary reduces height samples')
 assert.ok(firstCalls>0)
 for(const k of ['position','normal','color'])assert.deepEqual(second.attributes[k].array,uncached.attributes[k].array)
 assert.deepEqual(second.index.array,uncached.index.array)
 first.dispose();second.dispose();uncached.dispose()
 for(let n=0;n<40;n++){
  const g=make(3200+n*64,-640,false,cache);g.dispose()
  assert.ok(cache.size<=terrainEdgeLimit)
 }
 assert.equal(cache.size,terrainEdgeLimit)
})
