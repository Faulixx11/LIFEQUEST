import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAssetLibrary} from '../src/art-assets/asset-library.js';

test('64 repeated trees batch into bounded instanced draw calls with stable picking',()=>{
 const library=createAssetLibrary({shadows:false});
 const placements=Array.from({length:64},(_,i)=>({id:'tree:'+i,kind:'tree',x:i%8*4,y:2,z:Math.floor(i/8)*4,options:{region:'peak',detail:'low'}}));
 const batch=library.instantiateBatch(placements);
 assert.equal(batch.placements.length,64);
 assert.ok(batch.group.children.every(o=>o.isInstancedMesh&&!o.castShadow));
 assert.ok(batch.metrics.meshes<=6);
 assert.ok(batch.metrics.parts>=64*3);
 assert.ok(batch.metrics.meshes<batch.metrics.parts/20);
 for(const mesh of batch.group.children){
  assert.ok(mesh.boundingBox&&!mesh.boundingBox.isEmpty());
  assert.ok(mesh.boundingSphere.radius>0);
  assert.equal(batch.pick(mesh,0),'tree:0');
  assert.equal(batch.pick(mesh,mesh.count-1),'tree:63');
  assert.equal(batch.pick(mesh,mesh.count),null);
 }
 batch.release();assert.equal(batch.pick(batch.group.children[0],0),null);
 library.dispose();
});
test('batch transforms and absolute collision metadata agree with individual mesh world matrices',()=>{
 const library=createAssetLibrary();
 const options={region:'eldoria',detail:'low'};
 const placement={id:'bridge',kind:'bridge',options,x:10,y:3,z:20,quarterTurns:1,scale:2};
 const single=library.instantiate('bridge',options);
 single.group.position.set(10,3,20);single.group.rotation.y=Math.PI/2;single.group.scale.setScalar(2);
 single.group.updateMatrixWorld(true);
 const batch=library.instantiateBatch([placement]);
 for(const child of single.group.children){
  const matches=batch.group.children.filter(m=>m.geometry===child.geometry&&m.material===child.material);
  assert.equal(matches.length,1);
  const m=matches[0],matrix=new T.Matrix4();
  let matched=false;
  for(let i=0;i<m.count;i++){
   m.getMatrixAt(i,matrix);
   if(matrix.elements.every((v,k)=>Math.abs(v-child.matrixWorld.elements[k])<1e-5))matched=true;
  }
  assert.ok(matched);
 }
 assert.deepEqual(batch.placements[0].surfaces,[{minX:4,maxX:16,minZ:17.86,maxZ:22.14,y:3.24}]);
 library.dispose();
});
test('batch disposal releases instance buffers but preserves shared geometry and other handles',()=>{
 const library=createAssetLibrary();
 const individual=library.instantiate('tree');
 const batch=library.instantiateBatch([{id:'tree',kind:'tree'}]);
 const mesh=batch.group.children[0],other=individual.group.children[0];
 assert.equal(mesh.geometry,other.geometry);
 let instanceDisposed=0,sharedDisposed=0;
 mesh.addEventListener('dispose',()=>instanceDisposed++);
 mesh.geometry.addEventListener('dispose',()=>sharedDisposed++);
 assert.equal(batch.release(),true);assert.equal(batch.release(),false);
 assert.equal(instanceDisposed,1);assert.equal(sharedDisposed,0);
 assert.equal(library.stats().instances,1);
 library.dispose();assert.equal(sharedDisposed,1);
 assert.throws(()=>library.instantiateBatch([{id:'x',kind:'tree'}]),/disposed/);
});
test('invalid batch inputs are atomic and allocate no shared resources',()=>{
 const library=createAssetLibrary();
 for(const input of [[],[{id:'x',kind:'tree'},{id:'x',kind:'outcrop'}],[{id:'x',kind:'tree',y:NaN}],[{id:'x',kind:'bad'}],Array.from({length:513},(_,i)=>({id:String(i),kind:'tree'}))])
  assert.throws(()=>library.instantiateBatch(input),RangeError);
 assert.deepEqual(library.stats(),{instances:0,geometries:0,materials:0,disposed:false});
 library.dispose();
});
