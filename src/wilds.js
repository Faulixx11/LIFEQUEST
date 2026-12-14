// Fixed geographic landmarks amid repeatable 32 m cells. All random choices are
// local to a coordinate so unloading, graphics quality and travel order are safe.
import * as T from 'three'
const {abs,sin,cos,min,max,hypot,floor,round,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
function hash(x,z,seed){
 let h=Math.imul(x,0x1f123bb5)^Math.imul(z,0x5491333)^seed
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 return ((h^(h>>>16))>>>0)/4294967296
}
const baseSeed=86603
export const biomes=[
 ['green','Greenhaven',0x66ac55,0x295a49,'oak','herb','hare',1,5],
 ['emerald','Emerald Highlands',0x83bd5c,0x307550,'oak','food','owl',1,9],
 ['crystal','Crystal Valley',0x5987aa,0x75fff9,'spire','crystal','golem',1.22,7],
 ['frost','Frostlands',0xc5e2ef,0x417399,'pine','frost','drake',1.34,18],
 ['shadow','Shadowwood',0x424666,0x8a5da4,'pine','thread','wisp',1.3,8],
 ['moon','Moonlight Forest',0x435f83,0x6fdad5,'oak','moon','owl',1.15,8],
 ['sun','Sunreach',0xe8b865,0xc35d37,'spire','gem','drake',1.28,5],
 ['plains','Golden Plains',0xc5a447,0x927535,'oak','wood','slime',1.08,4],
 ['ruins','Eternal Ruins',0x938776,0xd4cdac,'ruin','silver','golem',1.42,6],
 ['dragon','Dragon Isles',0x54464c,0xe55730,'spire','storm','drake',1.54,16],
 ['astral','Astral Realm',0x755895,0xf5b5f8,'ruin','star','ray',1.58,11]
].map(([id,name,ground,accent,shape,loot,foe,scale,relief])=>({id,name,ground,accent,shape,loot,foe,scale,relief}))

export function initWilds(s){
 const w=s.wilds??{}
 if(typeof w!=='object'||Array.isArray(w)||!Number.isSafeInteger(w.seed??baseSeed)||['collected','visited'].some(k=>!Array.isArray(w[k]??[])||w[k]?.some(v=>typeof v!=='string'))||['open','fragment'].some(k=>k in w&&typeof w[k]!=='boolean'))throw Error('Ungültige Weltkarte')
 s.wilds={seed:w.seed??baseSeed,collected:w.collected??[],visited:w.visited??['green'],fragment:!!w.fragment,open:!!w.open}
 return s.wilds
}
export function gateNeeds(s){
 if(s.wilds.open)return []
 return [...(s.wilds.fragment?[]:['Sylvars Fragment']),...(s.rpg.key?[]:['Waldschlüssel'])]
}
export function biomeAt(x,z,seed=baseSeed){
 if(max(abs(x),abs(z))<=48)return biomes[0]
 if(x>=98&&x<191&&abs(z)<48)return biomes[2]
 if(max(abs(x),abs(z))<145){
  if(abs(z)>abs(x))return biomes[z<0?3:7]
  return biomes[x>0?1:4]
 }
 const i=1+floor(hash(round(x/96),round(z/96),seed)*9)
 return biomes[i>=2?i+1:i]
}
const road=(x,z)=>min(abs(x-96*round(x/96)-sin(z*.15)),abs(z-10-96*round((z-10)/96)-.8*sin(x*.32)))
const pond=(x,z)=>hypot(x-96*round((x-26)/96)-26,z-96*round((z+25)/96)+25)
const fixed=[
 {x:32,z:10,id:'herb',loot:'herb',label:'Mondkraut sammeln'},
 {x:52,z:17,id:'chest',loot:'chest',label:'Verborgene Truhe'},
 {x:95,z:10,id:'gate',label:'Kristalltor'},
 {x:118,z:10,id:'portal',label:'Waldtempel · Kristallpfad'},
 {x:56,z:6,id:'fire',label:'Am Feuer rasten',loot:'camp'}
]
export function generateChunk(i,j,seed=baseSeed,weather='Sonne'){
 const cx=i*32,cz=j*32,region=biomeAt(cx,cz,seed)
 let k=0
 const roll=()=>hash(i,j,seed+(++k)*131)
 const sites=[],foes=[]
 if(max(abs(i),abs(j))>=2&&!(i===2&&j===1)&&!(j===0&&i>=2&&i<=4)){
  const x=cx+round(roll()*16-8),z=cz+round(roll()*14-7)
  const r=roll(),loot=r<.12?'chest':r<.21?'camp':r<.61?region.loot:['ore','herb','stone','water'][floor(roll()*4)]
  if(pond(x,z)>10)sites.push({x,z,loot,id:i+','+j,label:loot==='chest'?'Verborgene Truhe':loot==='camp'?'Am Feuer rasten':'Fundstück sammeln'})
  const type=weather==='Regen'&&roll()<.5?'crab':weather==='Schnee'&&roll()<.5?'owl':roll()<.72?region.foe:'wisp'
  if(pond(cx-9,cz+8)>10)foes.push({x:cx-9,z:cz+8,type,scale:region.scale})
 }
 if(i===2&&j===0)foes.push({x:72,z:10,type:'mini',scale:1})
 for(const spot of fixed)if(round(spot.x/32)===i&&round(spot.z/32)===j)sites.push(spot)
 return {cx,cz,region,sites,foes}
}

// The height function is shared by movement, drawing and telegraphed attacks.
// Blend the outermost village samples into smooth hills along all four seams.
export function landscape(village,seed){
 function noise(x,z){
  const u=floor(x),v=floor(z),a=smooth(0,1,x-u),b=smooth(0,1,z-v)
  return mix(mix(hash(u,v,seed),hash(u+1,v,seed),a),mix(hash(u,v+1,seed),hash(u+1,v+1,seed),a),b)
 }
 function height(x,z){
  const range=max(abs(x),abs(z))
  if(range<=48)return village.height(x,z)
  const u=floor(x/96)*96,v=floor(z/96)*96
  const relief=(a,b)=>biomeAt(a,b,seed).relief
  const t=smooth(0,96,x-u)
  const ridge=mix(mix(relief(u,v),relief(u+96,v),t),mix(relief(u,v+96),relief(u+96,v+96),t),smooth(0,96,z-v))
  const hills=2+ridge*noise(x/26,z/26)+1.4*noise(x/9,z/9)
  const path=min(road(x,z),hypot(x-72,z-10)-6)
  let y=mix(5.5,hills,smooth(2,15,path))
  y=mix(.7,y,smooth(5,11,pond(x,z)))
  if(range>=64)return y
  return mix(village.height(x,z),y,smooth(48,64,range))
 }
 return height
}

export function wilds({scene,village,s,low,weather}){
 const w=s.wilds,seed=w.seed,height=landscape(village,seed)
 const cells=new Map(),paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const water=new T.MeshStandardMaterial({color:0x42c5ca,roughness:.18})
 const amber=new T.Color(0xdac394),sky=new T.Color(0xb4e3e3)
 const forms={box:new T.BoxGeometry(),stone:new T.DodecahedronGeometry(1),cone:new T.ConeGeometry(1,1,7),crystal:new T.OctahedronGeometry()}
 const temp=new T.Object3D()
 function load(i,j){
  const cell=generateChunk(i,j,seed,weather)
  const {cx,cz,region,sites,foes}=cell,group=new T.Group()
  cell.group=group;cell.walls=[]
  scene.add(group)
  let k=0
  const rand=()=>hash(i,j,seed+(++k)*53)
  if(max(abs(i),abs(j))>=2){
   const geo=new T.PlaneGeometry(32,32,low?20:32,low?20:32).rotateX(-PI/2).translate(cx,0,cz)
   const pos=geo.attributes.position,colors=[]
   for(let n=0;n<pos.count;n++){
    const x=pos.getX(n),z=pos.getZ(n),y=height(x,z)
    pos.setY(n,y)
    const col=new T.Color(biomeAt(x,z,seed).ground)
    col.lerp(amber,1-smooth(1.2,2.4,road(x,z))).lerp(sky,1-smooth(1,2.4,y))
    col.multiplyScalar(.81+.2*hash(x*10,z*10,seed)+.12*sin(.35*x+.22*z))
    colors.push(col.r,col.g,col.b)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
   const ground=new T.Mesh(geo,paint);group.add(ground);ground.receiveShadow=true
   if((i-1)%3===0&&(j+1)%3===0){
    const lake=new T.Mesh(new T.CircleGeometry(8,28).rotateX(-PI/2),water)
    lake.position.set(cx-6,1.3,cz+7);group.add(lake)
   }
  }
  // Bake each cell's static trees, masonry and rocks into one draw call.
  const xyz=[],normal=[],rgb=[],v=new T.Vector3(),nm=new T.Matrix3()
  function place(shape,c,x,y,z,a,b,d,tilt=0,turn=0){
   const {attributes,index}=forms[shape],col=new T.Color(c)
   temp.position.set(x,y,z);temp.rotation.set(0,turn,tilt);temp.scale.set(a,b,d)
   temp.updateMatrix();nm.getNormalMatrix(temp.matrix)
   for(let n=0;n<(index?.count??attributes.position.count);n++){
    const p=index?index.getX(n):n
    v.fromBufferAttribute(attributes.position,p).applyMatrix4(temp.matrix).toArray(xyz,xyz.length)
    v.fromBufferAttribute(attributes.normal,p).applyMatrix3(nm).toArray(normal,normal.length)
    rgb.push(col.r,col.g,col.b)
   }
  }
  if(max(abs(i),abs(j))===2&&min(abs(i),abs(j))<2){
   const alongX=abs(j)===2
   for(let n=-16;n<16;n++){
    const x=alongX?cx+n:Math.sign(i)*48,z=alongX?Math.sign(j)*48:cz+n
    const a=height(x,z),b=height(x+(alongX?1:0),z+(alongX?0:1))
    const col=new T.Color(biomeAt(x,z,seed).ground)
    for(const [u,h] of [[0,a],[1,b],[1,b-2],[0,a],[1,b-2],[0,a-2]]){
     xyz.push(x+(alongX?u:0),h,z+(alongX?0:u))
     normal.push(0,1,0);rgb.push(col.r,col.g,col.b)
    }
   }
  }
  if(max(abs(i),abs(j))>=2){
   for(let n=0;n<22;n++){
    const x=cx+rand()*28-14,z=cz+rand()*28-14,r=.6+rand()*.95
    if(road(x,z)<3||pond(x,z)<8||hypot(x-72,z-10)<10||[...sites,...foes,...fixed].some(p=>hypot(x-p.x,z-p.z)<3.7))continue
    const y=height(x,z),c=region.accent
    if(n%4===0){
     place('stone',0x7a777b,x,y,z,r,.71*r,r,.3,n)
    }else if(region.shape==='pine'){
     place('box',0x664334,x,y+r,z,.38,3*r,.38)
     for(let q=0;q<3;q++)place('cone',q===2&&region.id==='frost'?0xe0f3ff:c,x,y+(2+q*1.52)*r,z,(2-q*.38)*r,3.8*r,(2-q*.38)*r)
    }else if(region.shape==='oak'){
     place('box',0x644335,x,y+1.6*r,z,.5,4*r,.5)
     place('stone',c,x,y+3.45*r,z,2*r,1.52*r,1.9*r,0,n)
     place('stone',new T.Color(c).multiplyScalar(1.6),x+.5,y+4.4*r,z,1.55*r,1.15*r,1.37*r,.25,n)
    }else if(region.shape==='spire'){
     for(let q=-1;q<=1;q++)place('crystal',q?c:region.ground,x+q*.61,y+1.3*r,z,.84*r,(q?2.54:4.7)*r,.95*r,-q*.4,n)
    }else{
     for(let q of [-1,1])place('box',c,x+q,y+1.25*r,z,.8,4.7*r,.8)
     place('box',0x504757,x,y+3.6*r,z,3.6,.64,1.12)
    }
    cell.walls.push({x,z,r:region.shape==='ruin'?1.5:n%4===0?.7*r:.44})
   }
   for(let n=0;n<(low?46:135);n++){
    const x=cx+rand()*32-16,z=cz+rand()*32-16
    if(road(x,z)>1.85&&pond(x,z)>8)place('cone',n%5?region.accent:0xffe6ad,x,height(x,z)+.08,z,.13,.35+rand()*.49,.14,.29,n)
   }
  }
  if(i===2&&j===0){
   for(let n=0;n<24;n++){
    const a=PI*n/12,x=72+cos(a)*8,z=10+sin(a)*8
    if(abs(sin(a))<.32)continue
    const y=height(x,z),h=n%3?.48:2.6
    place('box',0x787581,x,y+h*.5-.25,z,.86,h+.63,.77,0,-a)
    place('box',0xe9c788,x,y+h,z,.96,.16,.9,0,-a)
    if(h>1)place('crystal',0x5cead2,x,y+h+.6,z,.26,.62,.26)
   }
  }
  for(const p of sites){
   const {x,z,loot,id}=p,y=height(x,z)
   if(w.collected.includes(id))continue
   if(id==='gate'||id==='portal'){
    const portal=id==='portal'
    for(let d of [-1,1]){
     const a=portal?x:x+3,b=z+3.45*d
     place('box',0x413865,a,y+3,b,1.6,8,1.63)
     for(let n=0;n<4;n++)place('box',0xe6ba72,a,y+n*2,b,1.92,.17,1.92)
     place('crystal',0x52e6f4,a,y+8,b,1,2,1)
    }
    place('box',0x726392,portal?x:x+3,y+6,z,1.42,1.15,6.32)
    place('crystal',0xffda73,portal?x:x+3,y+5,z,.85,1.52,.83)
    continue
   }
   if(loot==='camp'){
    for(let k=0;k<8;k++)place('stone',0x665f58,x+cos(k*.785),y+.08,z+sin(k*.785),.48,.29,.45)
    place('cone',0xff691f,x,y+.55,z,.7,1.62,.7)
    place('cone',0xffde4a,x,y+.39,z,.82,1,.82,.39)
    continue
   }
   const item=new T.Group();item.position.set(x,y,z);group.add(item)
   const part=(type,col,a,b,d,l,m,n,tilt=0)=>{
    const mesh=new T.Mesh(forms[type],new T.MeshLambertMaterial({color:col,emissive:col,emissiveIntensity:.23}))
    mesh.position.set(a,b,d);mesh.scale.set(l,m,n);mesh.rotation.z=tilt;item.add(mesh)
   }
   if(loot==='chest'){
    part('box',0x793d47,0,.53,0,1.63,1.02,1.12)
    for(let d of [-1,1])part('box',0xf3b84e,d*.55,.53,0,.16,1.14,1.17)
    part('box',0xffce73,0,.67,0,1.67,.08,1.16)
    part('crystal',0x54f3dc,0,.59,.62,.2,.26,.12)
   }else{
    for(let d=-1;d<=1;d++)part('crystal',loot==='herb'?0x49bd5c:region.accent,d*.38,.41,0,.31,d?.69:1,.3,-d*.49)
    part('crystal',0xffdf74,0,1.83,0,.17,.33,.17)
   }
   cell.items??=[];cell.items.push({item,id})
  }
  if(xyz.length){
   const geo=new T.BufferGeometry()
   for(const [name,data] of Object.entries({position:xyz,normal,color:rgb}))geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
   const props=new T.Mesh(geo,paint);props.castShadow=!low;props.receiveShadow=true;group.add(props)
  }
  return cell
 }
 const veil=new T.Mesh(new T.PlaneGeometry(240,58).rotateY(-PI/2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:{value:0},strength:{value:1}},
  vertexShader:'varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',
  fragmentShader:`varying vec3 world;uniform float clock,strength;void main(){
    float ripple=sin(world.z*1.6+clock*.7)+sin(world.z*.61-clock*.9);
    float threads=pow(.5+.5*cos(ripple*3.+world.y*.9-clock*2.),7.);
    gl_FragColor=vec4(.22+threads*.51,.46+threads*.48,1.,strength*(.18+threads*.5));
  }`
 }))
 veil.position.set(98,13,10);scene.add(veil)
 let last='',foes=[],spots=[],walls=[],strength=w.open?0:1
 function stream(player){
  const u=round(player.x/32),v=round(player.z/32),key=u+','+v+','+w.open
  if(last===key)return false
  last=key
  const radius=low?2:3
  for(const [id,cell] of cells){
   if(max(abs(cell.cx/32-u),abs(cell.cz/32-v))<=radius)continue
   cell.group.removeFromParent()
   cell.group.traverse(o=>{
    if(o.geometry&&!Object.values(forms).includes(o.geometry))o.geometry.dispose()
    if(o.material&&o.material!==paint&&o.material!==water)o.material.dispose()
   })
   cells.delete(id)
  }
  spots=[];foes=[];walls=[]
  for(let i=u-radius;i<=u+radius;i++)for(let j=v-radius;j<=v+radius;j++){
   const id=i+','+j
   if(!cells.has(id))cells.set(id,load(i,j))
   const cell=cells.get(id)
   spots.push(...cell.sites)
   if(max(abs(i-u),abs(j-v))<=1){
    foes.push(...cell.foes.filter(p=>w.open||p.x<98))
    walls.push(...cell.walls)
   }
  }
  return true
 }
 function inside(x,z){
  if(x>=97.6&&!w.open)return false
  if(max(abs(x),abs(z))<=48)return village.inside(x,z)
  return pond(x,z)>6.35&&!walls.some(p=>abs(x-p.x)<p.r+.22&&abs(z-p.z)<p.r+.22)
 }
 function update(t,dt,player){
  village.update(t,dt,player)
  if(w.open)strength=max(0,strength-dt*.72)
  veil.visible=strength>0
  if(veil.visible){
   veil.position.z=player.z
   veil.material.uniforms.clock.value=t
   veil.material.uniforms.strength.value=strength
   veil.position.y=13+(1-strength)*34
  }
  for(const cell of cells.values())for(const {item,id} of cell.items??[]){
   item.visible=!w.collected.includes(id)
   if(item.children.length===4)item.children[3].position.y=1.83+.18*sin(2*t)
  }
 }
 return {height,inside,update,stream,get sites(){return spots},get foes(){return foes}}
}
