// Deterministic local wildlife routines. No spawns, rewards or wall-clock
// dependencies in the sampler; the scene resolves its selected environment once.
const profiles={
  mossbell:['day','Regen',1.8,1.05,14,.34,'forage','curious'],
  briarfox:['dusk','Sonne',3.3,1.6,17,.29,'trail','skittish'],
  prismback:['day','Sonne',.85,.56,22,.55,'watch','sentinel'],
  rimeveil:['dusk','Schnee',2.4,1.28,16,.39,'flutter','skittish'],
  cinderhorn:['day','Sonne',2.1,1.03,20,.4,'patrol','territorial'],
  sandskein:['day','Sonne',3.3,1.48,15,.24,'circle','orbit'],
  echocoil:['night','Regen',.95,.49,24,.55,'watch','sentinel'],
  tideglow:['dusk','Regen',2.4,1.04,18,.31,'drift','curious'],
  moonpelt:['night','Sonne',3.0,1.5,19,.32,'trail','skittish'],
  stormfin:['day','Schnee',3.5,1.43,16,.28,'circle','orbit'],
  starbloom:['night','Sonne',2.0,.92,20,.42,'bloom','curious'],
  reedshield:['day','Regen',1.15,.52,23,.5,'forage','sentinel']
}
export const routineIds=Object.keys(profiles)
export const routineLabels={forage:'Sammelt Licht',trail:'Folgt einer Spur',watch:'Hält Wache',flutter:'Flattert',patrol:'Erkundet sein Revier',circle:'Zieht Kreise',drift:'Schwebt',bloom:'Öffnet seine Blüte',rest:'Ruht',alert:'Aufmerksam'}
const {sin,cos,PI,hypot}=Math
const TAU=2*PI
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const mod=(v,n)=>((v%n)+n)%n
export function ecologyEnvironment(s,now=new Date()){
  const hour=now.getHours()
  const day=s.time==='Auto'?(hour>=21||hour<6?'Nacht':hour>=18||hour<8?'Abend':'Tag'):s.time
  const season=s.season==='Auto'?(['Winter','Frühling','Sommer','Herbst'][Math.floor(((now.getMonth()+1)%12)/3)]):s.season
  const weather=s.weather==='Auto'?(now.getDate()%4===1?(season==='Winter'?'Schnee':'Regen'):'Sonne'):s.weather
  return {day:day==='Nacht'?'night':day==='Abend'?'dusk':'day',weather:weather||'Sonne'}
}
export function ecologyProfile(id){
  const p=profiles[id]
  if(!p)return null
  const [preferred,weather,radius,speed,cycle,restFraction,activity,behavior]=p
  return {preferred,weather,radius,speed,cycle,restFraction,activity,behavior}
}
export function routineSample(id,{time=0,seed=86603,home,player,position=home,environment={day:'day',weather:'Sonne'}}){
  const p=ecologyProfile(id)
  if(!p)return null
  // Local stable offset: same world seed, home, scene time and climate => same routine.
  let n=Math.imul(Math.round(home.x*16),0x1f123bb5)^Math.imul(Math.round(home.z*16),0x5491333)^(seed|0)
  for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619)
  n=Math.imul(n^(n>>>16),0x7feb352d)
  const offset=((n>>>0)/4294967296)
  const favored=environment.day===p.preferred
  const weatherMatch=environment.weather===p.weather
  const rest=clamp(p.restFraction+(favored?-.13:.19)+(weatherMatch?-.08:.06),.12,.8)
  const phase=mod(time+offset*p.cycle,p.cycle)/p.cycle
  const sleeping=phase<rest
  const d=hypot(player.x-position.x,player.z-position.z)
  const a=offset*TAU+time*(p.activity==='circle'?.32:.16)
  const radius=p.radius*(weatherMatch?1:.75)*(favored?1:.72)
  let x=home.x+cos(a)*radius,z=home.z+sin(a*(p.activity==='trail'?1.7:1))*radius
  let activity=p.activity,speed=p.speed*(favored?1:.76),focus=false
  if(sleeping){x=home.x;z=home.z;activity='rest';speed*=.65}
  // Curiosity and shyness remain recognizable in all climates; never approach
  // into the automatic encounter radius or leave the bounded home range.
  if(p.behavior==='curious'&&d>5.7&&d<9&&!sleeping){
    x=position.x+(player.x-position.x)/d;z=position.z+(player.z-position.z)/d;focus=true
  }else if(p.behavior==='skittish'&&d>3&&d<5.2){
    x=position.x-(player.x-position.x)*1.5/d;z=position.z-(player.z-position.z)*1.5/d;activity='alert';focus=true
  }
  const away=hypot(x-home.x,z-home.z)
  if(away>p.radius){x=home.x+(x-home.x)*p.radius/away;z=home.z+(z-home.z)*p.radius/away}
  const gap=hypot(x-position.x,z-position.z)
  return {activity,resting:activity==='rest',x,z,speed,focus,dx:gap>.12?(x-position.x)/gap*Math.min(speed,gap*2):0,dz:gap>.12?(z-position.z)/gap*Math.min(speed,gap*2):0}
}
// Passive companion field skills use existing toast and world-space pulse paths.
// No new controls, currency or world access permissions.
const hints={
  briarfox:['trail',18,'Rankenspur'],moonpelt:['trail',20,'Mondspur'],
  tideglow:['light',18,'Quelllicht'],rimeveil:['light',16,'Reiflicht'],
  sandskein:['wind',17,'Sandtanz'],stormfin:['wind',20,'Sturmsegel']
}
export function companionHint(bond){
  const h=hints[bond?.id]
  if(!h)return null
  return {kind:h[0],range:h[1]+Math.max(0,(bond.level??1)-1),label:h[2]}
}
export function hintText(bond,kind,target,distance){
  const action=kind==='trail'?'findet eine Spur':kind==='light'?'beleuchtet eine Spur':'spürt eine Resonanz'
  return bond.name+' · '+companionHint(bond).label+': '+action+' von '+target+' · '+Math.ceil(distance)+' m'
}
export function normalizeFieldNotes(raw,observed){
  const out={}
  for(const id of observed){
    const n=raw?.[id]
    if(!profiles[id]||!n||typeof n!=='object')continue
    if(!Object.hasOwn(routineLabels,n.activity)||!['day','dusk','night'].includes(n.day)||!['Sonne','Regen','Schnee','Nebel','Sturm'].includes(n.weather))continue
    if(typeof n.habitat!=='string'||!/^[a-z]{1,24}$/.test(n.habitat))continue
    out[id]={activity:n.activity,day:n.day,weather:n.weather,habitat:n.habitat}
  }
  return out
}
export const dayLabels={day:'Tag',dusk:'Abend',night:'Nacht'}
