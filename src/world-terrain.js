// WORLD W6: two terrain resolutions, one shared perimeter.
// The outer ring of every chunk uses the near grid even when the interior is
// coarse. Boundary polygons stitch the extra edge vertices without T-junctions.
import * as T from 'three'

export function terrainResolution(low,near){
 const edge=low?20:32
 return {edge,interior:near?edge:edge/2}
}

// Cache is local to one world instance: never share samples between seeds,
 // seasons or terrain functions. It retains only perimeter samples.
export const terrainEdgeLimit=4096
export function terrainGeometry({cx,cz,low,near,height,color,edgeCache}){
 const {edge,interior}=terrainResolution(low,near)
 const step=edge/interior
 const positions=[],colors=[],indices=[],boundary=[],ids=new Int32Array((edge+1)**2).fill(-1)
 const n=new T.Vector3(),h=.35
 const coord=(c,k)=>Math.fround(c-16+32*k/edge)
 function vertex(u,v){
  const key=v*(edge+1)+u
  if(ids[key]>=0)return ids[key]
  const x=coord(cx,u),z=coord(cz,v)
  const id=positions.length/3,onEdge=u===0||u===edge||v===0||v===edge
  if(onEdge){
   const cacheKey=x+','+z
   let row=edgeCache?.get(cacheKey)
   if(!row){
    const y=height(x,z),c=color(x,z,y)
    n.set(height(x-h,z)-height(x+h,z),2*h,height(x,z-h)-height(x,z+h)).normalize()
    row=[y,c.r,c.g,c.b,n.x,n.y,n.z]
    if(edgeCache){
     if(edgeCache.size>=terrainEdgeLimit)edgeCache.delete(edgeCache.keys().next().value)
     edgeCache.set(cacheKey,row)
    }
   }
   positions.push(x,row[0],z);colors.push(row[1],row[2],row[3])
   boundary.push([id,row[4],row[5],row[6]])
  }else{
   const y=height(x,z),c=color(x,z,y)
   positions.push(x,y,z);colors.push(c.r,c.g,c.b)
  }
  ids[key]=id
  return id
 }
 for(let v=0;v<edge;v+=step)for(let u=0;u<edge;u+=step){
  const a=vertex(u,v),b=vertex(u,v+step),c=vertex(u+step,v+step),d=vertex(u+step,v)
  if(step===1||(u>0&&v>0&&u+step<edge&&v+step<edge)){
   indices.push(a,b,d,b,c,d)
   continue
  }
  // Polygon follows the positive-Y winding. Only the outside edges need
  // intermediate vertices; neighbouring coarse interiors share whole edges.
  const polygon=[a]
  if(u===0)for(let k=1;k<step;k++)polygon.push(vertex(u,v+k))
  polygon.push(b)
  if(v+step===edge)for(let k=1;k<step;k++)polygon.push(vertex(u+k,v+step))
  polygon.push(c)
  if(u+step===edge)for(let k=step-1;k>0;k--)polygon.push(vertex(u+step,v+k))
  polygon.push(d)
  if(v===0)for(let k=step-1;k>0;k--)polygon.push(vertex(u+k,v))
  // Fan around an actual height sample; no degenerate triangles along
  // collinear exterior edges, including the four corner coarse cells.
  const center=vertex(u+step/2,v+step/2)
  for(let k=0;k<polygon.length;k++)indices.push(center,polygon[k],polygon[(k+1)%polygon.length])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 // Identical edge normals regardless of neighbouring mesh resolution.
 const norm=geo.attributes.normal
 for(const [i,x,y,z] of boundary)norm.setXYZ(i,x,y,z)
 geo.computeBoundingBox();geo.computeBoundingSphere()
 geo.userData.terrain={near,edge,interior,triangles:indices.length/3}
 return geo
}
