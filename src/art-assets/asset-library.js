import * as T from 'three';
import {describeAsset} from './regional-assets.js';

// One owner per scene/chunk manager. Instances share unit geometry and paint;
// releasing an instance never disposes shared GPU data used by another.
const geometryFactories={
 box:()=>new T.BoxGeometry(1,1,1),
 cone:()=>new T.ConeGeometry(.5,1,4,1),
 gem:()=>new T.OctahedronGeometry(.5,0),
 column:()=>new T.CylinderGeometry(.5,.5,1,8,1)
};
export function createAssetLibrary({shadows=true}={}){
 const geometries=new Map(),materials=new Map(),live=new Map();
 let closed=false;
 function geometry(key){
  if(!geometries.has(key))geometries.set(key,geometryFactories[key]());
  return geometries.get(key);
 }
 function material(color){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.88,metalness:0,flatShading:true}));
  return materials.get(color);
 }
 function instantiate(kind,options={}){
  if(closed)throw new Error('Asset library is disposed');
  const description=describeAsset(kind,options);
  const group=new T.Group();
  group.name='aetheria:'+description.region+':'+kind;
  let triangles=0;
  for(const part of description.parts){
   const geo=geometry(part.shape);
   const mesh=new T.Mesh(geo,material(part.color));
   mesh.position.fromArray(part.position);
   mesh.rotation.set(...part.rotation);
   mesh.scale.fromArray(part.size);
   mesh.castShadow=shadows;
   mesh.receiveShadow=shadows;
   group.add(mesh);
   triangles+=(geo.index?.count??geo.attributes.position.count)/3;
  }
  const handle={
   group, description,
   metrics:Object.freeze({meshes:group.children.length,triangles}),
   release(){return release(group);}
  };
  live.set(group,handle);
  return handle;
 }
 function release(group){
  if(!live.delete(group))return false;
  group.removeFromParent();
  group.clear();
  return true;
 }
 function dispose(){
  if(closed)return;
  closed=true;
  for(const group of live.keys())release(group);
  for(const resource of geometries.values())resource.dispose();
  for(const resource of materials.values())resource.dispose();
  geometries.clear();materials.clear();
 }
 function stats(){return {instances:live.size,geometries:geometries.size,materials:materials.size,disposed:closed};}
 return {instantiate,dispose,stats};
}

// Conservative local horizontal collider contract. Quarter turns only:
// arbitrary angles must be handled by the integrator's collision engine.
// The input describes asset-local ground rectangles, not mesh bounds.
export function worldRectangles(rectangles,{x=0,z=0,quarterTurns=0,scale=1}={}){
 if(![x,z,scale].every(Number.isFinite)||scale<=0||!Number.isInteger(quarterTurns))
  throw new RangeError('Invalid asset placement');
 const t=((quarterTurns%4)+4)%4;
 const rotate=(a,b)=>t===0?[a,b]:t===1?[b,-a]:t===2?[-a,-b]:[-b,a];
 return rectangles.map(rect=>{
  const corners=[[rect.minX,rect.minZ],[rect.minX,rect.maxZ],[rect.maxX,rect.minZ],[rect.maxX,rect.maxZ]]
   .map(([a,b])=>rotate(a*scale,b*scale));
  const result={minX:x+Math.min(...corners.map(p=>p[0])),maxX:x+Math.max(...corners.map(p=>p[0])),
   minZ:z+Math.min(...corners.map(p=>p[1])),maxZ:z+Math.max(...corners.map(p=>p[1]))};
  if(Object.hasOwn(rect,'y'))result.y=rect.y*scale;
  return result;
 });
}
