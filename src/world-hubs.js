// Authored chapter districts embedded in the streamed atlas. No story state is
// owned here: the field/campaign decides when NPCs and portals can be activated.
import {regionAnchors,smooth} from './world-atlas.js'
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
export function drawHubStructure(place,height,p,h=p.hub){
 const {x,z,kind}=p,y=height(x,z),[stone,roof,glow]=h.palette
 const box=(c,a,b,d,w,hh,depth,tilt=0,turn=0)=>place('box',c,x+a,y+b,z+d,w,hh,depth,tilt,turn)
 const cone=(c,a,b,d,w,hh,depth=w,turn=0)=>place('cone',c,x+a,y+b,z+d,w,hh,depth,0,turn)
 const crystal=(c,a,b,d,w,hh,depth=w)=>place('crystal',c,x+a,y+b,z+d,w,hh,depth)
 if(kind==='house'||kind==='archive'){
  const archive=kind==='archive',w=archive?4.8:3.3,d=archive?4.3:3.1,h=archive?4.1:2.5
  box(stone,0,h/2,0,w,h,d)
  box(roof,0,.2,0,w+.3,.4,d+.3)
  if(archive){
   box(roof,0,h+.25,0,w+.4,.5,d+.4)
   for(const a of [-1.6,1.6]){
    box(roof,a,h/2,d/2+.1,.44,h,.4)
    crystal(glow,a,h+.85,0,.32,1.1)
   }
   box(glow,0,h*.67,d/2+.03,.8,1.35,.07)
  }else cone(roof,0,h+.9,0,w*.72,1.9,d*.76,PI/4)
  box(0x514b47,0,.75,d/2+.03,.75,1.5,.1)
  for(const a of [-1,1])box(glow,a,h*.62,d/2+.04,.52,.65,.08)
 }else if(kind==='lighthouse'){
  for(let n=0;n<6;n++)box(n%2?stone:roof,0,n*1.65+.825,0,2.9-n*.19,1.65,2.9-n*.19)
  box(roof,0,10.05,0,2.8,.4,2.8)
  crystal(glow,0,11.3,0,.72,2.25)
  cone(roof,0,13,0,1.85,1.5)
 }else if(kind==='spire'){
  box(stone,0,1,0,3.8,2,3.8)
  cone(stone,0,5.6,0,2.7,9.2)
  cone(roof,0,9.2,0,1.35,3.8)
  crystal(glow,0,11.8,0,.42,1.4)
 }else if(kind==='obelisk'){
  box(stone,0,.45,0,3.4,.9,3.4)
  box(roof,0,3.4,0,1.35,5.9,1.35,0,PI/4)
  crystal(glow,0,7.15,0,.72,2.2)
  for(const a of [-1,1])box(glow,a*.69,3.5,0,.09,3.4,.5)
 }else if(kind==='gate'){
  box(stone,0,2.9,0,1.35,5.8,1.35)
  for(const k of [1,3,5])box(roof,0,k,0,1.55,.18,1.55)
  crystal(glow,0,6.45,0,.52,1.5)
  // Two halves meet over the road, clear of the playable ground corridor.
  const side=p.x>h.x?1:-1
  box(roof,-side*1.75,5.5,0,3.5,.48,.8)
 }else{
  box(stone,0,.45,0,1.9,.9,1.9)
  box(roof,0,1.4,0,.8,1.3,.8)
  box(stone,0,2.1,0,1.05,.18,1.05)
  crystal(glow,0,2.65,0,.45,1.6)
 }
}
