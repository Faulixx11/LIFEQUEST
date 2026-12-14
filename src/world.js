import {field} from './field.js'
import * as T from 'three'
import {building,person} from './models.js'
import {furnish, catalog} from './items.js'
const PI=Math.PI,TAU=PI*2,{cos,sin,hypot,abs,max,min}=Math
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), C=x=>new T.Color(x)
const clamp=(x,a,b)=>min(b,max(a,x))
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const radius=a=>19+.8*sin(3*a)+.7*cos(5*a)+.35*sin(9*a)
const edge=(x,z)=>radius(Math.atan2(z,x))-hypot(x,z)
let seed=15
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rand()*a.length)]
const shapes=new Map(), mats=new Map()
function mesh(parent,geo,c,x,y,z,w=1,h=1,d=1){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.9,flatShading:true}))
 let m=new T.Mesh(geo,mats.get(c)); m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
const sphere=new T.IcosahedronGeometry(1,1),stone=new T.DodecahedronGeometry(1,0),cube=new T.BoxGeometry()
export function ball(p,c,x,y,z,w,h=w,d=w,low=false){return mesh(p,low?stone:sphere,c,x,y,z,w,h,d)}
export function box(p,c,x,y,z,w,h,d){return mesh(p,cube,c,x,y,z,w,h,d)}
export function cyl(p,c,x,y,z,r,h,ratio=1,n=10){
 const key=ratio+'|'+n;if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(ratio,1,1,n))
 return mesh(p,shapes.get(key),c,x,y,z,r,h,r)
}
export function group(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
// Combine fixed meshes in one indexed buffer per scene layer, retaining surface normals.
function batch(p,sway=0){
 let positions=[],colors=[],normals=[],indices=[],pt=v(),nm=new T.Matrix3()
 p.updateMatrixWorld(true)
 p.traverse(o=>{
  if(!o.isMesh)return
  let g=o.geometry, a=g.attributes.position,b=g.attributes.normal,co=o.material.color,off=positions.length/3
  nm.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<a.count;i++){
   pt.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);positions.push(pt.x,pt.y,pt.z)
   pt.fromBufferAttribute(b,i).applyNormalMatrix(nm);normals.push(pt.x,pt.y,pt.z)
   colors.push(co.r,co.g,co.b)
  }
  if(g.index){for(let i=0;i<g.index.count;i++)indices.push(off+g.index.getX(i))}
  else for(let i=0;i<a.count;i++)indices.push(off+i)
 })
 let geo=new T.BufferGeometry()
 for(let [key,data] of Object.entries({position:positions,normal:normals,color:colors}))geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
 geo.setIndex(indices)
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92})
 if(sway){mat.onBeforeCompile=shader=>{shader.uniforms.tick=tick;shader.vertexShader='uniform float tick;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=sin(tick*1.6+position.z+position.x*.6)*min(1.,max(0.,position.y))*'+sway.toFixed(3)+';')};mat.customProgramCacheKey=()=>String(sway)}
 const swayShader=mat.onBeforeCompile
 mat.onBeforeCompile=function(shader,renderer){
  swayShader.call(this,shader,renderer)
  shader.uniforms.avatarDistance=avatarDistance
  shader.fragmentShader='uniform float avatarDistance;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if(vViewPosition.z < avatarDistance-0.7 && length(vViewPosition.xy) < 1.12*max(0.55,vViewPosition.z/10.0) && mod(gl_FragCoord.x+gl_FragCoord.y*2.0,4.0)>0.1) discard;
  `)
 }
 let obj=new T.Mesh(geo,mat);obj.receiveShadow=true;obj.castShadow=true;return obj
}
const tick={value:0},avatarDistance={value:0}
const ocean=`uniform float tick;uniform vec3 tint; varying vec3 wp;
void main(){
 vec2 p=wp.xz;
 float d=length(p),a=atan(p.y,p.x);
 float shore=d-(19.+.8*sin(3.*a)+.7*cos(5.*a)+.35*sin(9.*a));
 shore=min(shore,length(p-vec2(28.,-1.))-5.);
 float w=sin(p.x*3.+tick*1.8+p.y*.5)+sin(p.y*8.+tick*1.5+sin(p.x*1.9+tick))+sin(p.y*14.-tick*1.3);
 vec3 c=mix(vec3(.30,.87,.80),vec3(.025,.56,.77),smoothstep(0.,10.,shore+.18*w));
 c=mix(c,vec3(.34,.77,.89),smoothstep(14.,55.,d));
 c+=.03*w;
 c=mix(c,vec3(.94,1.,.98),smoothstep(2.42,2.85,w)*.78);
 float wave=abs(shore-.44-.32*sin(tick*1.5+a*11.)+.065*w);
 c=mix(c,vec3(.95,1.,.98),.82*(1.-smoothstep(.06,.19,wave)));
 gl_FragColor=vec4(mix(c*tint,vec3(.77,.91,.96)*tint,smoothstep(35.,90.,d)),1.);
}`
function ribbon(parent,c,fn1,fn2){
 let pos=[],ix=[]
 for(let i=0;i<=160;i++){
  const a=i/160*TAU
  for(let f of [fn1,fn2]){let [r,y]=f(a);pos.push(cos(a)*r,y,sin(a)*r)}
  let j=i*2;if(i)ix.push(j-2,j,j-1,j-1,j,j+1)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();mesh(parent,g,c,0,0,0)
}
export const areas=[['Dorfplatz',0,2,1],['Muschelstrand',-5,16,1],['Apfelhain',-14,4,1],['Blütenwiese',10,10,2],['Wasserfall',0,-12,3],['Felsengrat',-10,-11,4],['Geheimgarten',13,-7,5],['Sterneninsel',28,-1,6],['Aussichtsdeck',30,1,7]]
import {gallery} from './gallery.js'
export const rooms=['Wohnzimmer','Schlafzimmer','Küche','Atelier','Erinnerungsmuseum']
const wood='#985939',cream='#fff0c1'
export function world(canvas,s,hook){
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})
 r.shadowMap.type=T.PCFSoftShadowMap
 const trip=field(r,canvas,s,hook),outside=()=>s.zone!=='home'
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,165),light=new T.DirectionalLight(0xffedc3,2.25),hemi=new T.HemisphereLight(0xfff9ef,0xffd5b9,1.8)
 scene.add(light,hemi,light.target)
 Object.assign(light.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.5,far:90});light.shadow.normalBias=.025;light.shadow.bias=-.0002;light.castShadow=true
 let root,hero,npcs=[],blocks=[],targets=[],fx=[],ghost,previewed=false,room=-1,previous,camYaw=0,pitch=.475,zoom=11,player=v(0,0,4.7),destination,walk=0,wave=0,sit=false,drag,placing,keys={},joy=[0,0],focus,low,weather,sky,water,daytime,quality,follow=v(),snap=true
 const worldLevel=()=>hook.stage()
 const h=(x,z)=>room>=0||abs(x)<1.3&&z>=16||x>14&&abs(z+1)<1.3&&worldLevel()>=6?0:x>21?-.02:edge(x,z)<2?-.08-Math.max(0,1.9-edge(x,z))*.158:0
 function clear(g){
  if(!g)return
  g.removeFromParent()
  g.traverse(o=>{if(o.geometry&&o.geometry!==cube&&o.geometry!==sphere&&o.geometry!==stone&&![...shapes.values()].includes(o.geometry))o.geometry.dispose()
   if(o.material&&![...mats.values()].includes(o.material)){o.material.map?.dispose();o.material.dispose()}})
 }
 const mark=(x,z,rad,kind,id,label)=>targets.push({x,z,rad,kind,id,label})
 const block=(x,z,w,d=w,ref)=>blocks.push({x,z,w,d,ref})
 const ground=(x,z)=>room>=0?abs(x)<roomW()-.25&&abs(z)<4.4:edge(x,z)>.25||(abs(x)<1.2&&z>=16&&z<=22.6)||(worldLevel()>=6&&((x>=15&&x<28&&abs(z+1)<1.22)||hypot(x-28,z+1)<4.8))
 function free(x,z,dx=.29,dz=dx,ref=null){
  return ground(x,z)&&!blocks.some(o=>o.ref!==ref&&abs(x-o.x)<o.w+dx&&abs(z-o.z)<o.d+dz)
 }
 function move(p,x,z){
  if(free(p.x+x,p.z))p.x+=x
  if(free(p.x,p.z+z))p.z+=z
  p.y=h(p.x,p.z)
 }
 const roomW=()=>5+s.buildings[0].level*.4
 function shadow(p,x,z,w,d=w,y=.025){
  let a=new T.Mesh(new T.PlaneGeometry(w*2,d*2),new T.MeshBasicMaterial({map:shade,transparent:true,opacity:.35,depthWrite:false}))
  a.rotation.x=-PI/2;a.position.set(x,y,z);p.add(a)
 }
 let cv=document.createElement('canvas');cv.width=cv.height=64
 let ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(32,32,1,32,32,32)
 grad.addColorStop(0,'#2c2013');grad.addColorStop(.58,'#36241999');grad.addColorStop(1,'#36241900');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
 const shade=new T.CanvasTexture(cv)
 function setup(){
  if(outside()){trip.refresh();return}
  seed=4654;clear(root);root=group(scene);npcs=[];blocks=[];targets=[];fx=[];ghost=null;placing=null;previewed=false;destination=null;focus=null;sit=false
  quality=s.quality==='Auto'?(innerWidth<740?'Low':'High'):s.quality;low=quality==='Low'
  r.shadowMap.enabled=!low
  const limit=({Low:1,Medium:1.15,High:1.5,Ultra:2})[quality]||1
  r.setPixelRatio(min(devicePixelRatio,limit));resize()
  let res=quality==='Ultra'?2048:quality==='High'?1536:1024
  if(res!==light.shadow.mapSize.x){light.shadow.map?.dispose();light.shadow.map=null;light.shadow.mapSize.set(res,res)}
  let date=new Date(),hr=date.getHours()
  daytime=room>=0?'Tag':s.time==='Auto'?hr<6||hr>=21?'Nacht':hr>=18||hr<8?'Abend':'Tag':s.time
  const night=daytime==='Nacht',eve=daytime==='Abend'
  const season=s.season==='Auto'?['Winter','Frühling','Sommer','Herbst'][Math.floor(((date.getMonth()+1)%12)/3)]:s.season
  weather=room>=0?'Sonne':s.weather==='Auto'?(date.getDate()%4===1?(season==='Winter'?'Schnee':'Regen'):'Sonne'):s.weather
  const snow=season==='Winter'||weather==='Schnee',fall=season==='Herbst',spring=season==='Frühling'
  const fog=night?'#536aa0':eve?'#ffcdab':weather==='Regen'?'#adcbd5':'#b9ebf5'
  scene.background=C(fog);scene.fog=new T.FogExp2(fog,room>=0?.007:.022)
  light.position.set(-16,26,12); light.intensity=night?.53:eve?2:weather==='Regen'?.95:2.08
  light.color.set(night?'#b8c5ff':eve?'#ffac69':'#fff1d2');hemi.intensity=night?.68:1.82;hemi.color.set(night?'#aabaff':eve?'#ffd4c7':'#fffdf9')
  let fixed=new T.Group(),leaves=new T.Group(),floor=new T.Group()
  const grass=snow?'#e7f5fa':fall?'#c5bf58':'#9bd85f'
  const greens=snow?['#559e86','#7db5a1','#c5eee0']:fall?['#da7540','#efa239','#ffd052']:['#349962','#62b943','#8dce44']
  function tree(x,z,size=1,pine=false,pink=false){
   let a=group(fixed,x,0,z),b=group(leaves,x,0,z)
   a.scale.setScalar(size);b.scale.setScalar(size);block(x,z,.37*size)
   cyl(a,wood,0,.92,0,.24,1.86,.6,8);for(let i of [-1,1])cyl(a,wood,i*.28,1.43,0,.12,.92,.72,7).rotation.z=i*-.7
   shadow(root,x,z,size*1.65)
   if(pine){
    for(let i=0;i<3;i++){cyl(b,['#217e68','#329669','#5ab478'][i],0,1.6+i*.88,0,1.33-i*.23,2.24,.03,10);if(snow)cyl(b,'#f8ffff',0,2.02+i*.88,0,.93-i*.16,1.57,.025)}
   }else{
    let cols=pink?['#e88192','#ffabc1','#ffcad0']:greens
    for(let i=0;i<7;i++){
     let az=i*2.39,rr=i===6?0:.76
     ball(b,cols[i===6?2:i%2],rr*cos(az),1.92+(i===6?1.09:i*.12),rr*sin(az),1.08,1.03,1.05,low)
    }
    if(!low)for(let i=0;i<14;i++){let az=i*2.4;ball(b,pink?'#ffedcd':i%3?'#fb793d':'#ffb432',1.62*cos(az),2+rand()*.65,1.62*sin(az),.105,.12,.105,true)}
   }
  }
  function flower(x,z,sz=1){
   let col=pick(['#fff9e2','#f98063','#ffe639','#ffeefd','#f3718c'])
   ball(leaves,'#56a34c',x,.13,z,.075,.15,.08,true)
   for(let j=0;j<5;j++)ball(leaves,col,x+.076*sz*cos(j*TAU/5),.23*sz,z+.076*sz*sin(j*TAU/5),.071*sz,.055*sz,.074*sz,true)
   ball(leaves,'#ffa423',x,.269*sz,z,.063,.05,.063,true)
  }
  function boardwalk(x,z,len,rot=0){
   let br=group(fixed,x,-.01,z);br.rotation.y=rot
   for(let j=0;j<len;j++){
    box(br,j%2?'#cd8855':'#e0a36a',0,-.055,j*.49,2.75,.12,.47)
    if(j%4===0)for(let k of [-1,1]){cyl(br,wood,k*1.29,-.07,j*.49,.14,1.36);cyl(br,'#fbe1a6',k*1.29,.43,j*.49,.155,.14)}
   }
  }
  if(room<0){
   const sea=new T.Mesh(new T.PlaneGeometry(260,260,low?1:120,low?1:120),new T.ShaderMaterial({uniforms:{tick,tint:{value:night?new T.Vector3(.26,.39,.61):eve?new T.Vector3(1,.76,.74):new T.Vector3(1,1,1)}},vertexShader:'uniform float tick; varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;wp.y+=.05*sin(wp.x+tick)*cos(wp.z+tick);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',fragmentShader:ocean}))
   sea.rotation.x=-PI/2;sea.position.y=-.35;root.add(sea)
   ribbon(floor,grass,()=>[0,0],a=>[radius(a)-2,0])
   ribbon(floor,snow?'#bbdfed':'#8fc348',a=>[radius(a)-2,0],a=>[radius(a)-1.9,-.085])
   ribbon(floor,'#ffde97',a=>[radius(a)-1.9,-.085],a=>[radius(a)+.4,-.46])
   // Sky gradient, far islands and clouds
   sky=new T.Mesh(new T.SphereGeometry(114,32,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:C(night?'#111739':eve?'#b67499':'#39afe9')},bottom:{value:C(fog)}},vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top,bottom;varying vec3 pos;void main(){gl_FragColor=vec4(mix(bottom,top,smoothstep(-3.,51.,pos.y)),1.);\n#include <colorspace_fragment>\n}'}));root.add(sky)
   for(let i=0;i<17;i++){
    let a=i*TAU/17,rr=43+rand()*20,x=rr*cos(a),z=rr*sin(a)
    for(let j=0;j<3;j++)ball(fixed,'#64b79a',x+rand()*6,-2,z+rand()*7,4+rand()*5,4+rand()*7,7,true)
    if(night)continue
    for(let j=-2;j<3;j++)ball(fixed,'#fffefa',x+j*2,9+sin(i)*3,z,3,1+rand()*2,3)
   }
   if(night){for(let j=0;j<220;j++){let a=rand()*TAU;ball(fixed,'#ffffff',48*cos(a),rand()*35,48*sin(a),.16,.16,.16,true)}ball(fixed,cream,12,10,-37,3)}
   boardwalk(0,16.9,13)
   if(worldLevel()>=6){boardwalk(16,-1,18,PI/2);cyl(fixed,'#f6cf84',28,-.38,-1,5.25,.64,.965,40);cyl(fixed,grass,28,-.058,-1,4.56,.116,.98,40);tree(29,-3,1.25,true);if(worldLevel()>=7)boardwalk(30,-.3,6)}
   const path='#eac182'
   const trail=(x1,z1,x2,z2,w)=>{
    let n=hypot(x2-x1,z2-z1);let road=box(floor,path,(x1+x2)/2,.003,(z1+z2)/2,w,.012,n)
    road.rotation.y=Math.atan2(x2-x1,z2-z1)
    for(let k=0;k<n*5;k++){
     let t=rand(),off=(rand()-.5)*w*1.1,x=x1+(x2-x1)*t+off*(z2-z1)/n,z=z1+(z2-z1)*t-off*(x2-x1)/n
     ball(floor,pick(['#f8d49a','#e3b777','#e7bb79']),x,.011,z,.055+rand()*.1,.006,.07,true)
    }
   }
   trail(0,17,0,-12,2.3);trail(-13,2,14,2,2.25);cyl(floor,path,0,.002,2,3.54,.02,1,32)
   if(worldLevel()>=3)trail(-11,-7,12,-7,1.5)
   for(let [i,b] of s.buildings.entries()){
    if(!b.level)continue
    let house=building(b.type,b.level,b.color);house.position.set(b.x,0,b.z);house.rotation.y=b.rot;fixed.add(house)
    let w=abs(sin(b.rot))>.5?1.8:2.24,d=w===1.8?2.24:1.8
    block(b.x,b.z,w,d,b)
    let x=b.x+sin(b.rot)*(w+.38),z=b.z+cos(b.rot)*(d+.38)
    mark(x,z,2.25,'building',i,b.name)
    shadow(root,b.x,b.z,3.8,3)
    let x2=abs(x)<3?0:x,z2=abs(x)<3?z:z<-4&&worldLevel()>=3?-7:2
    if(hypot(x2-x,z2-z)>.06)trail(x,z,x2,z2,1.32)
   }
   if(s.buildings[1].level===0){
    for(let j of [-1,1])for(let k of [-1,1])cyl(fixed,wood,-7+j*2,.4,-9+k*1.6,.105,.8)
    for(let k=0;k<4;k++)box(fixed,'#e1a462',-7,.09+k*.18,-9,2.4,.15,.55).rotation.y=k*.12
    mark(-7,-8,2.6,'building',1,s.buildings[1].name+' bauen')
   }
   // Timber direction signs and hand-strung flags
   for(let x of [-2.5,2.5]){
    cyl(fixed,wood,x,1.77,-2,.105,3.54);ball(fixed,'#ffc252',x,3.56,-2,.15)
    block(x,-2,.13)
    for(let i=0;i<2;i++){let b=box(fixed,i?'#c77d45':'#955431',x,1.1+i*.36,-1.9,1.15,.29,.12);b.rotation.z=i?.09:-.07
     box(fixed,cream,x,1.1+i*.36,-1.82,.48,.05,.033)
     for(let j of [-1,1])box(fixed,cream,x+(i?-.22:.22),1.1+i*.36+j*.053,-1.82,.16,.044,.035).rotation.z=j*(i?.7:-.7)}
   }
   for(let i=0;i<16;i++){
    let x=(i-7.5)*.3125,y=3+x*x*.08
    box(fixed,wood,x,y,-2,.33,.026,.026).rotation.z=x*.16
    if(i%2===0)cyl(leaves,['#fa795a','#f7be30','#fef6cb','#3caeaa'][(i/2)%4],x,y-.19,-2,.17,.4,0,4).rotation.z=PI+x*.16
   }
   function fence(x,z,n){
    for(let j=0;j<=n;j++){box(fixed,'#b67342',x+j*.88,.42,z,.14,.84,.14);cyl(fixed,'#e8aa66',x+j*.88,.88,z,.124,.12,0,4).rotation.y=PI/4}
    for(let y of [.29,.63])box(fixed,'#d29256',x+n*.44,y,z,.88*n,.13,.09)
    block(x+n*.44,z,n*.44,.09)
   }
   fence(-9.9,5,6);fence(4.1,5.2,5)
   for(let i=0;i<3;i++){
    box(fixed,'#9b623e',-6.7,.044,6+i*.79,3.75,.088,.65)
    for(let j=0;j<6;j++){
     let a=group(leaves,-8.25+j*.6,.08,6+i*.79)
     a.scale.setScalar(.55+min(.52,(Date.now()-s.born)/86400000*.05+s.history.length*.052))
     for(let k of [-1,1])ball(a,'#408837',k*.134,.2,0,.15,.26,.12,true).rotation.z=-k*.6
     ball(a,['#ff8336','#ffd837','#ec4d42'][i],0,.22,.11,.17,.17,.15)
    }
   }
   mark(-6.7,7,2.2,'garden',0,'Garten')
   for(let [x,z,sz,p] of [[-10,-1,1.1],[9.8,-1,1.25],[11,4,1.18],[-12,5,1.32],[-10,9,1.35,1],[9,9,1.3],[13,-4,1.35,1],[-3.4,-5,1.1,1],[3.6,-6,1.3],[12,8,.95,1],[-14,-3,1.17,1],[-13,-7,1.3],[-4.8,-13,1.45,1],[4,-13,1.43,1],[-7,12,1,1],[6,13,1.1,1],[-4.1,9.3,.96],[4.9,8.5,1.1]])if(free(x,z,.48)&&!s.deco.some(o=>o.room===-1&&!o.stored&&hypot(o.x-x,o.z-z)<.7))tree(x,z,sz,!!p,!p&&(spring||rand()<.26))
   for(let i=0;i<95;i++){
    let x=rand()*31-15.5,z=rand()*31-15.5
    if(edge(x,z)<2.3||!free(x,z,1)||abs(x)<3||abs(z-2)<2||z>5&&x<0&&x>-10&&z<8)continue
    ball(fixed,pick(greens),x,.32,z,.7,.62,.7,true)
    for(let j=0;j<6;j++)ball(leaves,pick(['#fff2b0','#ff9984']),x+rand()-.5,.8,z+rand()-.5,.08,.08,.08,true)
   }
   for(let i=0;i<(low?450:1250);i++){
    let x=rand()*36-18,z=rand()*36-18
    if(edge(x,z)<2.1||abs(x)<1.36||abs(z-2)<1.3||hypot(x,z-2)<3.7||!free(x,z,.12))continue
    if(i%7===0){flower(x,z,.8+rand()*.5);continue}
    ball(floor,pick(snow?['#cde9ef','#f3ffff']:['#b4e372','#87cb55','#ace469']),x,.001,z,.08+rand()*.24,.004,.08+rand()*.13,true)
    for(let k=-1;k<=1;k++)cyl(leaves,pick(greens),x+k*.066,.072,z,.042,.14+rand()*.11,0,4).rotation.z=-k*.5
   }
   for(let i=0;i<worldLevel()*3;i++)flower(-3.65+rand()*.64,2.97+rand()*1.7)
   if(worldLevel()>=2)for(let i=0;i<70;i++)flower(9+rand()*3,9+rand()*2)
   for(let i=0;i<9;i++){
    let x=i-4;ball(fixed,i%2?'#85948e':'#758786',x,-.4,-15+sin(i),1.8,2+rand()*2.2,1.8,true);block(x,-15+sin(i),1.3,1.4)
    if(worldLevel()>=4)ball(fixed,'#798386',-10+cos(i)*2,0,-12+sin(i),1.7,rand()*3+1,1.52,true)
   }
   if(worldLevel()>=3){
    for(let i=0;i<7;i++)box(fixed,i%2?'#7cddeb':'#baeaf3',(i-3)*.26,1.48,-12.97,.28,3,.2)
    ball(fixed,'#56c7d7',0,.02,-12,2.2,.06,1.3)
    for(let i=0;i<18;i++){let a=ball(root,'#f0ffff',rand()*2-1,0,-12.8,.08);fx.push(t=>{a.position.y=(t*4+i*.41)%3;a.position.y=3-a.position.y})}
   }
   if(worldLevel()>=5)for(let j=0;j<12;j++){let a=j*.48;flower(13+1.6*cos(a),-7+1.6*sin(a),2)}
   for(let [i,[name,x,z,l]] of areas.entries())if(l<=worldLevel()&&i>0){
    if(!s.found.includes(i)){
     let star=mesh(root,new T.OctahedronGeometry(.31),'#ffbc30',x,.78,z)
     fx.push(t=>{star.rotation.y=t*1.4;star.position.y=.79+sin(t*2)*.13})
     mark(x,z,1.65,'find',i,'Fundstück · '+name)
    }
   }
   for(let i=0;i<(low?4:11);i++){
    let wing=group(root),x=rand()*21-10,z=rand()*15-6
    let wings=[-1,1].map(k=>ball(wing,i%2?'#ffbc22':'#fff6ed',k*.085,0,0,.096,.018,.12,true))
    fx.push(t=>{wing.position.set(x+sin(t*.72+i)*1.3,1+.3*sin(t*2+i),z+cos(t*.87));wing.rotation.y=t*.66;wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*sin(15*t))})
   }
   if(weather!=='Sonne'){
    let pts=[];for(let i=0;i<(low?450:1600);i++)pts.push(rand()*44-22,rand()*15,rand()*44-22)
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    let rain=weather==='Regen',particles=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:rain?.044:.095,transparent:true,opacity:.82}))
    root.add(particles);fx.push((t,dt)=>{let a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,(15+a.getY(i)-dt*(rain?11:1.4))%15);a.needsUpdate=true;particles.position.x=sin(t)*.5})
   }
  }else{
   let w=roomW()
   scene.background=C('#725746')
   for(let i=0;i<20;i++)box(floor,i%2?'#dc9a68':'#eab27e',0,-.09,-4.75+i*.5,w*2,.18,.492)
   let wallpaper=['#fff0cf','#e4deff','#c6efe7','#f7dfb3','#24465b'][room]
   box(fixed,wallpaper,0,1.75,-5,w*2,3.5,.18)
   for(let k of [-1,1]){
    box(fixed,wallpaper,k*w,1.75,0,.18,3.5,10)
    box(fixed,wood,k*w,3.55,0,.23,.17,10)
    box(fixed,wood,k*3,2,-4.85,2.4,2.1,.16)
    for(let a of [-1,1])for(let j of [-1,1])box(fixed,'#a4e3f8',k*3+a*.54,2+j*.45,-4.73,.98,.78,.09)
   }
   box(fixed,wood,0,3.55,-5,w*2,.19,.24)
   box(floor,['#e88160','#9c90d0','#58b7a4','#4899a4','#17556a'][room],0,.008,0,5,.02,3.5)
   if(room===4)gallery(root,s.journal||[],mark,block)
   let glow=new T.PointLight(0xffb762,18,10);glow.position.set(1,3,-2);root.add(glow)
   mark(0,4,1.48,'exit',0,'Nach draußen')
   if(room===0&&s.trophy){
    cyl(fixed,'#384568',0,.6,-4,.56,1.2,.7);cyl(fixed,'#f1bc64',0,1.22,-4,.57,.13)
    for(let k of [-1,1])for(let n=0;n<3;n++)cyl(fixed,'#ffcb71',k*(.18+n*.1),1.85+n*.18,-4,.062,.76,.5).rotation.z=k*(n*.21-.45)
    mesh(fixed,new T.OctahedronGeometry(.33),'#6bffe9',0,1.76,-4,1,1.55,1)
    block(0,-4,.56)
   }
   for(let j=0;j<min(9,s.history.length);j++){box(fixed,wood,-1+j*.25,1.8,-4.85,.22,.31,.06);box(fixed,j%2?'#ebaf61':'#97cec3',-1+j*.25,1.8,-4.8,.17,.26,.05)}
  }
  if(room<0&&worldLevel()>=8){
   for(let k of [-1,1])for(let j of [7,11,15]){
    cyl(fixed,wood,k*1.72,.8,j,.065,1.6);ball(fixed,'#ffec92',k*1.72,1.79,j,.24,.31,.24)
    cyl(fixed,'#287d73',k*1.72,2.1,j,.31,.26,.02)
   }
  }
  if(room<0&&worldLevel()>=9)for(let k of [-1,1])for(let j=0;j<18;j++)flower(k*(1.9+rand()*.95),6+j*.56)
  if(room<0&&worldLevel()>=10){
   for(let k of [-1,1])cyl(fixed,wood,k*1.67,1.65,13.8,.12,3.3)
   box(fixed,wood,0,3.32,13.8,4,.21,.21)
   for(let j=0;j<17;j++)ball(leaves,j%2?'#ff8b89':'#fff79e',j*.23-1.84,3.53,13.8,.21,.26,.23,true)
  }
  for(let [i,b] of s.deco.entries()){
    if(b.room!==room||b.stored)continue
    let m=furnish(b.item);m.position.set(b.x,.022,b.z);m.rotation.y=b.rot;fixed.add(m)
    let info=catalog[b.item]
    if(info.rad)block(b.x,b.z,info.rad,info.rad,b)
    mark(b.x,b.z,info.rad+1.15,'deco',i,info.name)
  }
  let soil=batch(floor);soil.castShadow=false;root.add(soil,batch(fixed))
  if(leaves.children.length)root.add(batch(leaves,.055))
  if(!free(player.x,player.z)){player.set(0,0,room<0?4.7:2);if(room<0)travel(0,4.7)}
  hero=person(s.style);hero.position.copy(player);root.add(hero);shadow(hero,0,0,.57,.45)
  if(room<0)s.people.forEach((p,i)=>{
   let model=person(p.style);root.add(model);shadow(model,0,0,.52,.36)
   let home=s.buildings[p.home]||s.buildings[0]
   let x=i===0?2.9:i===1?-3.8:home.x+rand()*6-3,z=i===0?.8:i===1?2.4:home.z+3.1+rand()*3
   for(let j=0;j<25&&(!free(x,z)||abs(x)<2||npcs.some(n=>dist(n.model.position,{x,z})<1.6));j++){x=rand()*24-12;z=rand()*19-12}
   model.position.set(x,0,z);model.rotation.y=-x*.22
   npcs.push({model,id:i,next:tick.value+2+rand()*9,step:i+hr,home})
  })
  snap=true;updateCamera(1)
 }

 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();r.setSize(innerWidth,innerHeight,false)
 }
 addEventListener('resize',resize)
 function updateCamera(dt){
  let angle=placing?1.19:previewed?.23:s.iso?.89:room>=0?max(.66,pitch):pitch
  let distance=placing?23:previewed?4.7:s.iso?28:zoom*(camera.aspect<.82?1.32:1)
  let at=player.clone();at.y+=placing?0:previewed?.9:1.04
  if(previewed&&innerWidth>720)at.add(v(cos(camYaw)*.87,0,-sin(camYaw)*.87))
  if(placing)at.set(placing.x,0,placing.z)
  if(snap)follow.copy(at)
  follow.lerp(at,1-Math.exp(-11*dt));snap=false
  camera.fov=s.iso&&!placing&&!previewed?25:43;camera.updateProjectionMatrix()
  let offset=v(sin(camYaw)*cos(angle),sin(angle),cos(camYaw)*cos(angle))
  // Fade overhead obstructions by lifting the camera inside the cottage.
  if(room>=0&&!placing&&!previewed){
   let len=min(distance,8.5);if(offset.y*len<4)len=4.2/offset.y
   camera.position.copy(follow).addScaledVector(offset,len)
  }else camera.position.copy(follow).addScaledVector(offset,distance)
  avatarDistance.value=placing?0:camera.position.distanceTo(follow);camera.lookAt(follow);camera.updateMatrixWorld()
 }
 function nearest(){
  const all=targets.concat(npcs.map(({model,id})=>({x:model.position.x,z:model.position.z,rad:2.05,kind:'npc',id,label:s.people[id].name})))
  let best=Infinity,cur
  for(let o of all){let d=dist(o,player);if(d<=o.rad&&d<best){best=d;cur=o}}
  return cur
 }
 function interact(){focus=nearest();wave=.76;if(focus)hook.go(focus.kind,focus.id);else sit=!sit}
 let last=0,stamp=0,foot=0
 function frame(ms){
  requestAnimationFrame(frame)
  if(document.hidden||ms-last<(hook.busy()&&!previewed?65:low?30:14))return
  const dt=min(.055,(ms-last)/1000);last=ms;const t=tick.value+=dt
  if(outside()){trip.tick(dt);return}
  const pressed=(...a)=>Number(a.some(k=>keys[k]))
  if(!hook.busy()&&!placing){
   camYaw+=(pressed('KeyQ')-pressed('KeyE'))*dt*1.95
   let dx=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')+joy[0],dz=pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp')+joy[1]
   let x=dx*cos(camYaw)+dz*sin(camYaw),z=dz*cos(camYaw)-dx*sin(camYaw)
   if(x||z)destination=null
   if(destination){x=destination.x-player.x;z=destination.z-player.z;if(hypot(x,z)<.12){destination=null;x=z=0}}
   let n=hypot(x,z)
   if(n>.04){
    sit=false;let speed=pressed('ShiftLeft','ShiftRight')?6.7:4.15
    let before=player.clone();let step=destination?min(n,dt*speed):dt*speed;move(player,x/n*step,z/n*step)
    if(dist(before,player)<.001)destination=null
    let da=Math.atan2(x,z)-hero.rotation.y;hero.rotation.y+=Math.atan2(sin(da),cos(da))*(1-Math.exp(-18*dt))
    if(t>foot){foot=t+.32;hook.sound('step')}
   }
   walk+=((n>.04?1:0)-walk)*min(1,dt*13)
  }else walk=0
  hero.position.copy(player);hero.userData.animate(t,walk,sit,wave>0);wave-=dt
  if(previewed)hero.rotation.y=camYaw
  for(let n of npcs){
   let {model:m,id}=n,p=m.position,near=dist(p,player)<2.05
   if(t>n.next){
    n.step++;n.next=t+4+rand()*6
    let b=s.buildings.filter(b=>b.level),to=b[n.step%b.length]
    n.dest=n.step%3?{x:p.x+rand()*8-4,z:p.z+rand()*8-4}:{x:to.x,z:to.z+2.7}
    n.until=t+2+rand()*4
   }
   let walking=!near&&n.dest&&n.until>t&&dist(p,n.dest)>.18,goal=near?player:n.dest
   if(walking||near){
    let a=Math.atan2(goal.x-p.x,goal.z-p.z),da=a-m.rotation.y
    m.rotation.y+=Math.atan2(sin(da),cos(da))*dt*6
    if(walking)move(p,sin(a)*dt*.81,cos(a)*dt*.81)
   }
   m.visible=dist(player,p)<(low?14:28)
   if(m.visible)m.userData.animate(t+id,walking?.56:0,!walking&&!near&&n.step%5===0,near&&t%7<1)
  }
  for(let fn of fx)fn(t,dt)
  if(t>stamp){stamp=t+.12;focus=nearest();hook.prompt(focus,sit)}
  updateCamera(dt);r.render(scene,camera)
 }
 function reset(){trip.reset();keys={};joy=[0,0];destination=null;drag=null}
 addEventListener('blur',reset)
 addEventListener('keyup',e=>{trip.up(e);keys[e.code]=false})
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(outside())return trip.key(e)
  if(e.code==='Escape'){hook.escape();return}
  if(hook.busy())return
  if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
  if(placing){if(e.code==='KeyR')rotate();if(e.code==='Enter')confirmPlace();return}
  keys[e.code]=true
  if(e.repeat)return
  if(e.code==='Space'||e.code==='KeyF')interact()
  if(e.code==='KeyM')hook.go('map')
  if(e.code==='KeyJ')hook.go('quests')
  if(e.code==='KeyB')hook.go('build')
 })
 const pointer=new T.Raycaster(),plane=new T.Plane(v(0,1,0),0)
 function hit(e){
  pointer.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
  let spot=pointer.ray.intersectPlane(plane,v())
  if(spot&&ground(spot.x,spot.z))return spot
 }
 canvas.onwheel=e=>{if(outside())return trip.pointer('wheel',e);e.preventDefault();zoom=clamp(zoom+e.deltaY*.012,5,21)}
 canvas.oncontextmenu=e=>e.preventDefault()
 const fingers=new Map()
 canvas.onpointerdown=e=>{if(outside())return trip.pointer('down',e);
  canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)
  drag={x:e.clientX,y:e.clientY,a:camYaw,p:pitch,moved:false}
  if(fingers.size===2){let [a,b]=[...fingers.values()];drag.pin=hypot(a.clientX-b.clientX,a.clientY-b.clientY);drag.zoom=zoom;drag.moved=true}
 }
 canvas.onpointermove=e=>{if(outside())return trip.pointer('move',e);
  if(!drag||!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,e)
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(hypot(dx,dy)>5)drag.moved=true
  if(placing)return
  if(drag.pin){let [a,b]=[...fingers.values()];if(b)zoom=clamp(drag.zoom+(drag.pin-hypot(a.clientX-b.clientX,a.clientY-b.clientY))*.03,5,21);return}
  camYaw=drag.a-dx*.006;pitch=clamp(drag.p+dy*.004,.19,1.28)
 }
 canvas.onpointerup=e=>{if(outside())return trip.pointer('up',e);
  fingers.delete(e.pointerId)
  if(drag&&!drag.moved){
   let p=hit(e);if(p){
    if(placing){placing.x=p.x;placing.z=p.z;updateGhost()}
    else destination=p
   }
  }
  drag=null
 }
 canvas.onpointercancel=e=>{if(outside())return trip.pointer('cancel',e);fingers.delete(e.pointerId);drag=null}
 function place(obj,type,grid){
  let tmp=new T.Group();tmp.add(type==='building'?building(obj.type,max(1,obj.level),obj.color):furnish(obj.item))
  ghost=batch(tmp);ghost.material.transparent=true;ghost.material.opacity=.74;root.add(ghost)
  placing={obj,type,rot:obj.rot||0,x:obj.x??player.x,z:obj.z??player.z-1.6,grid}
  updateGhost()
 }
 function updateGhost(){
  let p=placing
  if(p.grid){p.x=Math.round(p.x*2)/2;p.z=Math.round(p.z*2)/2}
  let b=p.type==='building',turn=abs(sin(p.rot))>.5
  let w=b?turn?1.9:2.4:max(.23,catalog[p.obj.item].rad),d=b?turn?2.4:1.9:w
  p.ok=(room>=0||abs(p.x)>w+.4||abs(p.z-4.7)>d+.4)&&(room<0||abs(p.x)>w+.4||p.z<1.6-d)&&free(p.x,p.z,w,d,p.obj)&&(!b||edge(p.x,p.z)>4)&&[1,-1].every(i=>[1,-1].every(j=>ground(p.x+w*i,p.z+d*j)))&&(abs(p.x-player.x)>w+.3||abs(p.z-player.z)>d+.3)
  ghost.position.set(p.x,.08,p.z);ghost.rotation.y=p.rot;ghost.material.color.set(p.ok?'#b9ffbf':'#ff4444');hook.valid(p.ok)
 }
 function rotate(){if(placing){placing.rot+=PI/2;updateGhost()}}
 function confirmPlace(){if(placing?.ok)hook.placed(placing);else hook.toast('Wähle eine freie Fläche.')}
 function travel(x,z){
  if(room>=0)enter(-1)
  for(let r=0;r<5;r+=.4)for(let a=0;a<TAU;a+=.39){
   let xx=x+r*cos(a),zz=z+r*sin(a)
   if(free(xx,zz)){player.set(xx,h(xx,zz),zz);sit=false;camYaw=0;pitch=.5;destination=null;return}
  }
 }
 function enter(n){
  if(room<0)previous=player.clone()
  room=n;player.copy(n<0?previous||v(0,0,4.7):v(0,0,n===4?1.8:2.4));camYaw=0;setup();hook.hud()
 }
 function preview(style){clear(hero);hero=person(style);root.add(hero);hero.position.copy(player);previewed=true}
 function switchTo(zone,x,z){
  reset();s.zone=zone;room=-1
  if(outside()){
    if(root){clear(root);root=null}
    low=s.quality==='Low'||(s.quality==='Auto'&&innerWidth<740)
    trip.start(zone,x,z)
  }else{trip.stop();setup()}
 }
 switchTo(s.zone);requestAnimationFrame(frame)
 addEventListener('resize',()=>{if(outside())trip.resize()})
 function vacant(b){let turn=abs(sin(b.rot))>.5;return room<0&&edge(b.x,b.z)>4&&free(b.x,b.z,turn?1.9:2.4,turn?2.4:1.9,b)}
 return {setup,vacant,switchTo,cast:trip.cast,warp:trip.warp,interact:()=>outside()?trip.interact():interact(),reset,enter,travel,preview:a=>outside()?trip.preview(a):preview(a),room:()=>room,position:()=>outside()?trip.position():player,unpreview(){if(outside())return trip.unpreview();if(previewed){preview(s.style);previewed=false;shadow(hero,0,0,.53)}},joy(x,z){if(outside())trip.joy(x,z);else joy=[x,z]},rotate,place,confirmPlace,grid(g){if(placing){placing.grid=g;updateGhost()}},shift(x,z){if(placing){placing.x+=x;placing.z+=z;updateGhost()}},photo(){if(outside())trip.photo();else r.render(scene,camera);canvas.toBlob(blob=>hook.download(blob,'Insel.png'))},weather:()=>weather}
}
