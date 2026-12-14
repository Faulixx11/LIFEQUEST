// WORLD W2/W3: authored alternative routes through the existing atlas.
// Coordinates are world-space metres, permanent for future map integrations.
// All endpoints meet the legacy road grid; no new gates, rewards or save IDs.
const definitions=[
 ['west-ridge','Westlicher Höhenweg',[[-192,-182],[-211,-204],[-240,-224],[-264,-250],[-288,-278]]],
 ['highland-traverse','Hochland-Querweg',[[288,-278],[309,-257],[334,-231],[358,-210],[384,-182]]],
 ['south-lake-trail','Seeuferpfad',[[-384,202],[-360,220],[-339,250],[-310,271],[-288,298]]],
 ['eastwind-trail','Ostwindpfad',[[576,202],[598,226],[624,246],[652,273],[672,298]]],
 ['stormpeak-approach','Wolkenpass-Zuweg',[[96,-374],[118,-350],[144,-329],[170,-299],[192,-278]]],
 ['silver-coast-approach','Küstenbogen',[[288,10],[310,29],[335,55],[359,77],[384,106]]]
]
const {min,max,sqrt,hypot}=Math
export const scenicTrails=Object.freeze(definitions.map(([id,name,points])=>Object.freeze({
 id,name,points:Object.freeze(points.map(p=>Object.freeze(p))),
 length:points.slice(1).reduce((sum,[x,z],i)=>sum+hypot(x-points[i][0],z-points[i][1]),0)
})))
const corridors=scenicTrails.map(({points})=>{
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
 return {minX:min(...xs),maxX:max(...xs),minZ:min(...zs),maxZ:max(...zs),
  segments:points.slice(1).map(([x,z],i)=>{
   const [a,b]=points[i],dx=x-a,dz=z-b
   return {a,b,dx,dz,inverse:1/(dx*dx+dz*dz)}
  })}
})

// Exact point-to-polyline distance, with cheap rectangle rejection. The
// caller passes the existing grid distance so distant queries avoid all
// segment work. Distances are independent of seed and streaming order.
export function scenicDistance(x,z,limit=Infinity){
 let best=limit*limit
 for(const c of corridors){
  const u=max(c.minX-x,0,x-c.maxX),v=max(c.minZ-z,0,z-c.maxZ)
  if(u*u+v*v>=best)continue
  for(const s of c.segments){
   const dx=x-s.a,dz=z-s.b
   const t=max(0,min(1,(dx*s.dx+dz*s.dz)*s.inverse))
   const a=dx-t*s.dx,b=dz-t*s.dz
   best=min(best,a*a+b*b)
  }
 }
 return min(limit,sqrt(best))
}
