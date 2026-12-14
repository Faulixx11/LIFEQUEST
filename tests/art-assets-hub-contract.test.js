import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {chapterHubs,hubStructuresInChunk,hubLocalHeight,drawHubStructure} from '../src/world-hubs.js';
import {landscape,chunkCollision} from '../src/wilds.js';
import {drawRegionalHubAsset,makeRegionalAsset} from '../src/art-assets/regional-kit.js';

// Exact primitive factories and transform order of WORLD's current batcher.
// CPU geometry only: no renderer, input loop or new world registration.
const village={height:()=>2,inside:()=>true,update(){}};
const shapes={box:new T.BoxGeometry(),cone:new T.ConeGeometry(1,1,7),crystal:new T.OctahedronGeometry()};
for(const geometry of Object.values(shapes))geometry.computeBoundingBox();
function capture(point,hub,height,low){
 const rows=[];
 const place=(...args)=>rows.push(args);
 const replaced=drawRegionalHubAsset(place,height,point,hub,low);
 if(!replaced)drawHubStructure(place,height,point,hub,low);
 return {replaced,rows};
}
function bounds(row){
 const [shape,,x,y,z,w,h,d,tilt=0,turn=0]=row;
 const o=new T.Object3D();
 o.position.set(x,y,z);o.rotation.set(0,turn,tilt);o.scale.set(w,h,d);o.updateMatrix();
 const b=new T.Box3(),attr=shapes[shape].attributes.position,v=new T.Vector3();
 for(let i=0;i<attr.count;i++)b.expandByPoint(v.fromBufferAttribute(attr,i).applyMatrix4(o.matrix));
 return b;
}
function countTriangles(rows){
 return rows.reduce((sum,r)=>sum+(shapes[r[0]].index?.count??shapes[r[0]].attributes.position.count)/3,0);
}

test('existing authored hub points render the intended assets with unchanged collision footprints',t=>{
 for(const seed of [86603,713,123456]){
  const height=landscape(village,seed);
  let replaced=0,fallback=0,triangles=0,lowTriangles=0;
  for(const hub of chapterHubs){
   for(const p of hub.structures){
    const point={...p,x:hub.x+p.x,z:hub.z+p.z,hub};
    const i=Math.round(point.x/32),j=Math.round(point.z/32);
    assert.ok(hubStructuresInChunk(i,j).some(q=>q.hub===hub&&q.kind===p.kind&&q.x===point.x&&q.z===point.z));
    assert.ok(chunkCollision(i,j,seed).some(q=>q.x===point.x&&q.z===point.z&&q.r===point.r));
    const a=capture(point,hub,height,false),b=capture(point,hub,height,true);
    assert.equal(a.replaced,b.replaced);
    if(!a.replaced){
     fallback++;assert.ok(['archive','spire'].includes(p.kind),hub.id+' unexpected fallback '+p.kind);
     assert.ok(countTriangles(b.rows)<=countTriangles(a.rows));continue;
    }
    replaced++;
    const desc=makeRegionalAsset(p.kind,hub.id,{side:p.x<0?-1:1});
    assert.equal(countTriangles(a.rows),desc.triangles);
    assert.ok(countTriangles(b.rows)<countTriangles(a.rows));
    triangles+=countTriangles(a.rows);lowTriangles+=countTriangles(b.rows);
    const datum=p.kind==='gate'?Math.max(...Array.from({length:15},(_,n)=>height(hub.x-3.5+n*.5,point.z))):height(point.x,point.z);
    const foundation=a.rows[0],base=bounds(foundation);
    for(const dx of [-foundation[5]/2,foundation[5]/2])for(const dz of [-foundation[7]/2,foundation[7]/2]){
     const yaw=foundation[9]??0,c=Math.cos(yaw),s=Math.sin(yaw);
     assert.ok(base.min.y<=height(point.x+c*dx+s*dz,point.z-s*dx+c*dz)+1e-6,hub.id+' foundation gap');
    }
    for(const row of [...a.rows,...b.rows]){
     const bb=bounds(row);
     assert.ok(!bb.isEmpty()&&[...bb.min.toArray(),...bb.max.toArray()].every(Number.isFinite));
     // Overhead gate beams may leave the footprint only above the shared
     // walking-clearance plane; all ground-level geometry remains blocked.
     if(p.kind==='gate'&&bb.min.y>=datum+5.15-1e-6)continue;
     assert.ok(bb.min.x>=point.x-p.r-1e-6&&bb.max.x<=point.x+p.r+1e-6,hub.id+' '+p.kind+' x');
     assert.ok(bb.min.z>=point.z-p.r-1e-6&&bb.max.z<=point.z+p.r+1e-6,hub.id+' '+p.kind+' z');
    }
   }
  }
  assert.equal(replaced,21);assert.equal(fallback,4);
  t.diagnostic('seed '+seed+': '+replaced+' replacements, '+fallback+' original fallbacks; '+triangles+' high / '+lowTriangles+' low triangles (CPU, excludes fallback)');
 }
});

test('both gate halves meet at identical heights in all actual hubs and Eldoria local fallback',()=>{
 for(const hub of chapterHubs){
  const height=landscape(village,86603);
  for(const local of [false,true]){
   const h=local?{...hub,x:0,z:0}:hub;
   const y=local?(x,z)=>hubLocalHeight(hub.id,x,z):height;
   for(const low of [false,true]){
    const results=hub.structures.filter(p=>p.kind==='gate').map(p=>capture({...p,x:p.x+h.x,z:p.z+h.z},h,y,low));
    assert.ok(results.every(p=>p.replaced));
    const beams=results.map(p=>p.rows.find(r=>r[0]==='box'&&r[5]===3.5&&r[6]===.5));
    const [a,b]=beams.map(bounds);
    assert.ok(Math.abs(a.max.x-b.min.x)<1e-6);
    assert.ok(Math.abs(a.min.y-b.min.y)<1e-6);
    assert.ok(Math.abs(a.max.y-b.max.y)<1e-6);
    assert.ok(a.min.y>=y(h.x,h.z-18)+5.15-1e-6);
   }
  }
 }
});
