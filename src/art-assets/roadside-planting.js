// Regional botanical accents for existing soft roadside beds. Original
// geometry emitted via WORLD's place contract (cone radius=1, stone/gem radius=1).
// No colliders, randomness from Math.random(), or persistent state.
const palettes=Object.freeze({
 green:[0x738a55,0x456f4b,0xe6c893,0xd78e79],
 coast:[0x649a8b,0x487b69,0xe5ca9d,0xc97961],
 peak:[0x537b76,0x7d8f8b,0xe1e9e9,0x9cbfd1],
 eldoria:[0x748f76,0x507769,0xc795b6,0xe3c68d]
});
export const plantingRegions=Object.freeze(Object.keys(palettes));
function random(x,z,seed,salt){
 let n=(Math.imul(Math.round(x*16),0x45d9f3b)^Math.imul(Math.round(z*16),0x119de1f3)^Math.imul(seed+salt,0x27d4eb2d))|0;
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296;
}
export function drawRoadsidePlanting(place,height,{region,x,z,side,seed=86603,low=false,allow=()=>true}={}){
 if(typeof place!=='function'||typeof height!=='function'||typeof allow!=='function'||
    !Object.hasOwn(palettes,region)||![x,z].every(Number.isFinite)||!Number.isInteger(seed)||![-1,1].includes(side))
  throw new RangeError('Invalid roadside planting configuration');
 const [leaf,shade,bloom,accent]=palettes[region],rows=[];
 const rnd=salt=>random(x,z,seed,salt);
 // Leave occasional deliberate gaps rather than a continuous repeated hedge.
 if(rnd(1)<.14)return {parts:0,blooms:0,clusters:0};
 let blooms=0,clusters=0;
 for(let i=0;i<2;i++){
  const u=x+side*(.66+i*1.42+.20*rnd(2+i)),v=z+(rnd(5+i)-.5)*.54;
  if(!allow(u,v))continue;
  const y=height(u,v);
  if(!Number.isFinite(y))throw new RangeError('Invalid planting terrain height');
  clusters++;
  const s=.80+.30*rnd(8+i),yaw=rnd(13+i)*Math.PI*2;
  const add=(shape,color,dy,w,h,d,tilt=0,turn=yaw,dx=0,dz=0)=>
   rows.push([shape,color,u+dx,y+dy,v+dz,w,h,d,tilt,turn]);
  // One stable silhouette per cluster at both quality levels.
  if(region==='coast'){
   add('cone',i?shade:leaf,.20*s,.075*s,.44*s,.08*s,side*.26);
   if(!low)add('cone',leaf,.18*s,.065*s,.39*s,.07*s,-side*.30,yaw+.6,side*.10,0);
  }else if(region==='peak'){
   add('stone',shade,.09*s,.23*s,.13*s,.20*s,0);
   if(!low)add('stone',leaf,.15*s,.16*s,.10*s,.17*s,.13);
  }else if(region==='eldoria'){
   add('stone',i?shade:leaf,.10*s,.22*s,.14*s,.20*s,.16);
   if(!low)add('stone',leaf,.15*s,.24*s,.075*s,.12*s,-side*.35,yaw+.5);
  }else{
   add('stone',leaf,.10*s,.22*s,.15*s,.19*s,.14);
   if(!low)add('stone',shade,.08*s,.14*s,.11*s,.14*s,-.2,yaw+.4,side*.12,0);
  }
  // Flowering is intentionally sparse; the reduced version keeps its main
  // color accent. At most one flower per bed and one extra petal/seed head.
  if(i===0&&rnd(20)>.48){
   add('crystal',rnd(21)>.86?accent:bloom,.32*s,.09*s,.12*s,.09*s,.12,yaw);
   blooms++;
   if(!low)add('stone',bloom,.31*s,.085*s,.05*s,.08*s,.2,yaw+.7,side*.095,.025);
  }
 }
 for(const row of rows)place(...row);
 return {parts:rows.length,blooms,clusters};
}
