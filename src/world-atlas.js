// AETHERIA atlas v1. All spatial queries use world coordinates and the save seed.
import {scenicDistance} from './world-trails.js'
const {abs,min,max,floor,sin,cos,hypot}=Math
export const clamp01=v=>max(0,min(1,v))
export const smooth=(a,b,v)=>{const t=clamp01((v-a)/(b-a));return t*t*(3-2*t)}
export function spatialHash(x,z,seed){
 let h=Math.imul(x,0x1f123bb5)^Math.imul(z,0x5491333)^seed
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 return ((h^(h>>>16))>>>0)/4294967296
}

// Permanent anchors on the road network. Each point is the world origin of an authored chapter district.
export const regionAnchors=Object.freeze({
 coast:Object.freeze({x:384,z:10,radius:118}),
 peak:Object.freeze({x:0,z:-374,radius:126}),
 eldoria:Object.freeze({x:576,z:-374,radius:112})
})
export const extraBiomes=[
 ['coast','Silver Coast',0xb7c996,0x318e83,'palm','silver','crab',1.18,7],
 ['peak','Stormpeak',0x8795b8,0xd4eafa,'pine','storm','drake',1.42,37],
 ['redwood','Copperwood',0x926b4b,0x9b472b,'redwood','wood','owl',1.14,12],
 ['marsh','Mistfen',0x647d51,0x42766b,'willow','herb','slime',1.07,4],
 ['dunes','Amber Dunes',0xe8c98c,0x67986b,'cactus','gem','drake',1.24,13],
 ['basalt','Obsidian Reach',0x665a67,0x9f6579,'basalt','ore','golem',1.35,27],
 ['lavender','Violet Heath',0x8c86ab,0xba81d1,'heath','thread','wisp',1.12,8],
 ['karst','Ivory Karst',0xc3b9a1,0x7eaa8e,'basalt','stone','golem',1.28,24],
 ['autumn','Ember Grove',0xb59a54,0xc96b37,'oak','food','hare',1.1,10],
 ['glacier','Glass Glacier',0xb2d0e7,0x75bade,'spire','frost','drake',1.38,29],
 ['blossom','Petalvale',0x8caf79,0xe89caf,'willow','moon','hare',1.12,7],
 ['steppe','Windsteppe',0xb3a46b,0x777e44,'heath','food','owl',1.16,9]
]

// Coordinate warping creates contiguous districts rather than random individual cells.
export function atlasBiome(x,z,seed,biomes){
 for(const [id,a] of Object.entries(regionAnchors)){
  if(hypot(x-a.x,z-a.z)<a.radius+10*sin(x/47)*cos(z/43))return biomes.find(b=>b.id===(id==='eldoria'?'ruins':id))
 }
 const u=floor((x+38*sin(z/113)+24*cos(x/83))/128)
 const v=floor((z+38*cos(x/119)+24*sin(z/89))/128)
 // Greenhaven and Crystal Valley keep their original geography.
 const n=floor(spatialHash(u,v,seed^0x2a19d)*(biomes.length-2))
 return biomes[n===0?1:n+2]
}
export function roadDistance(x,z){
 const grid=min(abs(x-96*Math.round(x/96)-sin(z*.15)),abs(z-10-96*Math.round((z-10)/96)-.8*sin(x*.32)))
 // Terrain, water causeways, path colors and scenery exclusions all use
 // the same route distance; old roads are never removed.
 return scenicDistance(x,z,grid)
}
export function pondDistance(x,z){
 return hypot(x-96*Math.round((x-26)/96)-26,z-96*Math.round((z+25)/96)+25)
}
export const waterLevel=1.3

// Same mask for carving the lake bed, river banks and bay. Roads form dry causeways.
export function waterBlend(x,z,seed){
 const old=smooth(5,11,pondDistance(x,z))
 const outer=smooth(160,224,max(abs(x),abs(z)))
 if(!outer)return old
 const phase=spatialHash(1,2,seed)*Math.PI*2
 const river=smooth(3.2,10,abs(z+194-24*sin(x/93+phase)-9*sin(x/32)))
 const tributary=smooth(2.5,7.5,abs(x+214-19*sin(z/73+phase)))
 const bay=smooth(.74,1.04,hypot((x-474)/118,(z-92)/83))
 const lake=smooth(.72,1.06,hypot((x+315)/52,(z-214)/39))
 const extra=max(min(river,tributary,bay,lake),1-smooth(1.9,5.8,roadDistance(x,z)))
 return min(old,1-outer*(1-extra))
}

export function pointInCell(cx,cz,x,z,ok){
 for(const radius of [0,2,4,6,8,11,15,20]){
  const count=radius?16:1
  for(let n=0;n<count;n++){
   const a=n*Math.PI*2/count
   const px=Math.round(x+radius*cos(a)),pz=Math.round(z+radius*sin(a))
   if(abs(px-cx)<=12&&abs(pz-cz)<=12&&ok(px,pz))return {x:px,z:pz}
  }
 }
 return null
}
export function chunkOrder(u,v,radius){
 const order=[]
 for(let ring=0;ring<=radius;ring++)
  for(let i=u-ring;i<=u+ring;i++)for(let j=v-ring;j<=v+ring;j++)
   if(max(abs(i-u),abs(j-v))===ring)order.push({i,j,d:ring,id:i+','+j})
 return order
}
