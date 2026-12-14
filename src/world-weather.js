// WORLD W4: deterministic visual weather. No save mutation, wall clock or
// gameplay weather override; explicit player settings always take precedence.
const {min,max,exp,floor,imul,sin}=Math
const clamp=v=>max(0,min(1,v))
const mix=(a,b,t)=>a+(b-a)*t
const climates={
 marsh:[.62,.08],coast:[.43,.04],redwood:[.40,.08],blossom:[.30,.04],
 peak:[.15,.62],frost:[.05,.70],glacier:[.04,.80],dunes:[.04,0],
 sun:[.07,0],basalt:[.12,.02],dragon:[.13,.02],shadow:[.45,.12]
}
function random(seed,slot){
 let n=imul(seed|0,0x45d9f3b)^imul(slot|0,0x119de1f3)
 n=imul(n^(n>>>16),0x45d9f3b)
 return ((n^(n>>>16))>>>0)/4294967296
}
export function weatherTarget({mode,initial='Sonne',season,region='green',seed=86603,seconds=0}){
 if(mode!=='Auto')return mode==='Regen'?'Regen':mode==='Schnee'?'Schnee':'Sonne'
 const slot=floor(max(0,seconds)/90)
 if(slot===0)return initial==='Regen'||initial==='Schnee'?initial:'Sonne'
 let [rain,snow]=climates[region]??[.28,.07]
 if(season==='Winter'&&region!=='dunes'&&region!=='sun'){
  snow=min(.85,snow+rain*.75+.10);rain*=.25
 }else if(season==='Sommer'&&!['peak','frost','glacier'].includes(region)){rain+=snow;snow=0}
 const roll=random(seed,slot)
 return roll<snow?'Schnee':roll<snow+rain?'Regen':'Sonne'
}
export function visualWeather({mode,initial,season,seed}={}){
 const state={kind:'Sonne',rain:0,snow:0,cloud:0,wind:0}
 let origin=null
 return {state,update(t,dt,region){
  const first=origin===null
  if(first)origin=t
  const seconds=max(0,t-origin)
  const kind=weatherTarget({mode,initial,season,seed,region,seconds})
  const k=first?1:1-exp(-max(0,min(1,dt))*0.65)
  const rain=kind==='Regen'?1:0,snow=kind==='Schnee'?1:0
  state.kind=kind
  state.rain=mix(state.rain,rain,k);state.snow=mix(state.snow,snow,k)
  state.cloud=clamp(state.rain*.92+state.snow*.78)
  state.wind=.22+.55*state.rain+.25*state.snow+.12*sin(seconds*.21)
  return state
 }}
}
