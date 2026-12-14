// Optional rendering adapter. WORLD retains layout, terrain and colliders.
import {drawRegionalHubAsset} from './regional-kit.js';
import {drawHubStructure} from '../world-hubs.js';

export function drawArtHubStructure(place,height,point,hub=point?.hub,low=false){
 if(typeof place!=='function'||typeof height!=='function'||!point||!hub||
    ![point.x,point.z,point.r].every(Number.isFinite)||point.r<=0)
  throw new RangeError('Invalid hub art placement');
 const baseY=height(point.x,point.z);
 if(!Number.isFinite(baseY))throw new RangeError('Invalid hub terrain height');
 const rows=[];
 const upgraded=drawRegionalHubAsset((...args)=>rows.push(args),()=>baseY,point,hub,low);
 if(!upgraded){
  drawHubStructure(place,()=>baseY,point,hub);
  return {upgraded:false,footing:0};
 }
 // Extend the existing solid plinth downward on uneven terrain, never
 // flatten terrain or place a single foundation across the gate opening.
 const [shape,color,x,y,z,w,h,d]=rows[0];
 let footing=0;
 if(shape==='box'&&Math.abs(y-h/2-baseY)<.025&&w/2<=point.r&&d/2<=point.r){
  let lowest=baseY;
  for(const a of [-1,0,1])for(const b of [-1,0,1]){
   const sample=height(x+a*w/2,z+b*d/2);
   if(!Number.isFinite(sample))throw new RangeError('Invalid footing terrain height');
   lowest=Math.min(lowest,sample);
  }
  footing=baseY-lowest;
  if(footing>.025)place('box',color,x,(lowest+baseY+.02)/2,z,w,footing+.02,d,0,0);
  else footing=0;
 }
 for(const row of rows)place(...row);
 return {upgraded:true,footing};
}
