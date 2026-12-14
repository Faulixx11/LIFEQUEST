import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {chapterHubs,drawHubStructure} from '../src/world-hubs.js'
import {drawRegionalHubAsset,regionalAssetKinds} from '../src/art-assets/regional-kit.js'

// Use the same meshes and Euler order as the atlas and local scene batchers.
const shapes={box:new T.BoxGeometry(),cone:new T.ConeGeometry(1,1,7),crystal:new T.OctahedronGeometry()}
function render(hub,point,low,builder=drawHubStructure){
 const rows=[]
 builder((...row)=>rows.push(row),()=>0,point,hub,low)
 return rows
}

for(const h of chapterHubs)test(h.name+' preserves landmark silhouettes and clearance at both detail levels',()=>{
 const hub={...h,x:0,z:0},tmp=new T.Object3D(),v=new T.Vector3()
 for(const p of h.structures){
  const [full,reduced]=[false,true].map(low=>{
   const rows=render(hub,p,low)
   if(regionalAssetKinds.includes(p.kind))assert.deepEqual(rows,render(hub,p,low,drawRegionalHubAsset))
   const worldPoint={...p,x:p.x+h.x,z:p.z+h.z}
   const world=render(h,worldPoint,low)
   let triangles=0,top=0
   assert.equal(world.length,rows.length)
   for(const [i,[shape,,x,y,z,w,height,d,tilt,turn]] of rows.entries()){
    assert.ok(Math.abs(world[i][2]-h.x-x)<1e-8&&Math.abs(world[i][4]-h.z-z)<1e-8)
    const geo=shapes[shape],pos=geo.attributes.position
    triangles+=(geo.index?.count??pos.count)/3
    tmp.position.set(x-p.x,y,z-p.z)
    tmp.scale.set(w,height,d)
    tmp.rotation.set(0,turn,tilt)
    tmp.updateMatrix()
    for(let n=0;n<pos.count;n++){
     v.fromBufferAttribute(pos,n).applyMatrix4(tmp.matrix)
     top=Math.max(top,v.y)
     if(p.kind==='gate'&&v.y>=5.15-1e-6)continue
     assert.ok(Math.max(Math.abs(v.x),Math.abs(v.z))<=p.r+1e-6,p.kind+' exceeds its footprint')
    }
   }
   assert.ok(triangles>0&&triangles<=600)
   return {triangles,top}
  })
  assert.ok(reduced.triangles<full.triangles)
  assert.ok(Math.abs(full.top-reduced.top)<.5,p.kind+' skyline changes too much')
 }
})
