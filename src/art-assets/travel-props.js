import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Original modular props. Metres, Y-up, +Z faces the viewer, ground pivot.
// All returned meshes own their resources (compatible with traveler.dispose).
const palettes=Object.freeze({
 green:Object.freeze({cloth:0x397d65,accent:0xe9b86c,wood:0x825c40,stone:0xc2b09a,light:0xffe6a3}),
 coast:Object.freeze({cloth:0x397b8a,accent:0xe5ae76,wood:0x9b7755,stone:0xe5cfaa,light:0xa4eee0}),
 peak:Object.freeze({cloth:0x527a9d,accent:0xffd898,wood:0x705952,stone:0x8894a8,light:0xd9e9ef}),
 eldoria:Object.freeze({cloth:0x427b79,accent:0xf4dfa3,wood:0x776b59,stone:0xc4c6b4,light:0xe8c9f1})
});
export const propRegions=Object.freeze(Object.keys(palettes));
export const propKinds=Object.freeze(['lantern','pack','surveyDesk','planter','signpost','bench','supplyCart']);
export const npcRoles=Object.freeze(['cartographer','merchant','ranger','archivist']);
const dark=0x453e43, paper=0xf5ebca, green=0x658e59;
const own=(o,k)=>Object.hasOwn(o,k);
function configuration({region='green',detail='high'}={}){
 if(!own(palettes,region)||!['high','low'].includes(detail))throw new RangeError('Invalid regional prop options');
 return {p:palettes[region],low:detail==='low',region,detail};
}
function factory(shape,low){
 switch(shape){
  case 'box':return new T.BoxGeometry(1,1,1);
  case 'sphere':return new T.SphereGeometry(.5,low?6:10,low?4:6);
  case 'cylinder':return new T.CylinderGeometry(.5,.5,1,low?6:10);
  case 'cone':return new T.ConeGeometry(.5,1,low?5:8);
  case 'gem':return new T.OctahedronGeometry(.5);
  case 'ring':return new T.TorusGeometry(.36,.09,low?4:6,low?8:12);
  default:throw new Error('Invalid shape');
 }
}
// Merge static geometry into at most one draw call per material class.
// All normal colors are vertex colors, and luminous glass is a second mesh.
function assembler(low){
 const parts=[];
 function add(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,lit=false){
  parts.push({shape,c,x,y,z,w,h,d,rx,ry,rz,lit});
 }
 function box(...a){add('box',...a)}
 function sphere(...a){add('sphere',...a)}
 function cylinder(...a){add('cylinder',...a)}
 function cone(...a){add('cone',...a)}
 function gem(...a){add('gem',...a)}
 function ring(...a){add('ring',...a)}
 function build(parent){
  for(const lit of [false,true]){
   const batch=parts.filter(p=>p.lit===lit);
   if(!batch.length)continue;
   const source=[];
   try{
    for(const a of batch){
     const geo=factory(a.shape,low);
     const g=geo.index?geo.toNonIndexed():geo;
     if(g!==geo)geo.dispose();
     source.push(g);
     g.deleteAttribute('uv');
     const transform=new T.Matrix4().compose(
      new T.Vector3(a.x,a.y,a.z),
      new T.Quaternion().setFromEuler(new T.Euler(a.rx,a.ry,a.rz)),
      new T.Vector3(a.w,a.h,a.d));
     g.applyMatrix4(transform);
     const color=new T.Color(a.c),colors=new Float32Array(g.attributes.position.count*3);
     for(let i=0;i<colors.length;i+=3)color.toArray(colors,i);
     g.setAttribute('color',new T.BufferAttribute(colors,3));
    }
    const geometry=mergeGeometries(source,false);
    if(!geometry)throw new Error('Unable to merge prop geometry');
    const material=lit?new T.MeshBasicMaterial({vertexColors:true}):
     new T.MeshStandardMaterial({vertexColors:true,roughness:.88,flatShading:true});
    const mesh=new T.Mesh(geometry,material);
    mesh.castShadow=!lit&&!low;mesh.receiveShadow=!lit;
    parent.add(mesh);
   }finally{for(const g of source)g.dispose();}
  }
 }
 return {add,box,sphere,cylinder,cone,gem,ring,build};
}
function lantern(a,p,low){
 a.cylinder(p.wood,0,.055,0,.31,.11,.31);
 a.box(p.accent,0,.17,0,.28,.07,.28);
 a.box(p.light,0,.29,0,.20,.23,.20,0,0,0,true);
 for(const x of [-.125,.125])for(const z of [-.125,.125])a.box(dark,x,.29,z,.035,.28,.035);
 a.cone(p.cloth,0,.46,0,.39,.19,.39,0,Math.PI/4);
 a.ring(p.accent,0,.56,0,.24,.22,.24);
}
function pack(a,p,low){
 a.box(dark,0,.07,0,.51,.14,.31);
 a.sphere(p.cloth,0,.31,0,.59,.56,.38);
 a.box(p.wood,0,.37,.17,.50,.23,.08);
 a.box(p.accent,0,.30,.23,.085,.09,.04);
 a.cylinder(p.stone,0,.62,0,.22,.62,.22,0,0,Math.PI/2);
 if(!low)for(const x of [-.2,.2])a.box(dark,x,.48,.12,.06,.36,.15);
}
function surveyDesk(a,p,low){
 for(const x of [-.45,.45])for(const z of [-.26,.26])a.box(p.wood,x,.43,z,.11,.86,.11);
 a.box(p.wood,0,.87,0,1.15,.12,.76);
 a.box(paper,0,.94,0,.82,.035,.56);
 a.box(p.cloth,-.13,.97,0,.31,.025,.018,0,.6);
 a.box(p.cloth,.10,.97,.07,.29,.025,.018,0,-.8);
 a.ring(p.accent,.35,.98,-.21,.26,.26,.26,Math.PI/2);
 if(!low)for(const x of [-.3,-.05,.19])a.gem(p.accent,x,.98,.12,.075,.075,.075);
}
function planter(a,p,low){
 a.cylinder(p.stone,0,.20,0,.56,.40,.56);
 a.cylinder(p.wood,0,.40,0,.64,.12,.64);
 a.sphere(green,0,.59,0,.65,.43,.65);
 for(let i=0;i<(low?3:6);i++){
  const t=i*Math.PI*2/(low?3:6);
  a.sphere(i%2?p.accent:p.cloth,Math.cos(t)*.24,.75+.08*Math.sin(t*2),Math.sin(t)*.24,.19,.16,.19);
 }
}
function signpost(a,p,low){
 a.box(p.stone,0,.11,0,.62,.22,.62);
 a.box(p.wood,0,.96,0,.16,1.75,.16);
 a.box(p.cloth,.28,1.53,0,.90,.30,.13);
 a.cone(p.cloth,.78,1.53,0,.31,.31,.13,0,0,-Math.PI/2);
 a.box(p.accent,.27,1.53,.08,.51,.045,.02);
 a.box(p.wood,-.26,1.12,0,.78,.26,.13);
 a.cone(p.wood,-.73,1.12,0,.29,.30,.13,0,0,Math.PI/2);
 a.box(p.accent,-.28,1.12,.08,.44,.04,.02);
 if(!low)a.gem(p.light,0,1.91,0,.20,.34,.20);
}
function bench(a,p,low){
 for(const x of [-.65,.65])a.box(p.stone,x,.23,0,.22,.46,.54);
 for(const z of [-.17,0,.17])a.box(p.wood,0,.49,z,1.65,.09,.16);
 for(const x of [-.65,.65])a.box(p.wood,x,.73,-.22,.11,.56,.11);
 a.box(p.cloth,0,.89,-.22,1.65,.23,.12);
 if(!low)for(const x of [-.66,.66])a.box(p.accent,x,.88,-.14,.12,.13,.025);
}
function supplyCart(a,p,low){
 a.box(p.wood,0,.53,0,1.08,.15,1.32);
 for(const x of [-.49,.49])a.box(p.wood,x,.78,0,.10,.38,1.34);
 for(const z of [-.61,.61])a.box(p.wood,0,.78,z,1.08,.38,.10);
 a.cylinder(dark,0,.40,0,.09,1.4,.09,0,0,Math.PI/2);
 for(const x of [-.64,.64]){
  a.ring(dark,x,.40,0,.84,.84,.84,0,Math.PI/2);
  a.cylinder(p.accent,x,.40,0,.14,.13,.14,0,0,Math.PI/2);
  for(let i=0;i<(low?2:4);i++)a.box(p.wood,x,.40,0,.055,.67,.06,i*Math.PI/(low?2:4));
 }
 for(const x of [-.35,.35])a.box(p.wood,x,.64,1,.09,.10,.84);
 a.box(p.cloth,0,.82,0,.55,.42,.55);
 if(!low)a.box(p.accent,0,1.04,0,.58,.055,.10);
}
const designs={lantern,pack,surveyDesk,planter,signpost,bench,supplyCart};
const footprints={
 lantern:[.39,.39],pack:[.60,.45],surveyDesk:[1.15,.76],planter:[.66,.66],
 signpost:[.62,.62],bench:[1.65,.55],supplyCart:[1.45,2.1]
};
export function createTravelProp(kind,options={}){
 if(!own(designs,kind))throw new RangeError('Unknown travel prop');
 const {p,low,region,detail}=configuration(options);
 const group=new T.Group();group.name='aetheria:prop:'+kind;
 const a=assembler(low);designs[kind](a,p,low);a.build(group);
 const [width,depth]=footprints[kind];
 // Register only when the prop is placed as a solid object; handheld
 // versions use no world collider. Sign overhang is above the ground.
 const footprint=Object.freeze({width,depth,offsetZ:kind==='supplyCart'?.38:0});
 return {group,footprint,kind,region,detail};
}
const skinTones=[0xe6bc91,0xae7856,0xc99572,0x79543f];
const hairTones=[0x4c3434,0x413b4c,0x805840,0x302b33];
function limb(parent,x,y,z){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
// Standalone NPC model: separate arm/head pivots for gentle, optional idle
// animations. Does not replace the player, existing NPCs or their story IDs.
export function createRegionalNpc(role,options={}){
 if(!npcRoles.includes(role))throw new RangeError('Unknown NPC role');
 const {p,low,region,detail}=configuration(options);
 const variant=options.variant??0;
 if(!Number.isInteger(variant)||variant<0||variant>=skinTones.length)throw new RangeError('Invalid NPC variant');
 const skin=skinTones[variant],hair=hairTones[variant],group=new T.Group();
 group.name='aetheria:npc:'+role;
 const torso=assembler(low);
 torso.cylinder(p.cloth,0,.85,0,.56,.67,.38);
 torso.box(p.wood,0,.65,0,.56,.10,.42);
 torso.box(p.accent,0,.65,.22,.13,.10,.05);
 for(const x of [-.13,.13]){
  torso.cylinder(dark,x,.32,0,.19,.49,.21);
  torso.box(p.wood,x,.095,.07,.23,.19,.31);
 }
 torso.box(p.cloth,0,1.13,0,.64,.12,.43);
 if(role==='cartographer'){
  torso.box(paper,0,.91,.23,.34,.25,.07,0,0,.15);
  torso.box(p.accent,0,.91,.28,.34,.05,.02,0,0,.15);
 }else if(role==='merchant'){
  torso.box(p.accent,-.19,.76,.22,.25,.25,.12);
  torso.box(p.wood,.18,.79,.22,.20,.27,.12);
 }else if(role==='ranger'){
  torso.box(p.wood,0,.93,-.24,.45,.46,.23);
  torso.cylinder(p.stone,0,1.23,-.28,.19,.51,.19,0,0,Math.PI/2);
 }else{
  torso.box(paper,0,.88,.23,.29,.39,.09);
  torso.box(p.cloth,0,.88,.29,.26,.35,.04);
  torso.gem(p.light,0,.95,.32,.11,.14,.06);
 }
 torso.build(group);
 const head=limb(group,0,1.34,0),face=assembler(low);
 face.sphere(skin,0,.15,0,.39,.45,.38);
 face.sphere(hair,0,.28,-.04,.42,.28,.40);
 for(const x of [-.087,.087])face.sphere(dark,x,.17,.181,.045,.055,.026);
 face.box(hair,0,.36,-.03,.39,.08,.32);
 if(role==='cartographer'){
  face.cylinder(p.wood,0,.36,0,.62,.055,.62);
  face.cylinder(p.cloth,0,.43,0,.41,.13,.41);
 }else if(role==='merchant'){
  face.cylinder(p.cloth,0,.36,0,.43,.12,.44);
  face.box(p.accent,0,.37,.20,.36,.06,.04);
 }else if(role==='ranger'){
  face.sphere(p.cloth,0,.19,-.12,.47,.54,.42);
  face.box(p.accent,0,.37,.12,.38,.045,.12);
 }else{
  face.cylinder(p.cloth,0,.39,0,.45,.17,.42);
  face.gem(p.accent,0,.50,0,.11,.21,.11);
 }
 face.build(head);
 const arms=[];
 for(const side of [-1,1]){
  const arm=limb(group,side*.34,1.09,0),a=assembler(low);
  a.cylinder(p.cloth,0,-.17,0,.18,.35,.18);
  a.cylinder(p.accent,0,-.31,0,.19,.07,.19);
  a.sphere(skin,0,-.40,0,.15,.17,.15);
  if(role==='archivist'&&side===1)a.box(paper,.08,-.40,.08,.17,.22,.08);
  a.build(arm);arms.push(arm);
 }
 function pose(seconds,{reducedMotion=false,walking=false}={}){
  if(!Number.isFinite(seconds))throw new RangeError('Invalid animation time');
  const t=reducedMotion?0:seconds;
  head.rotation.y=reducedMotion?0:Math.sin(t*.65+variant)*.12;
  for(let i=0;i<arms.length;i++){
   arms[i].rotation.x=reducedMotion?0:Math.sin(t*(walking?5:1.6)+i*Math.PI)*(walking?.35:.07);
   arms[i].rotation.z=(i===0?-1:1)*.12;
  }
 }
 pose(0,{reducedMotion:true});
 return {group,role,region,detail,variant,pose,interactionRadius:1.8};
}
export function disposeArtObject(group){
 if(!group?.isObject3D)return;
 group.removeFromParent();
 const geometries=new Set(),materials=new Set();
 group.traverse(o=>{
  if(o.geometry)geometries.add(o.geometry);
  for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)materials.add(m);
 });
 for(const g of geometries)g.dispose();
 for(const m of materials)m.dispose();
 group.clear();
}
export function meshMetrics(group){
 let meshes=0,triangles=0;
 group.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 return {meshes,triangles};
}
