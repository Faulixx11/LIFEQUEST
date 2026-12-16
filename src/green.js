// Greenhaven · The valley of the broken ring. All geometry is seeded and generated locally.
import * as T from 'three'
import {boughs} from './wild-scenery.js'
import {wilds,biomeAt} from './wilds.js'
import {environmentController} from './world-atmosphere.js'
const {abs,sin,cos,min,max,sqrt,hypot,PI,floor,exp,pow}=Math, TAU=2*PI
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),color=c=>new T.Color(c)
const saturate=x=>min(1,max(0,x)), smooth=(a,b,x)=>{const v=saturate((x-a)/(b-a));return v*v*(3-2*v)}
const hash=(x,z)=>{let n=Math.imul(x,1619)+Math.imul(z,31337);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296}
function noise(x,z){
 const a=floor(x),b=floor(z),u=smooth(0,1,x-a),v=smooth(0,1,z-b)
 return (1-v)*((1-u)*hash(a,b)+u*hash(a+1,b))+v*((1-u)*hash(a,b+1)+u*hash(a+1,b+1))
}
const river=x=>-5+smooth(4,17,abs(x))*(1.9*sin(.15*x)+1.4*cos(.31*x))
const waterDist=(x,z)=>abs(z-river(x))
const road=z=>.63*sin(.34*z)*smooth(3,10,abs(z+5))
const pathDist=(x,z)=>min(abs(x-road(z)),abs(z-10-.8*sin(x*.32))+.65,abs(z+19+2*sin(.24*x))+.94)
const crossings=[0,-23,23]
const bridge=(x,z)=>crossings.some(u=>abs(x-u)<(u===0?2.54:1.55)&&abs(z-river(u))<3.92)
function land(x,z){
 const d=waterDist(x,z), f=max(smooth(1.58,4.2,d),smooth(42,48,abs(x)))
 const valley=smooth(3,24,abs(x)),foothills=smooth(26,52,hypot(x,z))
 const uneven=sin(.22*x-.18*z)*.55+.48*cos(.33*z+.21*x)+.19*sin(.8*x+.34*z)
 const grassy=1.4+uneven+(noise(.1*x,.1*z)-.5)*2.1
 let y=.14+.095*sin(z*.44)+.045*cos(x*.85)+valley*grassy+foothills*(4+noise(x*.07,z*.08)*8)
 y+=smooth(8,25,-z)*min(1,smooth(32,27,-z)+.75)*1.75
 y*=.93+.07*sin(x)
 y=y*(1-.88*smooth(0,1,min(11-abs(x),10-abs(z-8))))+.1
 return -.96+(y+.96)*f
}
function height(x,z){
 if(bridge(x,z)){
   const u=abs(x)>10?Math.sign(x)*23:0
   const t=(z-river(u)+3.92)/7.84
   return land(x,river(u)-3.92)*(1-t)+land(x,river(u)+3.92)*t+.63*sin(t*PI)
 }
 return land(x,z)
}
const inside=(x,z)=>abs(x)>45||(bridge(x,z)||waterDist(x,z)>2.57)
const glNoise=`
float random(vec2 p) {
 vec3 x = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 x += dot(x,x.yxz+33.33);
 return fract((x.x+x.y)*x.z);
}
float noise2(vec2 p){
 vec2 a=floor(p), b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(random(a),random(a+vec2(1.,0.)),b.x),mix(random(a+vec2(0.,1.)),random(a+1.),b.x),b.y);
}
`
export function green({scene,block,low=false,s={}}){
 let seed=86603
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const range=(a,b)=>a+(b-a)*rand(),pick=l=>l[floor(rand()*l.length)]
 const tick={value:0},animated=[],now=new Date(),hour=now.getHours()
 const time=s.time==='Auto'?hour>=21||hour<6?'Nacht':hour>=18||hour<8?'Abend':'Tag':s.time
 const season=s.season==='Auto'?['Winter','Frühling','Sommer','Herbst'][floor((now.getMonth()+1)%12/3)]:s.season
 const weather=s.weather==='Auto'?(now.getDate()%4===1?(season==='Winter'?'Schnee':'Regen'):'Sonne'):s.weather
 const snow=season==='Winter'||weather==='Schnee',autumn=season==='Herbst',rain=weather==='Regen'
 const night=time==='Nacht',evening=time==='Abend',fog=night?'#354e79':evening?'#efb49c':rain?'#a1bbbf':'#b8e4ed'
 // The low-quality ring is smaller; conceal its distant mesh edge while streaming.
 scene.fog=new T.FogExp2(fog,low?(night||rain?.023:.018):(night?.019:rain?.018:.0124));scene.background=color(fog)
 const sun=new T.DirectionalLight(night?'#aacbff':evening?'#ffaf6a':'#fff0cc',night?.67:rain?1.1:2.48)
 const hemi=new T.HemisphereLight(night?'#7d9de5':evening?'#ffeded':'#e5f4ff',night?'#697999':'#99b1a2',night?.75:1.55)
 const sunvector=vec(-.62,evening?.45:.94,.28).normalize()
 sun.position.copy(sunvector).multiplyScalar(74);sun.target.position.set(0,0,-6)
 sun.castShadow=!low
 Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:145})
 const res=s.quality==='Medium'?1024:2048
 sun.shadow.mapSize.set(res,res);sun.shadow.bias=-.00022;sun.shadow.normalBias=.036;sun.shadow.radius=3
 scene.add(hemi,sun,sun.target)
 const sky=new T.Mesh(new T.SphereGeometry(110,24,14),new T.ShaderMaterial({
  uniforms:{time:tick,sun:{value:sunvector},haze:{value:color(fog)},zenith:{value:color(night?'#0c103e':evening?'#856ba9':rain?'#607c9f':'#218ed7')},night:{value:night?1:0},overcast:{value:rain?1:0}},
  depthWrite:false,side:T.BackSide,vertexShader:`varying vec3 dir;void main(){ dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99997; }`,
  fragmentShader:`uniform float time,night,overcast;uniform vec3 sun,zenith,haze; varying vec3 dir;
  ${glNoise}
  void main(){
   vec3 d=normalize(dir);float a=clamp(d.y,0.,1.);
   vec3 c=mix(haze,zenith,smoothstep(.01,.49,a));
   vec2 plane=d.xz/(max(d.y,.04)+.06)*2.+vec2(.01*time,0.);
   float n=noise2(plane)*.56+noise2(2.1*plane)*.26+noise2(4.05*plane)*.12+noise2(9.*plane)*.06;
   float coverage=smoothstep(.46-.25*overcast,.59-.20*overcast,n)*smoothstep(.025,.25,a);
   float light=smoothstep(.48,.71,n+.06*dot(d,sun));
   vec3 cotton=mix(vec3(.46,.69,.88),vec3(1.,.988,.86),light);
   float rim=smoothstep(.48,.57,n)*(1.-smoothstep(.58,.65,n));
   cotton+=vec3(.22,.15,.082)*rim*max(dot(d,sun),0.);
   c=mix(c,cotton*(1.-.91*night),coverage*.95);c=mix(c,haze,overcast*.34);
   if(night>.01){
    vec2 ss=(plane-vec2(.01*time,0.))*17.;
    float twinkle=.74+.26*sin(time*1.9+floor(ss.x));
    float star=step(.987,random(floor(ss)))*(1.-smoothstep(.012,.19,length(fract(ss)-.5)));
    float curtain=.16+.033*sin(d.x*8.+d.z*5.+time*.09)+.067*noise2(d.xz*4.);
    float glow=exp(-19.*abs(a-curtain))*(.2+.8*noise2(d.xz*52.+time*.053));
    c+=night*(1.-overcast)*(star*twinkle+vec3(.04,.31,.25)*glow)*smoothstep(.04,.22,d.y);
   }
   float s=clamp(dot(d,sun),0.,1.);
   c+=mix(vec3(1.,.83,.56),vec3(.44,.67,1.),night)*(.27*pow(s,7.)+.39*pow(s,72.)+smoothstep(.9984,.9989,s))*(1.-.85*overcast);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`
 }))
 sky.frustumCulled=false;sky.renderOrder=10;scene.add(sky)
 const environment=environmentController({scene,sun,hemi,sky,sunvector,low,weather,initialHour:hour+now.getMinutes()/60,automatic:s.time==='Auto',manual:time,weatherMode:s.weather??weather,season,seed:s.wilds?.seed??86603,biomeAt:(x,z)=>biomeAt(x,z,s.wilds?.seed??86603)})
 const stone=['#787d7a','#959589','#aaa796','#747c76','#8c8778'],sand=['#dac89d','#bea881','#ead4a6','#bba887'],trunk='#634131',timber='#815136',dark='#4c3840',brass='#dfae55',aqua='#3cdccc'
 const ground=new T.PlaneGeometry(96,96,low?165:305,low?165:305).rotateX(-PI/2)
 const p=ground.attributes.position,colors=[]
 const grassDark=color(snow?'#b0c7d7':autumn?'#94743e':'#3e7956'),grassLight=color(snow?'#f0fcff':autumn?'#e4be54':'#abd363'),earth=color('#c8aa82'),bank=color('#8f9576')
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),h=land(x,z),dist=waterDist(x,z),n=noise(x*.21,z*.21),r=rand()
  p.setY(i,h)
  const c=grassDark.clone().lerp(grassLight,.18+.52*n+.24*noise(x*.7,z*.7)+r*.09)
  c.lerp(earth,1-smooth(1.3,2.4,pathDist(x,z)+.39*noise(x*1.6,z*1.6)))
  c.lerp(bank,1-smooth(1.86,3.8,dist)).multiplyScalar(.77+r*.16+noise(x*.13,z*.13)*.19)
  colors.push(c.r,c.g,c.b)
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals()
 // Bake soft occlusion into just the ground vertices covered by each footprint.
 // This keeps trees and houses rooted even on devices without shadow maps.
 function shadeGround(x,z,rx,rz,amount){
  const steps=ground.parameters.widthSegments,scale=steps/96
  const firstX=max(0,floor((x+48-rx)*scale)),lastX=min(steps,floor((x+48+rx)*scale))
  const firstZ=max(0,floor((z+48-rz)*scale)),lastZ=min(steps,floor((z+48+rz)*scale))
  const tint=ground.attributes.color
  for(let row=firstZ;row<=lastZ;row++){
   for(let col=firstX;col<=lastX;col++){
    const i=row*(steps+1)+col
    const d=((p.getX(i)-x)/rx)**2+((p.getZ(i)-z)/rz)**2
    if(d>=1)continue
    const occlusion=amount*(1-d)**2
    tint.setXYZ(i,tint.getX(i)*(1-occlusion),tint.getY(i)*(1-.9*occlusion),tint.getZ(i)*(1-.65*occlusion))
   }
  }
 }
 const soil=new T.MeshLambertMaterial({vertexColors:true})
 soil.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 terrain;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrain=position;')
  sh.fragmentShader='varying vec3 terrain;\n'+glNoise+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float tex=noise2(terrain.xz*4.6)*.17+noise2(terrain.xz*25.)*.15;
   float cloud=noise2(terrain.xz*.067);
   diffuseColor.rgb*=mix(vec3(.69,.78,.88),vec3(1.055),smoothstep(.19,.62,cloud))*(.84+tex);
  `)
 }
 const terrain=new T.Mesh(ground,soil);terrain.receiveShadow=true;scene.add(terrain)
 // Batch repeated structural details into one instanced draw per mesh type.
 const plain=new T.MeshLambertMaterial(),rough=new T.MeshStandardMaterial({roughness:.88,flatShading:true}),shine=new T.MeshBasicMaterial({toneMapped:false})
 const cache=new Map(),tmp=new T.Object3D(),up=vec(0,1,0)
 const define=(name,geometry,mat=plain,cast=true)=>cache.set(name,{geometry,mat,cast,matrices:[],colors:[]})
 define('box',new T.BoxGeometry())
 define('rock',new T.DodecahedronGeometry(1,0),rough)
 define('pebble',new T.DodecahedronGeometry(1,0),plain,false)
 define('round',new T.IcosahedronGeometry(1,1))
 define('pillar',new T.CylinderGeometry(1,1,1,10))
 define('spire',new T.CylinderGeometry(.045,1,1,9),rough)
 define('tree',new T.CylinderGeometry(.65,1,1,7))
 define('fir',boughs(low?6:9),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 define('shine',new T.BoxGeometry(),shine,false)
 define('gem',new T.OctahedronGeometry(1),shine,false)
 const put=(name,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
  const o=cache.get(name);tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
  if(rx?.isQuaternion)tmp.quaternion.copy(rx);else tmp.rotation.set(rx,ry,rz,'YXZ')
  tmp.updateMatrix();o.matrices.push(tmp.matrix.clone());o.colors.push(c.isColor?c:color(c))
 }
 const box=(...a)=>put('box',...a),cyl=(c,x,y,z,r,h)=>put('pillar',c,x,y,z,r,h,r)
 function beam(c,a,b,r,type='box'){
  let direction=vec().subVectors(b,a),center=vec().lerpVectors(a,b,.5)
  put(type,c,center.x,center.y,center.z,r,direction.length(),r,new T.Quaternion().setFromUnitVectors(up,direction.normalize()))
 }
 function finish(){
  for(let {mat,geometry,matrices,colors,cast} of cache.values()){
   if(!matrices.length)continue
   let mesh=new T.InstancedMesh(geometry,mat,matrices.length)
   for(let j=0;j<matrices.length;j++){mesh.setMatrixAt(j,matrices[j]);mesh.setColorAt(j,colors[j])}
   mesh.castShadow=cast&&!low;mesh.receiveShadow=mat!==shine;scene.add(mesh)
  }
  cache.clear()
 }
 // Wide irregular ridges and sharp snowy peaks, with colors sampled per face.
 function ridges(radius,bias,shade){
  const pos=[],col=[],N=192,steps=9
  let ring=[]
  for(let i=0;i<N;i++){
   let a=i*TAU/N,base=35*(.2+.65*noise(7*cos(a),7*sin(a))+.15*rand())*bias
   for(let j=0;j<=steps;j++){
    let t=j/steps,d=radius-(1-t)*17+range(-1.5,1.5)
    let y=t*(base+1.5*rand())+sin(t*PI)*range(-3,4)-3
    ring.push(vec(cos(a)*d,y,sin(a)*d))
   }
  }
  const face=(a,b,c)=>{
   let h=(a.y+b.y+c.y)/3
   const paint=color(shade).lerp(color('#d3e2e4'),smooth(11*bias,23*bias,h+range(-2,2))).lerp(color('#fffbef'),smooth(19*bias,24*bias,h+rand()*2)).multiplyScalar(range(.83,1.08))
   for(let p of [a,b,c]){pos.push(p.x,p.y,p.z);col.push(paint.r,paint.g,paint.b)}
  }
  for(let i=0;i<N;i++)for(let j=0;j<steps;j++){
   let k=i*(steps+1)+j,n=((i+1)%N)*(steps+1)+j
   face(ring[k],ring[n],ring[k+1]);face(ring[k+1],ring[n],ring[n+1])
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
  const ridge=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  // Keep the painted skyline legible through the denser Low streaming fog.
  ridge.material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',
    T.ShaderChunk.fog_fragment.replaceAll('vFogDepth','(vFogDepth*'+(low?'.68':'.83')+')'))
  }
  ridge.scale.set(1.72,1.35,1.72);scene.add(ridge)
  animated.push((t,dt,p)=>ridge.position.set(p.x,-2,p.z))
 }
 ridges(89,1.6,'#424d7b');ridges(67,1.03,'#46687a')
 // Stream is a meandering strip. Reflect the gradient and fine wavelets on the surface.
 const strip=new T.PlaneGeometry(1,1,175,8)
 const wp=strip.attributes.position
 for(let j=0;j<wp.count;j++){
  const x=wp.getX(j)*90,z=river(x)+wp.getY(j)*5.95
  wp.setXYZ(j,x,-.39,z)
 }
 const water=new T.Mesh(strip,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:tick,brightness:{value:night?.24:evening?.75:1}},
 vertexShader:`uniform float time;varying vec2 v;varying vec3 w;void main(){
 v=uv;w=position;w.y+=sin(position.x*3.+position.z*2.+time*2.)*.026;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}`,
 fragmentShader:`uniform float time,brightness;varying vec2 v;varying vec3 w;
 ${glNoise}
 void main(){
  vec2 p=w.xz*vec2(1.15,5.1);float n=noise2(p+vec2(-time*1.6,0.))+.55*noise2(p*2.7+vec2(-time,0.));
  float edge=abs(v.y-.5)*2.;
  float fres=pow(1.-abs(normalize(cameraPosition-w).y),3.);
  vec3 c=mix(vec3(.015,.24,.31),vec3(.12,.67,.57),smoothstep(.08,.84,edge));
  c=mix(c,vec3(.58,.85,.98),fres*.63);
  c+=n*.058+smoothstep(1.18,1.35,n)*.72;
  c+=.46*smoothstep(.65,.78,edge+n*.13);
  gl_FragColor=vec4(c*brightness,1.);
  #include <colorspace_fragment>
 }`}))
 scene.add(water)
 for(let x of crossings){
  const w=x===0?2.36:1.55,z=river(x)
  for(let j=0;j<17;j++){
   let zz=z+(j-8)*.46,dh=Math.atan2(height(x,zz-.19)-height(x,zz+.19),.38)
   box(x===0?pick(stone):pick([trunk,timber]),x,height(x,zz)-.15,zz,2*w,.34,.47,dh)
   if(x===0)for(let i=-2;i<=2;i++)box(pick(stone),x+i*.91,height(x+i*.91,zz)+.006,zz,.89,.08,.428,dh)
   for(let k of [-1,1]){
    let xx=x+k*(w-.12),yy=height(x,zz)
    box(x===0?pick(stone):trunk,xx,yy+.17,zz,.36,.48,.46,dh)
    box(x===0?'#c9bb9d':timber,xx,yy+.45,zz,.44,.115,.47,dh)
    if(j%8===0){box(pick(stone),xx,yy+.55,zz,.55,1.2,.56);box('#cdb692',xx,yy+1.16,zz,.61,.16,.61);put('gem','#91ffeb',xx,yy+1.48,zz,.142,.29,.142)}
   }
  }
  for(let k of [-1,1])block(x+k*(w-.1),z,.19,3.9)
 }
 for(let i=0;i<195;i++){
  const x=range(-46,46),z=river(x)+pick([-1,1])*range(1.6,2.77),r=range(.12,.69)
  if(!bridge(x,z))put('pebble',pick(stone),x,land(x,z)-.1,z,r,r*.75,r*.8,rand(),rand(),rand())
 }

 // Sun-bleached paving and broken stones along the old caravan road
 for(let j=0;j<175;j++){
  const z=j*.43-36
  for(let k=-2;k<=2;k++){
   let x=road(z)+k*.57+range(-.16,.16),zz=z+range(-.12,.12),r=range(.21,.41)
   if(bridge(x,zz)||waterDist(x,zz)<2.9||rand()<.16+abs(k)*.17)continue
   put('pebble',pick(sand),x,height(x,zz)+.008,zz,r,.041,range(.19,.36),0,rand()*3,0)
  }
 }
 const reserved=[[32,10,2],[52,17,2],[-2,7,2.1],[5,10,2.15],[3,-2,2],[-6,-8,2],[5,-17,2],[22,2,2],[-20,-15,2.6],[19,-23,2.6],[-23,9,2.6],[0,-28,6.1],[0,13,5]]
 const vacant=(x,z,r)=>reserved.every(([a,b,w])=>(x-a)**2+(z-b)**2>(r+w)**2)
 const haloTexture=()=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96
  let c=canvas.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48)
  for(let [t,k] of [[0,1],[.14,.55],[.29,.29],[.55,.105],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+k+')')
  c.fillStyle=g;c.fillRect(0,0,96,96)
  return new T.CanvasTexture(canvas)
 }
 const aura=haloTexture()
 function glow(x,y,z,c,size,opacity=.55){
  let a=new T.Sprite(new T.SpriteMaterial({map:aura,color:c,depthWrite:false,transparent:true,opacity,blending:T.AdditiveBlending}))
  a.position.set(x,y,z);a.scale.set(size,size,1);scene.add(a)
 }
 function tower(x,y,z,h,r,c){
  cyl('#9a9392',x,y+h*.47,z,r,h*1.1)
  for(let j of [.1,.79,.9,1])cyl('#ded1ae',x,y+h*j,z,r*1.15,.22*r)
  for(let i=0;i<8;i++){
   let a=i*PI/4
   box('#494763',x+sin(a)*r,y+h*.66,z+cos(a)*r,r*.28,h*.175,.09,0,a)
  }
  put('spire',c,x,y+h+r*1.95,z,r*1.34,r*3.9,r*1.34)
  cyl(brass,x,y+h+r*4.12,z,.051,r*1.3)
  box('#ed8652',x+r*.48,y+h+r*4.42,z,r,.54*r,.03,0,0,.065)
 }
 for(let [x,z,r] of [[-17,-44,1],[33,-32,.77],[8,43,.81]]){
  let y=land(x,z)
  block(x,z,5.9,4.1)
  put('rock','#67696b',x,y-3,z,9,6.2,7,.1,.3)
  box('#a69894',x,y+3,z,9*r,7*r,6*r)
  for(let j of [-1,1])for(let k of [-1,1])tower(x+4*r*j,y,z+2.6*r*k,range(8,12)*r,r*1.4,'#405578')
  tower(x,y,z,14*r,2*r,'#364974')
 }
 function inn(x,z,w,d,roof){
  let y=land(x,z)-.1,h=3.45,g=w*.49
  shadeGround(x,z,w*.98,d*1.1,.81)
  block(x,z,w*.5,d*.5);reserved.push([x,z,.56*hypot(w,d)])
  box('#79695f',x,y-.39,z,w+.14,1.64,d+.17)
  box('#ecd6ae',x,y+h*.5+.2,z,w,h,d)
  const front=z+d*.5
  for(let k of [-1,1]){
   let xx=x+k*w*.5
   for(let j of [-1,0,1])box(trunk,xx,y+h*.5,z+j*d*.5,.18,h+.2,.19)
   for(let a of [.56,2.55,3.54])box(trunk,xx,y+a,z,.18,.16,d+.23)
   for(let j of [-1,1]){
    let z1=z+j*d*.25
    box(timber,xx,y+1.62,z1,.25,1.45,1.1);box('#483943',xx,y+1.62,z1,.31,1.26,.95)
    for(let b of [-1,1])for(let l of [-1,1])put('shine','#ffcc77',xx,y+1.62+l*.29,z1+b*.21,.33,.495,.345)
   }
   for(let j of [.46,2.5,h])box(trunk,x,y+j,z+k*d*.5,w+.08,.16,.18)
   const pitch=Math.atan2(g,w*.5),len=hypot(w*.5,g)
   for(let j=0;j<11;j++){
    const u=j/10-.02
    box(color(roof).multiplyScalar(j%2?.86:1),x+k*w*.53*u,y+h+g-g*1.06*u,z,len*.149,.176,d+1,0,0,-k*pitch)
    if(j%3===0)box('#9d6c53',x+k*w*.53*u,y+h+g-g*1.06*u+.09,z,.056,.06,d+1,0,0,-k*pitch)
   }
   for(let a of [-1,1])box(trunk,x+k*w*.27,y+h+g*.46,z+a*(d*.5+.52),len*1.19,.24,.21,0,0,-k*pitch)
   let x1=x+k*w*.31
   box(trunk,x1,y+1.58,front+.075,1.18,1.56,.14)
   for(let a of [-1,1])for(let b of [-1,1])put('shine','#ffca68',x1+.236*b,y+1.59+.308*a,front+.155,.397,.51,.084)
   for(let a of [-1,1])box('#3b7470',x1+.727*a,y+1.58,front+.113,.29,1.35,.13)
   box(timber,x1,y+.86,front+.22,1.43,.34,.45)
   for(let a=0;a<15;a++)put('pebble',a%2?'#539045':pick(['#e25637','#ff9d59','#ffe287']),x1+range(-.65,.65),y+range(1,1.27),front+.35,.099,.12,.099)
  }
  for(let j=0;j<18;j++)box('#eeddbb',x,y+h+g*(j+.5)/18,z,w*(1-j/18),g/18+.018,d)
  for(let i of [-2,-1,0,1,2])box(trunk,x+i*w*.14,y+h+g*(1-abs(i)*.28)*.5,front+.04,.115,g*(1-abs(i)*.28),.125)
  box(timber,x,y+h+g+.16,z,.33,.33,d+1.26)
  box(trunk,x,y+1.3,front+.09,1.41,2.6,.24)
  for(let a=-2;a<=2;a++)box('#2d676a',x+a*.22,y+1.19,front+.245,.212,2.23,.12)
  for(let a of [-1,1])box(brass,x,y+1.3+a*.61,front+.32,1.05,.098,.065)
  box(pick(stone),x,y+.12,front+.48,1.92,.28,.91)
  box(roof,x,y+2.69,front+.49,2.05,.16,1.24,.24)
  box('#887466',x+w*.31,y+h+g*.48,z-.55,.74,g*1.54,.72)
  box('#c1a078',x+w*.31,y+h+g*1.25,z-.55,.95,.27,.87)
 }
 inn(8.7,6.2,5.87,4.7,'#795452')
 inn(-11,1.8,5.15,4.4,'#485a6f')
 inn(-15,8.5,5.4,4.4,'#7b3835')
 inn(16,3,5.25,4.4,'#a85238')
 inn(22,9,5.85,4.4,'#4e6770')
 inn(-27,20,5.85,4.4,'#48596d')
 // Waymarkers, embroidered banners and hanging lamps
 for(let [x,z,side] of [[-3.54,8.6,1],[4.35,6.18,-1],[-3.72,-10,1],[3.75,-10,-1],[-5.5,-24,1],[5.5,-24,-1]]){
  const y=land(x,z),h=range(3.7,4.5)
  block(x,z,.2,.2)
  box(pick(stone),x,y+.23,z,.51,.65,.51);box('#b0ac98',x,y+.55,z,.56,.11,.56);box('#77756e',x,y+.095,z,.64,.19,.64)
  cyl(trunk,x,y+h*.5,z,.091,h);cyl(brass,x,y+.74,z,.121,.11);cyl(brass,x,y+h-.84,z,.113,.083)
  cyl(brass,x,y+h,z,.158,.18);put('gem',brass,x,y+h+.28,z,.12,.22,.12)
  box(trunk,x+.1*side,y+h-.23,z,2.32,.1,.1)
  beam(timber,vec(x,y+h-1,z),vec(x+.75*side,y+h-.24,z),.075)
  let xx=x+1.04*side
  cyl(dark,xx,y+h-.5,z,.018,.54);put('shine','#ffdf85',xx,y+h-.92,z,.27,.39,.27)
  for(let a of [-1,1])box(dark,xx,y+h-.92+.218*a,z,.365,.071,.365)
  glow(xx,y+h-.92,z,'#ffb751',2.4,.74)
  let bx=x-side*.55,by=y+h-1.13
  box('#15646a',bx,by,z,.79,1.69,.062)
  for(let u of [-1,1]){
   box(brass,bx+u*.36,by,z+.043,.035,1.63,.02)
   box(brass,bx,by+.665*u,z+.043,.76,.045,.02)
   box(brass,bx,by+u*.154,z+.057,.348,.348,.03,0,0,.785)
  }
  put('gem','#dffff8',bx,by,z+.089,.09,.19,.05)
 }
 for(let [a,z,n] of [[-13,11.3,7],[7,10,8],[-19,15,12],[4,-1.7,9],[-14,-1.66,9]]){
  for(let j=0;j<=n;j++){
   let x=a+j*1.12,y=land(x,z),h=.89+rand()*.16
   box(timber,x,y+.31,z,.14,h+.5,.14,.02,0,rand()*.09)
   if(j===0)continue
   for(let k of [.31,.73])beam('#9a6e47',vec(x-1.12,land(x-1.12,z)+k,z),vec(x,y+k,z),.125)
  }
  block(a+n*.56,z,n*.56,.125)
 }
 const gy=land(0,-28),gz=-28
 for(let k of [-1,1]){
  const x=k*3.5
  block(x,gz,.96,1.11)
  for(let j=0;j<=8;j++){
   box(pick(stone),x,gy+.37+j*.57,gz,1.27,.553,1.9)
   for(let a of [-1,1])cyl('#c2b893',x+.49*a,gy+2.64,gz+.91,.13,4.58)
  }
  for(let j of [0,.49,4.62,5.03])box('#a8a38e',x,gy+j,gz,1.78,.325,2.3)
  box(brass,x,gy+4.82,gz,1.72,.094,2.28)
  box(dark,x,gy+2.62,gz+.98,.71,2.87,.17)
  for(let a=0;a<4;a++)put('gem',aqua,x,gy+1.68+a*.61,gz+1.15,.164,.25,.053)
  for(let j=0;j<5;j++){
   const xx=x+k*(2.1+j*1.6),zz=gz+.54*j
   let y=land(xx,zz)
   block(xx,zz,.65,.68)
   for(let l=0;l<max(2,7-j);l++)box(pick(stone),xx,y+l*.68,zz,1.27,.66,1.35,0,range(-.14,.14))
   box('#b8b298',xx,y+(7-j)*.68-.24,zz,1.45,.31,1.63)
  }
 }
 for(let k=0;k<23;k++){
  const a=(k+.5)*PI/23,x=cos(a),y=sin(a)
  box(pick(stone),x*3.48,gy+5.25+y*3.48,gz,1.2,.472,1.82,0,0,a)
  box(brass,x*2.88,gy+5.25+y*2.88,gz+.84,.13,.396,.32,0,0,a)
  box('#b4b19b',x*4.12,gy+5.25+y*4.12,gz+.01,.33,.556,2.05,0,0,a)
  put('shine',aqua,x*3.47,gy+5.25+y*3.47,gz+.92,.071,.455,.14,0,0,a)
 }
 put('gem','#9affef',0,gy+8.78,gz+1.36,.62,1.14,.58)
 glow(0,gy+8.78,gz+1.84,aqua,5.1,.97)
 const veil=new T.Mesh(new T.PlaneGeometry(5.8,9),new T.ShaderMaterial({
  uniforms:{time:tick},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time;varying vec2 v;
  ${glNoise}
  void main(){
   vec2 p=(v-vec2(.5,.645))*vec2(2.,3.12);float d=length(vec2(p.x,max(0.,p.y)));if(d>1.) discard;
   float n=noise2(3.*p+vec2(time*.31,-time*.35))+.4*noise2(8.*p+time*.4);
   float rim=pow(d,4.);
   vec3 tint=mix(vec3(.015,.09,.21),vec3(.025,.87,.79),smoothstep(.23,1.44,n+.26*rim));
   float r=length(p+vec2(0.,.42));
   float spiral=.5+.5*cos(r*29.-time*2.2+n*4.+atan(p.y+.42,p.x)*2.);
   tint+=vec3(.62,1.,1.)*(smoothstep(.7,1.,rim)+.21*pow(spiral,2.1));
   gl_FragColor=vec4(tint,.88);
   #include <colorspace_fragment>
  }`
 }))
 veil.position.set(0,gy+4,gz-.15);scene.add(veil)
 glow(0,gy+3.45,gz+.61,aqua,10,.53)

 // Vegetation. The leaves share a procedural silhouette atlas, with sloped branch normals.
 function wind(mat,amt,grass=false){
  mat.onBeforeCompile=shader=>{
   shader.uniforms.windTime=tick
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=gl_FrontFacing?normal:-normal;')
   shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 anchor=instanceMatrix[3].xyz;
    float wave=sin(anchor.x*.8+anchor.z*.63+windTime*1.76)+sin(anchor.x*1.5+anchor.z*.85+windTime*.92);
    transformed.x+=wave*${amt}*${grass?'position.y':'(position.y+.5)'};
   `)
  }
  mat.customProgramCacheKey=()=>String(amt)
  return mat
 }
 const leafCanvas=document.createElement('canvas');leafCanvas.width=leafCanvas.height=128
 const ctx=leafCanvas.getContext('2d')
 for(let j=0;j<110;j++){
  const a=rand()*TAU,r=sqrt(rand())*54,x=64+cos(a)*r,y=64+sin(a)*r
  ctx.beginPath();ctx.fillStyle=pick(['#fcfcfc','#f4f4f4','#eeeeee','#dedede'])
  ctx.ellipse(x,y,range(6,14),range(3,6),a+rand(),0,TAU);ctx.fill()
 }
 const leafMap=new T.CanvasTexture(leafCanvas)
 const card=new T.PlaneGeometry(1,1)
 for(let i=0;i<4;i++)card.attributes.normal.setXYZ(i,0,.64,.77)
 define('leaf',card,wind(new T.MeshLambertMaterial({side:T.DoubleSide,map:leafMap,alphaTest:.47}),.019),false)
 const oakPalettes=[['#2d6851','#59934b','#82b442','#b7cf51'],['#1b6354','#42885b','#63a956','#a2d258'],['#415938','#78943d','#a9b738','#e1c751']]
 const cold=['#305064','#4f7f84','#b3cfd0','#d3edea'],gold=['#773b2e','#b95d25','#e19631','#ffd467'],bloom=['#a24e66','#dc778b','#f4a1b1','#ffd7d9']
 function bush(x,y,z,r,pal,detail){
  put('rock',pal[1],x,y,z,1.08*r,r*.82,r,.17,x+z,.092)
  const count=detail?13:4
  for(let n=0;n<count;n++){
   let a=n*2.39,b=range(-.55,.91),w=1.02*r*sqrt(1-b*b)
   put('leaf',pal[b>.56?3:b>.08?2:b>-.25?1:0],x+w*sin(a),y+b*r,z+w*cos(a),1.26*r,1.16*r,1,-b*.45,a,range(-1.4,1.4))
  }
 }
 function tree(x,z,size,pine=false,blooms=false){
  const y=land(x,z),pal=snow?cold:blooms?bloom:autumn?gold:pick(oakPalettes),detail=!low&&x*x+z*z<32**2
  shadeGround(x,z,size*2.9,size*2.6,.68)
  const h=size*(pine?6.6:4.7),v=vec(x,y-.26,z),tip=vec(x+.19*size,y+h*.88,z-.09*size)
  if(inside(x,z))block(x,z,.29*size,.29*size)
  reserved.push([x,z,size*.78])
  beam('#604030',v,tip,.308*size,'tree')
  if(pine){
   for(let j=0;j<4;j++){
    const r=(1.68-j*.27)*size
    put('fir',snow&&j>1?'#deece8':['#124337','#146049','#368453','#65a946'][j],x,y+h*(.19+j*.173),z,r,h*.42,r,.03,j+x,.02)
    if(detail)for(let k=0;k<8;k++){let a=k*PI*.25+j
     put('leaf',snow?cold[j]:['#164e40','#256b51','#3a8054','#719b54'][j],x+cos(a)*r*.66,y+h*(.235+j*.173),z+sin(a)*r*.66,r*.95,r*.85,1,-.38,PI*.5-a,0)
    }
   }
   return
  }
  for(let k=0;k<5;k++){
   let a=k*2.4+x*.4,r=size*range(1.05,1.52),xx=x+sin(a)*r,zz=z+cos(a)*r,yy=y+h+range(-1,.35)*size
   beam(trunk,vec(x,y+h*.47,z),vec(xx,yy,zz),size*.157,'tree')
   bush(xx,yy,zz,range(1.26,1.69)*size,pal,detail)
  }
  bush(x,y+h+.76*size,z,size*1.85,pal,detail)
  for(let k=0;k<4;k++){
   const a=k*1.57
   beam(trunk,vec(x,y+.67,z),vec(x+size*.81*cos(a),y-.09,z+.81*size*sin(a)),.165*size,'tree')
  }
 }
 tree(-6.19,9.33,1.36,false,false);tree(-8.37,5.25,.95,false,true);tree(4.99,2.38,1.08,false,false)
 tree(8.43,12.86,1.38);tree(-8.1,-.75,1.34,true);tree(-9,-12,1.24,true);tree(8.35,-12,1.18,true)
 for(let i=0;i<(low?265:410);i++){
  const x=range(-50,50),z=range(-48,47),size=range(.72,1.53)
  if(abs(x)<6.5||pathDist(x,z)<2.9||waterDist(x,z)<4.4||!vacant(x,z,size*1.4))continue
  tree(x,z,size,abs(x)>30||z<-20||rand()<.48,season==='Frühling'||rand()<.08)
 }
 for(let i=0;i<(low?200:410);i++){
  const x=range(-46,46),z=range(-45,45),r=range(.36,1.18)
  if(pathDist(x,z)<2.18||waterDist(x,z)<3.15||!vacant(x,z,.24))continue
  if(rand()<.38){
   put('rock',pick(stone),x,land(x,z)-.1,z,r*1.06,r*range(.47,.98),r,rand(),rand(),rand())
   if(r>.63)block(x,z,r*.73,r*.73)
  }else bush(x,land(x,z)+.13,z,r,snow?cold:autumn?gold:pick(oakPalettes),false)
 }
 // Hundreds of thousands of tapered blades rendered as a single wind-animated instance buffer.
 const blades=new T.BufferGeometry(),positions=[],normals=[],tints=[]
 for(let k=0;k<9;k++){
  const x=range(-.47,.47),z=range(-.42,.42),w=range(.032,.067),h=range(.37,1),a=rand()*TAU,dx=w*cos(a),dz=w*sin(a)
  positions.push(x-dx,-.06,z-dz,x+dx,-.06,z+dz,x+sin(a)*.23,h,z-cos(a)*.23)
  for(let n=0;n<3;n++)normals.push(.24*cos(a),.97,.24*sin(a))
  tints.push(.38,.57,.45,.48,.64,.54,1.5,1.34,1.12)
 }
 for(let [key,data] of Object.entries({position:positions,normal:normals,color:tints}))blades.setAttribute(key,new T.Float32BufferAttribute(data,3))
 define('grass',blades,wind(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),.109,true),false)
 const bladePalette=snow?['#c4d6e0','#accccd','#d8e6e9']:autumn?['#c8a342','#b88e44','#bdb141']:['#77b44d','#88cb58','#69b65c','#4f9b57','#83c051','#b0d56f']
 for(let j=0;j<(low?13800:34000);j++){
  const x=j%2?range(-45,45):range(-18,18),z=j%2?range(-45,45):range(-33,23)
  const d=pathDist(x,z),water=waterDist(x,z)
  if(d<1.46+rand()*.36||water<2.58||bridge(x,z))continue
  const sz=range(.18,.56)*min(1,.48*noise(x*.51,z*.51)+.38+.48*smooth(1.65,2.9,d))
  put('grass',pick(bladePalette),x,land(x,z)-.052,z,range(.56,1.14),sz,.91,0,rand()*TAU)
 }
 // Wild flower clusters. Petals grouped into one draw call.
 const flowers=new T.BufferGeometry(),petals=[],fn=[],fc=[]
 for(let k=0;k<6;k++){
  let a=k*TAU/6,b=a+.49,c=a-.49
  petals.push(0,.01,0,cos(a),.31,sin(a),cos(c)*.67,.17,sin(c)*.67,0,.01,0,cos(b)*.67,.17,sin(b)*.67,cos(a),.31,sin(a))
  for(let j=0;j<6;j++){fn.push(0,1,0);fc.push(1,1,1)}
 }
 for(let [key,data] of Object.entries({position:petals,normal:fn,color:fc}))flowers.setAttribute(key,new T.Float32BufferAttribute(data,3))
 define('flower',flowers,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),false)
 for(let j=0;j<(low?160:450);j++){
  const xx=range(-26,26),zz=range(-32,24),c=pick(['#ffcc39','#fff9da','#ff8450','#d7bbff','#eff6ff','#b799e7','#f18c81'])
  if(pathDist(xx,zz)<2.23||waterDist(xx,zz)<3.39)continue
  for(let i=0;i<9;i++){
   let x=xx+range(-.65,.65),z=zz+range(-.65,.65),h=range(.17,.43),sz=range(.069,.14),y=land(x,z)
   put('flower',c,x,y+h,z,sz,sz,sz,range(-.33,.75),rand()*6,range(-.48,.55))
   if(i<3||h>.28)box('#658236',x,y+h*.5,z,.014,h,.014)
  }
 }
 // Fractured floating fragments, wrapped in tilted ruins.
 for(let [x,y,z,r] of [[11,10.8,-25,2.1],[-32,15,-26,3.8],[36,19,1,4.2],[-8,19,41,4.7]]){
  put('rock','#605d66',x,y,z,r,r*.75,r*.83,.067,.4,.11)
  put('spire','#565263',x,y-r,z,r*.83,r*2,r*.72,PI,.36,.15)
  put('rock','#95af55',x,y+r*.48,z,r*.91,r*.21,r*.79)
  for(let j of [-1,1]){cyl('#cac5a3',x+r*j*.42,y+r,z,r*.14,r*1.08);cyl(brass,x+r*j*.42,y+r*1.48,z,r*.18,r*.1)}
  box('#c1bb97',x,y+r*1.61,z,r*1.44,.2*r,.44*r)
  put('gem','#40e7cf',x,y+r*1.09,z,.11*r,.28*r,.11*r)
  for(let j=0;j<6;j++)put('rock',pick(stone),x+range(-1.6,1.6)*r,y-range(.8,2.22)*r,z+rand(),r*.135,r*.19,r*.16,.37,j)
 }
 // The village celebrates the restored gate. Tassels and cloth move on a shared breeze.
 function festivalLine(ax,ay,az,bx,by,bz,count,droop){
  const at=t=>vec(ax+(bx-ax)*t,ay+(by-ay)*t-4*t*(1-t)*droop,az+(bz-az)*t)
  let prev=at(0)
  for(let j=1;j<=count;j++){
   const next=at(j/count),mid=at((j-.5)/count)
   beam('#614135',prev,next,.023)
   const tint=['#c4554a','#f6cd6f','#027776','#76b9ac','#fdf0be'][j%5]
   const width=prev.distanceTo(next)*.81
   const angle=Math.atan2(az-bz,bx-ax)
   const h=j%2?.32:.44
   put('silk',tint,mid.x,mid.y-h*.5,mid.z,width,h,1,0,angle)
   if(j%3===0){
    put('gem','#fff1ad',next.x,next.y-.14,next.z,.054,.145,.054)
    if(!low)glow(next.x,next.y-.1,next.z,'#ffb551',.86,.34)
   }
   prev=next
  }
 }
 const pennant=new T.BufferGeometry()
 pennant.setAttribute('position',new T.Float32BufferAttribute([-.5,.5,0,.5,.5,0,0,-.5,.1],3))
 pennant.computeVertexNormals()
 const silk=new T.MeshLambertMaterial({side:T.DoubleSide})
 silk.onBeforeCompile=shader=>{
  shader.uniforms.windTime=tick
  shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    float swing=sin(instanceMatrix[3].x*1.9+windTime*2.4);
    transformed.z+=(.5-position.y)*swing*.13;
    transformed.y+=(.5-position.y)*swing*swing*.087;
  `)
 }
 define('silk',pennant,silk,false)
 festivalLine(-11,land(-11,1.8)+4.09,4.2,-3.54,land(-3.54,8.6)+3.6,8.6,16,.91)
 festivalLine(4.35,land(4.35,6.18)+3.57,6.18,8.7,land(8.7,6.2)+4.42,8.67,10,.63)
 festivalLine(-3.72,land(-3.72,-10)+3.8,-10,3.75,land(3.75,-10)+3.8,-10,19,.58)
 // Flowering verges and low lanterns frame the first steps without changing collision paths.
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const z=2+i*2.1,x=road(z)+side*(2.65+.27*sin(i*2)),y=land(x,z)
   shadeGround(x,z,1.2,1.1,.52)
   for(let n=0;n<12;n++){
    const xx=x+range(-.55,.55),zz=z+range(-.49,.49),yy=land(xx,zz)
    const h=range(.22,.47)
    put('pebble',snow?'#ebeef9':'#3c844d',xx,yy+.063,zz,.128,.16,.09,.2,n,.7)
    box('#518047',xx,yy+h/2,zz,.017,h,.017)
    put('flower',pick(['#fff9e9','#ffab89','#e99085','#ffe95b']),xx,yy+h,zz,.135,.18,.135,.58,n)
    put('gem','#ffca60',xx,yy+h+.023,zz,.044,.042,.044)
   }
   if(i%2===0)continue
   cyl(dark,x,y+.31,z,.053,.71)
   cyl(brass,x,y+.636,z,.147,.05)
   put('shine','#ffe6a5',x,y+.788,z,.19,.28,.19)
   put('spire','#286262',x,y+.98,z,.214,.18,.214)
   glow(x,y+.8,z,'#ffc860',1.25,night?.85:.35)
  }
 }
 // The broken solar dial is visible from the southern road, directly above the gate.
 const dialY=gy+9.34,dialZ=gz-3
 for(let i=0;i<64;i++){
  const a=i*TAU/64
  if(i%16===0||(!s.boss&&i%13===3))continue
  const x=cos(a),y=sin(a)
  box(i%2?'#58778a':'#536379',x*4.48,dialY+y*4.48,dialZ,.34,.401,.48,0,0,a)
  put('shine',s.boss?'#ffd780':'#80eddc',x*4.46,dialY+y*4.46,dialZ+.259,.045,.399,.025,0,0,a)
  if(i%4===0)put('gem','#ffdd8a',x*4.97,dialY+y*4.97,dialZ,.144,.45,.144,0,0,a-PI/2)
 }
 for(const side of [-1,1]){
  const x=side*4.48
  cyl(brass,x,dialY-2.95,dialZ,.029,5.9)
  put('gem','#ffe0a6',x,dialY,dialZ,.26,.56,.26)
  put('gem',aqua,x,dialY-5.8,dialZ,.16,.51,.16)
 }
 // A spring pours out of the hanging eastern rocks into the head of the stream.
 const springX=39,springZ=river(springX)
 for(let j=0;j<9;j++){
  const x=springX+2+rand(),z=springZ+(j-4)*1.13
  const h=10+rand()*2.2
  put('rock',pick(stone),x,2.4,z,2.4,h*.77,2.37,0,j,.07)
  put('rock',snow?'#e6f4ff':'#83ac56',x,h*.7+2.56,z,2.37,.97,2.34)
 }
 block(springX+2.5,springZ,2.7,6.65)
 const fallGeometry=new T.PlaneGeometry(3.8,11,12,16)
 const fallPos=fallGeometry.attributes.position
 for(let i=0;i<fallPos.count;i++){
  const t=fallGeometry.attributes.uv.getY(i)
  fallPos.setZ(i,1.1*sqrt(1-t)+.11*sin(i%13))
 }
 fallGeometry.computeVertexNormals()
 const fall=new T.Mesh(fallGeometry,new T.ShaderMaterial({
  uniforms:{time:tick,brightness:{value:night?.31:evening?.8:1}},
  side:T.DoubleSide,
  vertexShader:`varying vec2 v;void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time,brightness; varying vec2 v;
  ${glNoise}
  void main(){
   float n=noise2(vec2(v.x*25.,v.y*4.+time*4.))+.4*noise2(vec2(v.x*62.,v.y*9.+time*9.));
   float spray=1.-smoothstep(.01,.17,v.y-.065*n);
   vec3 tint=mix(vec3(.02,.39,.45),vec3(.8,.99,1.),clamp(spray+.6*n,0.,1.));
   gl_FragColor=vec4(tint*brightness,1.);
   #include <colorspace_fragment>
  }`
 }))
 fall.position.set(springX,5,springZ);fall.rotation.y=-PI/2
 scene.add(fall)
 for(let j=0;j<27;j++)put('round','#bcebe8',springX-range(1,1.68),-.26,springZ+range(-1.95,1.95),.39,range(.18,.51),.44)
 finish()
 const dust=new T.BufferGeometry(),specks=[]
 for(let i=0;i<(low?320:1000);i++)specks.push(range(-34,34),range(.18,8),range(-34,30))
 dust.setAttribute('position',new T.Float32BufferAttribute(specks,3))
 const pollen=new T.Points(dust,new T.PointsMaterial({color:night?'#8bffec':'#fff79a',map:aura,size:.22,transparent:true,opacity:.93,depthWrite:false,blending:T.AdditiveBlending}))
 // Wrap around the camera in world space so the breeze extends past the
 // village without dragging all the specks along with the player.
 pollen.material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.xz=mod(position.xz-cameraPosition.xz+34.,68.)-34.+cameraPosition.xz;`)
 }
 pollen.frustumCulled=false;scene.add(pollen)
 if(!snow&&(!rain||s.weather==='Auto')){
  // Falling petals from the orchard. A single shared buffer is reused each frame.
  const count=low?42:112,petals=new T.BufferGeometry()
  const points=new T.Float32BufferAttribute(new Float32Array(count*3),3)
  points.setUsage(T.DynamicDrawUsage)
  petals.setAttribute('position',points)
  const drift=new T.Points(petals,new T.PointsMaterial({
   color:autumn?'#ffab49':'#ffb8bb',size:.062,transparent:true,opacity:.8,depthWrite:false
  }))
  petals.boundingSphere=new T.Sphere(vec(-3,3,7),11)
  scene.add(drift)
  animated.push(t=>{
   for(let i=0;i<count;i++){
    const progress=(i*.618034+t*(.07+.039*hash(i,8)))%1
    const x=-8.37+3*sin(i*7)+progress*10+sin(11*progress+i)
    const z=5.25+3*cos(i*3)+progress*4+cos(6*progress+i)
    points.setXYZ(i,x,5.6*(1-progress)+.16*sin(t*2+i),z)
   }
   points.needsUpdate=true
   drift.material.opacity=.8*(1-environment.state.weather.cloud)
   drift.visible=drift.material.opacity>.01
  })
 }
 if(rain||weather==='Schnee'||s.weather==='Auto'){
  // Two persistent, bounded buffers; no allocations or rebuilds on transitions.
  for(const snowing of [false,true]){
   if(s.weather!=='Auto'&&snowing!==!rain)continue
   const count=low?(snowing?640:1100):(snowing?1800:3300),pts=[],g=new T.BufferGeometry()
   for(let j=0;j<count;j++)pts.push(range(-34,34),rand()*21,range(-34,34))
   const a=new T.Float32BufferAttribute(pts,3);a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',a)
   const drops=new T.Points(g,new T.PointsMaterial({color:'#e4faff',size:snowing?.105:.052,opacity:0,transparent:true,depthWrite:false}))
   drops.name=snowing?'atlas-visual-snow':'atlas-visual-rain';drops.visible=false
   drops.frustumCulled=false;scene.add(drops);animated.push((t,dt,p)=>{
    const fx=environment.state.weather,amount=snowing?fx.snow:fx.rain
    drops.material.opacity=amount*(snowing?.87:.65);drops.visible=amount>.01
    if(!drops.visible)return
    drops.position.set(p.x+sin(t*.72)*1.43*fx.wind,p.y,p.z)
    const step=Math.max(0,Math.min(1,dt))*(snowing?1.54:12)
    for(let i=0;i<a.count;i++)a.setY(i,(a.getY(i)+21-step)%21)
    a.needsUpdate=true
   })
  }
 }
 const village={height,inside,environment:environment.state,update(t,dt,player){
  environment.update(t,dt,player)
  const daylight=environment.state.day,dusk=environment.state.dusk
  water.material.uniforms.brightness.value=.24+.76*daylight+.15*dusk
  fall.material.uniforms.brightness.value=.31+.69*daylight+.15*dusk
  sun.target.position.copy(player);sun.position.copy(player).addScaledVector(sunvector,74)
  pollen.material.opacity=.93*(1-environment.state.weather.cloud*.85)
  tick.value=t;pollen.position.set(sin(t*.39)*1.1,player.y+.36*sin(t*.71),cos(t*.41)*1.2)
  for(let update of animated)update(t,dt,player)
 }}
 return wilds({scene,village,s,low,weather,snow,autumn})
}
