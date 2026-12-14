// Renderer-independent terrain seating for existing solid landmark plinths.
// Uses actual primitive dimensions and yaw. No terrain or collision mutation.
export function terrainFooting(height,point,baseY,baseRow){
 if(typeof height!=='function'||!point||![point.x,point.z,point.r,baseY].every(Number.isFinite)||point.r<=0)
  throw new RangeError('Invalid footing input');
 if(!Array.isArray(baseRow))return null;
 const [shape,color,x,y,z,w,h,d,tilt=0,turn=0]=baseRow;
 if(shape!=='box'||![x,y,z,w,h,d,tilt,turn].every(Number.isFinite)||w<=0||h<=0||d<=0||
    Math.abs(tilt)>1e-8||Math.abs(y-h/2-baseY)>.025)return null;
 const c=Math.cos(turn),s=Math.sin(turn),samples=[];
 for(const a of [-1,0,1])for(const b of [-1,0,1]){
  const u=a*w/2,v=b*d/2,px=x+c*u+s*v,pz=z-s*u+c*v;
  if(Math.abs(px-point.x)>point.r+1e-6||Math.abs(pz-point.z)>point.r+1e-6)return null;
  samples.push([px,pz]);
 }
 let lowest=baseY;
 for(const [px,pz] of samples){
  const value=height(px,pz);
  if(!Number.isFinite(value))throw new RangeError('Invalid footing terrain height');
  lowest=Math.min(lowest,value);
 }
 const depth=baseY-lowest;
 if(depth<=.025||depth>2)return null; // excessive slopes require placement review
 return {depth,row:['box',color,x,(lowest+baseY+.02)/2,z,w,depth+.02,d,0,turn]};
}
// A decorator for any existing hub builder using the exact WORLD place
// contract. Render the original structure once; validate before emitting.
export function drawHubWithFooting(place,height,point,hub,low,draw){
 if(typeof place!=='function'||typeof draw!=='function'||typeof height!=='function'||!point||
  ![point.x,point.z,point.r].every(Number.isFinite)||point.r<=0)throw new RangeError('Invalid hub art placement');
 const baseY=height(point.x,point.z);
 if(!Number.isFinite(baseY))throw new RangeError('Invalid hub terrain height');
 const rows=[];
 draw((...row)=>rows.push(row),height,point,hub,low);
 const footing=terrainFooting(height,point,baseY,rows[0]);
 if(footing)place(...footing.row);
 for(const row of rows)place(...row);
 return {footing:footing?.depth??0,parts:rows.length+(footing?1:0)};
}
