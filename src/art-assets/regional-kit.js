// Original Aetheria architecture, compatible with the world's static batcher.
// Metres; Y up; origin at ground; +Z front; yaw in radians.
// No GPU resources or state: the caller owns the batch and disposal.
const PALETTES=Object.freeze({
 coast:Object.freeze({wall:0xe7d8b8,base:0x9a9e97,roof:0xb45b43,trim:0x794a3c,light:0x76d9cb,metal:0xe6b56d}),
 peak:Object.freeze({wall:0xb4bdce,base:0x6c748e,roof:0x4c617a,trim:0x384258,light:0xffd69a,metal:0xc2d7e5}),
 eldoria:Object.freeze({wall:0xc8d4c3,base:0x7a9692,roof:0x477f83,trim:0x38585c,light:0xf6e0a1,metal:0xd9c38b}),
 green:Object.freeze({wall:0xe7d7a6,base:0x9b947d,roof:0x587b58,trim:0x79563c,light:0xb4e3a8,metal:0xe5b86b})
});
export const regionalAssetPalettes=PALETTES;
const TRIANGLES=Object.freeze({box:12,cone:14,crystal:8});
const dimensions=Object.freeze({
 house:Object.freeze({radius:2,clearance:0}),
 beacon:Object.freeze({radius:1.3,clearance:0}),
 lighthouse:Object.freeze({radius:2.1,clearance:0}),
 gate:Object.freeze({radius:.9,clearance:5.15}),
 obelisk:Object.freeze({radius:1.9,clearance:0})
});
export const regionalAssetKinds=Object.freeze(Object.keys(dimensions));
export function makeRegionalAsset(kind,region,{low=false,side=1}={}){
 if(!Object.hasOwn(dimensions,kind)||!Object.hasOwn(PALETTES,region))return null;
 if(side!==1&&side!==-1)throw new RangeError('Gate side must be -1 or 1');
 const p=PALETTES[region],rows=[];
 function part(shape,color,x,y,z,w,h,d,tilt=0,turn=0){
  rows.push(Object.freeze({shape,color,x,y,z,w,h,d,tilt,turn}));
 }
 const box=(...a)=>part('box',...a),cone=(...a)=>part('cone',...a),gem=(...a)=>part('crystal',...a);
 const both=[-1,1];
 if(kind==='house'){
  const high=region==='peak',roofRise=high?1.32:.78,half=1.79,wallH=2.35;
  box(p.base,0,.13,0,3.55,.26,3.28);
  box(p.wall,0,1.3,0,3.24,2.1,2.92);
  for(const s of both){
   box(p.trim,s*1.52,1.28,1.48,.15,2.12,.13);
   box(p.trim,s*1.52,1.28,-1.48,.15,2.12,.13);
   const len=Math.hypot(half,roofRise), angle=Math.atan2(roofRise,half);
   box(p.roof,s*half/2,wallH+roofRise/2,0,len,.16,3.36,-s*angle);
   if(high)box(0xe4f6ff,s*half/2,wallH+roofRise/2+.11,0,len,.09,3.39,-s*angle);
   for(const z of both){
    box(p.light,s*.96,1.46,z*(low?1.47:1.54),.56,.67,.06);
    if(low)continue;
    box(p.metal,s*.96,1.46,z*1.48,.72,.83,.09);
    box(p.trim,s*.96,1.46,z*1.58,.045,.67,.04);
    box(p.trim,s*.96,1.46,z*1.58,.56,.045,.04);
   }
  }
  // Narrow upper courses stay below the sloped roof, retaining its silhouette.
  for(let i=0;i<12;i++){
   const f=(i+.5)/12;
   box(p.wall,0,wallH+f*roofRise,0,Math.max(.05,Math.min(3.24,2*half*(1-(i+1)/12)+.07)),roofRise/12,2.84);
  }
  box(p.roof,0,wallH+roofRise+.08,0,.19,.19,3.45);
  box(p.trim,0,.98,1.51,.85,1.66,.13);
  box(p.metal,0,1.82,1.55,1.05,.15,.19);
  box(p.base,0,.08,1.72,1.15,.16,.46);
  if(region==='coast'){
   // Canvas awnings in the port colours, with brass edging.
   for(let i=-2;i<=2;i++)
    box(i%2?p.wall:p.light,i*.55,2.1,1.71,.55,.13,.56,.19,Math.PI/2);
   box(p.metal,0,2.02,1.97,2.83,.08,.06);
  }else if(region==='eldoria'){
   for(const s of both){
    box(p.metal,s*.89,wallH+roofRise/2,1.70,Math.hypot(half,roofRise),.10,.09,-s*Math.atan2(roofRise,half));
    gem(p.light,s*1.71,2.52,1.62,.12,.34,.12);
   }
   gem(p.metal,0,wallH+.33,1.49,.28,.31,.14);
  }
  if(!low){
   box(p.metal,.28,.88,1.61,.08,.08,.06);
   box(p.base,1.08,wallH+roofRise*.7,-.7,.32,.94,.34);
   box(p.trim,1.08,wallH+roofRise*.7+.48,-.7,.44,.12,.46);
  }
 }else if(kind==='gate'){
  // One of a pair of existing gate pylons at X = +/-3.5 m.
  box(p.base,0,.23,0,1.72,.46,1.72);
  box(p.wall,0,2.77,0,1.30,4.68,1.30);
  for(const y of [.64,2.4,4.82])box(p.trim,0,y,0,1.53,.17,1.53);
  box(p.roof,0,5.08,0,1.60,.28,1.60);
  box(p.roof,-side*1.75,5.4,0,3.5,.5,.82);
  box(p.metal,-side*1.75,5.72,0,3.5,.12,.91);
  gem(p.light,0,6.41,0,.42,.76,.42);
  // The crown sits entirely above the clear lintel. Its two wings are
  // mirrored, and only the eastern pillar emits the central ornament.
  const rise=region==='peak'?2.55:region==='eldoria'?1.5:.94;
  const slope=-side*Math.atan2(rise,3.5);
  box(p.roof,-side*1.75,5.84+rise/2,0,Math.hypot(3.5,rise),.23,.68,slope);
  if(side===1){
   box(p.trim,-3.5,5.84+rise/2,0,.32,rise+.6,.75);
   gem(p.light,-3.5,6.14+rise,0,.37,.77,.37);
  }
  if(region==='peak'){
   box(0xe4f6ff,-side*1.75,6.03+rise/2,0,Math.hypot(3.5,rise),.12,.73,slope);
   for(let i=1;i<=3;i++)
    gem(p.metal,-side*i*.84,6.08+rise*i*.24,0,.18,.45+i*.15,.18);
  }else if(region==='coast'){
   for(let i=1;i<=5;i++)
    gem(i%2?p.light:p.wall,-side*i*.58,5.78+rise*i/6,0,.22,.33,.15);
  }else if(region==='eldoria'){
   for(let i=1;i<=3;i++)
    box(p.metal,-side*i*.84,5.8+rise*i*.12,0,.11,rise*i*.24,.34);
  }
  if(!low){
   for(const z of both){
    box(p.metal,0,3.55,z*.67,.48,1.15,.055);
    box(p.light,0,3.55,z*.71,.23,.74,.04);
   }
   for(const x of both)box(p.base,x*.58,1.62,0,.16,2.12,1.35);
  }
 }else if(kind==='beacon'){
  box(p.base,0,.18,0,2.05,.36,2.05);
  box(p.wall,0,.51,0,1.55,.30,1.55);
  box(p.trim,0,1.24,0,.71,1.16,.71);
  for(const s of both)box(p.metal,s*.40,1.29,0,.10,.95,.58);
  box(p.roof,0,1.94,0,1.18,.24,1.18);
  gem(p.light,0,2.76,0,.46,.70,.46);
  if(!low)for(const x of both)for(const z of both)
   box(p.metal,x*.47,2.27,z*.47,.11,.52,.11);
 }else if(kind==='lighthouse'){
  box(p.base,0,.25,0,3.66,.50,3.66);
  for(let i=0;i<5;i++){
   const w=2.96-i*.22,y=.5+i*1.68;
   box(i%2?p.wall:p.roof,0,y+.84,0,w,1.68,w);
   if(!low){
    box(p.metal,0,y+1.50,0,w+.12,.12,w+.12);
    if(i>0)box(p.light,0,y+.95,w/2+.03,.32,.48,.06);
   }
  }
  box(p.trim,0,9.12,0,3.05,.44,3.05);
  box(p.wall,0,9.40,0,2.65,.18,2.65);
  for(const x of both)for(const z of both)
   box(p.trim,x*.89,10.38,z*.89,.19,1.78,.19);
  gem(p.light,0,10.38,0,.69,.79,.69);
  box(p.metal,0,11.38,0,2.69,.24,2.69);
  cone(p.roof,0,12.12,0,1.48,1.4,1.48,0,Math.PI/7);
  gem(p.metal,0,12.99,0,.16,.29,.16);
  if(!low)for(const s of both){
   box(p.trim,s*1.35,10.06,0,.12,.12,2.75);
   box(p.trim,0,10.06,s*1.35,2.75,.12,.12);
   for(const k of [-1,0,1])box(p.trim,s*1.30,9.74,k*1.30,.10,.62,.10);
   box(p.trim,0,9.74,s*1.30,.10,.62,.10);
  }
  box(p.trim,0,1.37,1.49,.92,1.80,.09);
  box(p.metal,0,2.23,1.53,1.17,.16,.24);
  box(p.base,0,.17,1.86,1.38,.34,.46);
  box(p.metal,0,13.43,0,.08,1.53,.08);
  box(p.roof,.56,13.87,0,1.11,.45,.06,.10);
  gem(p.light,1.11,13.93,0,.40,.22,.06);
 }else if(kind==='obelisk'){
  box(p.base,0,.23,0,3.5,.46,3.5);
  box(p.wall,0,.64,0,2.62,.36,2.62);
  box(p.roof,0,3.47,0,1.34,5.30,1.34,0,Math.PI/4);
  box(p.metal,0,6.15,0,1.68,.22,1.68);
  gem(p.light,0,7.08,0,.64,.85,.64);
  // A segmented celestial dial around the suspended keystone.
  const n=low?8:16;
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n;
   box(p.metal,-1.31*Math.sin(a),7.15+1.31*Math.cos(a),0,2.65*Math.tan(Math.PI/n),.14,.18,a);
   if(!low&&i%2===0)gem(p.light,-1.54*Math.sin(a),7.15+1.54*Math.cos(a),0,.14,.31,.14,a);
  }
  if(!low)for(const s of both){
   box(p.metal,s*.97,3.45,0,.09,3.25,.25);
   box(p.light,0,3.45,s*.97,.25,3.25,.09);
  }
 }
 const triangles=rows.reduce((sum,row)=>sum+TRIANGLES[row.shape],0);
 return Object.freeze({kind,region,low:!!low,side,...dimensions[kind],triangles,parts:Object.freeze(rows)});
}
// Existing place(shape,color,x,y,z,w,h,d,tilt,turn) contract.
export function emitRegionalAsset(place,asset,{x=0,y=0,z=0,yaw=0}={}){
 if(typeof place!=='function'||!asset||!Array.isArray(asset.parts)||
    ![x,y,z,yaw].every(Number.isFinite))return false;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 for(const p of asset.parts)place(p.shape,p.color,x+c*p.x+s*p.z,y+p.y,z-s*p.x+c*p.z,p.w,p.h,p.d,p.tilt,p.turn+yaw);
 return true;
}
// Unsupported kinds return false so the original builder remains the fallback.
export function drawRegionalHubAsset(place,height,point,hub=point?.hub,low=false){
 if(typeof place!=='function'||!point||!hub||typeof height!=='function'||![point.x,point.z,hub.x].every(Number.isFinite))return false;
 const asset=makeRegionalAsset(point.kind,hub.id,{low,side:point.x<hub.x?-1:1});
 if(!asset||!Number.isFinite(point.r)||asset.radius>point.r)return false;
 // Turn port and town facades towards the thoroughfare. Quarter turns
 // preserve the square collision footprint and the gate's central passage.
 const facesRoad=point.kind==='lighthouse'||(point.kind==='house'&&point.z>hub.z);
 const yaw=facesRoad?-asset.side*Math.PI/2:0;
 const {x,z}=point,ground=height(x,z),base=asset.parts[0];
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const samples=[ground];
 for(const a of [-1,1])for(const b of [-1,1]){
  const u=a*base.w/2,v=b*base.d/2;
  samples.push(height(x+c*u+s*v,z-s*u+c*v));
 }
 let datum=ground;
 if(point.kind==='gate'){
  if(Math.abs(Math.abs(x-hub.x)-3.5)>1e-6)return false;
  const road=Array.from({length:15},(_,i)=>height(hub.x-3.5+i*.5,z));
  if(!road.every(Number.isFinite))return false;
  datum=Math.max(...road);
 }
 if(!samples.every(Number.isFinite)||!Number.isFinite(datum))return false;
 const bottom=Math.min(...samples),top=datum+base.y+base.h/2;
 if(Math.max(...samples,datum)-bottom>.65||top<=bottom)return false;
 const foundation=Object.freeze({...base,y:(bottom+top)/2-datum,h:top-bottom});
 return emitRegionalAsset(place,{...asset,parts:[foundation,...asset.parts.slice(1)]},{x,y:datum,z,yaw});
}
