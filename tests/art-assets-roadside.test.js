import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {drawRoadsidePlanting,plantingRegions} from '../src/art-assets/roadside-planting.js';
import {createHubReview} from '../src/art-assets/hub-review-scene.js';
const geometries={cone:new T.ConeGeometry(1,1,7),stone:new T.DodecahedronGeometry(1),crystal:new T.OctahedronGeometry()};
function emit(opts,height=()=>3){
 const rows=[],meta=drawRoadsidePlanting((...row)=>rows.push(row),height,opts);
 return {rows,meta};
}
test('regional beds are deterministic, sparse, bounded and retain low-detail core placements',()=>{
 for(const region of plantingRegions)for(const seed of [713,86603])for(const side of [-1,1]){
  let gaps=0,flowers=0,parts=0;
  for(let z=-19;z<=21;z++){
   const opts={region,seed,side,x:200,z},high=emit(opts),low=emit({...opts,low:true});
   assert.deepEqual(high,emit(opts));
   assert.ok(high.rows.length<=6&&low.rows.length<=3);
   assert.equal(high.meta.blooms,low.meta.blooms);assert.equal(high.meta.clusters,low.meta.clusters);
   for(const row of low.rows)assert.ok(high.rows.some(other=>JSON.stringify(other)===JSON.stringify(row)));
   if(!high.rows.length)gaps++;
   flowers+=high.meta.blooms;parts+=high.rows.length;
   for(const [shape,,x,y,v,w,h,d,tilt,turn] of high.rows){
    const geom=geometries[shape],m=new T.Matrix4().compose(new T.Vector3(x,y,v),
     new T.Quaternion().setFromEuler(new T.Euler(0,turn,tilt)),new T.Vector3(w,h,d));
    const attr=geom.attributes.position,point=new T.Vector3();
    for(let i=0;i<attr.count;i++){
     point.fromBufferAttribute(attr,i).applyMatrix4(m);
     assert.ok((point.x-200)*side>=.12&&(point.x-200)*side<=2.9);
     assert.ok(Math.abs(point.z-z)<.7);
     assert.ok(point.y>=2.85&&point.y<3.75);
    }
   }
  }
  assert.ok(gaps>0&&gaps<20);assert.ok(flowers>0&&flowers<40);assert.ok(parts>0);
 }
});
test('regional signatures differ, blocked clusters are empty, invalid input never partially emits',()=>{
 const signatures=plantingRegions.map(region=>JSON.stringify(Array.from({length:12},(_,z)=>emit({region,x:10,z,side:1}).rows)));
 assert.equal(new Set(signatures).size,plantingRegions.length);
 assert.deepEqual(emit({region:'eldoria',x:10,z:10,side:1,allow:()=>false}).rows,[]);
 assert.throws(()=>emit({region:'unknown',x:0,z:0,side:1}),RangeError);
 assert.throws(()=>emit({region:'coast',x:0,z:0,side:0}),RangeError);
 let failed=false;
 for(let z=0;z<12&&!failed;z++){
  const rows=[];let calls=0;
  try{drawRoadsidePlanting((...row)=>rows.push(row),()=>++calls===1?3:NaN,{region:'eldoria',x:0,z,side:1});}
  catch(e){assert.ok(e instanceof RangeError);assert.equal(rows.length,0);failed=true;}
 }
 assert.ok(failed);
});
test('actual hub review includes optional planting with a strict geometry budget and no altered structures',()=>{
 for(const region of ['coast','peak','eldoria']){
  const a=createHubReview({region}),b=createHubReview({region,planting:true}),c=createHubReview({region,planting:true,detail:'low'});
  assert.equal(a.metrics.structures,b.metrics.structures);assert.equal(a.metrics.replaced,b.metrics.replaced);
  assert.ok(b.metrics.plantBeds>0&&b.metrics.plantParts<=b.metrics.plantBeds*6);
  assert.ok(c.metrics.plantParts<=c.metrics.plantBeds*3);
  assert.ok(b.metrics.triangles>a.metrics.triangles);
  a.dispose();b.dispose();c.dispose();
 }
});
