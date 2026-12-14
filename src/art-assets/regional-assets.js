// Original Aetheria landmark and architecture geometry. Y up, +Z front,
// one unit = one world metre, origin at the centre of the ground footprint.
// Pure descriptions: no renderer, randomness, save state or global resources.
const palettes = {
 green: {stone:0xc2b09a, trim:0x85543e, roof:0x387f70, light:0xf9cf88, wood:0x825c40, leaf:0x679858, shade:0x3f745e, flower:0xf5c080},
 coast: {stone:0xe5cfaa, trim:0xa85d45, roof:0x397b8a, light:0xa4eee0, wood:0x9b7755, leaf:0x719f86, shade:0x386f72, flower:0xe7d9ab},
 peak: {stone:0x8894a8, trim:0x4c5c78, roof:0x527a9d, light:0xffd898, wood:0x705952, leaf:0x638d87, shade:0x365966, flower:0xd9e9ef},
 eldoria: {stone:0xc4c6b4, trim:0x657c80, roof:0x427b79, light:0xf4dfa3, wood:0x776b59, leaf:0x8aa68e, shade:0x4f777a, flower:0xe8c9f1}
};
export const assetRegions = Object.freeze(Object.keys(palettes));
export const assetKinds = Object.freeze(['gate','market','bridge','archive','waystone','tree','outcrop']);

function builder(p, low) {
 const parts=[], blockers=[], surfaces=[];
 function add(shape, color, x,y,z, w,h,d, rz=0, ry=0) {
  parts.push({shape, color:p[color], position:[x,y,z], size:[w,h,d], rotation:[0,ry,rz]});
 }
 function box(c,x,y,z,w,h,d,rz=0,ry=0){add('box',c,x,y,z,w,h,d,rz,ry)}
 function cone(c,x,y,z,w,h,d=w,rz=0,ry=0){add('cone',c,x,y,z,w,h,d,rz,ry)}
 function gem(c,x,y,z,w,h,d=w,ry=0){add('gem',c,x,y,z,w,h,d,0,ry)}
 function round(c,x,y,z,w,h,d=w,ry=0){add('column',c,x,y,z,w,h,d,0,ry)}
 function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
 function surface(x,z,w,d,y){surfaces.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,y})}
 return {parts,blockers,surfaces,box,cone,gem,round,block,surface,low};
}
function post(b,x,z,h=3){
 const {box,block}=b;
 box('stone',x,.18,z,.72,.36,.72);
 box('trim',x,h/2+.18,z,.44,h-.36,.44);
 box('stone',x,h-.15,z,.65,.3,.65);
 block(x,z,.72,.72);
}
function gate(b){
 const {box,gem,cone,low}=b;
 for(const x of [-1.9,1.9]){
  post(b,x,0,3.55);
  cone('roof',x,3.88,0,.92,.72);
  gem('light',x,4.35,0,.26,.45);
  if(!low) for(const side of [-1,1])box('light',x,2.4,side*.23,.11,.8,.04);
 }
 box('stone',0,3.35,0,3.75,.48,.65);
 box('roof',0,3.68,0,3.9,.18,.84);
 gem('light',0,3.7,.48,.43,.62,.22);
}
function market(b){
 const {box,block,low}=b;
 // Back counter only; the two front sides remain accessible.
 for(const x of [-1.45,1.45]) for(const z of [-.88,.88]){
  box('wood',x,1.35,z,.16,2.7,.16);
  block(x,z,.2,.2);
 }
 box('trim',0,.47,-.65,2.65,.94,.55);
 box('wood',0,.97,-.65,2.8,.12,.68);
 block(0,-.65,2.8,.68);
 for(const side of [-1,1]){
  const n=low?1:5;
  for(let i=0;i<n;i++){
   box(i%2?'stone':'roof',(i-(n-1)/2)*3.25/n,2.72,side*.49,3.25/n,.10,1.06);
   b.parts.at(-1).rotation[0]=side*.23;
  }
  box('roof',0,2.53,side*1.03,3.28,.30,.09);
 }
 box('trim',0,2.84,0,3.4,.15,.17);
 if(!low) for(const x of [-.88,0,.88]){
  box('stone',x,1.16,-.65,.34,.26,.32);
  b.gem('flower',x,1.35,-.65,.23,.22,.21);
 }
}
function bridge(b){
 const {box,block,surface,low}=b;
 // Flat deck at local y=.12. Caller must align terrain/bridge ends.
 const n=low?1:8;
 for(let i=0;i<n;i++)box('wood',0,.06,(i-(n-1)/2)*6/n,2.6,.12,6/n);
 for(const x of [-1.17,1.17]){
  box('trim',x,.86,0,.13,.15,6);
  block(x,0,.20,6);
  for(const z of (low?[-2.8,2.8]:[-2.8,-1.4,0,1.4,2.8])){
   box('stone',x,.46,z,.23,.92,.23);
   box('light',x,.96,z,.24,.10,.24);
  }
  box('wood',x,-.12,0,.24,.25,6);
 }
 surface(0,0,2.14,6,.12);
}
function archive(b){
 const {box,gem,cone,block,low}=b;
 // Open front and rear, two side colonnades. No solid floor footprint.
 for(const x of [-2,2]) for(const z of [-1.5,1.5])post(b,x,z,3.1);
 for(const x of [-2,2]){
  box('stone',x,2.99,0,.55,.42,3.7);
  box('trim',x,.37,0,.35,.74,2.26);
  block(x,0,.35,2.26);
 }
 box('stone',0,3.18,0,4.85,.32,4);
 // Low hipped pavilion roof with a luminous central finial.
 cone('roof',0,3.97,0,5.1,1.35,4.6,0,Math.PI/4);
 gem('light',0,4.85,0,.5,.75);
 if(!low)for(const z of [-1.85,1.85])for(const x of [-1.25,0,1.25])
  box('light',x,3.18,z,.26,.15,.11);
}
function waystone(b){
 const {box,round,gem,block,low}=b;
 box('stone',0,.15,0,1.05,.3,1.05);
 round('trim',0,.88,0,.64,1.28);
 round('stone',0,1.55,0,.8,.18);
 gem('light',0,1.94,0,.44,.72,.44,Math.PI/4);
 if(!low)for(const z of [-.33,.33])box('light',0,.94,z,.09,.58,.04);
 block(0,0,1.05,1.05);
}
function tree(b,region,variant){
 const {round,cone,gem,block,low}=b;
 const s=1+variant*.14;
 round('wood',0,1.05*s,0,.4*s,2.1*s);
 if(region==='peak'){
  for(let i=0;i<(low?2:3);i++){
   const h=(1.65-i*.25)*s,w=(1.9-i*.46)*s;
   cone(i%2?'leaf':'shade',0,(1.8+i*.72)*s,0,w,h);
  }
 }else if(region==='coast'){
  round('wood',.15*s,2.1*s,0,.28*s,1.2*s);
  const count=low?4:6;
  for(let i=0;i<count;i++){
   const a=i*Math.PI*2/count;
   gem(i%2?'leaf':'shade',Math.cos(a)*.69*s,2.75*s,Math.sin(a)*.69*s,1.48*s,.45*s,.68*s,-a);
  }
  gem('leaf',0,2.83*s,0,.9*s,.58*s);
 }else{
  gem('shade',0,2.32*s,0,1.85*s,1.52*s,1.72*s);
  gem('leaf',0,3.0*s,0,1.55*s,1.58*s);
  if(!low)for(let i=0;i<4;i++){
   const a=i*Math.PI/2+variant*.35;
   gem(i%2?'flower':'leaf',Math.cos(a)*.74*s,2.69*s,Math.sin(a)*.74*s,.86*s,.78*s);
  }
 }
 block(0,0,.45*s,.45*s);
}
function outcrop(b,region,variant){
 const {gem,box,block,low}=b;
 const s=1+variant*.13;
 box('stone',0,.12,0,1.7*s,.24,1.42*s);
 gem('shade',-.35*s,.57*s,0,1.12*s,1.05*s,.97*s,.3);
 gem('stone',.38*s,.48*s,.1,1.2*s,.86*s,1.1*s,-.4);
 if(region==='eldoria'||region==='peak')gem('light',.2*s,1.03*s,-.15,.42*s,1.04*s,.4*s);
 if(!low)gem('trim',-.64*s,.3,.48*s,.54*s,.55*s);
 block(0,0,1.7*s,1.42*s);
}
const designs={gate,market,bridge,archive,waystone,tree,outcrop};
export function describeAsset(kind, {region='green',detail='high',variant=0}={}) {
 if(!Object.hasOwn(designs,kind))throw new RangeError('Unknown asset: '+kind);
 if(!Object.hasOwn(palettes,region))throw new RangeError('Unknown region: '+region);
 if(detail!=='high'&&detail!=='low')throw new RangeError('Unknown detail: '+detail);
 if(!Number.isInteger(variant)||variant<0||variant>2)throw new RangeError('Invalid variant');
 const b=builder(palettes[region],detail==='low');
 designs[kind](b,region,variant);
 return {kind,region,detail,variant,parts:b.parts,blockers:b.blockers,surfaces:b.surfaces};
}
