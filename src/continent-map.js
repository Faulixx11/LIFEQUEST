import {beacons} from './skyways.js'
import {roadStage,passage,storyPath,accessible,insideRoad} from './story-road.js'
import {scenicTrails} from './world-trails.js'
import {biomeAt,chapterHubAt,chapterHubs,gateNeeds} from './wilds.js'
import {waterBlend,smooth} from './world-atlas.js'
import {trials,lock} from './trials.js'

const {abs,hypot,round,min,max}=Math
const places=[
 {id:'green',name:'Greenhaven',x:0,z:12},
 {id:'gate',name:'Kristalltor',x:95,z:10},
 {id:'portal',name:'Waldtempel',x:118,z:10},
 ...chapterHubs,...beacons,
 ...trials.map(t=>({...t,name:t.title,trial:true}))
]
const lookup=id=>places.find(p=>p.id===id)
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function initNavigation(s){
 if(!lookup(s.destination)||s.journey&&s.wilds&&!accessible(s,lookup(s.destination)))s.destination=null
}
function target(s){
 const p=lookup(s.destination)
 if(!p||s.zone!=='green'||(p.trial&&!s.boss))return null
 if(!s.wilds.open&&p.x>97&&s.boss)return lookup('gate')
 return accessible(s,p)?p:null
}

// The streets are 96 m apart. Follow a road to a crossing on the
// destination street, with a detour around Greenhaven's inn and fence.
function streets(p,end,vertical){
 const points=[]
 function add(x,z){
  const a=points.at(-1)??p
  if(distance(a,{x,z})>.05)points.push({x,z})
 }
 function eastWest(x,to,z){
  const lane=u=>z===10&&abs(u)<30?12:z
  add(x,lane(x))
  if(z===10)for(const u of (x<to?[-32,-29,29,32]:[32,29,-29,-32])){
   if(u>min(x,to)&&u<max(x,to))add(u,lane(u))
  }
  add(to,lane(to))
 }
 if(vertical){
  const x=96*round(p.x/96),z=end.id==='green'?10:end.z
  add(x,p.z)
  add(x,z===10&&x===0?12:z)
  eastWest(x,end.x,z)
 }else{
  const z=10+96*round((p.z-10)/96)
  const x=['gate','portal'].includes(end.id)&&z!==10?96:end.x
  eastWest(p.x,x,z)
  if(z!==end.z&&x!==end.x) eastWest(x,end.x,end.z)
 }
 add(end.x,end.z)
 return points
}
function itinerary(s,player,end,valid){
 if(!end)return []
 const dx=abs(player.x-96*round(player.x/96))
 const dz=abs(player.z-10-96*round((player.z-10)/96))
 const campaign=storyPath(s,player,end)
 const options=[true,false].map(v=>streets(player,end,v))
 // Prefer the closest street. At crossings prefer the shorter route.
 const cost=(path,i)=>path.reduce((sum,b,k)=>sum+distance(path[k-1]??player,b),2*(i?dz:dx))
 if(cost(options[1],1)<cost(options[0],0))options.reverse()
 if(campaign)options.unshift(campaign)
 for(const path of options){
  while(path.length>1&&distance(player,path[0])<1.1)path.shift()
  if(!path.length)return [end]
  if(!valid)return path
  // Check only the upcoming stretch so distant cells needn't be generated.
  const next=path[0],d=distance(player,next),steps=Math.ceil(min(d,20)*4)
  let clear=true
  for(let i=1;i<=steps;i++){
   const t=i/steps*min(1,20/d)
   if(!valid(player.x+(next.x-player.x)*t,player.z+(next.z-player.z)*t)){clear=false;break}
  }
  if(clear)return path
 }
 return []
}
export function reached(s,player){
 const end=lookup(s.destination)
 return end&&s.zone==='green'&&distance(player,end)<1?end.name:null
}
export function navigation(s,player,valid,automatic=null){
 const end=automatic?lookup(automatic):target(s)
 if(!end)return null
 const next=itinerary(s,player,end,valid)[0]
 if(!next)return null
 return [end.name+(distance(player,end)<1?' · erreicht':''),next.x,next.z]
}

function ground(x,z,seed){
 const b=biomeAt(x,z,seed)
 const wet=b.id==='green'?abs(x)<45&&abs(z+5-smooth(4,17,abs(x))*(1.9*Math.sin(.15*x)+1.4*Math.cos(.31*x)))<2.8:waterBlend(x,z,seed)<.13
 return wet?'#307ea3':'#'+b.ground.toString(16).padStart(6,'0')
}
function mapSvg(s,player,route,focus,zoom){
 const width=[960,384,144,3072][zoom],height=width*.625,step=width/160
 const x=focus.x-width/2,z=focus.z-height/2
 // Merge adjacent samples into runs and paint one SVG path per colour.
 const fills=new Map(),stage=roadStage(s)
 let shade=''
 for(let j=0;j<100;j++){
  let last,start,hidden=-1
  for(let i=0;i<=160;i++){
   const fill=i<160?ground(x+(i+.5)*step,z+(j+.5)*step,s.wilds.seed):null
   if(i<160&&!insideRoad(stage,x+(i+.5)*step,z+(j+.5)*step)){if(hidden<0)hidden=i}
   else if(hidden>=0){shade+='M'+hidden+' '+j+'h'+(i-hidden)+'v1H'+hidden+'Z';hidden=-1}
   if(fill===last)continue
   if(last)fills.set(last,(fills.get(last)||'')+'M'+start+' '+j+'h'+(i-start)+'v1H'+start+'Z')
   start=i;last=fill
  }
 }
 const terrain=[...fills].map(([color,d])=>`<path fill="${color}" d="${d}"/>`).join('')
 const u=a=>((a-x)/width*800).toFixed(2),v=b=>((b-z)/width*800).toFixed(2)
 let roads=''
 for(let i=0;i<width/96+1;i++){
  const a=96*(Math.ceil(x/96)+i),b=10+96*(Math.ceil((z-10)/96)+i)
  roads+='M'+u(a)+' 0V500M0 '+v(b)+'H800'
 }
 const tracks=scenicTrails.map(t=>'<polyline stroke="#faeac4" stroke-width="3" stroke-dasharray="6 4" fill="none" points="'+t.points.map(([x,z])=>u(x)+','+v(z)).join(' ')+'"/>').join('')
 const line=route.length?[player,...route].map(p=>u(p.x)+','+v(p.z)).join(' '):''
 const markers=places.filter(p=>(!(p.trial||p.champion)||stage===6||!s.journey)&&(zoom!==3||p.champion||p.id==='green')).map(p=>{
  const selected=s.destination===p.id
  const label=zoom===0&&['gate','portal'].includes(p.id)?'':p.trial?'✧':p.name
  return `<g transform="translate(${u(p.x)} ${v(p.z)})">
   <path d="M0 -12L10 0 0 12 -10 0Z" fill="${!accessible(s,p)?'#756988':selected?'#ff855a':'#ffe19b'}" stroke="#382f31" stroke-width="4"/>
   <text y="${p.id==='gate'?39:-20}">${label}</text></g>`
 }).join('')
 return `<svg viewBox="0 0 800 500" style="display:block;width:100%;height:auto;aspect-ratio:8/5;border-radius:18px;margin:10px 0" role="img" aria-label="Gelände und Straßen · Norden oben">
 <g transform="scale(5)" shape-rendering="crispEdges">${terrain}</g>
 <path d="${roads}" fill="none" stroke="#ffe0a2" stroke-width="${zoom+2}" opacity=".72"/>
 <rect width="800" height="500" fill="#192636" opacity=".18"/>
 ${tracks}<path d="${shade}" transform="scale(5)" fill="#100f24" opacity=".66"/><polyline points="${line}" stroke="#302a38" stroke-width="10" fill="none"/>
 <polyline points="${line}" stroke="#ffca59" stroke-width="6" stroke-dasharray="14 5" fill="none"/>
 <g text-anchor="middle" font-size="26" font-weight="bold" fill="#fff9dc" stroke="#203435" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${markers}
 <text x="755" y="46">N</text><path d="M755 58l-13 30 13-7 13 7Z" stroke-width="3"/>
 <path d="M30 451v9h160v-9" fill="none" stroke="#fff9dc" stroke-width="4"/><text x="110" y="445">${width/5} m</text></g>
 ${player?`<circle cx="${u(player.x)}" cy="${v(player.z)}" r="13" fill="#56ffff" stroke="#163744" stroke-width="5"/>`:''}</svg>`
}

export function continentPage(page,arg,api){
 if(page!=='continent')return false
 const {s,nav,row,btn,card,panel}=api
 const player=s.zone==='green'?api.position():null
 const selected=lookup(s.destination),end=target(s)
 const route=itinerary(s,player,end,api.valid)
 const zoom=[1,2,3].includes(arg?.zoom)?arg.zoom:0
 const focus=zoom===3?{x:0,z:0}:zoom?(arg.focus&&selected||player||places[0]):{x:240,z:-182}
 const set=id=>{s.destination=id;api.save();api.go(page,{zoom,focus:false},true)}
 const choose=p=>!accessible(s,p)?'<small class="closed-place">◆ '+p.name+' · gesperrt</small>':btn((s.hubs?.includes(p.id)||s.trials?.won?.includes(p.id)?'✓ ':'')+p.name,()=>set(p.id),selected===p?'sun':'soft')
 const mode=(text,n,focus=false)=>nav(text,page,{zoom:n,focus},zoom===n&&!!arg?.focus===focus?'sun':'soft')
 const missing=gateNeeds(s)
 const detail=selected?.trial?lock(s,selected):selected?.label
 const status=!player?'Im Dungeon pausiert die Wegführung.':end?.id==='gate'&&!s.wilds.open?
  'Zuerst zum Kristalltor · '+(missing.join(' und ')||'Zum Öffnen ansprechen'):
  !route.length?'Suche den nächsten freien Weg.':'Nächster Wegpunkt · X '+round(route[0].x)+' / Z '+round(route[0].z)
 panel('Kontinent · Aetheria',
  row(mode('Übersicht',0),roadStage(s)===6?mode('Fernlande',3):'',player?mode('Umgebung',1):'',player?mode('Nah',2):'',selected?mode('Ziel',1,true):'')+
  mapSvg(s,player,route,focus,zoom)+
  '<small>'+(player?'● Du · '+(chapterHubAt(player.x,player.z)?.name??biomeAt(player.x,player.z,s.wilds.seed).name)+' · X '+round(player.x)+' / Z '+round(player.z):'Außenwelt')+' · ◆ Orte · Norden oben</small>'+
  '<p><b>'+ (roadStage(s)===6?'Freie Reise':'Helle Wege · Kapitelroute')+'</b> · '+passage[roadStage(s)]+'</p>'+
  (selected?card('<h3>'+selected.name+' · '+selected.x+' / '+selected.z+'</h3>'+(detail?'<p>'+detail+'</p>':'')+status+row(player?btn('Zu Fuß weiter',api.close):'',btn('Ziel löschen',()=>set(null),'soft')),'accent'):'<p>Wähle ein Ziel für die Wegführung zu Fuß.</p>')+
  row(...places.filter(p=>!p.trial&&!p.champion).map(choose))+
  (roadStage(s)===6?card('<h4>Fernlande</h4>'+row(nav('Acht Fernfeuer','skyways'),...beacons.map(choose))):'')+
  (roadStage(s)===6?card('<h4>✧ Freiwillige Prüfungen</h4>'+row(...places.filter(p=>p.trial).map(choose),nav('Sternenstraße','trials'))):'')+
  '<details class="card"><summary>Sechs Nebenwege · gestrichelt</summary>'+scenicTrails.map(t=>'<p><b>'+t.name+'</b> · '+Math.round(t.length)+' m<br>Von '+t.points[0].join(' / ')+' bis '+t.points.at(-1).join(' / ')+'</p>').join('')+'</details>'+
  (player&&s.oldTrail&&roadStage(s)===6?btn('Zum früheren Lager zurück',()=>{if(api.recoverTrail()){delete s.oldTrail;api.save();api.close()}}):'')+
  row(nav('Wilde Liga','fieldLeague'),nav('Ostweg','trail'),nav('Kapitel','regions'),nav('Schreine','atlas')))
 return true
}
