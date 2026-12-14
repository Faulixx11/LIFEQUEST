import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {describeProp,propKinds,propRegions} from '../src/art-assets/props.js';
import {createPropBatch} from '../src/art-assets/prop-batch.js';
import {createPropShowcase} from '../src/art-assets/props-showcase.js';

test('all prop variants have stable geometry and identical collision across detail levels',()=>{
 for(const kind of propKinds)for(const region of propRegions)for(let variant=0;variant<3;variant++){
  const a=describeProp(kind,{region,variant}),b=describeProp(kind,{region,variant,detail:'low'});
  assert.deepEqual(a,describeProp(kind,{region,variant}));
  assert.deepEqual(a.blockers,b.blockers);assert.ok(a.parts.length>b.parts.length);
  assert.ok(Object.isFrozen(a.parts)&&a.parts.every(Object.isFrozen));
  const batch=createPropBatch([{description:a}]);
  const bounds=new T.Box3().setFromObject(batch.group);
  assert.ok(bounds.min.y>=-.025,kind+' ground pivot '+bounds.min.y);
  assert.ok(bounds.max.y<=2.6,kind+' height');
  assert.ok(batch.metrics.triangles<=900,kind+' triangle budget '+batch.metrics.triangles);
  batch.dispose();
 }
});

test('batch retains world transforms and per-instance colours',()=>{
 const d=describeProp('supply-crate');
 const batch=createPropBatch([{description:d,x:2,y:3,z:-4,yaw:Math.PI/2,scale:2},{description:d,x:-3}]);
 assert.equal(batch.metrics.parts,d.parts.length*2);
 assert.equal(batch.metrics.drawCalls,1);
 const mesh=batch.group.children[0],m=new T.Matrix4(),v=new T.Vector3(),c=new T.Color();
 assert.equal(mesh.count,d.parts.length*2);
 mesh.getMatrixAt(0,m);v.setFromMatrixPosition(m);
 assert.ok(v.distanceTo(new T.Vector3(2,3+d.parts[0].position[1]*2,-4))<1e-6);
 mesh.getColorAt(0,c);assert.equal(c.getHex(),d.parts[0].color);
 assert.ok(mesh.boundingBox&&!mesh.boundingBox.isEmpty());
 assert.ok(mesh.boundingSphere.radius>0);
 const owner=new T.Scene();owner.add(batch.group);
 let disposed=0;mesh.geometry.addEventListener('dispose',()=>disposed++);
 assert.equal(batch.dispose(),true);assert.equal(batch.dispose(),false);
 assert.equal(disposed,1);assert.equal(owner.children.length,0);
});

test('invalid input and over-budget instances fail before building a batch',()=>{
 const d=describeProp('lantern');
 assert.throws(()=>describeProp('unknown'),RangeError);
 assert.throws(()=>createPropBatch([{description:d,scale:0}]),RangeError);
 assert.throws(()=>createPropBatch([{description:d,yaw:Infinity}]),RangeError);
 assert.throws(()=>createPropBatch([{description:d}],{maxParts:1}),RangeError);
 assert.throws(()=>createPropBatch([{description:{parts:[{shape:'invalid'}]}}]),RangeError);
});

test('regional showcase builds a scene with bounded instanced draw calls and disposes resources',()=>{
 for(const region of propRegions){
  const high=createPropShowcase({region}),low=createPropShowcase({region,detail:'low'});
  assert.equal(high.metrics.instances,8);
  assert.ok(high.metrics.drawCalls<=5);
  assert.ok(low.metrics.triangles<high.metrics.triangles);
  assert.ok(high.scene.children.some(o=>o.isGroup));
  assert.equal(high.dispose(),true);assert.equal(high.dispose(),false);
  assert.equal(high.scene.children.length,0);low.dispose();
 }
});
