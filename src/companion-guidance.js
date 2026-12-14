// Companion guidance is read-only. WORLD/INTEGRATION supplies reachable,
// visible candidate sites; RPG/COLLECTION still own discovery and rewards.
const profiles={
  briarfox:{range:20,kinds:['resource','relic'],label:'Rankenspur'},
  moonpelt:{range:24,kinds:['relic','landmark'],label:'Mondspur'},
  tideglow:{range:20,kinds:['resource','landmark'],label:'Quelllicht'},
  rimeveil:{range:18,kinds:['relic','resource'],label:'Reiflicht'},
  sandskein:{range:24,kinds:['landmark','camp'],label:'Sandtanz'},
  stormfin:{range:26,kinds:['landmark','camp'],label:'Sturmsegel'}
}
export function siteSkill(bond){
  const p=profiles[bond?.id]
  if(!p||!Object.hasOwn(profiles,bond.id))return null
  return {...p,range:p.range+Math.max(0,Math.min(4,(bond.level??1)-1))}
}
export function chooseGuideSite(s,bond,player,sites,ignore=new Set()){
  const skill=siteSkill(bond)
  if(!skill||!Array.isArray(sites))return null
  const collected=new Set(Array.isArray(s.wilds?.collected)?s.wilds.collected:[])
  let best=null
  for(const p of sites){
    if(!p||typeof p.id!=='string'||p.id.length>120||!p.id||
      typeof p.label!=='string'||!p.label||p.label.length>120||
      !Number.isFinite(p.x)||!Number.isFinite(p.z)||!skill.kinds.includes(p.kind)||
      p.reachable!==true||p.available!==true||collected.has(p.id)||ignore.has(p.id))continue
    // Also enforce the existing east gate on the overworld even if a provider
    // accidentally returns a candidate on the other side.
    if(s.wilds?.open===false&&p.x>=97.6)continue
    const distance=Math.hypot(player.x-p.x,player.z-p.z)
    if(distance<3.2||distance>skill.range)continue
    if(!best||distance<best.distance||distance===best.distance&&p.id<best.id)best={id:p.id,label:p.label,x:p.x,z:p.z,kind:p.kind,distance}
  }
  return best
}
export function guideDirection(player,target,heading){
  const dx=target.x-player.x,dz=target.z-player.z
  const delta=Math.atan2(Math.sin(Math.atan2(dx,dz)-heading),Math.cos(Math.atan2(dx,dz)-heading))
  const a=Math.abs(delta)
  return a<Math.PI/6?'voraus':a>5*Math.PI/6?'hinter dir':delta<0?'rechts':'links'
}
export function guideText(player,target,heading){
  return target.label+' · '+Math.ceil(Math.hypot(target.x-player.x,target.z-player.z))+' m · '+guideDirection(player,target,heading)
}
