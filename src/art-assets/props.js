// Original Aetheria settlement and travel props. One unit = one metre.
// Ground pivot, Y up, +Z front. Full bounding dimensions for unit primitives.
// Static visual geometry only; interaction, animation and placement belong to owners.
const colors=Object.freeze({
 green:[0x94613c,0x446e55,0xe8c99a,0xffd06f,0x476953],
 coast:[0x9b7450,0x357d87,0xead8b8,0x8be4dd,0x6a8e8d],
 peak:[0x785e4c,0x526d92,0xd1d7de,0xffc97c,0x566679],
 eldoria:[0x857359,0x527f78,0xd9d3b4,0xe9ce87,0x687d79]
});
export const propRegions=Object.freeze(Object.keys(colors));
export const propKinds=Object.freeze(['trail-sign','lantern','bench','supply-crate','travel-pack','cartographer','herbalist','archive-keeper']);
export function describeProp(kind,{region='green',detail='high',variant=0}={}){
 if(!propKinds.includes(kind)||!propRegions.includes(region)||!['low','high'].includes(detail)||!Number.isInteger(variant)||variant<0||variant>2)throw new RangeError('Invalid prop specification');
 const [wood,cloth,stone,light,trim]=colors[region],low=detail==='low',parts=[],blockers=[];
 function add(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  parts.push(Object.freeze({shape,color,position:Object.freeze([x,y,z]),size:Object.freeze([w,h,d]),rotation:Object.freeze([rx,ry,rz])}));
 }
 const box=(...a)=>add('box',...a),column=(...a)=>add('column',...a),gem=(...a)=>add('gem',...a),ball=(...a)=>add('sphere',...a),cone=(...a)=>add('cone',...a);
 const block=(x,z,w,d)=>blockers.push(Object.freeze({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2}));
 const pair=[-1,1];
 if(kind==='trail-sign'){
  box(stone,0,.12,0,.56,.24,.56);
  box(wood,0,.99,0,.17,1.75,.17);
  for(const s of pair){
   const y=s===1?1.67:1.28;
   box(cloth,s*.37,y,0,.81,.26,.12,0,0,s*.08);
   gem(cloth,s*.83,y+s*.04,0,.35,.32,.13);
   if(!low)box(light,s*.32,y,.07,.45,.045,.02,0,0,s*.08);
  }
  gem(light,0,1.98,0,.15,.25,.15);
  block(0,0,.56,.56);
 }else if(kind==='lantern'){
  box(stone,0,.09,0,.48,.18,.48);
  column(wood,0,.88,0,.13,1.45,.13);
  box(trim,0,1.62,0,.43,.12,.43);
  gem(light,0,1.87,0,.32,.39,.32);
  for(const x of pair)for(const z of pair)box(wood,x*.16,1.88,z*.16,.045,.45,.045);
  cone(cloth,0,2.18,0,.61,.29,.61,0,Math.PI/4);
  if(!low)gem(light,0,2.43,0,.12,.2,.12);
  block(0,0,.48,.48);
 }else if(kind==='bench'){
  for(const x of pair){
   box(stone,x*.69,.23,0,.19,.46,.54);
   box(wood,x*.69,.77,-.23,.12,.64,.12);
  }
  for(const z of (low?[0]:[-.17,0,.17]))box(wood,0,.49,z,1.74,.11,low?.56:.16);
  box(cloth,0,.99,-.23,1.72,.23,.12);
  if(!low)box(trim,0,.79,-.23,1.72,.12,.10);
  block(0,0,1.76,.58);
 }else if(kind==='supply-crate'){
  const w=.76+variant*.08,h=.60+variant*.06,d=.66;
  box(wood,0,h/2,0,w,h,d);
  for(const x of pair)for(const z of pair)box(trim,x*(w/2-.055),h/2,z*(d/2-.04),.11,h+.02,.11);
  for(const y of [.09,h-.09])box(stone,0,y,0,w+.035,.11,d+.035);
  if(!low){
   box(cloth,0,h*.54,d/2+.022,.27,.19,.04);
   box(light,0,h*.54,d/2+.045,.18,.04,.018);
  }
  block(0,0,w+.04,d+.04);
 }else if(kind==='travel-pack'){
  box(trim,0,.35,0,.51,.63,.36);
  box(cloth,0,.43,.018,.54,.45,.38);
  box(wood,0,.13,.06,.47,.23,.34);
  column(stone,0,.75,-.02,.19,.56,.19,0,0,Math.PI/2);
  for(const x of pair)box(wood,x*.16,.40,.22,.07,.55,.045);
  if(!low){
   for(const x of pair)box(light,x*.16,.27,.25,.085,.085,.03);
   box(cloth,.29,.31,0,.14,.29,.22);
  }
  block(0,0,.62,.48);
 }else{
  // Stylized fully clothed, static NPC models; not a rig or an NPC behavior.
  const height=1+variant*.045,head=0xc6a985,role=kind==='cartographer'?cloth:kind==='herbalist'?0x668d62:trim;
  const scalePart=(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(shape,c,x*height,y*height,z*height,w*height,h*height,d*height,rx,ry,rz);
  const b=(...a)=>scalePart('box',...a),s=(...a)=>scalePart('sphere',...a),g=(...a)=>scalePart('gem',...a);
  for(const x of pair){
   b(wood,x*.12,.10,.045,.19,.20,.30);
   b(trim,x*.12,.38,0,.19,.43,.20);
   b(role,x*.32,.94,0,.15,.49,.18,0,0,-x*.12);
   b(head,x*.36,.68,0,.13,.14,.13);
  }
  b(role,0,.85,0,.48,.58,.32);
  b(wood,0,.66,0,.50,.09,.35);
  b(light,0,.66,.184,.12,.095,.045);
  s(head,0,1.32,0,.36,.38,.34);
  s(trim,0,1.46,-.025,.39,.23,.36);
  b(stone,0,1.14,0,.38,.12,.36);
  if(kind==='cartographer'){
   b(wood,0,.92,.19,.37,.31,.09,0,0,-.08);
   b(stone,0,.92,.248,.29,.24,.035,0,0,-.08);
   b(cloth,0,1.51,0,.46,.08,.42);
  }else if(kind==='herbalist'){
   b(role,0,1.01,.17,.29,.43,.04);
   g(light,-.22,.84,.21,.17,.25,.13);
   b(wood,.23,.72,.16,.17,.27,.19);
  }else{
   b(stone,0,.88,.18,.36,.43,.06);
   b(wood,.23,.80,.20,.20,.28,.09);
   g(light,0,1.02,.24,.13,.19,.07);
  }
  if(!low){
   for(const x of pair)b(trim,x*.075,1.35,.17,.043,.039,.025);
   b(light,0,1.14,.20,.09,.08,.03);
  }
  block(0,0,.78*height,.43*height);
 }
 return Object.freeze({kind,region,detail,variant,parts:Object.freeze(parts),blockers:Object.freeze(blockers),surfaces:Object.freeze([])});
}
