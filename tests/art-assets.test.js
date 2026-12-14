import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {assetKinds,assetRegions,describeAsset} from '../src/art-assets/regional-assets.js';
import {createAssetLibrary,worldRectangles} from '../src/art-assets/asset-library.js';

test('all regional asset variants generate finite, deterministic bounded meshes',()=>{
 const library=createAssetLibrary({shadows:false});
 for(const region of assetRegions)for(const kind of assetKinds)for(let variant=0;variant<3;variant++){
  const high=library.instantiate(kind,{region,variant});
  const low=library.instantiate(kind,{region,variant,detail:'low'});
  assert.deepEqual(high.description,describeAsset(kind,{region,variant}));
  assert.deepEqual(low.description.blockers,high.description.blockers);
  assert.deepEqual(low.description.surfaces,high.description.surfaces);
  assert.ok(high.metrics.meshes<=32,kind);
  assert.ok(high.metrics.triangles<=600,kind);
  assert.ok(low.metrics.triangles<=high.metrics.triangles,kind);
  const bounds=new T.Box3().setFromObject(high.group);
  assert.ok(!bounds.isEmpty());
  assert.ok([...bounds.min.toArray(),...bounds.max.toArray()].every(Number.isFinite));
  assert.ok(bounds.max.y<6);
  for(const m of high.group.children){
   assert.ok(m.isMesh);
   assert.equal(m.castShadow,false);
   assert.ok(m.scale.toArray().every(n=>Number.isFinite(n)&&n>0));
  }
  high.release();low.release();
 }
 assert.equal(library.stats().instances,0);
 assert.equal(library.stats().geometries,4);
 library.dispose();
});
test('region and variant changes affect real geometry or material',()=>{
 for(const kind of assetKinds){
  assert.notDeepEqual(describeAsset(kind,{region:'green'}).parts,describeAsset(kind,{region:'coast'}).parts);
 }
 assert.notDeepEqual(describeAsset('tree',{region:'green'}).parts,describeAsset('tree',{region:'peak'}).parts);
 assert.notDeepEqual(describeAsset('tree',{variant:0}).parts,describeAsset('tree',{variant:2}).parts);
});
const blocked=(rects,x,z,padding=.28)=>rects.some(r=>x>r.minX-padding&&x<r.maxX+padding&&z>r.minZ-padding&&z<r.maxZ+padding);
test('walkable ground corridors remain clear in gate, market, archive and bridge',()=>{
 for(const kind of ['gate','market','archive','bridge']){
  const {blockers}=describeAsset(kind);
  const end=kind==='market'?.4:kind==='bridge'?3:1.9;
  for(let z=kind==='market'?1.5:-end;kind==='market'?z>=end:z<=end;z+=kind==='market'?-.1:.1)
   for(const x of [-.5,0,.5])assert.equal(blocked(blockers,x,z),false,kind+':'+x+','+z);
 }
 const bridge=describeAsset('bridge');
 assert.deepEqual(bridge.surfaces,[{minX:-1.07,maxX:1.07,minZ:-3,maxZ:3,y:.12}]);
 assert.ok(blocked(bridge.blockers,1.17,0));
 const rotated=worldRectangles(bridge.blockers,{x:10,z:20,quarterTurns:1,scale:2});
 assert.ok(blocked(rotated,10,20-2.34));
 assert.ok(!blocked(rotated,10,20));
 assert.deepEqual(worldRectangles(bridge.surfaces,{x:10,z:20,quarterTurns:1,scale:2}),[
  {minX:4,maxX:16,minZ:17.86,maxZ:22.14,y:.24}
 ]);
});
test('shared geometry and materials are disposed once, never on individual release',()=>{
 const library=createAssetLibrary(), scene=new T.Scene();
 const a=library.instantiate('gate'),b=library.instantiate('gate');
 scene.add(a.group,b.group);
 const mesh=a.group.children[0],other=b.group.children[0];
 assert.equal(mesh.geometry,other.geometry);assert.equal(mesh.material,other.material);
 let geometryDisposals=0,materialDisposals=0;
 mesh.geometry.addEventListener('dispose',()=>geometryDisposals++);
 mesh.material.addEventListener('dispose',()=>materialDisposals++);
 assert.equal(a.release(),true);assert.equal(a.release(),false);
 assert.equal(scene.children.length,1);assert.equal(geometryDisposals,0);
 assert.equal(b.group.children[0],other);
 library.dispose();library.dispose();
 assert.equal(scene.children.length,0);assert.equal(geometryDisposals,1);assert.equal(materialDisposals,1);
 assert.deepEqual(library.stats(),{instances:0,geometries:0,materials:0,disposed:true});
 assert.throws(()=>library.instantiate('gate'),/disposed/);
});
test('invalid descriptors and placements are rejected without allocating instances',()=>{
 const library=createAssetLibrary();
 for(const [kind,opts] of [['__proto__',{}],['gate',{region:'bad'}],['gate',{detail:'ultra'}],['tree',{variant:3}]]){
  assert.throws(()=>library.instantiate(kind,opts),RangeError);
 }
 for(const opts of [{scale:0},{quarterTurns:.5},{x:Infinity}])assert.throws(()=>worldRectangles([],opts),RangeError);
 assert.equal(library.stats().instances,0);library.dispose();
});
