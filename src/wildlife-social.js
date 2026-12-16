// Local social ecology, evaluated from a frame snapshot, not update order.
// No new creatures, world geometry, items, timers outside simulation or saves.
const families=Object.freeze({
  mossbell:'grove',reedshield:'grove',slime:'grove',hare:'grove',
  rimeveil:'sky',stormfin:'sky',owl:'sky',wisp:'sky',ray:'sky',tideglow:'sky',starbloom:'sky',
  prismback:'stone',echocoil:'stone',golem:'stone',crab:'stone',
  briarfox:'trail',moonpelt:'trail',sandskein:'trail',
  cinderhorn:'solo',drake:'solo',
  seedhog:'grove',budtapir:'grove',copperboar:'solo',foamnewt:'grove',sailbeak:'trail',
  sunscarab:'stone',frostyak:'stone',windhoof:'trail',emberpang:'solo',nightfan:'trail'
})
export const socialLabels=Object.freeze({
  gather:'Sammelt Licht mit anderen',chorus:'Schwingt im Schwarm',watchmate:'Hält gemeinsam Wache',
  trailmates:'Zieht mit einem Weggefährten',sharedrest:'Ruht in Gesellschaft',space:'Macht einem Wesen Platz'
})
const actions={grove:'gather',sky:'chorus',stone:'watchmate',trail:'trailmates'}
const descriptions={
  grove:'Sucht in Lichtungen Gesellschaft und sammelt gemeinsam Licht.',
  sky:'Stimmt seine schwebenden Bewegungen auf nahe Schwarmwesen ab.',
  stone:'Hält mit verwandten Feldwesen Abstand und gemeinsam Wache.',
  trail:'Zieht gelegentlich mit anderen Weggefährten durch sein Revier.',
  solo:'Bleibt lieber allein und weicht anderen Feldwesen aus.'
}
export const socialDescription=id=>Object.hasOwn(families,id)?descriptions[families[id]]:null
const {hypot,min,max,floor}=Math
const cell=6,reach=5.8
const coordinate=v=>Number.isFinite(v?.x)&&Number.isFinite(v?.z)
const keyFor=(x,z)=>floor(x/cell)+','+floor(z/cell)
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const compare=(a,b)=>a<b?-1:a>b?1:0
function boundedTarget(a,x,z){
  const gap=hypot(x-a.home.x,z-a.home.z)
  if(gap>a.radius){x=a.home.x+(x-a.home.x)*a.radius/gap;z=a.home.z+(z-a.home.z)*a.radius/gap}
  const d=hypot(x-a.p.x,z-a.p.z),speed=min(a.routine.speed,d*2)
  return {x,z,dx:d>.12?(x-a.p.x)*speed/d:0,dz:d>.12?(z-a.p.z)*speed/d:0}
}
// Entries contain the original actor reference and its idle routine. Copy
// all positions before calculating any decision, so neighbor movement in one
// frame cannot influence a later actor in that same frame.
export function wildlifeRoutines(entries){
  const grid=new Map(),actors=[],out=new Map()
  for(const entry of entries){
    const {actor,id,home,position,habitat,radius,routine}=entry
    if(!actor||!Object.hasOwn(families,id)||!coordinate(home)||!coordinate(position)||
      !Number.isFinite(radius)||radius<=0||!routine||!Number.isFinite(routine.speed))continue
    const a={actor,id,home:{x:home.x,z:home.z},p:{x:position.x,y:position.y??0,z:position.z},
      habitat,radius,routine,family:families[id],key:id+'/'+home.x+'/'+home.z}
    actors.push(a);out.set(actor,routine)
    const key=keyFor(a.p.x,a.p.z)
    if(!grid.has(key))grid.set(key,[])
    grid.get(key).push(a)
  }
  for(const a of actors){
    const cx=floor(a.p.x/cell),cz=floor(a.p.z/cell)
    let nearest=null,neighbor=null,close=1.3,social=reach
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      for(const b of grid.get((cx+i)+','+(cz+j))??[]){
        if(a===b||Math.abs(a.p.y-b.p.y)>2.4)continue
        const d=dist(a.p,b.p)
        if(d<close||d===close&&nearest&&compare(b.key,nearest.key)<0){nearest=b;close=d}
        if(a.family==='solo'||a.family!==b.family||a.habitat!==b.habitat||
          a.routine.focus||b.routine.focus||a.routine.activity==='alert'||b.routine.activity==='alert'||
          a.routine.resting!==b.routine.resting)continue
        if(d<social||d===social&&neighbor&&compare(b.key,neighbor.key)<0){neighbor=b;social=d}
      }
    }
    const r=a.routine
    if(nearest){
      // Soft spacing even between unrelated species. Exact coincident
      // distinct anchors choose opposite deterministic directions.
      let dx=a.p.x-nearest.p.x,dz=a.p.z-nearest.p.z
      if(close<.001){
        dx=a.home.x-nearest.home.x;dz=a.home.z-nearest.home.z
        if(hypot(dx,dz)<.001){dx=compare(a.key,nearest.key);dz=0}
      }
      const d=hypot(dx,dz)
      if(d>.001){
        const step=max(.35,1.3-close+.4)
        out.set(a.actor,{...r,...boundedTarget(a,a.p.x+dx/d*step,a.p.z+dz/d*step),activity:'space',resting:false,focus:false})
      }
      continue
    }
    if(!neighbor)continue
    // Each animal keeps its own anchor and radius: approach a shared
    // meeting area with a gap, never move the spawn itself.
    const hx=neighbor.home.x-a.home.x,hz=neighbor.home.z-a.home.z,homeGap=hypot(hx,hz)
    const approach=min(.42,max(0,(homeGap-1.6)/(2*max(.001,homeGap))))
    const mx=a.home.x+hx*approach,mz=a.home.z+hz*approach
    const blend=r.resting?.8:.52
    const target=boundedTarget(a,r.x*(1-blend)+mx*blend,r.z*(1-blend)+mz*blend)
    out.set(a.actor,{...r,...target,activity:r.resting?'sharedrest':actions[a.family],lookX:neighbor.p.x,lookZ:neighbor.p.z})
  }
  return out
}
