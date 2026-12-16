// Rendering only. All scatter uses the existing surface and its own random
// stream, so enabling detail never shifts an encounter, path or collision.
import * as T from 'three'
import {spatialHash,roadDistance,waterLevel} from './world-atlas.js'

const {cos,sin,PI,floor,min,max}=Math
const TAU=2*PI
const cold=[0x24395b,0x276682,0x7dbcca,0xe6fcff]
const blossom=[0x662f68,0xb04780,0xfa89a1,0xffd0bd]
const copper=[0x632840,0xbe4134,0xf7852e,0xffce42]
const grove=[0x174552,0x16634f,0x60b843,0xb1de44]
const palettes={
 frost:cold,peak:cold,glacier:cold,blossom,autumn:copper,
 emerald:[0x10495b,0x137668,0x34b773,0xa2e665],
 redwood:[0x562b40,0x9a3532,0xd95124,0xffb440],
 plains:[0x5d4934,0x919036,0xe2a838,0xffdf77],
 shadow:[0x211c47,0x443179,0x874fae,0xe17bce],
 moon:[0x203561,0x1d7083,0x37b4c6,0x8ffad3],
 marsh:[0x153844,0x196658,0x63ac62,0xbace66],
 coast:[0x0e4558,0x007669,0x1db781,0x9ee850],
 lavender:[0x363565,0x72459c,0xce7cdc,0xfdb8ea],
 steppe:[0x6d5035,0xa6964d,0xcac866,0xfad470],
 dunes:[0x1c4d48,0x36836e,0x88bf76,0xff7c58],
 crystal:[0x28598b,0x3c96b7,0x48e7eb,0xbffffd],
 sun:[0x86413c,0xd34c2e,0xff8a31,0xffda73],
 basalt:[0x222033,0x493257,0xb14b64,0xff9467],
 dragon:[0x473043,0xbf3925,0xff7731,0xffd971],
 karst:[0x485560,0x688877,0x8ac68a,0xd3f0b5],
 astral:[0x4c376d,0x883ba7,0xf573db,0xffccfa],
 ruins:[0x1f5554,0x3d8470,0x7fb577,0xf5c880]
}
export function foliagePalette(region,snow,autumn){
 if(snow&&['oak','pine','willow','heath','redwood'].includes(region.shape))return cold
 if(autumn&&['oak','willow'].includes(region.shape))return copper
 return palettes[region.id]??grove
}

// Each branch is a folded fan with a drooping tip. A second, smaller
// skirt interlocks at a different angle on the next level of the tree.
export function boughs(count){
 const position=[],color=[]
 function face(a,b,c){
  for(const [x,y,z,light] of [a,b,c]){
   position.push(x,y,z);color.push(light,light,.17+.83*light)
  }
 }
 const tip=[0,1,0,1.35],base=[0,.03,0,.32]
 function polar(a,r,y,l){return [cos(a)*r,y,sin(a)*r,l]}
 for(let k=0;k<count;k++){
  const a=k*TAU/count,b=PI/count
  const left=polar(a-b,.56,.14,.53),right=polar(a+b,.56,.14,.53)
  const crest=polar(a,.52,.52,.97),end=polar(a,1+.12*sin(7*k),-.04+.1*cos(k*4),1.52)
  face(tip,crest,left);face(tip,right,crest)
  face(crest,end,left);face(crest,right,end)
  face(left,end,base);face(base,end,right)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.computeVertexNormals()
 return geo
}
export function wildForms(low){
 return {
  fir:boughs(low?6:9),
  bole:new T.CylinderGeometry(.56,1,1,6,1,true),
  crown:new T.IcosahedronGeometry(1),
  basalt:new T.CylinderGeometry(.86,1,1,6)
 }
}

export function tree(place,shape,pal,x,y,z,r,phase,low){
 const [shade,leaf,light,tip]=pal
 const bark=pal===cold?0x563a3c:0x673c32
 const fir=shape==='pine'||shape==='redwood',willow=shape==='willow'
 const h=r*(shape==='redwood'?9:fir?6.6:shape==='palm'?5.7:4.6)*(1+.12*sin(phase*4))
 const stem=fir?h*.73:h
 place('bole',bark,x,y+stem*.5-.27,z,.34*r,stem+.64,.33*r,0,phase)
 if(fir){
  for(let k=0;k<4;k++){
   const radius=(2.18-k*.36)*r
   place('fir',pal[k],x,y+h*(.25+.164*k),z,radius,h*(.42-.023*k),radius,0,k*.81+phase)
  }
 }else if(shape==='palm'){
  for(let i=0;i<9;i++){
   const a=i*2.4+phase,w=i<6?1:.66,offset=1.36*r*w
   const branch=(l,dy,sz,tilt,c)=>place('crown',c,x+l*cos(a)*offset,y+h+r*dy,z+l*sin(a)*offset,sz*r*w,.28*r,.75*r,tilt,-a)
   branch(.91,i<6?.1:.53,1.84,i<6?.05:.54,i%2?light:leaf)
   if(i<6)branch(2,-.26,1,-.72,i%2?tip:light)
  }
  for(let q=0;q<3;q++)place('crown',0xf3a34c,x+r*.31*cos(q*2),y+h-.48*r,z+r*.31*sin(q*2),.23*r,.34*r,.23*r)
 }else{
  const count=low?4:6
  for(let q=0;q<count;q++){
   const a=q*2.4+phase,u=cos(a)*r,v=sin(a)*r
   const dy=r*(q%3)*.51-.32*r
   place('bole',bark,x+.6*u,y+h-r+dy*.48,z+.6*v,.16*r,2.52*r,.16*r,-.62,-a)
   place('crown',pal[1+q%2],x+1.31*u,y+h+dy,z+1.31*v,1.92*r,1.57*r,1.66*r,.21*sin(q),-a)
   if(willow){
    for(let d=-1;d<=1;d++){
     const l=r*(1.9+.67*sin(q+d*5))
     place('crown',d?leaf:light,x+2.32*u+d*.52*v,y+h+dy-.61*l,z+2.32*v-d*.52*u,.48*r,l,.4*r,.16,-a)
    }
   }else if(!low)place('crown',q%2?tip:light,x+1.75*u,y+h+dy+.61*r,z+1.75*v,1.47*r,.85*r,1.23*r,-.16,-a)
  }
  place('crown',tip,x,y+h+r*1.41,z,2.23*r,1.49*r,2.15*r,.08,phase)
 }
 // The low leaves and roots break up the bare line at ground level.
 const roots=low?2:4
 for(let k=0;k<roots;k++){
  const a=phase+k*TAU/roots
  place('crown',k%2?leaf:shade,x+r*.54*cos(a),y+.21*r,z+r*.54*sin(a),.68*r,.49*r,.56*r,.17,-a)
 }
}

// One tileable stone and grain texture shared by all cells. Baking Voronoi
// edges once avoids a 3x3 neighbourhood search for every terrain fragment.
function flagstones(){
 const size=128,data=new Uint8Array(size*size*4)
 const hash=(x,z,s)=>spatialHash(x&7,z&7,s)
 for(let row=0;row<size;row++)for(let col=0;col<size;col++){
  const u=col/16,v=row/16,i=floor(u),j=floor(v)
  let a=4,b=4,tint=0
  for(let x=i-1;x<=i+1;x++)for(let z=j-1;z<=j+1;z++){
   const dx=u-x-.15-.7*hash(x,z,928),dz=v-z-.15-.7*hash(x,z,524)
   const d=dx*dx+dz*dz
   if(d<a){b=a;a=d;tint=hash(x,z,451)}
   else b=min(d,b)
  }
  const p=4*(row*size+col)
  const grit=spatialHash(col,row,111)
  data[p]=min(255,(b-a)*1650)
  data[p+1]=tint*255
  data[p+2]=grit*255
  data[p+3]=255
 }
 const map=new T.DataTexture(data,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

export function atlasSoil(){
 const material=new T.MeshLambertMaterial({vertexColors:true,map:flagstones()})
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float trail; varying vec3 soil;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nsoil=vec3(position.xz,trail);')
  shader.fragmentShader='varying vec3 soil;\n'+shader.fragmentShader
   .replace('#include <map_fragment>','')
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 stone=texture2D(map,soil.xy*vec2(.197,.254)).rgb;
    vec3 noiseField=texture2D(map,soil.xy*.052).rgb;
    float grit=texture2D(map,soil.xy*.004).b;
    float edge=soil.z+.49*(noiseField.b-.5)+.28*(stone.g-.5);
    float path=1.-smoothstep(1.21,2.14,edge);
    float slab=smoothstep(.15,.55,stone.r)*smoothstep(.19,.62,noiseField.b);
    vec3 dust=mix(vec3(.43,.227,.098),vec3(.86,.61,.29),.35+.43*noiseField.g);
    vec3 tile=mix(vec3(.35,.219,.154),vec3(.97,.78,.49),stone.g);
    vec3 road=mix(dust,tile,slab)*(1.-.24*(1.-stone.r));
    vec3 grass=diffuseColor.rgb*(.81+.28*noiseField.g+.18*grit);
    diffuseColor.rgb=mix(grass,road,path)*(.84+.19*stone.b+.11*noiseField.b);
    diffuseColor.rgb*=mix(vec3(.66,.77,.9),vec3(1.11,1.06,1.),smoothstep(.15,.67,grit));
   `)
 }
 return material
}

// Soft contact shadows also ground scenery where hardware shadows are off.
// Keep perimeter colors untouched so mixed LODs always match at the seams.
export function paintTrail(geo,cell){
 const {position,color}=geo.attributes,dist=new Float32Array(position.count)
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i)
  dist[i]=roadDistance(x,z)
  if(Math.abs(x-cell.cx)>=16||Math.abs(z-cell.cz)>=16)continue
  let darkness=0
  for(const p of cell.walls){
   const dx=x-p.x,dz=z-p.z
   if(Math.abs(dx)>4||Math.abs(dz)>4)continue
   const f=max(0,1-(dx*dx+dz*dz)/((1.53+p.r*1.27)**2))
   darkness=max(darkness,f*f)
  }
  if(darkness)color.setXYZ(i,color.getX(i)*(1-.68*darkness),color.getY(i)*(1-.62*darkness),color.getZ(i)*(1-.39*darkness))
 }
 geo.setAttribute('trail',new T.BufferAttribute(dist,1))
}

export function meadowMaterial(clock){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.meadowTime=clock
  shader.vertexShader='uniform float meadowTime; attribute float bend;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float gust=sin(position.x*.83+position.z*.46+meadowTime*1.83);
   transformed.x+=bend*(.55+gust);
   transformed.z+=bend*.34*gust;`)
  // All blades face the sky for shading, including their back faces.
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=gl_FrontFacing?normal:-normal;')
 }
 return mat
}

// Sample the resident near triangles rather than interpolating a second
// height field. Flowers and blades share a single draw and wind attribute.
export function meadow(geo,cell,seed,low,pal){
 const {position,trail}=geo.attributes,idx=geo.index
 const {region,cx,cz,hub}=cell
 const sparse=['spire','basalt','cactus'].includes(region.shape)
 const attempts=(low?930:2150)/(sparse?2:1),blades=low?5:7
 const capacity=Math.ceil(attempts)*(blades+6)*3
 const coords=new Float32Array(capacity*3),normals=new Int8Array(capacity*3)
 const colors=new Uint8Array(capacity*3),bend=new Uint8Array(capacity)
 const grass=(pal===blossom?grove:pal).map(c=>new T.Color(c))
 const petals=(pal===cold?[0xc8faff,0x939dff,0xffdb69]:
  pal===blossom?[0xff8a94,0xfff0cc,0xffc442]:
  [0xffce33,0xff754f,0xfff1b3,0xda95ff,0xff8ca1]).map(c=>new T.Color(c))
 let state=spatialHash(cx,cz,seed)*4294967296
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 let count=0
 function vertex(x,y,z,c,value,wind){
  const i=count*3
  coords[i]=x;coords[i+1]=y;coords[i+2]=z
  normals[i+1]=127
  colors[i]=min(255,c.r*value);colors[i+1]=min(255,c.g*value);colors[i+2]=min(255,c.b*value)
  bend[count++]=wind
 }
 for(let k=0;k<attempts;k++){
  const t=3*floor(rand()*idx.count/3),a=idx.getX(t),b=idx.getX(t+1),c=idx.getX(t+2)
  const u=Math.sqrt(rand()),v=u*rand(),w=1-u
  const path=w*trail.getX(a)+(u-v)*trail.getX(b)+v*trail.getX(c)
  if(path<1.73+.37*rand())continue
  const y=w*position.getY(a)+(u-v)*position.getY(b)+v*position.getY(c)
  if(y<waterLevel+.13)continue
  const x=w*position.getX(a)+(u-v)*position.getX(b)+v*position.getX(c)
  const z=w*position.getZ(a)+(u-v)*position.getZ(b)+v*position.getZ(c)
  // The straight paved avenues override the winding roads inside hubs.
  if(hub&&Math.abs(x-hub.x)<2.78&&z-hub.z>=-20&&z-hub.z<=22)continue
  const cluster=sin(x*1.2+sin(z))+sin(z*.72+cos(.85*x))
  const flower=cluster>.57&&rand()<(path<4?.73:.45)
  const h=(.19+.13*rand()+.085*cluster)*(path<3?.83:1.15)
  const leaf=grass[rand()<.39?1:2]
  for(let n=0;n<blades;n++){
   const angle=n*2.4+x,dx=cos(angle),dz=sin(angle)
   const d=.29*rand(),width=.037+.043*rand(),l=h*(.68+.54*rand())
   const xx=x+d*dx,zz=z+d*dz
   vertex(xx-dz*width,y-.11,zz+dx*width,leaf,96,0)
   vertex(xx+dz*width,y-.11,zz-dx*width,leaf,135,0)
   vertex(xx+dx*l*.54,y+l,zz+dz*l*.54,n%3?leaf:grass[3],325,l*39)
  }
  if(!flower)continue
  const blossomY=y+h*1.18
  const petal=petals[floor(spatialHash(floor(x/3),floor(z/3),seed)*petals.length)]
  const lift=h*44,r=.094+.073*rand()
  vertex(x-.04,y-.05,z,leaf,98,0);vertex(x+.04,y-.05,z,leaf,112,0);vertex(x,blossomY,z,leaf,250,lift)
  for(let i=0;i<5;i++){
   const angle=i*TAU/5+x
   vertex(x,blossomY,z,petals[0],250,lift)
   vertex(x+r*cos(angle),blossomY+r*.49,z+r*sin(angle),petal,320,lift)
   vertex(x+r*cos(angle+.93),blossomY+r*.32,z+r*sin(angle+.93),petal,270,lift)
  }
 }
 if(!count)return null
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(coords.slice(0,count*3),3))
 g.setAttribute('normal',new T.BufferAttribute(normals.slice(0,count*3),3,true))
 g.setAttribute('color',new T.BufferAttribute(colors.slice(0,count*3),3,true))
 g.setAttribute('bend',new T.BufferAttribute(bend.slice(0,count),1,true))
 return g
}

// Floating fragments echo the broken solar dial of Greenhaven.
// The three silhouettes mark the port, pass and archive from the roads.
export function skyIsle(place,hub){
 const {id,x,z,elevation,palette}=hub
 const [stone,roof,accent]=palette
 const u=x+(id==='coast'?-14:14),v=z-39,y=elevation+(id==='peak'?13:11)
 const grass=id==='coast'?0x76bd55:id==='peak'?0xeeffff:0x5cae88
 place('stone',0x535377,u,y,v,6.1,2.4,5.3)
 place('stone',grass,u,y+1.39,v,6.22,1.32,5.11)
 for(let n=0;n<7;n++){
  const a=TAU*n/7,dx=cos(a),dz=sin(a)
  place('crystal',n%2?0x594e73:0x3e4766,u+3.1*dx,y-1.42,v+2.7*dz,1.9,3.8+1.34*sin(n*6.9),1.81,.28*dx,n)
  place('crystal',accent,u+6.55*dx,y-2.41+1.9*sin(n),v+6.44*dz,.37,.88,.36,.19,n)
 }
 if(id==='eldoria'){
  for(let k=0;k<34;k++){
   const a=TAU*k/34
   if(k%11===1)continue
   place('box',k%3?roof:accent,u+5*cos(a),y+7.13+5*sin(a),v,.76,.9,1, a)
  }
  place('crystal',accent,u,y+7.13,v,1.7,3.6,1.52)
 }else if(id==='peak'){
  for(let n=-2;n<=2;n++){
   const h=12-3*Math.abs(n)
   place('crystal',n%2?roof:0x82c9ea,u+1.61*n,y+2,v+.77*cos(n),1.72,h,1.57,-n*.22)
  }
 }else{
  for(const n of [-1,0,1]){
   const h=n?4:8
   place('basalt',stone,u+3*n,y+2+h*.5,v,1.32,h,1.32)
   place('cone',roof,u+3*n,y+3.8+h,v,2,3.9,2)
   place('crystal',accent,u+3*n,y+5.9+h,v,.46,.74,.46)
  }
 }
}
