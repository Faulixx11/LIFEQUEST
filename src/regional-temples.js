import * as T from 'three'
import {part,rod,ring,gem,sphere} from './traveler.js'
import {dungeonSealIndicators} from './dungeon-seal-indicators.js'

// All coordinates are local to the existing dungeon scene. The floor is generated
// from the exact cells used for movement, so geometry cannot disagree with navigation.
const rect=(x,z,a,b,c,d)=>x>=a&&x<b&&z>=c&&z<d
const arena=(x,z)=>rect(x,z,-11,11,-28,-8)&&Math.abs(x)+Math.abs(z+18)<19

const definitions={
 coast:{
  sky:'#08354a',fog:'#245a69',floor:'#165d69',detail:'#3d9b91',trim:'#d8bf82',light:'#7affdf',accent:'#fdc89f',
  floorAt:(x,z)=>(
   rect(x,z,-9,9,4,19)&&!rect(x,z,-2,2,9,13)||
   rect(x,z,-3,3,-10,5)||
   rect(x,z,8,16,8,13)||
   arena(x,z)
  ),
  pillars:[[-8,7],[8,7],[-8,16],[8,16],[-9,-13],[9,-13],[-9,-23],[9,-23]],
 },
 peak:{
  sky:'#30213f',fog:'#584b77',floor:'#4e415e',detail:'#8970a1',trim:'#dba563',light:'#ffe5a7',accent:'#c9b9ff',
  floorAt:(x,z)=>(
   rect(x,z,-3,3,13,19)||
   rect(x,z,-8,8,8,14)||
   rect(x,z,-7,4,4,9)||
   rect(x,z,3,8,6,12)||
   rect(x,z,-3,3,-3,5)||
   rect(x,z,-7,3,-6,-2)||
   rect(x,z,-7,-3,-11,-5)||
   rect(x,z,7,16,8,13)||
   arena(x,z)
  ),
  pillars:[[-7,12],[7,12],[-6,5],[-6,-4],[-6,-9],[9,-13],[-9,-13],[9,-23],[-9,-23]],
 }
}
const own=(o,k)=>Object.hasOwn(o,k)
const key=(x,z)=>x+','+z
const rand=(x,z)=>((Math.imul(x+131,73856093)^Math.imul(z+79,19349663))>>>0)/4294967296

export function regionalTemple({scene,block,low,chapter,solved}){
 const id=chapter.id
 if(!own(definitions,id))throw Error('Unbekannter regionaler Tempel')
 const d=definitions[id],tide=id==='coast'
 scene.background=new T.Color(d.sky)
 scene.fog=new T.FogExp2(d.fog,.026)
 scene.add(new T.HemisphereLight(tide?'#a6f1ff':'#e4d7ff',tide?'#325b74':'#5f3767',1.45))
 const sun=new T.DirectionalLight(tide?'#b9fff0':'#ffe6b5',1.9)
 sun.position.set(-15,30,-12)
 sun.castShadow=!low
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:25,bottom:-25,far:90})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0003;scene.add(sun)

 const grid=new Set(),tiles=[]
 for(let z=-29;z<20;z++)for(let x=-12;x<17;x++){
  if(!d.floorAt(x+.5,z+.5))continue
  grid.add(key(x,z));tiles.push([x,z])
 }
 const inside=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&grid.has(key(Math.floor(x),Math.floor(z)))
 const solid=[],luminous=[]
 const base=new T.Color(d.floor),detail=new T.Color(d.detail)
 function box(out,color,x,y,z,w,h,depth){
  out.push({color:new T.Color(color),x,y,z,w,h,depth})
 }
 const stone=(...args)=>box(solid,...args)
 const glow=(...args)=>box(luminous,...args)
 function batch(data,lit,name){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),lit?
   new T.MeshBasicMaterial({color:0xffffff}):new T.MeshStandardMaterial({color:0xffffff,roughness:.72}),data.length)
  const o=new T.Object3D()
  data.forEach((v,i)=>{
   o.position.set(v.x,v.y,v.z);o.scale.set(v.w,v.h,v.depth);o.updateMatrix()
   mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,v.color)
  })
  mesh.name=name;mesh.castShadow=!low&&!lit;mesh.receiveShadow=!lit
  mesh.computeBoundingSphere();scene.add(mesh);return mesh
 }
 // Exact floor coverage: small joints are visual only, the top surface remains y=0.
 for(const [x,z] of tiles){
  const c=base.clone().lerp(detail,.12+rand(x,z)*.36)
  stone(c,x+.5,-.35,z+.5,1,.7,1)
  if((x+z)%3===0)stone(d.detail,x+.5,.006,z+.5,.77,.012,.77)
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(grid.has(key(x+dx,z+dz)))continue
   const ex=x+.5+dx*.46,ez=z+.5+dz*.46
   stone(d.trim,ex,.1,ez,dx?.12:1,.2,dz?.12:1)
   if(!low||(x+z)%2===0)glow(d.light,ex,.21,ez,dx?.055:.94,.035,dz?.055:.94)
  }
 }
 const floorRing=(x,z,r,color)=>{const a=ring(scene,color,x,.045,z,r,.026);a.rotation.x=-Math.PI/2;return a}
 const floating=[],animated=[]
 for(const [x,z] of d.pillars){
  // Pillars use the same local collision contract as the field engine.
  if(!inside(x,z))continue
  const h=tide?5.3:7.4
  block(x,z,.56,.56)
  stone(d.floor,x,h/2,z,.94,h,.94)
  for(const y of [.22,h-.28])stone(d.trim,x,y,z,1.34,.35,1.34)
  glow(d.light,x,h*.55,z+.49,.18,h*.6,.045)
  floating.push(gem(scene,d.light,x,h+.45,z,.27,.54))
 }
 for(const x of [-5,0,5])floorRing(x,x===0?6:11,1.12,d.light)
 floorRing(13,10,1.3,d.accent)
 for(const r of [2.4,4.7,7.4])floorRing(0,-17,r,r===4.7?d.accent:d.light)

 // A real side archive, connected to the seal court but not part of the guardian arena.
 for(const x of [10.5,13,15]){
  block(x,12.65,.65,.25)
  stone(d.floor,x,1.3,12.65,1.3,2.6,.38)
  for(const y of [.55,1.2,1.85])stone(d.trim,x,y,12.35,1.25,.12,.66)
  glow(d.accent,x,2.82,12.55,.65,.1,.18)
 }
 // Leave both the entrance and the side-archive interaction point unobstructed.
 if(tide){
  // The flooded central basin genuinely splits the path into east and west arms.
  // Its surface lies below the raised stone; no invisible walkable water.
  const water=part(scene,new T.PlaneGeometry(4,4),'#219ab0',0,-.24,11)
  water.rotation.x=-Math.PI/2
  water.material.transparent=true;water.material.opacity=.85
  for(const r of [.65,1.25,1.8]){
   const ripple=ring(scene,'#b3ffeb',0,-.19,11,r,.025);ripple.rotation.x=-Math.PI/2
   animated.push(ripple)
  }
  const fountain=gem(scene,d.light,0,.7,11,.48,1.1);floating.push(fountain)
  // Underwater columns and coral silhouettes outside the accessible floor.
  const sea=part(scene,new T.PlaneGeometry(100,100),'#164961',0,-1.2,-4)
  sea.rotation.x=-Math.PI/2
  for(const sign of [-1,1])for(let i=0;i<9;i++){
   const x=sign*(12+rand(i,sign)*2.5),z=-25+i*4.8
   const height=2.2+rand(i+9,sign)*2
   stone(d.floor,x,-.4+height/2,z,.45,height,.45)
   stone('#b97981',x+sign*.38,height*.48,z+.35,.27,height*.75,.25)
   stone('#e1b5a2',x-sign*.4,height*.35,z-.32,.3,height*.65,.3)
  }
  // Two shell-shaped frames over the two routes around the pool.
  for(const sign of [-1,1])for(let i=0;i<=12;i++){
   const a=i*Math.PI/12
   stone(i%3===0?d.trim:d.detail,sign*5+2.35*Math.cos(a),3.7+2.35*Math.sin(a),14,.48,.54,.75)
  }
 }else{
  // A dogleg bridge through suspended conductor towers replaces the straight neck.
  // Mark the turning path with a visible gold inlay and a rotating beacon.
  for(let z=-3.5;z<=-.5;z+=1)glow(d.light,0,.04,z,.2,.04,.58)
  for(let x=-5;x<=0;x+=.5)glow(d.light,x,.04,-4,.32,.04,.15)
  for(let z=-10.5;z<=-5.5;z+=1)glow(d.light,-5,.04,z,.2,.04,.58)
  for(const [x,z] of [[-5,-4],[-5,-9],[0,-1]]){
   const beacon=ring(scene,d.light,x,3.8,z,.85,.055)
   animated.push(beacon)
  }
  // Floating cloud forms lie below the navigable bridges and arena.
  for(const sign of [-1,1])for(let i=0;i<6;i++){
   const x=sign*(13+rand(i,sign)*7),z=-27+i*8.3
   const cloud=sphere(scene,'#867d9b',x,-3-rand(i+6,sign),z,3.5,1.15,2.8)
   cloud.castShadow=false
  }
  for(const sign of [-1,1])for(let i=0;i<4;i++){
   const x=sign*(12+i*.42),z=-23+i*3.1
   stone(d.trim,x,3,z,.32,9,.32)
   floating.push(gem(scene,d.accent,x,7.9,z,.32,.78))
  }
  for(let i=0;i<3;i++){
   const halo=ring(scene,i%2?d.accent:d.light,0,8,-17,4+i*.86,.06)
   halo.rotation.x=.8+i*.27;animated.push(halo)
  }
 }
 // The central gate uses the existing field collision rule at z=2.
 // Decoration and collision are independent; the gate opens only after three seals.
 const door=new T.Group();door.name='regional-seal-gate';door.position.z=2;scene.add(door)
 const curtain=part(door,new T.PlaneGeometry(6,4.8),d.light,0,2.4,0,true)
 Object.assign(curtain.material,{transparent:true,opacity:.32,side:T.DoubleSide})
 for(let i=-5;i<=5;i++){
  const bar=rod(door,d.trim,i*.5,2.4,0,.055,4.8)
  bar.castShadow=!low
 }
 for(const r of [.75,1.35])ring(door,d.accent,0,2.5,.1,r,.035)
 door.position.y=solved.length===3?-6:0
 for(const x of [-3.15,3.15])stone(d.trim,x,2.8,2,.48,5.6,.8)
 stone(d.floor,0,5.6,2,6.8,.7,1)
 glow(d.light,0,5.27,2.48,5.8,.08,.08)
 // Place a distinctive light source over the guardian area, without extra collision.
 const light=new T.PointLight(d.light,low?12:24,22);light.position.set(0,4,-17);scene.add(light)
 const core=gem(scene,d.accent,0,6,-25,.66,1.3);floating.push(core)
 batch(solid,false,id+'-architecture');batch(luminous,true,id+'-inlays')
 const indicators=dungeonSealIndicators({scene,id,solved,low})
 return {inside,height:()=>0,update(t,dt){
  indicators.update(t)
  floating.forEach((g,i)=>{g.rotation.y=t*.45+i*.67})
  animated.forEach((m,i)=>{
   if(tide){const scale=1+.07*Math.sin(t*1.6+i*1.1);m.scale.setScalar(scale)}
   else m.rotation.y=t*.18+i*.9
  })
  light.intensity=(low?12:24)+2*Math.sin(t*.85)
  if(solved.length===3)door.position.y=Math.max(-6,door.position.y-Math.max(0,dt)*4)
 }}
}
