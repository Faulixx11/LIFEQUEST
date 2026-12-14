import * as T from 'three';
import {createTravelProp,createRegionalNpc,disposeArtObject,meshMetrics,propKinds,npcRoles,propRegions} from './travel-props.js';

// Standalone review scene. No DOM, save or world dependencies.
// Render with the supplied camera; resize(width,height) before drawing.
export function createPropShowcase({region='green',detail='high'}={}){
 if(!propRegions.includes(region)||!['high','low'].includes(detail))throw new RangeError('Invalid showcase options');
 const scene=new T.Scene();scene.background=new T.Color(0xc9dce1);
 const camera=new T.PerspectiveCamera(42,1,.1,80);
 camera.position.set(9,8,12);camera.lookAt(0,.7,0);
 const ambient=new T.HemisphereLight(0xffeed9,0x7890a0,2.2);scene.add(ambient);
 const key=new T.DirectionalLight(0xffe9cf,2.6);key.position.set(4,8,5);scene.add(key);
 const floor=new T.Mesh(new T.PlaneGeometry(12,9),new T.MeshStandardMaterial({color:0x8caa91,roughness:1}));
 floor.rotation.x=-Math.PI/2;floor.position.y=-.015;floor.receiveShadow=true;scene.add(floor);
 const objects=[],npcs=[];
 for(let i=0;i<propKinds.length;i++){
  const prop=createTravelProp(propKinds[i],{region,detail});
  prop.group.position.set((i%4-1.5)*2.65,0,i<4?2:-.55);
  scene.add(prop.group);objects.push(prop.group);
 }
 for(let i=0;i<npcRoles.length;i++){
  const npc=createRegionalNpc(npcRoles[i],{region,detail,variant:i});
  npc.group.position.set((i-1.5)*2.65,0,-3);
  scene.add(npc.group);objects.push(npc.group);npcs.push(npc);
 }
 let disposed=false;
 function resize(w,h){
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw new RangeError('Invalid showcase size');
  camera.aspect=w/h;
  // Preserve all rows on narrow portrait screens by widening vertical FOV.
  camera.fov=Math.min(110,Math.max(42,2*Math.atan(Math.tan(42*Math.PI/360)/Math.min(1,camera.aspect))*180/Math.PI));
  camera.updateProjectionMatrix();
 }
 return {scene,camera,objects:Object.freeze(objects),resize,
  update(seconds,options){if(!disposed)for(const npc of npcs)npc.pose(seconds,options);},
  metrics(){return objects.reduce((sum,o)=>{const m=meshMetrics(o);return {meshes:sum.meshes+m.meshes,triangles:sum.triangles+m.triangles};},{meshes:0,triangles:0});},
  dispose(){if(disposed)return;disposed=true;for(const o of objects)disposeArtObject(o);disposeArtObject(floor);scene.clear();}
 };
}
