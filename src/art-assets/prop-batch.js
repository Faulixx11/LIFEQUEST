import * as T from 'three';
// Works with full-dimension description rows from props.js and the proposed
// regional-assets.js library. One instanced draw per primitive shape per batch.
// No collisions or world registrations are modified. Rebuild on LOD change.
const factories=Object.freeze({
 box:()=>new T.BoxGeometry(1,1,1),
 cone:()=>new T.ConeGeometry(.5,1,4,1),
 gem:()=>new T.OctahedronGeometry(.5,0),
 column:()=>new T.CylinderGeometry(.5,.5,1,8,1),
 sphere:()=>new T.SphereGeometry(.5,8,6)
});
const triple=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
function validPart(p){
 return p&&Object.hasOwn(factories,p.shape)&&Number.isInteger(p.color)&&p.color>=0&&p.color<=0xffffff&&triple(p.position)&&triple(p.rotation)&&triple(p.size)&&p.size.every(n=>n>0);
}
export function createPropBatch(placements,{shadows=true,maxParts=12000}={}){
 if(!Array.isArray(placements)||!Number.isInteger(maxParts)||maxParts<1)throw new RangeError('Invalid batch');
 const buckets=new Map(),outer=new T.Object3D(),inner=new T.Object3D();
 let count=0;
 // Validate the entire input before allocating any GPU-backed objects.
 for(const item of placements){
  const {description,x=0,y=0,z=0,yaw=0,scale=1}=item??{};
  if(!Array.isArray(description?.parts)||![x,y,z,yaw,scale].every(Number.isFinite)||scale<=0)throw new RangeError('Invalid placement');
  count+=description.parts.length;
  if(count>maxParts)throw new RangeError('Batch part budget exceeded');
  if(!description.parts.every(validPart))throw new RangeError('Invalid geometry part');
 }
 for(const item of placements){
  const {description,x=0,y=0,z=0,yaw=0,scale=1}=item;
  outer.position.set(x,y,z);outer.rotation.set(0,yaw,0);outer.scale.setScalar(scale);outer.updateMatrix();
  for(const p of description.parts){
   inner.position.fromArray(p.position);inner.rotation.set(...p.rotation);inner.scale.fromArray(p.size);inner.updateMatrix();
   const matrix=new T.Matrix4().multiplyMatrices(outer.matrix,inner.matrix);
   if(!matrix.elements.every(Number.isFinite))throw new RangeError('Non-finite transformed geometry');
   if(!buckets.has(p.shape))buckets.set(p.shape,[]);
   buckets.get(p.shape).push({matrix,color:p.color});
  }
 }
 const group=new T.Group();group.name='aetheria:prop-batch';
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.89,flatShading:true});
 let triangles=0,disposed=false;
 for(const [shape,rows] of buckets){
  const geometry=factories[shape](),mesh=new T.InstancedMesh(geometry,material,rows.length);
  mesh.name=shape;mesh.castShadow=mesh.receiveShadow=shadows;
  rows.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color));});
  mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  mesh.computeBoundingBox();mesh.computeBoundingSphere();
  group.add(mesh);
  triangles+=rows.length*(geometry.index?.count??geometry.attributes.position.count)/3;
 }
 const metrics=Object.freeze({instances:placements.length,parts:count,drawCalls:buckets.size,triangles});
 return {group,metrics,dispose(){
  if(disposed)return false;
  disposed=true;group.removeFromParent();
  for(const mesh of group.children){mesh.dispose();mesh.geometry.dispose();}
  group.clear();material.dispose();return true;
 }};
}
