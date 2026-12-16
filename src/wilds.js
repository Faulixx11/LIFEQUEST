import {avenue,promenade} from './promenade.js'
import {makeRegionalAsset} from './art-assets/regional-kit.js'
// Fixed geographic landmarks amid repeatable 32 m cells. All random choices are
// local to a coordinate so unloading, graphics quality and travel order are safe.
import * as T from 'three'
import {atlasWater} from './world-atmosphere.js'
import {atlasSoil,paintTrail,foliagePalette,meadow,meadowMaterial,wildForms,tree,skyIsle} from './wild-scenery.js'
import {terrainGeometry} from './world-terrain.js'
import {extraBiomes,atlasBiome,regionAnchors,roadDistance as road,pondDistance as pond,waterBlend,waterLevel,pointInCell,chunkOrder,spatialHash as hash} from './world-atlas.js'
import {chapterHubs,chapterHubAt,chapterWorldPoint,chapterLocalPoint,hubSurface,hubReserved,hubStructuresInChunk,drawHubStructure} from './world-hubs.js'
export {regionAnchors} from './world-atlas.js'
export {chapterHubs,chapterHubAt,chapterWorldPoint,chapterLocalPoint} from './world-hubs.js'
const {abs,sin,cos,min,max,hypot,floor,round,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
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
 ['astral','Astral Realm',0x755895,0xf5b5f8,'ruin','star','ray',1.58,11],
 ...extraBiomes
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
 if(max(abs(x),abs(z))>=192)return atlasBiome(x,z,seed,biomes)
 const i=1+floor(hash(round(x/96),round(z/96),seed)*9)
 return biomes[i>=2?i+1:i]
}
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
 const sites=[],foes=[],landmarks=[]
 const outer=max(abs(i),abs(j))>=6
 const dry=(x,z)=>outerHeight(x,z,seed)>waterLevel+.35&&pond(x,z)>6.35
 // A dry spawn is not enough: reject disconnected shoals and islands. Check
 // direct corridors to the nearest north/south and east/west road centre.
 const access=(x,z)=>{
  const targets=[[96*round(x/96),z],[x,10+96*round((z-10)/96)]]
  return targets.some(([a,b])=>{
   const n=max(1,Math.ceil(hypot(a-x,b-z)/2))
   for(let k=1;k<=n;k++)if(!dry(mix(x,a,k/n),mix(z,b,k/n)))return false
   return true
  })
 }
 const safe=(x,z,avoid=[],gap=3)=>pointInCell(cx,cz,x,z,(a,b)=>dry(a,b)&&!hubReserved(a,b)&&avoid.every(p=>hypot(a-p.x,b-p.z)>gap)&&access(a,b))
 if(max(abs(i),abs(j))>=2&&!(i===2&&j===1)&&!(j===0&&i>=2&&i<=4)){
  const x=cx+round(roll()*16-8),z=cz+round(roll()*14-7)
  const r=roll(),loot=r<.12?'chest':r<.21?'camp':r<.61?region.loot:['ore','herb','stone','water'][floor(roll()*4)]
  // Preserve legacy cell IDs and the entire inner route. Relocate unsafe outer finds.
  if(pond(x,z)>10){
   const p=outer?safe(x,z):{x,z}
   if(p)sites.push({...p,loot,id:i+','+j,label:loot==='chest'?'Verborgene Truhe':loot==='camp'?'Am Feuer rasten':'Fundstück sammeln'})
  }
  const type=weather==='Regen'&&roll()<.5?'crab':weather==='Schnee'&&roll()<.5?'owl':roll()<.72?region.foe:'wisp'
  if(pond(cx-9,cz+8)>10){
   const p=outer?safe(cx-9,cz+8,sites,5):{x:cx-9,z:cz+8}
   if(p&&!chapterHubAt(p.x,p.z,32))foes.push({...p,type,scale:region.scale})
  }
 }
 if(i===2&&j===0)foes.push({x:72,z:10,type:'mini',scale:1})
 for(const spot of fixed)if(round(spot.x/32)===i&&round(spot.z/32)===j)sites.push(spot)
 if(outer){
  const roll2=n=>hash(i,j,seed^Math.imul(n,0x45d9f3b))
  const id='atlas:v1:'+i+','+j
  const nearby=[...sites]
  const hub=chapterHubs.find(a=>round(a.x/32)===i&&round(a.z/32)===j)
  // The authored chapter hub replaces the generic architecture, but keeps
  // its legacy camp ID; chapter interactions are not generated loot.
  if(hub){
   const landmark={x:hub.x,z:hub.z,kind:'settlement',label:hub.name+' · '+hub.label,compact:true,authored:true,id:id+':landmark'}
   landmarks.push(landmark)
   const site={x:hub.x,z:hub.z,id:landmark.id,label:landmark.label+' · Rasten',loot:'camp'}
   sites.push(site);nearby.push(site)
  }else if(roll2(31)<.42){
   const kind=['ruin','grotto','settlement','vista'][floor(roll2(32)*4)]
   const anchor={x:cx,z:cz}
   const p=pointInCell(cx,cz,anchor.x,anchor.z,(x,z)=>{
    if(abs(x-cx)>8||abs(z-cz)>8||road(x,z)<2.5||chapterHubAt(x,z,38))return false
    if(nearby.some(q=>hypot(x-q.x,z-q.z)<8)||!dry(x,z)||!access(x,z))return false
    // Keep the entire footprint off the continuous road, not just its centre.
    if(landmarkWalls(kind).some(([dx,dz,r])=>road(x+dx,z+dz)<r+2.6))return false
    const y=outerHeight(x,z,seed)
    return [[0,0],[-5,-4],[5,-4],[0,-6],[-4,3],[4,3]].every(([dx,dz])=>
     dry(x+dx,z+dz)&&abs(outerHeight(x+dx,z+dz,seed)-y)<3.1)
   })
   const location=p
   if(location){
    const label={
     ruin:'Verlorener Runenhof',grotto:'Verborgene Felsgrotte',settlement:'Wandererstation',vista:'Sternenwarte'
    }[kind]
    const landmark={...location,kind,label,compact:!p,id:id+':landmark'}
    landmarks.push(landmark)
    const site={...location,id:landmark.id,label:label+' · '+(kind==='settlement'?'Rasten':'Entdecken'),loot:kind==='settlement'?'camp':'chest'}
    sites.push(site);nearby.push(site)
   }
  }
  for(let n=0;n<2;n++){
   const p=pointInCell(cx,cz,cx+round(roll2(10+n*2)*22-11),cz+round(roll2(11+n*2)*22-11),(x,z)=>
    dry(x,z)&&!hubReserved(x,z)&&nearby.every(q=>hypot(x-q.x,z-q.z)>5)&&landmarks.every(q=>hypot(x-q.x,z-q.z)>8)&&access(x,z))
   if(p){
    const loot=n===0?region.loot:['wood','stone','ore','herb','water'][floor(roll2(19)*5)]
    const site={...p,id:id+':resource:'+n,loot,label:'Vorkommen · '+region.name}
    sites.push(site);nearby.push(site)
   }
  }
  for(let n=foes.length-1;n>=0;n--)if(sites.some(p=>hypot(foes[n].x-p.x,foes[n].z-p.z)<4)||landmarks.some(p=>hypot(foes[n].x-p.x,foes[n].z-p.z)<10))foes.splice(n,1)
 }
 return {cx,cz,region,sites,foes,landmarks}
}

// The height function is shared by movement, drawing and telegraphed attacks.
// Blend the outermost village samples into smooth hills along all four seams.
function outerHeight(x,z,seed){
 function noise(x,z){
  const u=floor(x),v=floor(z),a=smooth(0,1,x-u),b=smooth(0,1,z-v)
  return mix(mix(hash(u,v,seed),hash(u+1,v,seed),a),mix(hash(u,v+1,seed),hash(u+1,v+1,seed),a),b)
 }
 const u=floor(x/96)*96,v=floor(z/96)*96
  const relief=(a,b)=>biomeAt(a,b,seed).relief
  const t=smooth(0,96,x-u)
  const ridge=mix(mix(relief(u,v),relief(u+96,v),t),mix(relief(u,v+96),relief(u+96,v+96),t),smooth(0,96,z-v))
 const peak=regionAnchors.peak
 const mountain=1-smooth(35,145,hypot(x-peak.x,z-peak.z))
 const hills=2+ridge*noise(x/26,z/26)+1.4*noise(x/9,z/9)+mountain*18
 const path=min(road(x,z),hypot(x-72,z-10)-6)
 const y=mix(5.5+mountain*13,hills,smooth(2,15,path))
 return hubSurface(x,z,mix(.7,y,waterBlend(x,z,seed)))
}
export function landscape(village,seed){
 return (x,z)=>{
  const range=max(abs(x),abs(z))
  if(range<=48)return village.height(x,z)
  const y=outerHeight(x,z,seed)
  if(range>=64)return y
  return mix(village.height(x,z),y,smooth(48,64,range))
 }
}

// Collision and drawing share the same layout, even before streaming starts.
function propLayout(cell,seed){
 const {cx,cz,region,sites,foes,landmarks}=cell
 const i=round(cx/32),j=round(cz/32),props=[],walls=[]
 let k=0
 const rand=()=>hash(i,j,seed+(++k)*53)
 if(max(abs(i),abs(j))<2)return {props,walls}
 for(let n=0;n<22;n++){
  const x=cx+rand()*28-14,z=cz+rand()*28-14,r=.6+rand()*.95
  if(road(x,z)<3||pond(x,z)<8||outerHeight(x,z,seed)<waterLevel+.35||hypot(x-72,z-10)<10||chapterHubAt(x,z,32)||
   [...sites,...foes,...fixed].some(p=>hypot(x-p.x,z-p.z)<3.7)||
   landmarks.some(p=>hypot(x-p.x,z-p.z)<9))continue
  props.push({x,z,r,n})
  walls.push({x,z,r:n%4===0?.7*r:region.shape==='ruin'?1.5:region.shape==='basalt'?.95*r:region.shape==='heath'?.8*r:.44})
 }
 for(const p of avenue(i,j))walls.push({x:p.x,z:p.z,r:p.r})
 for(const p of hubStructuresInChunk(i,j))walls.push({x:p.x,z:p.z,r:p.r})
 for(const p of landmarks){
  if(p.compact)continue
  for(const [dx,dz,r] of landmarkWalls(p.kind))walls.push({x:p.x+dx,z:p.z+dz,r})
 }
 return {props,walls}
}
function landmarkWalls(kind){
 return kind==='settlement'?[[-4,-3,1.65],[4,-3,1.65]]:
  kind==='grotto'?[[-2.65,-2.5,1.55],[2.65,-2.5,1.55],[0,-5,2]]:
  kind==='ruin'?[[-2.5,-2,.68],[2.5,-2,.68],[-3.4,-5,.9],[3.4,-5,.9]]:
  [[0,-3,.9]]
}
export function chunkCollision(i,j,seed=baseSeed,weather='Sonne'){
 const cell=generateChunk(i,j,seed,weather)
 return propLayout(cell,seed).walls
}


export function wilds({scene,village,s,low,weather,snow=false,autumn=false}){
 const w=s.wilds,seed=w.seed,height=landscape(village,seed)
 const cells=new Map(),terrainEdges=new Map(),paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const waterFx=atlasWater(low),water=waterFx.material
 const soil=atlasSoil(),clock={value:0},leaves=meadowMaterial(clock)
 const sky=new T.Color(0xb4e3e3)
 const winterTint=new T.Color(0xdbeaf0),autumnTint=new T.Color(0xb89c62)
 const forms={...wildForms(low),box:new T.BoxGeometry(),stone:new T.DodecahedronGeometry(1),cone:new T.ConeGeometry(1,1,7),crystal:new T.OctahedronGeometry()}
 const temp=new T.Object3D()
 function terrainColor(x,z,y){
  const vertexBiome=biomeAt(x,z,seed),col=new T.Color(vertexBiome.ground)
  // Blend nearby palettes across district boundaries; shared seam vertices
  // sample the same world coordinates regardless of the owning cell.
  if(max(abs(x),abs(z))>=176){
   col.lerp(new T.Color(biomeAt(x-5,z-5,seed).ground),.18)
   col.lerp(new T.Color(biomeAt(x+5,z+5,seed).ground),.18)
  }
  if(snow&&!['sun','dunes','dragon','coast'].includes(vertexBiome.id))col.lerp(winterTint,.25)
  else if(autumn&&['oak','redwood','willow','heath'].includes(vertexBiome.shape))col.lerp(autumnTint,.18)
  const hub=chapterHubAt(x,z,36)
  if(hub){
   const garden=hub.id==='eldoria'?0x68b37f:hub.id==='peak'?0xc1dbef:0x91ce72
   col.lerp(new T.Color(garden),.86*(1-smooth(18,36,hypot(x-hub.x,z-hub.z))))
  }
  col.lerp(sky,1-smooth(1,2.4,y))
  col.multiplyScalar(.81+.2*hash(x*10,z*10,seed)+.12*sin(.35*x+.22*z))
  return col
 }
 function nearTerrain(i,j,d){
  // Keep the historical village seam and every gameplay-neighbour chunk at full resolution.
  return d<=1||max(abs(i),abs(j))===2
 }
 function setTerrain(cell,near){
  if(cell.terrain?.geometry.userData.terrain.near===near)return false
  const {cx,cz,group}=cell
  const geo=terrainGeometry({cx,cz,low,near,height,color:terrainColor,edgeCache:terrainEdges})
  paintTrail(geo,cell)
  if(cell.meadow){
   cell.meadow.removeFromParent();cell.meadow.geometry.dispose();cell.meadow=null
  }
  if(near){
   const grass=meadow(geo,cell,seed,low,cell.palette)
   if(grass){
    const patch=new T.Mesh(grass,leaves)
    patch.name='atlas-meadow:'+cx/32+','+cz/32
    patch.receiveShadow=true;group.add(patch);cell.meadow=patch
   }
  }
  if(cell.terrain){
   const old=cell.terrain.geometry
   cell.terrain.geometry=geo;old.dispose()
  }else{
   const ground=new T.Mesh(geo,soil)
   ground.name='atlas-terrain:'+cx/32+','+cz/32
   ground.receiveShadow=true;group.add(ground);cell.terrain=ground
  }
  // Match water visibility to the current rendered surface, not the LOD of
  // a neighbouring chunk. Material is shared; only private geometry is replaced.
  const pos=geo.attributes.position
  let wet=false
  for(let n=0;n<pos.count&&!wet;n++)wet=pos.getY(n)<waterLevel
  if(wet&&!cell.lake){
   const lake=new T.Mesh(new T.PlaneGeometry(32,32).rotateX(-PI/2),water)
   lake.position.set(cx,waterLevel,cz);group.add(lake);cell.lake=lake
  }else if(!wet&&cell.lake){
   cell.lake.removeFromParent();cell.lake.geometry.dispose();cell.lake=null
  }
  return true
 }
 function load(i,j,near){
  const cell=generateChunk(i,j,seed,weather)
  const {cx,cz,region,sites,foes}=cell,group=new T.Group()
  const layout=propLayout(cell,seed)
  cell.group=group;cell.walls=layout.walls
  scene.add(group)
  const hub=chapterHubAt(cx,cz,42)
  cell.hub=hub
  cell.palette=foliagePalette(hub?.id==='eldoria'?{id:'blossom',shape:'willow'}:region,snow,autumn)
  if(max(abs(i),abs(j))>=2)setTerrain(cell,near)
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
    const tint=attributes.color
    if(tint)rgb.push(col.r*tint.getX(p),col.g*tint.getY(p),col.b*tint.getZ(p))
    else rgb.push(col.r,col.g,col.b)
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
   const pal=cell.palette
   for(const {x,z,r,n} of layout.props){
    const y=height(x,z),c=region.accent
    if(n%4===0){
     const stone=region.id==='peak'||region.id==='frost'?0x7195ac:0x686075
     place('stone',stone,x,y,z,r,.79*r,r,.3,n)
     place('crown',pal[2],x-.12*r,y+.45*r,z,.96*r,.38*r,.95*r,.29,n)
     place('crown',stone,x+.66*r,y,z+.45*r,.76*r,.5*r,.58*r,.17,n)
    }else if(['oak','willow','pine','redwood','palm'].includes(region.shape)){
     tree(place,region.shape,pal,x,y,z,r,n+x,low)
    }else if(region.shape==='cactus'){
     place('basalt',pal[1],x,y+1.24*r,z,.36*r,2.74*r,.36*r)
     place('crown',pal[2],x,y+2.55*r,z,.34*r,.33*r,.35*r)
     for(const q of [-1,1]){
      const top=y+(1.6+.32*q)*r,px=x+q*.74*r
      place('basalt',pal[1],x+q*.36*r,top-.44*r,z,.22*r,.86*r,.22*r,-q*1.25)
      place('basalt',c,px,top,z,.22*r,.89*r,.22*r)
      place('crown',pal[3],px,top+.51*r,z,.22*r,.19*r,.22*r)
     }
    }else if(region.shape==='basalt'){
     for(let q=-1;q<=1;q++){
      const h=r*(q?2.54+sin(n+q):5.3+1.6*cos(n))
      place('basalt',pal[q+1],x+q*.69*r,y+h*.5-.3,z,.72*r,h+.74,.74*r,0,n)
      place('basalt',pal[3],x+q*.69*r,y+h-.23,z,.67*r,.18,.69*r,0,n)
     }
    }else if(region.shape==='heath'){
     place('crown',pal[0],x,y+.39*r,z,1.35*r,.7*r,1.36*r)
     for(let q=0;q<7;q++){
      const a=q*2.4+n
      place('crown',pal[1+q%3],x+.71*r*cos(a),y+.79*r,z+.61*r*sin(a),.44*r,.95*r,.39*r,-.63,-a)
     }
    }else if(region.shape==='spire'){
     place('crown',pal[0],x,y,z,1.3*r,1.26*r,1.44*r)
     for(let q=0;q<5;q++){
      const a=n+q*2.4,d=q?.8*r:0,h=r*(q?1.95+.62*sin(a):4.58+.79*cos(n))
      place('crystal',q?pal[q%3+1]:c,x+cos(a)*d,y+h*.45,z+sin(a)*d,.69*r,h,.8*r,q?-.49:.1,-a)
     }
    }else{
     for(let q of [-1,1]){
      place('basalt',c,x+q,y+1.25*r,z,.58,4.7*r,.58,0,n)
      for(let f of [.28,3.24])place('box',pal[0],x+q,y+f*r,z,1.21,.34,1.21)
     }
     place('box',0x504757,x,y+3.6*r,z,3.6,.64,1.12)
     place('box',pal[2],x,y+3.6*r+.36,z,3.85,.13,1.24)
     place('crystal',pal[3],x,y+3.6*r,z,.52,.86,.81)
     place('crown',pal[1],x+.87,y+3.6*r+.49,z,1.12,.52,.85,.27,n)
    }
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
  const avenueProps=avenue(i,j)
  for(const p of avenueProps){
   if(p.kind!=='tree')continue
   const {x,z,h}=p,shape=h.id==='peak'?'pine':h.id==='coast'?'palm':'oak'
   const pal=foliagePalette({shape,id:h.id==='eldoria'?'blossom':h.id},false,false)
   tree(place,shape,pal,x,height(x,z),z,1+.18*sin(193*x+z),z+x,low)
  }
  // Use blossoms instead of the tiny verge cones. Banners and lamp
  // roofs keep their authored outlines and positions.
  function plantAvenue(shape,tint,x,y,z,width,h,d,tilt,turn){
   if(shape!=='cone'||width>.2)return place(shape,tint,x,y,z,width,h,d,tilt,turn)
   place('crown',0x2d8363,x,y-.03,z,.27,.25,.23,tilt)
   const top=y+.11+h*.34
   place('crown',tint,x,top,z,.18,.13,.17,tilt)
   place('crystal',0xffd457,x,top+.11,z,.067,.067,.067)
  }
  promenade(plantAvenue,height,avenueProps.filter(p=>p.kind==='lamp'),i,j,low)
  for(const h of chapterHubs)if(round(h.x/32)===i&&round((h.z-39)/32)===j)skyIsle(place,h)
  // Authored buildings are batched into their own world chunk, not a separate scene.
  for(const p of hubStructuresInChunk(i,j))drawHubStructure(place,height,p,p.hub,low)
  // Landmark meshes stay after the associated discovery reward is collected.
  for(const p of cell.landmarks){
   const {x,z,kind,compact}=p,y=height(x,z),c=region.accent
   const stone=0x777483,trim=0xe0c797
   if(p.authored)continue
   if(compact){
    for(const d of [-1,1]){
     const px=x+d*2
     if(height(px,z)>waterLevel+.3)place('crystal',c,px,height(px,z)+.8,z,.3,1.6,.3)
    }
    continue
   }
   if(kind==='settlement'){
    const style=['peak','glacier','frost'].includes(region.id)?'peak':
     ['ruins','astral','crystal'].includes(region.id)?'eldoria':region.id==='coast'?'coast':'green'
    const cabin=makeRegionalAsset('house',style,{low})
    // Shrink the regional house uniformly into the existing camp footprint.
    const scale=1.65/cabin.radius
    for(const d of [-1,1]){
     const px=x+d*4,pz=z-3,py=height(px,pz)
     const base=min(py,...[-1.4,1.4].flatMap(a=>[-1.3,1.3].map(b=>height(px+a,pz+b))))
     place('box',stone,px,(py+base)*.5-.06,pz,2.92,py-base+.16,2.67)
     for(const a of cabin.parts)place(a.shape,a.color,px+a.x*scale,py+a.y*scale,pz+a.z*scale,
      a.w*scale,a.h*scale,a.d*scale,a.tilt,a.turn)
    }
   }else if(kind==='grotto'){
    // A sheltered walk-in rock alcove rather than a separate dungeon.
    for(const d of [-1,1]){
     const px=x+d*2.65,pz=z-2.5,py=height(px,pz)
     place('stone',stone,px,py+1.8,pz,1.9,2.8,2.5,.2*d)
     place('crystal',c,px-d*.5,py+1.2,pz+1,.4,1.8,.4)
    }
    const back=height(x,z-5)
    place('stone',stone,x,back+1.5,z-5,2.5,2.6,1.7)
    place('stone',stone,x,max(y,back)+4.3,z-3.1,3.7,.95,2.8)
   }else if(kind==='ruin'){
    for(const d of [-1,1]){
     const px=x+d*2.5,pz=z-2,py=height(px,pz)
     place('box',stone,px,py+1.8,pz,1.15,3.6,1.15)
     place('box',trim,px,py+3.65,pz,1.5,.3,1.5)
     place('stone',stone,x+d*3.4,height(x+d*3.4,z-5)+.6,z-5,1.2,1.2,1.2)
    }
    place('box',stone,x,y+4.4,z-2,6,.68,1.15)
    place('crystal',c,x,y+5,z-2,.35,.9,.35)
   }else{
    const py=height(x,z-3)
    place('box',stone,x,py+.45,z-3,1.8,.9,1.8)
    place('crystal',c,x,py+2.65,z-3,.86,2.21,.86)
    for(let n=0;n<18;n++){
     const a=PI*n/9
     place('box',n%3?trim:stone,x+1.65*cos(a),py+2.65+1.65*sin(a),z-3,.21,.56,.45,a)
     if(n%3===0)place('crystal',0x8debe1,x+1.95*cos(a),py+2.65+1.95*sin(a),z-3,.23,.44,.2,a-PI/2)
    }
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
 let last='',foes=[],spots=[],strength=w.open?0:1
 const radius=low?2:3,budget=low?2:3,collisionCache=new Map()
 let order=[],pending=0,lastLoaded=0,lastLoadMs=0,maxChunkMs=0,lastLodChanges=0,lastLodMs=0
 function stream(player){
  const u=round(player.x/32),v=round(player.z/32),key=u+','+v+','+w.open
  let changed=last!==key
  lastLoaded=0;lastLoadMs=0;lastLodChanges=0;lastLodMs=0
  if(changed){
   last=key
   order=chunkOrder(u,v,radius)
   for(const [id,cell] of cells){
    if(max(abs(cell.cx/32-u),abs(cell.cz/32-v))<=radius)continue
    cell.group.removeFromParent()
    cell.group.traverse(o=>{
     if(o.geometry&&!Object.values(forms).includes(o.geometry))o.geometry.dispose()
     if(o.material&&o.material!==paint&&o.material!==water&&o.material!==soil&&o.material!==leaves)o.material.dispose()
    })
    cells.delete(id)
   }
  }
  // Synchronous gameplay neighbourhood; visual prefetch is spread over frames.
  let extra=0
  for(const p of order){
   const near=nearTerrain(p.i,p.j,p.d),resident=cells.get(p.id)
   if(resident){
    // Promote gameplay neighbours immediately. Spread cosmetic downgrades
    // across frames using the same budget as new peripheral chunks.
    if(resident.terrain&&resident.terrain.geometry.userData.terrain.near!==near&&(near||extra<budget)){
     if(!near)extra++
     const start=performance.now()
     setTerrain(resident,near);lastLodChanges++;lastLodMs+=performance.now()-start
     changed=true
    }
    continue
   }
   if(p.d>1&&extra>=budget)continue
   if(p.d>1)extra++
   const start=performance.now()
   cells.set(p.id,load(p.i,p.j,near));lastLoaded++;changed=true
   const ms=performance.now()-start
   lastLoadMs+=ms;maxChunkMs=max(maxChunkMs,ms)
  }
  pending=order.length-cells.size
  if(!changed)return false
  spots=[];foes=[]
  for(const p of order){
   const cell=cells.get(p.id)
   if(!cell)continue
   spots.push(...cell.sites)
   if(p.d<=1)foes.push(...cell.foes.filter(q=>w.open||q.x<98))
  }
  return true
 }
 function collision(i,j){
  const id=i+','+j
  if(cells.has(id))return cells.get(id).walls
  if(!collisionCache.has(id)){
   if(collisionCache.size>=24)collisionCache.delete(collisionCache.keys().next().value)
   collisionCache.set(id,chunkCollision(i,j,seed,weather))
  }
  return collisionCache.get(id)
 }
 function inside(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z)||(x>=97.6&&!w.open))return false
  if(max(abs(x),abs(z))<=48)return village.inside(x,z)
  if((pond(x,z)<=6.35&&!chapterHubAt(x,z,34))||height(x,z)<waterLevel+.15)return false
  const i=round(x/32),j=round(z/32)
  const is=[i],js=[j]
  // Authored footprints may extend farther than procedural prop footprints.
  if(x-i*32>12)is.push(i+1);if(x-i*32< -12)is.push(i-1)
  if(z-j*32>12)js.push(j+1);if(z-j*32< -12)js.push(j-1)
  for(const a of is)for(const b of js)
   if(collision(a,b).some(p=>abs(x-p.x)<p.r+.22&&abs(z-p.z)<p.r+.22))return false
  return true
 }
 // Additive world-only spawn resolver; the field must still check its own
 // village/NPC collision list before accepting a candidate.
 function safeSpawn(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))return null
  if(!w.open)x=min(x,95)
  const local=(a,b)=>inside(a,b)?{x:a,y:height(a,b),z:b}:null
  const exact=local(x,z);if(exact)return exact
  for(const d of [1,2,4,6,9,12,16])for(let n=0;n<16;n++){
   const a=n*PI/8,p=local(x+d*cos(a),z+d*sin(a));if(p)return p
  }
  const targets=[[96*round(x/96),z],[x,10+96*round((z-10)/96)]]
  targets.sort(([a,b],[c,d])=>hypot(a-x,b-z)-hypot(c-x,d-z))
  for(const [a,b] of targets){const p=local(a,b);if(p)return p}
  return null
 }
 function update(t,dt,player){
  village.update(t,dt,player)
  clock.value=t
  waterFx.update(t,village.environment?.day??1)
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
 return {height,inside,safeSpawn,update,stream,chapterHubs,chapterHubAt,chapterWorldPoint,chapterLocalPoint,get sites(){return spots},get foes(){return foes},
  get streaming(){
   let nearTerrain=0,farTerrain=0,terrainTriangles=0,pendingLod=0
   for(const p of order){
    const t=cells.get(p.id)?.terrain?.geometry.userData.terrain
    if(!t)continue
    if(t.near)nearTerrain++;else farTerrain++
    terrainTriangles+=t.triangles
    if(t.near!== (p.d<=1||max(abs(p.i),abs(p.j))===2))pendingLod++
   }
   return {active:cells.size,pending,lastLoaded,lastLoadMs,maxChunkMs,radius,budget,collisionCache:collisionCache.size,
    nearTerrain,farTerrain,terrainTriangles,pendingLod,lastLodChanges,lastLodMs,terrainEdgeCache:terrainEdges.size}
  }}
}
