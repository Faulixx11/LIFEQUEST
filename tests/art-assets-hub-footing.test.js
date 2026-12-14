import test from 'node:test';
import assert from 'node:assert/strict';
import {terrainFooting,drawHubWithFooting} from '../src/art-assets/hub-footing.js';

test('rotated and offset plinths use exact transformed terrain samples and matching yaw',()=>{
 const p={x:100,z:200,r:2};
 const row=['box',0x667788,100.1,10.15,200.1,3.2,.3,2.4,0,Math.PI/2];
 const calls=[];
 const h=(x,z)=>{calls.push([x,z]);return 10+(z-200)*.25+(x-100)*.1;};
 const f=terrainFooting(h,p,10,row);
 assert.ok(f&&f.depth>.4);
 assert.equal(f.row[9],Math.PI/2);assert.equal(f.row[5],3.2);assert.equal(f.row[7],2.4);
 assert.equal(calls.length,9);
 assert.ok(calls.every(([x,z])=>Math.abs(x-p.x)<=p.r&&Math.abs(z-p.z)<=p.r));
 assert.ok(calls.some(([x,z])=>Math.abs(x-98.9)<1e-8&&Math.abs(z-198.5)<1e-8));
 const bottom=f.row[3]-f.row[6]/2;
 assert.ok(Math.abs(bottom-Math.min(...calls.map(([x,z])=>10+(z-200)*.25+(x-100)*.1)))<1e-8);
});
test('unsafe overhangs, roof pieces, flat land and implausible slopes produce no footing',()=>{
 const p={x:0,z:0,r:1},flat=()=>4,row=['box',1,0,4.1,0,1.8,.2,1.8,0,0];
 assert.equal(terrainFooting(flat,p,4,row),null);
 assert.equal(terrainFooting(()=>3,p,4,[...row.slice(0,9),Math.PI/4]),null);
 assert.equal(terrainFooting(()=>3,p,4,['cone',...row.slice(1)]),null);
 assert.equal(terrainFooting(()=>3,p,4,['box',1,0,7,0,1,.2,1]),null);
 assert.equal(terrainFooting(()=>0,p,4,row),null);
 assert.throws(()=>terrainFooting(()=>NaN,p,4,row),RangeError);
});
test('generic decorator does not modify existing model geometry, count or rotation',()=>{
 const p={x:0,z:0,r:1},hub={id:'eldoria'},rows=[];
 const original=[['box',0x123456,0,4.15,0,1.5,.3,1.5,0,0],['box',0x345678,0,5,0,1,1,1,0,0]];
 let calls=0;
 const draw=(place,height,point,h,low)=>{
  calls++;assert.equal(h,hub);assert.equal(point,p);assert.equal(low,true);
  for(const row of original)place(...row);
 };
 const a=drawHubWithFooting((...row)=>rows.push(row),(x,z)=>4+x*.4+z*.2,p,hub,true,draw);
 assert.equal(calls,1);assert.ok(a.footing>.4);
 assert.deepEqual(rows.slice(1),original);assert.equal(a.parts,3);
 const b=[];assert.equal(drawHubWithFooting((...r)=>b.push(r),()=>4,p,hub,true,draw).footing,0);
 assert.deepEqual(b,original);
 const invalid=[];
 assert.throws(()=>drawHubWithFooting((...r)=>invalid.push(r),(x,z)=>x===0&&z===0?4:NaN,p,hub,true,draw),RangeError);
 assert.equal(invalid.length,0);
});
