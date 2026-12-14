import * as T from 'three';
import {chapterHubs,drawHubStructure} from '../world-hubs.js';
import {landscape,biomeAt} from '../wilds.js';
import {roadDistance,smooth} from '../world-atlas.js';
import {drawRegionalHubAsset} from './regional-kit.js';
import {drawLegacyHubStructure} from './hub-legacy-baseline.js';

// An inspection of actual chapter-hub layouts, not a second world engine.
// Both views use identical sampled terrain, primitives, light and camera.
const village={height:()=>2,inside:()=>true,update(){}};
const extent=56;
export function createHubComparison(region,{low=false,seed=86603}={}){
 const hub=chapterHubs.find(h=>h.id===region);
 if(!hub||!Number.isSafeInteger(seed))throw new RangeError('Unknown hub or invalid seed');
 const height=landscape(village,seed),datum=height(hub.x,hub.z);
 const terrain=new T.PlaneGeometry(extent,extent,56,56).rotateX(-Math.PI/2);
 const positions=terrain.attributes.position,colors=[],road=new T.Color(0xdac394);
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i)+hub.x,z=positions.getZ(i)+hub.z;
  positions.setY(i,height(x,z)-datum);
  const c=new T.Color(biomeAt(x,z,seed).ground);
  c.lerp(road,1-smooth(1.2,2.4,roadDistance(x,z)));
  colors.push(c.r,c.g,c.b);
 }
 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();
 const groundPaint=new T.MeshLambertMaterial({vertexColors:true});
 const shapes={box:new T.BoxGeometry(),cone:new T.ConeGeometry(1,1,7),crystal:new T.OctahedronGeometry()};
 const paint=new T.MeshLambertMaterial({color:0xffffff}),transform=new T.Object3D();
 const scenes=[],instances=[];
 function makeScene(improved){
  const scene=new T.Scene();scene.background=new T.Color(region==='peak'?0xa9bacd:region==='eldoria'?0xbacdc1:0xbadce0);
  scenes.push(scene);
  scene.add(new T.HemisphereLight(0xfff0d7,0x65788f,2));
  const sun=new T.DirectionalLight(0xffefd7,2);sun.position.set(-15,30,18);scene.add(sun);
  const ground=new T.Mesh(terrain,groundPaint);ground.name='hub-terrain';scene.add(ground);
  const buckets=new Map();
  let replacements=0,originals=0,parts=0,triangles=0;
  function place(shape,c,x,y,z,w,h,d,tilt=0,turn=0){
   if(!buckets.has(shape))buckets.set(shape,[]);
   transform.position.set(x-hub.x,y-datum,z-hub.z);
   transform.rotation.set(0,turn,tilt);transform.scale.set(w,h,d);transform.updateMatrix();
   buckets.get(shape).push([transform.matrix.clone(),new T.Color(c)]);
  }
  for(const p of hub.structures){
   const point={...p,x:p.x+hub.x,z:p.z+hub.z,hub};
   if(improved&&drawRegionalHubAsset(place,height,point,hub,low))replacements++;
   else{(improved?drawHubStructure:drawLegacyHubStructure)(place,height,point,hub,improved?low:false);originals++;}
  }
  for(const [shape,rows] of buckets){
   const geo=shapes[shape],mesh=new T.InstancedMesh(geo,paint,rows.length);
   mesh.name='hub-'+shape;
   rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
   mesh.computeBoundingBox();mesh.computeBoundingSphere();
   scene.add(mesh);instances.push(mesh);
   parts+=rows.length;triangles+=rows.length*(geo.index?.count??geo.attributes.position.count)/3;
  }
  return {scene,metrics:Object.freeze({models:hub.structures.length,replacements,originals,parts,triangles,drawCalls:buckets.size})};
 }
 const before=makeScene(false),after=makeScene(true);
 const camera=new T.PerspectiveCamera(42,1,.1,180);
 camera.position.set(33,31,42);camera.lookAt(0,1,0);
 let closed=false;
 return {before,after,camera,region,seed,low:!!low,dispose(){
  if(closed)return false;closed=true;
  for(const mesh of instances)mesh.dispose();
  for(const s of scenes)s.clear();
  terrain.dispose();groundPaint.dispose();paint.dispose();
  for(const geo of Object.values(shapes))geo.dispose();
  return true;
 }};
}
