// WORLD W6: two terrain resolutions, one shared perimeter.
// The outer ring of every chunk uses the near grid even when the interior is
// coarse. Boundary polygons stitch the extra edge vertices without T-junctions.
import * as T from 'three'

export function terrainResolution(low,near){
 const edge=low?20:32
 return {edge,interior:near?edge:edge/2}
}

export function terrainGeometry({cx,cz,low,near,height,color}){
 const {edge,interior}=terrainResolution(low,near)
 const step=edge/interior
 const positions=[],colors=[],indices=[],boundary=[],ids=new Map()
 const coord=(c,k)=>Math.fround(c-16+32*k/edge)
 function vertex(u,v){
  const key=u+','+v
  if(ids.has(key))return ids.get(key)
  const x=coord(cx,u),z=coord(cz,v),y=height(x,z)
  const id=positions.length/3
  positions.push(x,y,z)
  const c=color(x,z,y);colors.push(c.r,c.g,c.b)
  if(u===0||u===edge||v===0||v===edge)boundary.push(id)
  ids.set(key,id)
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
 const pos=geo.attributes.position,norm=geo.attributes.normal,n=new T.Vector3(),h=.35
 for(const i of boundary){
  const x=pos.getX(i),z=pos.getZ(i)
  n.set(height(x-h,z)-height(x+h,z),2*h,height(x,z-h)-height(x,z+h)).normalize()
  norm.setXYZ(i,n.x,n.y,n.z)
 }
 geo.computeBoundingBox();geo.computeBoundingSphere()
 geo.userData.terrain={near,edge,interior,triangles:indices.length/3}
 return geo
}
