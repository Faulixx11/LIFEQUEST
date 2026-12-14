// Authored chapter districts embedded in the streamed atlas. No story state is
// owned here: the field/campaign decides when NPCs and portals can be activated.
import {regionAnchors,smooth} from './world-atlas.js'
import {drawRegionalHubAsset,regionalAssetPalettes} from './art-assets/regional-kit.js'
const {hypot,abs,sin,cos,PI,round}=Math
const make=(kind,x,z,r)=>Object.freeze({kind,x,z,r})
const gates=[make('gate',-3.5,-18,.9),make('gate',3.5,-18,.9)]
const layouts={
 coast:{name:'Silver Coast',label:'Leuchthafen',elevation:5.5,palette:[0xd8c8a9,0xc56a4c,0x56e9da],structures:[
  make('lighthouse',-19,-4,2.1),make('house',-8,11,2),make('house',8,11,2),
  make('house',-10,-12,2),make('house',10,-12,2),make('beacon',19,6,1.3),...gates]},
 peak:{name:'Stormpeak',label:'Wolkenpass',elevation:18.5,palette:[0x777d9f,0xc4dcf0,0xffd48d],structures:[
  make('spire',-18,-11,2.2),make('spire',18,8,2.2),make('house',-8,11,2),make('house',8,11,2),
  make('beacon',10,-13,1.3),make('beacon',-10,-15,1.3),...gates]},
 eldoria:{name:'Eldoria',label:'Stadt der offenen Wege',elevation:9.5,palette:[0xc0c9b9,0x4e8d90,0xf6e3a9],structures:[
  make('archive',-10,-20,2.8),make('archive',10,-20,2.8),make('obelisk',-19,-11,1.9),
  make('obelisk',19,10,1.9),make('house',-8,11,2),make('house',8,11,2),
  make('beacon',18,-12,1.3),...gates]}
}
const common=[[0,0],[0,12],[-2,7],[0,-18],[-14,6],[13,-9],[12,4],[-12,-8]]
const encounters={coast:[[5,-3],[-9,-6],[-3,-14]],peak:[[-6,-4],[7,-5],[-3,-15]],eldoria:[[5,-3],[-9,-6],[-3,-14]]}
export const chapterHubs=Object.freeze(Object.entries(layouts).map(([id,l])=>Object.freeze({
 id,...regionAnchors[id],biome:id==='eldoria'?'ruins':id,name:l.name,label:l.label,elevation:l.elevation,
 palette:Object.freeze(l.palette),structures:Object.freeze(l.structures),
 reserved:Object.freeze([...common,...encounters[id]].map(p=>Object.freeze(p)))
})))
export function chapterWorldPoint(id,x,z){
 const a=regionAnchors[id]
 return a&&Object.hasOwn(layouts,id)&&Number.isFinite(x)&&Number.isFinite(z)?{x:a.x+x,z:a.z+z}:null
}
export function chapterLocalPoint(id,x,z){
 const a=regionAnchors[id]
 return a&&Object.hasOwn(layouts,id)&&Number.isFinite(x)&&Number.isFinite(z)?{x:x-a.x,z:z-a.z}:null
}
export function chapterHubAt(x,z,radius=30){
 return chapterHubs.find(h=>hypot(x-h.x,z-h.z)<=radius)??null
}
export function hubLocalHeight(id,x,z){
 const l=layouts[id]
 return l.elevation+(id==='peak'?-z*.055:id==='eldoria'?sin(x/8)*.16:sin(z/7)*.15)+.09*sin(x*.4)*cos(z*.32)
}
export function hubSurface(x,z,base){
 const h=chapterHubAt(x,z,48)
 if(!h)return base
 const u=x-h.x,v=z-h.z,t=smooth(27,48,hypot(u,v))
 return hubLocalHeight(h.id,u,v)*(1-t)+base*t
}
export function hubReserved(x,z,gap=2.8){
 const h=chapterHubAt(x,z,38)
 if(!h)return false
 const u=x-h.x,v=z-h.z
 return h.reserved.some(([a,b])=>hypot(u-a,v-b)<gap)||
  h.structures.some(p=>abs(u-p.x)<p.r+gap&&abs(v-p.z)<p.r+gap)
}
export function hubStructuresInChunk(i,j){
 return chapterHubs.flatMap(h=>h.structures.map(p=>({...p,x:p.x+h.x,z:p.z+h.z,hub:h})))
  .filter(p=>round(p.x/32)===i&&round(p.z/32)===j)
}
// The same primitive layout is rendered in the continuous atlas and the
// Eldoria legacy fallback. All solid bases have explicit collision footprints.
export function drawHubStructure(place,height,p,h=p.hub,low=false){
 if(drawRegionalHubAsset(place,height,p,h,low))return
 const {x,z,kind}=p,y=height(x,z),[stone,roof,glow]=h.palette
 const box=(c,a,b,d,w,hh,depth,tilt=0,turn=0)=>place('box',c,x+a,y+b,z+d,w,hh,depth,tilt,turn)
 const cone=(c,a,b,d,w,hh,depth=w,turn=0)=>place('cone',c,x+a,y+b,z+d,w,hh,depth,0,turn)
 const crystal=(c,a,b,d,w,hh,depth=w,tilt=0)=>place('crystal',c,x+a,y+b,z+d,w,hh,depth,tilt,0)
 if(kind==='archive'){
  // Twin reading halls flank the road. Four crossed slabs form the
  // octagonal lantern under each roof, using only existing batch shapes.
  const {base,metal,trim}=regionalAssetPalettes.eldoria
  box(base,0,.18,0,5.46,.36,5.46)
  box(stone,0,2.2,-.28,4.76,3.8,4.1)
  box(trim,0,1.59,1.79,1.36,2.48,.21)
  box(metal,0,2.79,1.89,1.66,.19,.28)
  crystal(glow,0,3.36,1.78,.42,.49,.18)
  for(const side of [-1,1]){
   for(const a of [.99,2.13]){
    box(base,side*a,2.24,2.31,.34,3.78,.34)
    if(!low){
     box(metal,side*a,3.89,2.31,.55,.3,.55)
     box(trim,side*a,.59,2.31,.54,.48,.54)
    }
   }
   box(glow,side*1.56,2.24,1.78,.68,2.5,.07)
   for(const d of [-1.51,-.28,.95]){
    box(roof,side*2.39,2.27,d,.1,2.67,.88)
    if(!low)box(glow,side*2.45,2.28,d,.05,2.16,.52)
   }
  }
  box(roof,0,4.25,0,5.47,.45,5.47)
  box(metal,0,4.52,0,5.21,.13,5.21)
  for(let i=0;i<4;i++)box(trim,0,5.14,0,1.45,1.18,3.5,0,i*PI/4)
  if(!low)for(let i=0;i<8;i++){
   const a=i*PI/4
   box(glow,1.76*sin(a),5.14,1.76*cos(a),.77,.82,.08,0,a)
  }
  cone(roof,0,6.53,0,2.33,1.63)
  cone(metal,0,7.15,0,.84,1.1)
  crystal(glow,0,7.94,0,.31,.72)
 }else if(kind==='spire'){
  // Each ridge watchtower carries a golden lantern in a cage of ice.
  const {trim,wall}=regionalAssetPalettes.peak
  box(trim,0,.42,0,4.21,.84,4.21)
  box(stone,0,3.54,0,2.68,5.46,2.68)
  for(const a of [-1,1]){
   for(const d of [-1,1]){
    box(trim,a*1.26,3.51,d*1.26,.44,5.42,.44)
    crystal(roof,a*1.53,2.78,d*1.53,.61,2.62,.61)
    crystal(wall,a*1.12,8.35,d*1.12,.34,2.1,.34,-a*.17)
   }
   if(!low){
    box(glow,a*1.35,3.69,0,.08,2.63,.37)
    box(glow,0,3.69,a*1.35,.37,2.63,.08)
   }
  }
  box(trim,0,6.37,0,3.71,.42,3.71)
  box(roof,0,6.66,0,3.84,.17,3.84)
  crystal(glow,0,8.29,0,.94,1.71)
  for(const a of [-1,1])for(const d of [-1,1])
   box(trim,a*.86,8.21,d*.86,.18,3.08,.18)
  cone(roof,0,10.77,0,2.1,2.23)
  cone(trim,0,12.12,0,.86,3.18)
  crystal(glow,0,13.89,0,.29,.69)
 }else{
  box(stone,0,.45,0,1.9,.9,1.9)
  box(roof,0,1.4,0,.8,1.3,.8)
  box(stone,0,2.1,0,1.05,.18,1.05)
  crystal(glow,0,2.65,0,.45,1.6)
 }
}
