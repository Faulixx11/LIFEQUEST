import * as T from 'three'
import {part,rod,gem,ring,sphere} from './traveler.js'
export const symbols=['Blatt','Stern','Mond']
export function temple({scene,block,s,low,chapter,solved=s.seals}){
 const tide=chapter?.id==='coast',storm=chapter?.id==='peak'
 const sky=tide?'#053553':storm?'#381738':'#101434'
 scene.background=new T.Color(sky);scene.fog=new T.FogExp2(chapter?sky:'#28345c',.033)
 scene.add(new T.HemisphereLight('#a5dbff','#ae70b9',1.25))
 const sun=new T.DirectionalLight('#b8e4ff',1.9);sun.position.set(-16,30,-15)
 Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,far:90});sun.castShadow=!low;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0003;scene.add(sun)
 const slate=tide?'#065965':storm?'#6c3654':'#434868',slab=tide?'#45ad9d':storm?'#b96131':'#64698b',trim='#d1a96c',aqua=storm?'#ffffa6':'#60ffff',indigo=tide?'#8affdd':storm?'#ff9b37':'#8671ff'
 const bricks=[],post=new T.Object3D()
 let seed=127
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 function cube(c,x,y,z,w,h,d,a=0){post.position.set(x,y,z);post.scale.set(w,h,d);post.rotation.y=a;post.updateMatrix();bricks.push([post.matrix.clone(),new T.Color(c)])}
 // Raised processional causeway, archive to the east and the sanctuary
 function inside(x,z){return (Math.abs(x)<8.7&&z<18.7&&z>=3)||(Math.abs(x)<3.65&&z<=3&&z>=-6)||(Math.abs(x)<10.55&&z<=-6&&z>=-26.7)||(x>8&&x<15.6&&z>8.3&&z<12.7)}
 for(let j=-27;j<19;j+=2)for(let i=-11;i<16;i+=2){
  if(inside(i+1,j+1)||Math.abs(i+1)<=4&&j>=-7&&j<3||j===-7&&i<11||i>7&&j>=7&&j<=11)
   cube(new T.Color(slate).lerp(new T.Color(slab),rnd()*.85),i+1,-.38,j+1,1.98,.76,1.99)
 }
 for(let k of [-1,1]){
  for(let z of [16,9,3,-7,-13,-19,-25]){
   let x=k*(z>3?7.8:z===3?4.7:9.55)
   let h=6+rnd()*3
   block(x,z,.7,.7);cube(slate,x,h*.5,z,1.22,h,1.22)
   for(let y of [.29,.8,h-.7,h-.3])cube(trim,x,y,z,1.62,.23,1.62)
   cube('#92c7e9',x,h*.52,z+.63,.18,h*.64,.09)
   gem(scene,aqua,x,2.4,z+.77,.17,.42)
  }
  for(let z=-5;z<=3;z+=2){cube(trim,k*3.63,.18,z,.29,.45,2);gem(scene,aqua,k*3.63,.57,z,.087,.24)}
  for(let z of [5,-9,-24]){
   let x=k*(z===5?3.5:6.4);block(x,z,.52,.52)
   rod(scene,slate,x,.64,z,.61,1.28,.41)
   rod(scene,trim,x,1.35,z,.52,.23,.69)
   gem(scene,z===5?aqua:indigo,x,1.88,z,.29,.63)
   if(!low||k===1){const l=new T.PointLight(z===5?aqua:'#a67aff',25,8);l.position.set(x,2.4,z);scene.add(l)}
  }
  for(let i=0;i<36;i++){let x=k*(17+rnd()*12),z=rnd()*70-40;cube(slate,x,-6,z,3,rnd()*36+7,3,rnd())}
 }
 for(let z of [2,-6,-26]){
  let size=z===-26?9:4.7
  for(let k of [-1,1])cube(slate,k*size,2.4,z,1.4,6,1.5)
  for(let j=0;j<=18;j++){let a=j*Math.PI/18;cube(j%3?slate:trim,size*Math.cos(a),5+size*Math.sin(a),z,size*.22,size*.22,1.45)}
 }
 if(tide){
  const sea=part(scene,new T.PlaneGeometry(150,150),'#14779a',0,-.8,0)
  sea.rotation.x=-Math.PI/2
  for(let k of [-1,1])for(let i=0;i<42;i++){
   const z=rnd()*46-27,x=k*(z<-6?11:z<3?4.7:9.6)
   if(k===1&&z>6&&z<14)continue
   for(let j=0;j<3;j++)cube(j===1?'#de707f':'#e2b59b',x+k*rnd(),.5,z+.4*j,.25,1+rnd()*3,.25,.5*j)
  }
 }
 if(storm){
  for(let k of [-1,1])for(let j=0;j<7;j++){
   const z=-25+3*j
   cube(trim,k*11,2,z,.24,7,.25)
   gem(scene,'#ffe178',k*11,6,z,.6,1.8)
  }
  for(let j=0;j<4;j++)ring(scene,j%2?aqua:indigo,0,9,-16,5+j*.7,.073).rotation.x=.85+j*.25
 }
 const blocks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.72}),bricks.length)
 bricks.forEach(([m,c],i)=>{blocks.setMatrixAt(i,m);blocks.setColorAt(i,c)});blocks.castShadow=blocks.receiveShadow=true;scene.add(blocks)
 let floorRing=(x,z,r,c)=>{let o=ring(scene,c,x,.025,z,r,.025);o.rotation.x=-Math.PI/2;return o}
 for(let r of [2.4,2.55,7,7.55])floorRing(0,-16,r,indigo)
 for(let r of [2.2,2.5])floorRing(0,10,r,aqua)
 for(let j=0;j<12;j++){let a=j*Math.PI/6;floorRing(7.25*Math.cos(a),-16+7.25*Math.sin(a),.18,aqua)}
 let door=new T.Group();scene.add(door);door.position.z=2
 for(let j=-6;j<=6;j++){let m=rod(door,trim,j*.64,2.3,0,.074,5);m.material.emissive.set('#1c827d')}
 let curtain=part(door,new T.PlaneGeometry(8,5.5),aqua,0,2.49,0,true);Object.assign(curtain.material,{transparent:true,opacity:.23,side:T.DoubleSide})
 for(let i=0;i<3;i++)ring(door,aqua,0,2,.15,1+i*.11,.023)
 let stars=[],sp=[]
 for(let i=0;i<550;i++){stars.push(rnd()*52-26,rnd()*16,rnd()*60-36)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(stars,3))
 let points=new T.Points(g,new T.PointsMaterial({color:'#bcffff',size:.062,transparent:true,opacity:.8}));scene.add(points)
 for(let j=0;j<2;j++){let o=ring(scene,j?indigo:aqua,0,6,-27,3+j*.6,.06);sp.push(o)}
 sphere(scene,'#ccfffd',0,6,-27,2.4,2.4,.15,true)
 door.position.y=solved.length===3?-6:0
 return {inside,height:()=>0,update(t,dt){points.position.y=.67*Math.sin(t*.56);sp.forEach((m,i)=>m.rotation.y=.5*Math.sin(t+i));if(solved.length===3)door.position.y=Math.max(-6,door.position.y-dt*4)}}
}
