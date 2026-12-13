import * as T from 'three'
import {person} from './models.js'
export function part(p,g,c,x=0,y=0,z=0,glow=false){
 let mat=glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.65,metalness:.1})
 let m=new T.Mesh(g,mat);p.add(m);m.castShadow=!glow;m.position.set(x,y,z);return m
}
export function sphere(p,c,x,y,z,w,h=w,d=w,lit=false){let m=part(p,new T.SphereGeometry(1,12,9),c,x,y,z,lit);m.scale.set(w,h,d);return m}
export function gem(p,c,x,y,z,r,h=r){let m=part(p,new T.OctahedronGeometry(r),c,x,y,z,true);m.scale.y=h/r;return m}
export function rod(p,c,x,y,z,rad,h,r=rad){return part(p,new T.CylinderGeometry(r,rad,h,12),c,x,y,z)}
export function ring(p,c,x,y,z,r,w=.02){return part(p,new T.TorusGeometry(r,w,6,40),c,x,y,z,true)}
export function dispose(g){if(!g)return;g.removeFromParent();g.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose();m.shadow?.dispose()})}
const skins={cloth:['#21384f','#d49a51','#11756c','#8affdc'],oak:['#315849','#ddb05c','#295b32','#deff74'],moon:['#536496','#e5edff','#213e78','#96faff'],flame:['#691e32','#ffc15c','#a72f23','#ffb76a']}
function capeTexture(base,trim,ink){
 const cv=document.createElement('canvas');cv.width=256;cv.height=384;let c=cv.getContext('2d')
 c.fillStyle=base;c.fillRect(0,0,256,384)
 let gr=c.createLinearGradient(0,0,0,384);gr.addColorStop(0,'#00000066');gr.addColorStop(.45,'#0e224200');gr.addColorStop(1,'#000c29aa');c.fillStyle=gr;c.fillRect(0,0,256,384)
 c.strokeStyle=trim;c.lineWidth=7;c.strokeRect(7,-10,242,380);c.lineWidth=2;c.strokeRect(16,-10,224,370)
 c.translate(128,156)
 for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(0,-18);c.lineTo(13,-39);c.lineTo(0,i%2? -62:-87);c.lineTo(-13,-39);c.closePath();c.stroke();if(!(i%2)){c.fillStyle=trim;c.fill()}}
 c.fillStyle=ink;c.beginPath();c.arc(0,0,12,0,7);c.fill()
 for(let i=-2;i<=2;i++){c.save();c.translate(i*42,172);c.scale(1,1.65);c.rotate(.7854);c.fillStyle=trim;c.fillRect(-6,-6,12,12);c.restore()}
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;return map
}
export function traveler(style,r){
 let [base,gold,fabric,light]=skins[r.armor]||skins.cloth
 let g=person({...style,shirt:r.armor==='cloth'?style.shirt:base,bag:false})
 let {body,head,legs,arms}=g.userData
 head.scale.set(.64,.62,.65);head.position.y=1.145
 body.scale.set(1.055,1.22,1.055);g.position.y=.23
 for(let l of legs){l.scale.set(.94,1.42,.95);rod(l,'#4a3027',0,-.268,0,.101,.192,.11);rod(l,gold,0,-.18,0,.11,.022)}
 rod(body,'#4d3025',0,.57,0,.213,.09).scale.z=.85
 gem(body,gold,0,.57,.181,.045)
 sphere(body,fabric,0,.909,0,.258,.1,.203)
 sphere(body,gold,0,.86,.181,.064,.067,.028);gem(body,light,0,.86,.213,.032,.052)
 for(let [i,a] of arms.entries()){
  let k=i?1:-1
  rod(a,'#452e2c',0,-.243,0,.08,.134,.09)
  for(let y of [-.3,-.185])rod(a,gold,0,y,0,.084,.025,.091)
  for(let j=0;j<(r.armor==='cloth'?1:3);j++){
   sphere(a,gold,k*.04,-.071+j*.037,0,.131-j*.007,.069,.154)
   sphere(a,base,k*.04,-.058+j*.037,0,.132-j*.007,.071,.152)
  }
  if(r.armor!=='cloth')gem(a,light,k*.174,-.043,0,.035,.075)
 }
 let cloak=new T.Mesh(new T.PlaneGeometry(1,1,16,19),new T.MeshStandardMaterial({map:capeTexture(fabric,gold,light),side:T.DoubleSide}))
 body.add(cloak);cloak.castShadow=true
 const weapon=new T.Group();body.add(weapon);weapon.position.set(.35,.55,-.225);weapon.rotation.z=-.49
 const color=({spark:'#73faff',frost:'#76dcff',storm:'#d477ff',sun:'#ffe773',nova:'#fffec7'})[r.weapon]||light
 let focus=ring(weapon,gold,0,.655,0,.142,.014);let jewel=gem(weapon,color,0,.655,0,.07,.155)
 rod(weapon,'#613c2c',0,0,0,.031,1.15);for(let y of [-.57,-.39,.38,.48])rod(weapon,gold,0,y,0,.043,.052)
 if(r.weapon==='sun'||r.weapon==='nova'){
  gem(weapon,color,0,-.161,0,.117,.717).scale.z=.33
  for(let k of [-1,1]){let m=gem(weapon,gold,k*.127,.398,0,.047,.205);m.rotation.z=-k*1.07}
  if(r.weapon==='nova')for(let j=0;j<7;j++){let a=j*6.28/7;gem(weapon,'#ff9944',Math.sin(a)*.193,.65+Math.cos(a)*.193,0,.043,.102).rotation.z=-a}
 }else if(r.weapon==='storm'){
  part(weapon,new T.TorusGeometry(.61,.033,6,36,Math.PI),color).rotation.z=-1.57
 }else if(r.weapon==='frost'){for(let k of [-1,1])gem(weapon,color,k*.123,.8,0,.05,.22).rotation.z=-k*.4}
 let animate=g.userData.animate
 g.userData.run=(t,speed,jump,cast,dodge)=>{
  animate(t,speed);body.position.y+=.23;g.position.y=jump
  body.rotation.x=.1*speed+(dodge?.72:0);body.rotation.z=dodge?-.23:0
  if(jump>.06){legs[0].rotation.x=-.8;legs[1].rotation.x=.65;arms[0].rotation.z=-1;arms[1].rotation.z=1}
  if(cast){arms[1].rotation.x=-1.65;arms[1].rotation.z=.15;body.rotation.y=.35}
  jewel.rotation.y=t*2;focus.rotation.y=.48*Math.sin(t*2)
  const a=cloak.geometry.attributes.position
  for(let i=0;i<a.count;i++){let u=i%17/16-.5,v=Math.floor(i/17)/19
   a.setXYZ(i,u*(.48+.38*v),.907-v*(.759+.093*Math.cos(u*3.1))+.02*Math.sin(t*6+v*5)*v,-.184-v*(.19+speed*.5+.08*Math.sin(t*4-v*5))-.035*Math.cos(23*u+Math.sin(t+v))-.044*Math.cos(5*u))}
  a.needsUpdate=true;cloak.geometry.computeVertexNormals()
 }
 g.userData.run(0,0);return g
}
export function companion(id){
 const g=new T.Group(),c=id==='fox'?'#ff8b38':id==='moth'?'#e98eff':'#56eed6'
 sphere(g,c,0,0,0,.22,.21,.23)
 let wings=[]
 for(let k of [-1,1]){
  sphere(g,'#1c2646',k*.085,.01,.216,.026,.043,.017)
  if(id==='fox'){
   part(g,new T.ConeGeometry(.107,.236,6),c,k*.133,.19,0).rotation.z=-k*.24
   sphere(g,'#ffecd3',k*.073,-.073,.183,.09,.062,.054)
  }else wings.push(sphere(g,id==='moth'?c:'#fff8ca',k*.265,.043,-.02,.16,.24,.036,true))
 }
 if(id==='fox'){sphere(g,c,0,-.116,-.195,.214,.18,.26);sphere(g,'#fff2de',0,-.011,-.39,.115,.23,.123).rotation.x=.58}
 ring(g,'#ffe7a4',0,.317,0,.174,.012).rotation.x=1.57
 g.userData.tick=t=>wings.forEach((m,i)=>{m.rotation.y=(i?1:-1)*Math.sin(t*13);m.rotation.z=i?-.56:.56})
 return g
}
