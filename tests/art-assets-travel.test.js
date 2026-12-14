import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createTravelProp,createRegionalNpc,disposeArtObject,meshMetrics,propKinds,npcRoles,propRegions} from '../src/art-assets/travel-props.js';
import {createPropShowcase} from '../src/art-assets/prop-showcase.js';

function finiteMesh(group,maxHeight){
 const bounds=new T.Box3().setFromObject(group);
 assert.ok(!bounds.isEmpty());
 assert.ok(bounds.min.y>=-.025,'ground pivot: '+bounds.min.y);
 assert.ok(bounds.max.y<=maxHeight,'height: '+bounds.max.y);
 group.traverse(o=>{
  if(!o.isMesh)return;
  assert.ok(o.geometry.attributes.color);
  assert.ok(o.geometry.attributes.normal);
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
  assert.ok(o.material.vertexColors);
 });
}
test('all seven props, four regions and two detail levels are real bounded batched meshes',()=>{
 for(const kind of propKinds)for(const region of propRegions){
  const high=createTravelProp(kind,{region}),low=createTravelProp(kind,{region,detail:'low'});
  finiteMesh(high.group,2.2);finiteMesh(low.group,2.2);
  assert.deepEqual(high.footprint,low.footprint);
  const a=meshMetrics(high.group),b=meshMetrics(low.group);
  assert.ok(a.meshes<=2&&b.meshes<=2);
  assert.ok(a.triangles<1800,kind+':'+a.triangles);
  assert.ok(b.triangles<=a.triangles);
  disposeArtObject(high.group);disposeArtObject(low.group);
 }
});
test('four NPC roles and appearance variants have separate pivots, geometry and optional idle motion',()=>{
 for(const role of npcRoles)for(const region of propRegions)for(let variant=0;variant<4;variant++){
  const high=createRegionalNpc(role,{region,variant}),low=createRegionalNpc(role,{region,variant,detail:'low'});
  finiteMesh(high.group,2.1);finiteMesh(low.group,2.1);
  const h=meshMetrics(high.group),l=meshMetrics(low.group);
  assert.ok(h.meshes<=5);assert.ok(h.triangles<3500);assert.ok(l.triangles<=h.triangles);
  assert.equal(high.interactionRadius,1.8);
  const joints=high.group.children.filter(o=>o.isGroup);
  assert.equal(joints.length,3);
  high.pose(1,{walking:true});
  assert.ok(joints.some(j=>Math.abs(j.rotation.x)>.1));
  high.pose(1,{reducedMotion:true});
  assert.ok(joints.every(j=>j.rotation.x===0&&j.rotation.y===0));
  disposeArtObject(high.group);disposeArtObject(low.group);
 }
});
test('each regional palette and NPC role affects visible model buffers',()=>{
 const a=createTravelProp('pack',{region:'green'}),b=createTravelProp('pack',{region:'coast'});
 assert.notDeepEqual(a.group.children[0].geometry.attributes.color.array,b.group.children[0].geometry.attributes.color.array);
 const c=createRegionalNpc('merchant'),d=createRegionalNpc('archivist');
 assert.notDeepEqual(c.group.children[0].geometry.attributes.position.array,d.group.children[0].geometry.attributes.position.array);
 for(const o of [a,b,c,d])disposeArtObject(o.group);
});
test('independent model lifetimes preserve other instances and dispose once',()=>{
 const scene=new T.Scene(),a=createTravelProp('lantern'),b=createTravelProp('lantern');
 scene.add(a.group,b.group);
 const first=a.group.children[0],other=b.group.children[0];
 assert.notEqual(first.geometry,other.geometry);assert.notEqual(first.material,other.material);
 let disposed=0;first.geometry.addEventListener('dispose',()=>disposed++);
 disposeArtObject(a.group);disposeArtObject(a.group);
 assert.equal(disposed,1);assert.equal(scene.children.length,1);
 assert.ok(other.geometry.attributes.position.count>0);
 disposeArtObject(b.group);
});
test('showcase has reviewable models, lights, resize, camera and complete cleanup',()=>{
 const scene=createPropShowcase({region:'eldoria',detail:'low'});
 assert.equal(scene.objects.length,11);
 assert.ok(scene.scene.children.some(o=>o.isLight));
 const m=scene.metrics();assert.ok(m.meshes<=34);assert.ok(m.triangles>0);
 scene.resize(1440,900);assert.equal(scene.camera.aspect,1.6);
 scene.resize(390,844);assert.ok(scene.camera.fov>42);
 scene.update(2,{reducedMotion:true});scene.dispose();scene.dispose();
 assert.equal(scene.scene.children.length,0);assert.equal(scene.metrics().triangles,0);
});
test('invalid inputs fail without creating objects',()=>{
 assert.throws(()=>createTravelProp('__proto__'),RangeError);
 assert.throws(()=>createRegionalNpc('merchant',{variant:-1}),RangeError);
 assert.throws(()=>createRegionalNpc('unknown'),RangeError);
 assert.throws(()=>createTravelProp('pack',{region:'bad'}),RangeError);
 const a=createRegionalNpc('ranger');assert.throws(()=>a.pose(NaN),RangeError);disposeArtObject(a.group);
 const s=createPropShowcase();assert.throws(()=>s.resize(0,100),RangeError);s.dispose();
});
