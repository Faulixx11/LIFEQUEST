import {beacons,skyAt,readySky,lightSky} from './skyways.js'
import {frontier,astrolabe} from './road-art.js'
import {initWildheart,keepers,circuit,awardCircuit,revive,sightings} from './wildheart.js'
import {wayfarer,waypost} from './wayfarer-art.js'
import {ecologyEnvironment} from './creature-ecology.js'
import {roadStage,passage,insideRoad} from './story-road.js'
import {roadDistance} from './world-atlas.js'
import * as T from 'three'
import {green} from './green.js'
import {chapters,chapterAt,completeChapter,canEnter,available,initJourney} from './journey.js'
import {chapterWorldPoint,chapterHubAt,chapterHubs} from './world-hubs.js'
import {trials,initTrials,roadBonus,lock,finishTrial} from './trials.js'
import {navigation,reached} from './continent-map.js'
import {temple,symbols} from './temple.js'
import {battle,faunaPet,travelBoost} from './battle.js'
import {biomeAt,gateNeeds} from './wilds.js'
import {gather,fragment,travel} from './economy.js'
import {traveler,companion,gem,ring,sphere,rod,part,dispose} from './traveler.js'
const {cos,sin,abs,max,min,hypot,PI}=Math
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const clamp=(x,a,b)=>min(b,max(a,x))
export const shrines=[[-23,9,'Blütenfels'],[-20,-15,'Hain der Echos'],[19,-23,'Sternwarte']]
export function checkForestKey(s){
 if(!s.rpg.key&&s.wilds.fragment&&shrines.every((_,i)=>s.visits.includes(i)))s.rpg.key=true
 return s.rpg.key
}
export function field(r,canvas,s,api){
 const {toast,save,sound,go}=api
 let scene,camera,map,hero,combat,pet,fx=[],walls=[],spots=[],dungeon,visual,preview,active,low,shown,aim,time=0,stamp=0,foot=0,creatures=[],loading=false
 let yaw=0,pitch=.15,zoom=6.5,jump=0,vy=0,walk=0,held={},joy=[0,0],drag,elapsed=0,progress=0,cinema=0
 const player=vec(),follow=vec(),anchor=new T.Group()
 let chapter,progression,solved,cleared=false
 const height=(x,z)=>map.height(x,z)
 const roaming=new Map()
 const region=()=>biomeAt(player.x,player.z,s.wilds.seed)
 if(!s.journey?.eldoria)initJourney(s)
 if(!s.trials)initTrials(s)
 if(!s.wildheart)initWildheart(s)
 let duel=null,wildSlots=[]
 s.hubs??=[]
 let trial=null,district=null,engaged=false,lastStage=-1,notice=0
 const allowed=(x,z)=>dungeon||insideRoad(roadStage(s),x,z)
 function remind(){if(time>=notice){notice=time+3.5;toast('Kapitelgrenze · '+passage[roadStage(s)])}}
 const residents=new Map(chapterHubs.map(h=>{
  const c=chapterAt(h.id)
  const [a,b]=h.id==='coast'?['crab','ray']:h.id==='peak'?['drake','owl']:['owl','golem']
  return [h.id,[...c.foes,[a,12,4],[b,-12,-8]].map(([type,x,z])=>({
   type,x:h.x+x,z:h.z+z,scale:1.15+.22*chapters.indexOf(c),variant:false,biome:c.id
  }))]
 }))
 function stream(){
  if(!map.stream)return
  const hub=chapterHubAt(player.x,player.z,42)
  const key=hub&&available(s,chapterAt(hub.id))?hub.id:null
  if(!map.stream(player)&&key===district&&lastStage===roadStage(s))return
  lastStage=roadStage(s)
  district=key
  const active=new Set(map.foes.filter(o=>allowed(o.x,o.z)&&!chapterHubAt(o.x,o.z,31)))
  for(const foe of residents.get(key)??[])active.add(foe)
  for(const o of wildSlots)if(dist(player,o)<58&&allowed(o.x,o.z)){
   if(!o.checked){
    o.checked=true
    if(!valid(o.x,o.z)){
     const safe=map.safeSpawn(o.x,o.z)
     if(safe&&dist(o,safe)<4&&valid(safe.x,safe.z)){o.x=safe.x;o.z=safe.z}
     else o.skip=true
    }
   }
   if(!o.skip)active.add(o)
  }
  for(const [spawn,root] of roaming)if(!active.has(spawn)){
   combat.remove(root);roaming.delete(spawn)
  }
  for(const spawn of active){
   if(roaming.has(spawn)||spawn.type==='mini'&&s.wilds.fragment)continue
   roaming.set(spawn,combat.add(spawn.type,spawn.x,spawn.z,spawn))
  }
 }
 function nearbySites(){
  const result=[]
  for(const p of map.sites??[]){
   const d=dist(player,p)
   if(d>30||!p.loot||s.wilds.collected.includes(p.id))continue
   let reachable=true
   for(let u=.35;u<d;u+=.35)if(!valid(player.x+(p.x-player.x)*u/d,player.z+(p.z-player.z)*u/d)){reachable=false;break}
   const kind=p.loot==='chest'?'relic':p.loot==='camp'?'camp':'resource'
   if(reachable)result.push({...p,kind,available:true,reachable:true})
  }
  return result
 }
 function sites(){
  if(!map.stream)return spots
  const other=map.sites.filter(p=>allowed(p.x,p.z)&&!s.wilds.collected.includes(p.id)&&(p.id!=='gate'||!s.wilds.open)).map(p=>({
   ...p,rad:p.id==='gate'?4:3,page:'wild',arg:p,label:p.id==='gate'?'Kristalltor · '+(gateNeeds(s).join(' + ')||'Öffnen'):p.label
  }))
  if(!s.wilds.open&&player.x>94&&abs(player.z-10)>4)other.push({
   x:98,z:player.z,label:'Kristallbarriere · Ostweg finden',page:'trail',rad:4
  })
  return spots.concat(other)
 }
 function wildAction({id,loot}){
  if(id==='portal')return go('portal')
  if(id==='gate'){
   const needs=gateNeeds(s)
   if(needs.length){toast('Es fehlt noch · '+needs.join(' + '));return go('trail')}
   s.wilds.open=true
   toast('Crystal Valley ist offen · Die Säulen im Osten führen zum Tempel.')
  }else if(loot==='camp')return go('camp',region().id)
  else{
   if(s.wilds.collected.includes(id))return
   s.wilds.collected.push(id)
   if(loot==='chest'){
    s.rpg.treasure+=5;s.coins+=12
    toast('Truhe · +12 Gold · +5 Schatzpunkte · +1 '+gather(s,'crystal'))
   }else toast('+1 '+gather(s,loot))
  }
  sound('reward');save();api.hud?.()
 }
 function block(x,z,w,d=w){walls.push({x,z,w,d})}
 function valid(x,z){
  return allowed(x,z)&&map.inside(x,z)&&!(dungeon&&solved.length<3&&abs(z-2)<.55)&&!walls.some(o=>abs(o.x-x)<o.w+.24&&abs(o.z-z)<o.d+.24)
 }
 function move(p,dx,dz){
  if(p===player&&!allowed(p.x+dx,p.z+dz))remind()
  let steps=max(1,Math.ceil(hypot(dx,dz)/.16))
  for(let i=0;i<steps;i++){
   if(valid(p.x+dx/steps,p.z))p.x+=dx/steps
   if(valid(p.x,p.z+dz/steps))p.z+=dz/steps
  }
  p.y=height(p.x,p.z)
 }
 function checkpoint(){
  if(dungeon)return
  const {x,z}=player
  s.campPosition={x,z}
  const hub=chapterHubAt(x,z)
  if(hub&&!s.hubs.includes(hub.id)){
   s.hubs.push(hub.id);toast('Entdeckt · '+hub.name);save()
  }
  if(trial&&dist(player,trial.t)>(trial.t.champion?12:28))endTrial()
  if(duel&&dist(player,duel.k)>12)endDuel()
  const arrived=reached(s,player)
  if(arrived){s.destination=null;toast('Ziel erreicht · '+arrived);save()}
 }
 function warp(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))return false
  if(!allowed(x,z)){remind();return false}
  endDuel()
  const safe=map.safeSpawn?.(x,z)
  if(safe){x=safe.x;z=safe.z}
  for(let d=0;d<6;d+=.3)for(let a=0;a<6.28;a+=.39){
   const u=x+d*cos(a),v=z+d*sin(a)
   if(!valid(u,v))continue
   player.set(u,height(u,v),v);jump=vy=0;follow.copy(player);anchor.position.copy(player);yaw=0;pitch=dungeon?.34:.15;reset()
   checkpoint();stream();return true
  }
  return false
 }
 function endDuel(){
  if(!duel)return
  combat.remove(duel.root);duel=null
  toast('Staffel beendet · Du kannst neu antreten.')
 }
 function nextRival(){
  const {team,index,k,scale}=duel
  const [x,z]=k.arena
  if(!valid(x,z))return false
  duel.root=combat.add(team[index],x,z,{scale,rival:true,variant:false})
  if(!duel.root)return false
  toast(k.name+' · Begegnung '+(index+1)+' / '+team.length+' · Bleib im Umkreis von 12 m.')
  return true
 }
 function compete(id){
  const k=keepers.find(v=>v.id===id)
  if(!active||!k||dungeon||trial||duel||dist(player,k)>3.4)return false
  const match=circuit(s,k)
  if(match.locked||!valid(...k.arena))return false
  combat.prepareRelay(match.bonus)
  duel={k,...match,index:0}
  if(nextRival())return true
  duel=null;return false
 }
 function startCatch(){
  if(dungeon||duel||trial||api.busy())return
  const ticket=combat.attempt()
  if(ticket)go('wildBond',ticket)
  else toast('Wilde Wesen erst beobachten oder auf 36 % Leben schwächen.')
 }
 function visiblePath(p){
  const d=dist(player,p)
  for(let i=.28;i<d-.25;i+=.28){
   if(!valid(player.x+(p.x-player.x)*i/d,player.z+(p.z-player.z)*i/d))return false
  }
  return true
 }
 function fly(id){
  const b=skyAt(id)
  if(!active||!b||duel||trial||dungeon||roadStage(s)!==6||!s.wildheart.beacons.includes(id))return false
  if(!warp(b.x,b.z))return false
  save();return true
 }
 function endTrial(){
  if(!trial)return
  for(const root of trial.roots)combat.remove(root)
  trial=null;toast('Prüfung beendet · Du kannst es am Licht erneut versuchen.')
 }
 function challenge(id){
  const beacon=skyAt(id),t=beacon??trials.find(v=>v.id===id)
  if(!active||!t||trial||duel||dungeon||dist(player,t)>=4.5||(beacon?!readySky(s,t):lock(s,t)))return false
  if(beacon)combat.prepareRelay(false)
  const types=beacon?[t.champion]:t.type==='pair'?['rimeoracle','amberwarden']:[t.type]
  const roots=new Set()
  for(const [i,type] of types.entries()){
   const p=map.safeSpawn(t.x+(i?5:-5),t.z)
   const root=p&&combat.add(type,p.x,p.z,{scale:t.scale,variant:false,evolved:!!beacon,rival:!!beacon})
   if(!root){for(const m of roots)combat.remove(m);return false}
   roots.add(root)
  }
  trial={t,roots}
  toast(t.title+' · Bleib im Umkreis von '+(beacon?12:28)+' m.')
  return true
 }
 function spot(x,z,label,page,arg,rad=2.65){spots.push({x,z,label,page,arg,rad})}
 function objective(){
  if(dungeon){
   if(cleared)return ['Zum Ausgang',0,16]
   if(solved.length<3)return ['Erwecke die Siegel · '+solved.length+'/3',0,6]
   if(chapter?.id==='peak'&&player.z>-9)return player.z>-2.6?['Zur Westbrücke',0,-3.6]:['Über die Westbrücke',-4.4,player.x> -3?-3.6:-10]
   return ['Befreie '+(chapter?.boss??'Elyr'),0,-16]
  }
  if(duel)return [duel.k.name+' · Staffel '+(duel.index+1)+'/'+duel.team.length,duel.root.position.x,duel.root.position.z]
  if(trial)return [trial.t.title+' · '+trial.roots.size+' übrig',trial.t.x,trial.t.z]
  if(!s.met&&!s.boss&&!s.wilds.open)return ['Sprich mit Elara',-2,7]
  const route=navigation(s,player,valid)
  if(route)return route
  if(s.boss&&s.wilds.open){
   const next=chapters.find(c=>!s.journey[c.id].won)
   if(next){
    const road=navigation(s,player,valid,next.id)
    if(road&&(!chapterHubAt(player.x,player.z,28)||district!==next.id))return road
    const j=s.journey[next.id]
    const [x,z,title]=!j.met?[-2,7,'Sprich mit '+next.npc]:canEnter(s,next)?[0,-18,next.hall]:
      next.landmarks.find((_,i)=>!j.sites.includes(i))
    const p=chapterWorldPoint(next.id,x,z)
    return [title,p.x,p.z]
   }
   const t=trials.find(v=>!s.trials.won.includes(v.id))
   return t?navigation(s,player,valid,t.id)??[t.title,t.x,t.z]:['Erkunde die Welt · M',0,12]
  }
  if(s.waypoint!=null&&!s.visits.includes(s.waypoint)){
   let [x,z,n]=shrines[s.waypoint];return [n,x,z]
  }
  if(s.wilds.fragment&&!s.rpg.key){
   const [x,z,n]=shrines.find((_,i)=>!s.visits.includes(i))??[0,-27,'Waldtor']
   return [n+' · Waldschlüssel',x,z]
  }
  if(s.wilds.open)return ['Betritt den Waldtempel',118,10]
  if(!s.wilds.fragment){
   if(!s.wilds.collected.includes('herb')&&player.x<40)return ['Mondkraut am Ostweg',32,10]
   return ['Befreie Sylvar · Ostweg',72,10]
  }
  return [s.rpg.key?'Öffne das Kristalltor':'Verdiene den Waldschlüssel',95,10]
 }
 function win(type,x,z,root){
  if(duel?.root===root){
   if(++duel.index<duel.team.length){
    if(!nextRival())endDuel()
    return
   }
   const {k,rank,xp}=duel;duel=null
   if(awardCircuit(s,k,rank)){
    sound('reward');save();api.hud?.();go('ribbon',{id:k.id,rank,xp})
   }
   return
  }
  if(trial?.roots.delete(root)){
   sound('reward')
   if(trial.roots.size){toast('Ein Licht fehlt noch.');return}
   const {t}=trial;trial=null
   if(t.champion){lightSky(s,t);save();api.hud?.();go('skyways',t.id);return}
   finishTrial(s,t);save();api.hud?.();go('trials',t.id);return
  }
  sound('reward')
  if(type==='mini'&&!s.wilds.fragment){
   if(!s.bestiary.includes(type))s.bestiary.push(type)
   s.xp+=25;s.rpg.essence+=4
   toast('Sylvar ist frei · +25 XP · +4 Essenz · '+fragment(s))
   checkForestKey(s);save();api.hud?.();return
  }
  if(type==='boss'){
   cleared=true
   if(chapter){
    const first=completeChapter(s,chapter)
    save();go('chapterWin',first);return
   }
   if(!s.boss){s.boss=true;s.xp+=50;s.rpg.essence+=12;s.rpg.treasure+=20;if(!s.rpg.owned.includes('nova'))s.rpg.owned.push('nova');save();go('victory')}
   else toast('Elyr ist frei · Wiederholung abgeschlossen')
  }else{
   if(!s.bestiary.includes(type)){s.bestiary.push(type);s.xp+=5;s.rpg.materials.crystal+=1;save();toast('Neuer Eintrag · +5 XP und ein Kristall')}
   else {toast('Der Geist ist zur Ruhe gekommen.');save()}
  }
 }
 function marker(x,y,z,c,size=.16){
  let m=gem(scene,c,x,y,z,size,size*1.6)
  let orb=ring(scene,'#ffe0a2',x,y,z,size*1.55,.013);fx.push(t=>{m.rotation.y=t*1.8;orb.position.y=m.position.y=y+.1*sin(t*2);orb.quaternion.copy(camera.quaternion)})
  return m
 }
 function runestone(x,z,i,label,inside,local=chapter){
  const progress=local?s.journey[local.id]:s
  let y=height(x,z),g=new T.Group();scene.add(g);g.position.set(x,y,z)
  block(x,z,.49);rod(g,'#304250',0,.2,0,.76,.4,.55);rod(g,'#c29b5d',0,.44,0,.56,.11,.52)
  rod(g,'#51617b',0,.67,0,.44,.38,.32)
  let c=['#80ffad','#ffcd74','#80eaff'][i],m=gem(g,c,0,1.42,0,.278,.445)
  let circle=ring(g,c,0,1.42,0,.53,.024)
  if(local&&!inside){
   if(local.id==='peak'){
    const vane=new T.Group();g.add(vane);vane.position.y=3.35
    rod(g,'#694740',0,2.38,0,.063,2.3)
    part(vane,new T.BoxGeometry(2.42,.09,.09),'#ffcc79')
    part(vane,new T.ConeGeometry(.33,.63,4),'#ffb347',1.21).rotation.z=-PI/2
    part(vane,new T.BoxGeometry(.61,.53,.11),'#bf4962',-.87)
    fx.push(t=>{vane.rotation.y=progress.sites.includes(i)?PI/2:sin(t*1.7)*.9})
   }else if(local.id==='eldoria'){
    const dial=ring(g,'#ffcb71',0,1.42,0,.91,.048)
    for(let k=0;k<4;k++)gem(g,'#adfff2',sin(k*PI/2)*.91,1.42+cos(k*PI/2)*.91,0,.11,.21)
    fx.push(t=>{dial.rotation.y=progress.sites.includes(i)?0:t*.61})
   }else if(i===0){
    for(let k of [-1,1])rod(g,'#765031',k*.88,1.72,0,.086,3.44)
    part(g,new T.BoxGeometry(2,.14,.24),'#935634',0,3.45)
    const bell=new T.Group();g.add(bell);bell.position.y=3.4
    rod(bell,'#fbbf47',0,-.52,0,.5,.75,.22)
    rod(bell,'#ef9439',0,-.89,0,.57,.13)
    sphere(bell,'#56324a',0,-1.04,0,.14)
    fx.push(t=>{bell.rotation.z=progress.sites.includes(i)?.19*sin(t*3):0})
   }
  }
  fx.push(t=>{m.rotation.y=t;m.position.y=1.42+.085*sin(t*2+i);circle.rotation.y=.4*sin(t);circle.rotation.z=t;circle.scale.setScalar((inside?solved:local?progress.sites:s.visits).includes(i)?1.35:1)})
  spot(x,z,label,inside?(chapter?'chapterSeal':'seal'):local?'landmark':'shrine',i,3.2)
 }
 function guideAt(x,z,c){
  x-=2;z+=7
  let guide
  block(x,z,.28)
  marker(x,height(x,z)+2.55,z,'#ffda67')
  spot(x,z,c?c.npc+' · '+c.role:'Elara · Wegweiserin',c?'chapterNPC':'elara',null,3.6)
  fx.push(t=>{
   const dx=player.x-x,dz=player.z-z
   if(hypot(dx,dz)>60){if(guide)guide.visible=false;return}
   if(!guide){
    guide=traveler({skin:'#e3ae80',shirt:c?.id==='eldoria'?'#308687':'#743f76',hair:c?'#3c253d':'#d8c399',cut:c?1:3,hat:0,pants:'#474168',shoes:'#473233'},{armor:c?.id==='peak'?'flame':c?'oak':'moon',weapon:'frost'})
    guide.position.set(x,height(x,z),z);scene.add(guide)
   }
   guide.visible=true;guide.rotation.y=Math.atan2(dx,dz);guide.userData.run(t,0,0,false,false)
   guide.position.y=height(x,z)
  })
 }
 function addKeeper(k){
  const {x,z,colour}=k
  spot(x,z,k.name+' · '+k.role,'keeper',k.id,3.35)
  const px=x+k.post*1.35
  block(x,z,.29);block(px,z,.42)
  let person,post
  fx.push(t=>{
   const dx=player.x-x,dz=player.z-z
   if(hypot(dx,dz)>60){if(person)person.visible=post.visible=false;return}
   if(!person){
    person=wayfarer(k.id,low);post=waypost(k.id,low)
    scene.add(person,post)
    person.position.set(x,height(x,z),z);post.position.set(px,height(px,z),z)
    marker(x,height(x,z)+2.57,z,colour,.125)
   }
   person.visible=post.visible=true
   person.rotation.y=Math.atan2(dx,dz);person.userData.tick(t)
  })
 }
 function spawn(){
  if(dungeon){
   for(let [i,x] of [-5,0,5].entries())runestone(x,i===1?6:11,i,(chapter?.sigils??symbols)[i]+' · Siegel',true)
   spot(0,17,chapter?'Rückweg · '+chapter.name:'Zurück nach Greenhaven',chapter?'campaign':'leave',null,2.4)
   spot(0,2,'Torinschrift',chapter?'campaign':'riddle',null,3)
   if(!progression.secret){
    let bx=new T.Group();scene.add(bx);bx.position.set(13,.45,10)
    part(bx,new T.BoxGeometry(1.6,.89,1),'#813c37')
    for(let k of [-1,1])part(bx,new T.BoxGeometry(.13,.96,1.04),'#f8cb74',k*.59)
    gem(bx,'#ffec92',0,0,.53,.15);marker(13,1.72,10,'#ffc347')
    fx.push(()=>{bx.visible=!progression.secret});spot(13,10,'Verborgene Truhe',chapter?'chapterSecret':'secret')
   }
   creatures.push(combat.add(chapter?.foes[0][0]??'slime',3.4,6.8),combat.add('wisp',-4,5))
   if(solved.length===3)awaken()
  }else{
   guideAt(0,0,null)
   for(const k of keepers)addKeeper(k)
   if(roadStage(s)===6){
    for(const b of beacons){
     spot(b.x,b.z,b.name,'skyways',b.id,4.5)
     wildSlots.push({x:b.x+9,z:b.z,type:b.sign,variant:false,scale:1.55})
     let dial=null
     fx.push(t=>{
      if(dist(b,player)>84){if(dial){dispose(dial);dial=null}return}
      if(!dial){dial=astrolabe(b,height);scene.add(dial)}
      dial.userData.tick(t,s.wildheart.beacons.includes(b.id))
     })
    }
   }else{
    const boundary=frontier(scene,s,height)
    fx.push(t=>boundary(t,player))
   }
   for(const h of chapterHubs){
    const c=chapterAt(h.id)
    guideAt(h.x,h.z,c)
    spot(h.x,h.z+12,'Reisekarte','regions')
    spot(h.x,h.z-18,c.hall,'chapterPortal',null,4.2)
    const gate=new T.Group();scene.add(gate);gate.position.set(h.x,height(h.x,h.z-18)+2.6,h.z-18)
    ring(gate,0xffdc91,0,0,0,2.39,.055)
    const inner=ring(gate,h.palette[2],0,0,0,2.04,.047)
    for(let n=0;n<12;n++){
     const a=PI*n/6
     gem(inner,n%3?h.palette[2]:0xffef91,2.16*sin(a),2.16*cos(a),0,.14,n%3?.18:.4).rotation.z=-a
    }
    marker(h.x,gate.position.y,h.z-18,h.palette[2],.42)
    fx.push(t=>{inner.rotation.z=t*.22;inner.rotation.y=.27*sin(t)})
    c.landmarks.forEach(([x,z,n],i)=>runestone(h.x+x,h.z+z,i,n,false,c))
   }
   for(const t of trials){
    const {x,z,tint}=t,y=height(x,z)
    // A ceremonial circle at a road junction, with the road openings clear.
    for(let n=0;n<12;n++){
     if(n%3===0)continue
     const a=n*PI/6,u=x+4.1*cos(a),v=z+4.1*sin(a),base=height(u,v)
     part(scene,new T.BoxGeometry(1.38,.22,.71),0x6a5873,u,base+.04,v).rotation.y=PI/2-a
     gem(scene,tint,u,base+.43,v,.115,.25)
    }
    const circle=ring(scene,tint,x,y+.09,z,2.1,.07)
    circle.rotation.x=PI/2
    for(const k of [-1,1]){
     rod(scene,0x263148,x+k*1.9,y+1,z,.33,2,.19)
     rod(scene,0xfbc875,x+k*1.9,y+2,z,.36,.15)
    }
    marker(x,y+3.1,z,tint,.58)
    fx.push(tm=>{
     circle.visible=!trial||trial.t!==t
     circle.scale.setScalar(s.trials.won.includes(t.id)?1.33:1)
     circle.position.y=y+.16+.09*sin(tm*1.6)
    })
    spot(x,z,t.title,'trials',t.id,4.5)
   }
   spot(5,10,'Abenteuerbuch','book',null,3.1)
   marker(5,height(5,10)+2,10,'#ffecb3')
   spot(0,-27,'Waldtempel','portal',null,4.2)
   shrines.forEach(([x,z,n],i)=>runestone(x,z,i,n,false))
   for(let [type,x,z] of [['slime',3,-2],['wisp',-6,-8],['golem',5,-17],['slime',22,2],['hare',29,15],['owl',-18,19]])creatures.push(combat.add(type,x,z))
  }
 }
 let awake=false
 function awaken(){
  if(awake||cleared)return
  awake=true;creatures.push(combat.add('boss',0,-17))
  toast('Das Tor öffnet sich · '+(chapter?.boss??'Elyr')+' erwacht')
 }
 function rebuild(style){
  dispose(hero);dispose(pet);pet=null
  hero=traveler(style||s.style,s.rpg);anchor.add(hero)
  if(s.rpg.pet){pet=faunaPet(s)??companion(s.rpg.pet);scene.add(pet);pet.position.copy(player)}
  visual=JSON.stringify([s.style,s.rpg.armor,s.rpg.weapon,s.rpg.pet,s.rpg.charm,s.rpg.rune,s.fauna?.visual])
 }
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();r.setSize(innerWidth,innerHeight,false)
 }
 function start(zone,x,z){
  const dest=chapterAt(zone)
  if(dest&&!available(s,dest))return false
  if(dest&&zone===dest.id){
   const p=chapterWorldPoint(zone,x??0,z??12)
   if(p.x>=97.6&&!s.wilds.open||!s.hubs.includes(zone)&&s.zone!==dest.dungeon)return false
   x=p.x;z=p.z;zone='green'
  }
  if(dest&&zone===dest.dungeon&&!s.journey[dest.id].key)return false
  if(zone==='temple'&&(!s.rpg.key||!s.wilds.open)&&!s.boss&&s.zone!=='temple')return false
  if(active&&zone==='temple'&&!dungeon)s.forestEntrance=player.x>98?'east':'north'
  endDuel();endTrial()
  if(active&&!dungeon&&zone==='green'&&lastSettings===settings()){
   if(!warp(x??0,z??12))return false
   save();return true
  }
  chapter=chapterAt(zone)
  progression=chapter?s.journey[chapter.id]:s
  solved=chapter?progression.solved:s.seals
  active=true;dungeon=zone==='temple'||zone===chapter?.dungeon;s.zone=zone;reset()
  cleared=false
  if(scene){combat.clear();anchor.removeFromParent();dispose(scene)}
  scene=new T.Scene();scene.add(anchor);camera=new T.PerspectiveCamera(54,1,.09,340)
  low=s.quality==='Low'||(s.quality==='Auto'&&innerWidth<740)
  r.shadowMap.enabled=!low;r.shadowMap.type=T.PCFSoftShadowMap
  r.setPixelRatio(min(devicePixelRatio,low?1:s.quality==='Ultra'?2:s.quality==='Medium'?1.1:1.45));resize()
  roaming.clear();walls=[];spots=[];fx=[];creatures=[];preview=false;awake=false
  map=(dungeon?temple:green)({scene,block,low,s,chapter,solved})
  district=null;lastStage=-1;wildSlots=dungeon?[]:sightings(ecologyEnvironment(s))
  combat=battle({scene,s,player,height,move,hero:anchor,dungeon,toast,sound,save,win,chapter,solved,nearbySites,visiblePath,death:()=>{
   endDuel();endTrial()
   const loss=revive(s)
   const nearest=dungeon?null:chapterHubs.filter(h=>allowed(h.x,h.z)&&s.hubs.includes(h.id)&&dist(h,player)<hypot(player.x,player.z-12)).sort((a,b)=>dist(a,player)-dist(b,player))[0]
   warp(nearest?.x??0,dungeon?15:(nearest?.z??0)+12)
   save();api.hud?.();toast('Zurück am Wegpunkt · '+(loss?'−'+loss+' Gold · ':'')+'Ausrüstung und Gefährten bleiben.')
  }})
  spawn()
  if(!warp(x??0,z??(dungeon?15:12))){
   if(!dungeon&&Number.isFinite(x)&&Number.isFinite(z)&&!allowed(x,z))s.oldTrail={x,z}
   warp(0,dungeon?15:12)
  }
  anchor.rotation.y=PI;rebuild()
  map.update(time,0,player);updateCamera(1);lastSettings=settings();save()
 }
 let lastSettings=''
 function settings(){return JSON.stringify([s.season,s.time,s.weather,s.quality])}
 function refresh(){
  if(!active)return
  if(lastSettings!==settings())return start(s.zone,player.x,player.z)
  if(visual!==JSON.stringify([s.style,s.rpg.armor,s.rpg.weapon,s.rpg.pet,s.rpg.charm,s.rpg.rune,s.fauna?.visual]))rebuild()
 }
 function nearest(){return duel?null:sites().filter(o=>dist(o,player)<o.rad&&(!trial||!['trials','skyways'].includes(o.page))&&!(['secret','chapterSecret'].includes(o.page)&&progression.secret)).sort((a,b)=>dist(a,player)-dist(b,player))[0]}
 function interact(){if(duel)return;let o=nearest();if(o?.page==='wild')wildAction(o.arg);else if(o)go(o.page,o.arg);else go('campaign')}
 function cast(i){if(!api.busy()&&active){if(i===4){if(jump<=.001)vy=6.4*travelBoost(s,'jump')}else combat.cast(i)}}
 function reset(){held={};joy=[0,0];drag=null;aim=null}
 function key(e){
  if(e.code==='Escape'){api.escape();return}
  if(api.busy())return
  if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
  held[e.code]=true
  if(e.repeat)return
  let k=e.code
  if(k==='KeyF')interact()
  if(k==='KeyG')startCatch()
  let route={KeyM:'continent',KeyJ:'quests',KeyI:'gear',KeyB:'forge',KeyL:'daily',KeyP:'profile',KeyH:'book',KeyC:'campaign'}[k]
  if(route)go(route)
  let a=['Digit1','Digit2','Digit3','Digit4','Space'].indexOf(k)
  if(a>=0)cast(a)
  if(k==='KeyR')cast(1)
  if(k==='KeyX')cast(3)
 }
 function updateCamera(dt){
  const reduced=innerWidth<700,menu=preview||api.page()==='gear'
  const angle=menu?.13:s.iso?.82:pitch
  let len=menu?3.9:s.iso?15:zoom*(reduced?1.19:1)
  let point=player.clone();point.y+=menu?1.05:1.47+jump*.55
  if(menu&&!reduced)point.add(vec(cos(yaw),0,-sin(yaw)).multiplyScalar(1))
  follow.lerp(point,1-Math.exp(-dt*17))
  let dir=vec(sin(yaw)*cos(angle),sin(angle),cos(yaw)*cos(angle))
  for(let d=.68;d<len;d+=.27){
   let x=follow.x+dir.x*d,z=follow.z+dir.z*d
   if(walls.some(o=>abs(x-o.x)<o.w+.16&&abs(z-o.z)<o.d+.16&&Math.max(o.w,o.d)>.62)){len=max(1.3,d-.37);break}
  }
  if(menu)anchor.rotation.y=yaw
  camera.position.copy(follow).addScaledVector(dir,len)
  camera.position.y=max(camera.position.y,height(camera.position.x,camera.position.z)+.68)
  camera.lookAt(follow);camera.updateMatrixWorld()
 }
 function tick(dt){
  if(!active)return
  let busy=api.busy()
  if(!busy){
   time+=dt
   if(dungeon&&solved.length===3&&!awake)awaken()
   const pressed=(...a)=>Number(a.some(k=>held[k]))
   yaw+=(pressed('KeyQ')-pressed('KeyE'))*dt*2.15
   let dx=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')+joy[0],dz=pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp')+joy[1]
   let x=dx*cos(yaw)+dz*sin(yaw),z=dz*cos(yaw)-dx*sin(yaw),n=hypot(x,z)
   const wind=!dungeon&&!trial&&!engaged&&s.trials.won.length&&roadDistance(player.x,player.z)<2.7?roadBonus(s):1
   let speed=wind*(pressed('ShiftLeft','ShiftRight')?7:4.7)*travelBoost(s,'run')
   const px=player.x,pz=player.z
   if(n>.07){
    const a=Math.atan2(x,z)-anchor.rotation.y;anchor.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-dt*19))
    let scale=dt*speed*(s.rpg.speedBonus||1)/max(1,n)
    move(player,x*scale,z*scale)
    if(time>foot&&jump===0){sound('step');foot=time+1.48/speed}
   }
   if(held.Digit1||held.Mouse)combat.cast(0)
   vy-=dt*16;jump=max(0,jump+dt*vy);if(!jump)vy=0
   walk+=((n>.07?1:0)-walk)*min(1,dt*13)
   const beforeFalls=s.wildheart.falls
   combat.update(time,dt,hypot(player.x-px,player.z-pz))
   checkpoint()
   stream()
   const biome=map.stream?region():null
   if(s.wildheart.falls===beforeFalls&&hypot(player.x-px,player.z-pz)<3)travel(s,hypot(player.x-px,player.z-pz),district??biome?.id??s.zone)
   if(biome){
    s.wilds.currentName=biome.name
    if(!s.wilds.visited.includes(biome.id)){
     s.wilds.visited.push(biome.id);if(!chapterHubAt(player.x,player.z))toast('Entdeckt · '+biome.name);save()
    }
   }
   map.update(time,dt,player)
   for(let f of fx)f(time)
  }
  let state=combat.status()
  engaged=state.engaged
  anchor.position.copy(player)
  elapsed+=dt
  hero.userData.run(elapsed,busy?0:walk,jump,state.casting>0,state.dodging>0)
  if(pet){
   pet.position.lerp(vec(player.x+cos(yaw)*1.12,player.y+1+sin(time*2.8)*.16,player.z-sin(yaw)*1.12+.6),min(1,dt*6))
   if(pet.userData.grounded)pet.position.y=height(pet.position.x,pet.position.z)
   pet.rotation.y=anchor.rotation.y;pet.userData.tick(time)
  }
  updateCamera(dt);r.render(scene,camera)
  stamp-=dt
  if(stamp<=0&&!busy){
   stamp=.075
   let o=objective(),m=vec(o[1],height(o[1],o[2])+2.65,o[2])
   let front=m.clone().sub(camera.position).dot(camera.getWorldDirection(vec()))>0
   m.project(camera)
   if(trial||duel||dungeon)state.catchable=null
   api.overlay({state,player,yaw,near:nearest(),dungeon,spots:sites().filter(p=>p.loot!=='chest'||dist(p,player)<5),creatures:creatures.concat([...roaming.values(),...trial?.roots??[]]),objective:o,aim:front?m:null})
  }
 }
 const fingers=new Map()
 function pointer(kind,e){
  if(api.busy())return
  if(kind==='wheel'){e.preventDefault();zoom=clamp(zoom+e.deltaY*.008,3.1,13);return}
  if(kind==='down'){
   canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)
   drag={x:e.clientX,y:e.clientY,a:yaw,p:pitch,moved:false}
   if(fingers.size===2){let [a,b]=[...fingers.values()];drag.pin=hypot(a.clientX-b.clientX,a.clientY-b.clientY);drag.zoom=zoom;drag.moved=true}
  }else if(kind==='move'){
   if(!drag||!fingers.has(e.pointerId))return
   fingers.set(e.pointerId,e)
   let dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(hypot(dx,dy)>4)drag.moved=true
   if(drag.pin){let [a,b]=[...fingers.values()];if(b)zoom=clamp(drag.zoom+(drag.pin-hypot(a.clientX-b.clientX,a.clientY-b.clientY))*.025,3.1,13);return}
   yaw=drag.a-dx*.006;pitch=clamp(drag.p+dy*.004,-.05,1.23)
  }else{
   fingers.delete(e.pointerId)
   if(kind==='up'&&drag&&!drag.moved)cast(e.button===2?1:0)
   drag=null
  }
 }
 return {start,tick,challenge,fly,compete,startCatch,valid,refresh,reset,key,pointer,up:e=>held[e.code]=false,resize,cast,interact,warp,position:()=>player,joy:(x,z)=>joy=[x,z],preview(style){preview=true;rebuild(style)},unpreview(){if(preview){preview=false;rebuild()}},photo(){r.render(scene,camera)},stop(){active=false;reset();if(scene){combat.clear();anchor.removeFromParent();dispose(scene);scene=null}}}
}
