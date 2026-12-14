import * as T from 'three';
import {describeProp,propKinds} from './props.js';
import {createPropBatch} from './prop-batch.js';
// Standalone inspection scene; no game state, camera input or WebGL dependency.
export function createPropShowcase({region='green',detail='high'}={}){
 const scene=new T.Scene();scene.background=new T.Color(0xc9dce1);
 const camera=new T.PerspectiveCamera(42,1,.1,80);camera.position.set(12,10,14);camera.lookAt(0,1,0);
 scene.add(new T.HemisphereLight(0xfff3db,0x64767e,2.4));
 const sun=new T.DirectionalLight(0xffe6bb,2.2);sun.position.set(-5,9,6);scene.add(sun);
 const ground=new T.Mesh(new T.PlaneGeometry(14,9),new T.MeshStandardMaterial({color:0x9baa91,roughness:1}));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.015;scene.add(ground);
 const placements=propKinds.map((kind,i)=>({description:describeProp(kind,{region,detail}),x:(i%4-1.5)*3,z:(Math.floor(i/4)-.5)*3,yaw:0}));
 const batch=createPropBatch(placements,{shadows:false});scene.add(batch.group);
 let disposed=false;
 return {scene,camera,metrics:batch.metrics,dispose(){
  if(disposed)return false;disposed=true;batch.dispose();ground.geometry.dispose();ground.material.dispose();scene.clear();return true;
 }};
}
