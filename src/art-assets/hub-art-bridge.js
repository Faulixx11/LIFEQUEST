// Optional rendering adapter. WORLD retains layout, terrain and colliders.
import {drawRegionalHubAsset} from './regional-kit.js';
import {drawHubStructure} from '../world-hubs.js';
import {terrainFooting} from './hub-footing.js';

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
 const support=terrainFooting(height,point,baseY,rows[0]);
 if(support)place(...support.row);
 for(const row of rows)place(...row);
 return {upgraded:true,footing:support?.depth??0};
}
