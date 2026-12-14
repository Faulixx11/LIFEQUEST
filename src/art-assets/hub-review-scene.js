import * as T from 'three';
import {chapterHubs} from '../world-hubs.js';
import {drawLegacyHubStructure} from './hub-review-legacy.js';
import {landscape,biomeAt} from '../wilds.js';
import {roadDistance} from '../world-atlas.js';
import {drawArtHubStructure} from './hub-art-bridge.js';
import {drawRoadsidePlanting} from './roadside-planting.js';
const primitives={box:()=>new T.BoxGeometry(),cone:()=>new T.ConeGeometry(1,1,7),
 crystal:()=>new T.OctahedronGeometry(),stone:()=>new T.DodecahedronGeometry(1)};
export const hubReviewRegions=Object.freeze(chapterHubs.map(h=>h.id));
export function collectHubReview({region='coast',seed=86603,detail='high',legacy=false}={}){
 const hub=chapterHubs.find(h=>h.id===region);
 if(!hub||!Number.isInteger(seed)||!['low','high'].includes(detail))throw new RangeError('Invalid hub review configuration');
 // All authored hubs lie beyond Greenhaven; use actual atlas heights.
 const height=landscape({height:()=>2},seed);
 const points=hub.structures.map(p=>{
  const point={...p,x:p.x+hub.x,z:p.z+hub.z,hub},rows=[];
  const place=(...row)=>rows.push(row);
  const result=legacy?(drawLegacyHubStructure(place,height,point,hub),{upgraded:false,footing:0}):
   drawArtHubStructure(place,height,point,hub,detail==='low');
  return {point,rows,...result};
 });
 return {hub,height,points,seed,detail,legacy};
}
// A reduced art review of the real atlas coordinates, not a second game map.
export function createHubReview(options={}){
 const {hub,height,seed,detail,points}=collectHubReview(options),baseY=height(hub.x,hub.z);
 const scene=new T.Scene();scene.background=new T.Color(0xc5dce1);
 const camera=new T.PerspectiveCamera(45,1,.1,320),target=new T.Vector3(0,1.4,0);
 camera.position.set(43,38,47);camera.lookAt(target);
 scene.add(new T.HemisphereLight(0xfff1de,0x71899a,2.1));
 const sunlight=new T.DirectionalLight(0xffe6c6,2.7);sunlight.position.set(-25,40,20);scene.add(sunlight);
 const n=detail==='low'?32:64,terrain=new T.PlaneGeometry(64,64,n,n).rotateX(-Math.PI/2);
 const pos=terrain.attributes.position,colors=[],road=new T.Color(0xdac394);
 for(let i=0;i<pos.count;i++){
  const x=hub.x+pos.getX(i),z=hub.z+pos.getZ(i);
  pos.setY(i,height(x,z)-baseY);
  const c=new T.Color(biomeAt(x,z,seed).ground);
  c.lerp(road,Math.max(0,Math.min(1,(2.5-roadDistance(x,z))/1.3)));
  colors.push(c.r,c.g,c.b);
 }
 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();
 const ground=new T.Mesh(terrain,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));scene.add(ground);
 const vegetation=[];
 let plantBeds=0;
 if(options.planting){
  for(let step=-19;step<=21;step++){
   if(Math.abs(step)<3)continue;
   for(const side of [-1,1]){
    const result=drawRoadsidePlanting((...row)=>vegetation.push(row),height,{
     region:hub.id,x:hub.x+2*side,z:hub.z+step,side,seed,low:detail==='low',
     allow:(x,z)=>!hub.structures.some(p=>Math.max(Math.abs(x-hub.x-p.x),Math.abs(z-hub.z-p.z))<p.r+.40)&&
      !hub.reserved.some(([u,v])=>Math.hypot(x-hub.x-u,z-hub.z-v)<1.25)
    });
    if(result.parts)plantBeds++;
   }
  }
 }
 const buckets=new Map(),tmp=new T.Object3D();
 for(const row of [...points.flatMap(entry=>entry.rows),...vegetation]){
  const [shape,color,x,y,z,w,h,d,tilt=0,turn=0]=row;
  if(!Object.hasOwn(primitives,shape)||![x,y,z,w,h,d,tilt,turn].every(Number.isFinite)||w<=0||h<=0||d<=0)
   throw new RangeError('Invalid review geometry');
  tmp.position.set(x-hub.x,y-baseY,z-hub.z);tmp.rotation.set(0,turn,tilt);tmp.scale.set(w,h,d);tmp.updateMatrix();
  if(!buckets.has(shape))buckets.set(shape,[]);
  buckets.get(shape).push({matrix:tmp.matrix.clone(),color:new T.Color(color)});
 }
 const assets=new T.Group();assets.name='aetheria:hub-review';scene.add(assets);
 const material=new T.MeshLambertMaterial({side:T.DoubleSide});
 let triangles=0,parts=0;
 for(const [shape,rows] of buckets){
  const geometry=primitives[shape](),mesh=new T.InstancedMesh(geometry,material,rows.length);
  rows.forEach((row,i)=>{mesh.setMatrixAt(i,row.matrix);mesh.setColorAt(i,row.color);});
  mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  mesh.computeBoundingBox();mesh.computeBoundingSphere();assets.add(mesh);
  triangles+=rows.length*(geometry.index?.count??geometry.attributes.position.count)/3;parts+=rows.length;
 }
 const outline=new T.Group(),lineMaterial=new T.LineBasicMaterial({color:0xe98b4b});
 for(const {point:p} of points){
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
   const x=p.x+a*p.r,z=p.z+b*p.r;
   return new T.Vector3(x-hub.x,height(x,z)-baseY+.10,z-hub.z);
  });
  outline.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(corners),lineMaterial));
 }
 outline.visible=false;scene.add(outline);
 const metrics=Object.freeze({structures:points.length,replaced:points.filter(p=>p.upgraded).length,
  footings:points.filter(p=>p.footing>0).length,plantBeds,plantParts:vegetation.length,parts,triangles,drawCalls:buckets.size});
 let disposed=false;
 function resize(w,h){
  if(![w,h].every(Number.isFinite)||w<=0||h<=0)throw new RangeError('Invalid review dimensions');
  camera.aspect=w/h;
  camera.fov=Math.min(105,Math.max(45,2*Math.atan(Math.tan(Math.PI/8)/Math.min(1,camera.aspect))*180/Math.PI));
  camera.updateProjectionMatrix();
 }
 return {scene,camera,target,assets,outline,metrics,resize,
  setColliders(visible){outline.visible=!!visible;},
  dispose(){
   if(disposed)return false;disposed=true;
   for(const mesh of assets.children){mesh.dispose();mesh.geometry.dispose();}
   assets.clear();material.dispose();
   for(const line of outline.children)line.geometry.dispose();
   outline.clear();lineMaterial.dispose();terrain.dispose();ground.material.dispose();
   scene.clear();return true;
  }};
}
