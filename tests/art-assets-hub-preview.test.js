import test from 'node:test';
import assert from 'node:assert/strict';
import {chapterHubs} from '../src/world-hubs.js';
import {createHubComparison} from '../src/art-assets/hub-comparison.js';

test('side-by-side actual hub preview shares terrain, preserves layouts and reports bounded geometry',()=>{
 const expected={coast:8,peak:6,eldoria:7};
 for(const hub of chapterHubs){
  const high=createHubComparison(hub.id),low=createHubComparison(hub.id,{low:true});
  const a=high.before.metrics,b=high.after.metrics,c=low.after.metrics;
  assert.equal(a.models,hub.structures.length);
  assert.equal(b.models,a.models);
  assert.equal(b.replacements,expected[hub.id]);
  assert.equal(b.originals+b.replacements,b.models);
  assert.equal(a.replacements,0);
  assert.deepEqual(a,low.before.metrics);
  assert.ok(c.triangles<b.triangles);
  assert.ok(b.drawCalls<=3);
  assert.ok(b.triangles<6000);
  const ground=high.before.scene.getObjectByName('hub-terrain');
  assert.equal(ground.geometry,high.after.scene.getObjectByName('hub-terrain').geometry);
  for(const view of [high.before,high.after]){
   const meshes=view.scene.children.filter(o=>o.isInstancedMesh);
   assert.equal(meshes.length,view.metrics.drawCalls);
   assert.equal(meshes.reduce((sum,m)=>sum+m.count,0),view.metrics.parts);
   assert.ok(meshes.every(m=>m.boundingBox&&!m.boundingBox.isEmpty()));
  }
  let disposals=0;ground.geometry.addEventListener('dispose',()=>disposals++);
  assert.equal(high.dispose(),true);assert.equal(high.dispose(),false);
  assert.equal(disposals,1);assert.equal(high.before.scene.children.length,0);
  assert.equal(high.after.scene.children.length,0);low.dispose();
 }
 assert.throws(()=>createHubComparison('unknown'),RangeError);
});
