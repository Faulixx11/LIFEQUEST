import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {chapterHubs,drawHubStructure} from '../src/world-hubs.js';
import {chunkCollision,wilds} from '../src/wilds.js';
import {drawArtHubStructure} from '../src/art-assets/hub-art-bridge.js';
import {collectHubReview,createHubReview,hubReviewRegions} from '../src/art-assets/hub-review-scene.js';
const geometry={box:new T.BoxGeometry(),cone:new T.ConeGeometry(1,1,7),crystal:new T.OctahedronGeometry(),stone:new T.DodecahedronGeometry(1)};
function bounds(row){
 const [shape,,x,y,z,w,h,d,tilt=0,turn=0]=row;
 const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,turn,tilt)),new T.Vector3(w,h,d));
 const attr=geometry[shape].attributes.position,b=new T.Box3(),v=new T.Vector3();
 for(let i=0;i<attr.count;i++)b.expandByPoint(v.fromBufferAttribute(attr,i).applyMatrix4(m));
 return b;
}
test('real authored hubs select replacements or exact original fallbacks without moving placements',()=>{
 assert.deepEqual(hubReviewRegions,['coast','peak','eldoria']);
 for(const seed of [86603,713,123456]){
  let replaced=0,total=0;
  for(const region of hubReviewRegions)for(const detail of ['high','low']){
   const next=collectHubReview({region,seed,detail}),legacy=collectHubReview({region,seed,detail,legacy:true});
   assert.deepEqual(next.points.map(p=>p.point),legacy.points.map(p=>p.point));
   for(let i=0;i<next.points.length;i++){
    const a=next.points[i],b=legacy.points[i],p=a.point;total++;
    if(a.upgraded)replaced++;else {const current=[];drawHubStructure((...row)=>current.push(row),next.height,p,p.hub,detail==='low');assert.deepEqual(a.rows.slice(a.footing?1:0),current);}
    assert.notDeepEqual(a.rows,b.rows);
    assert.ok(a.rows.length>=4);
    assert.ok(chunkCollision(Math.round(p.x/32),Math.round(p.z/32),seed).some(q=>q.x===p.x&&q.z===p.z&&q.r===p.r));
   }
  }
  assert.equal(total,50);assert.equal(replaced,42);
 }
});
test('replacement geometry below avatar clearance stays inside original WORLD collision footprints',()=>{
 for(const seed of [86603,713,123456])for(const region of hubReviewRegions)for(const detail of ['high','low']){
  const data=collectHubReview({region,seed,detail});
  for(const {point:p,rows,upgraded} of data.points){
   if(!upgraded)continue;
   const y=data.height(p.x,p.z);
   for(const row of rows){
    const b=bounds(row);
    if(b.min.y>=y+1.9)continue;
    assert.ok(b.min.x>=p.x-p.r-.001&&b.max.x<=p.x+p.r+.001&&b.min.z>=p.z-p.r-.001&&b.max.z<=p.z+p.r+.001,
      region+':'+p.kind+' intrudes beyond collision footprint '+JSON.stringify(row));
   }
  }
 }
});
test('uneven terrain footing uses the exact existing base and never spans the gate opening',()=>{
 const h=chapterHubs[0],local=h.structures.find(p=>p.kind==='gate');
 const p={...local,x:h.x+local.x,z:h.z+local.z,hub:h},rows=[];
 const height=(x,z)=>6+(x-p.x)*.2+(z-p.z)*.1;
 const result=drawArtHubStructure((...row)=>rows.push(row),height,p,h);
 assert.ok(result.upgraded&&result.footing>.2);
 const b=bounds(rows[0]);
 assert.ok(b.min.y<=height(p.x-.86,p.z-.86)+1e-8&&b.max.y>=height(p.x,p.z));
 assert.ok(b.min.x>=p.x-p.r&&b.max.x<=p.x+p.r);
 const flat=[];const a=drawArtHubStructure((...row)=>flat.push(row),()=>6,p,h);
 assert.equal(a.footing,0);assert.equal(rows.length,flat.length+1);
 assert.throws(()=>drawArtHubStructure(()=>{},()=>NaN,p,h),RangeError);
});
test('real atlas retains NPC, arrival and gate-centre access at original chapter coordinates',()=>{
 const village={height:()=>2,inside:()=>true,update(){}};
 const map=wilds({scene:new T.Scene(),village,s:{wilds:{seed:86603,open:true,collected:[]}},low:true,weather:'Sonne'});
 for(const hub of chapterHubs){
  for(const [x,z] of [[0,12],[-2,7],[0,-18],[0,-17],[0,-19]])assert.ok(map.inside(hub.x+x,hub.z+z),hub.id);
  for(const p of hub.structures)assert.equal(map.inside(hub.x+p.x,hub.z+p.z),false);
 }
});
test('review builds actual terrain, instanced architecture, outlines and disposes resources',()=>{
 for(const region of hubReviewRegions)for(const detail of ['high','low'])for(const legacy of [false,true]){
  const r=createHubReview({region,detail,legacy});
  assert.ok(r.metrics.triangles>0&&r.metrics.drawCalls<=4);
  assert.equal(r.outline.children.length,r.metrics.structures);
  assert.ok(r.assets.children.every(m=>m.isInstancedMesh&&m.boundingBox&&!m.boundingBox.isEmpty()));
  r.resize(390,844);assert.ok(r.camera.aspect<1&&r.camera.fov>45);
  r.resize(1440,900);assert.equal(r.camera.fov,45);
  r.setColliders(true);assert.equal(r.outline.visible,true);
  let disposed=0;const m=r.assets.children[0];m.geometry.addEventListener('dispose',()=>disposed++);
  assert.equal(r.dispose(),true);assert.equal(r.dispose(),false);assert.equal(disposed,1);assert.equal(r.scene.children.length,0);
 }
});
