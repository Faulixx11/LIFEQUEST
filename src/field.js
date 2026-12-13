import * as T from 'three'
import {green} from './green.js'
import {temple,symbols} from './temple.js'
import {battle} from './battle.js'
import {traveler,companion,gem,ring,sphere,rod,part,dispose} from './traveler.js'
const {cos,sin,abs,max,min,hypot,PI}=Math
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const clamp=(x,a,b)=>min(b,max(a,x))
export const shrines=[[-23,9,'Blütenfels'],[-20,-15,'Hain der Echos'],[19,-23,'Sternwarte']]
export function field(r,canvas,s,api){
 const {toast,save,sound,go}=api
 let scene,camera,map,hero,combat,pet,fx=[],walls=[],spots=[],dungeon,visual,preview,active,low,shown,aim,time=0,stamp=0,foot=0,creatures=[],loading=false
 let yaw=0,pitch=.15,zoom=6.5,jump=0,vy=0,walk=0,held={},joy=[0,0],drag,elapsed=0,progress=0,cinema=0
 const player=vec(),follow=vec(),anchor=new T.Group()
 const height=(x,z)=>map.height(x,z)
 function block(x,z,w,d=w){walls.push({x,z,w,d})}
 function valid(x,z){
  return map.inside(x,z)&&!(dungeon&&s.seals.length<3&&abs(z-2)<.55)&&!walls.some(o=>abs(o.x-x)<o.w+.24&&abs(o.z-z)<o.d+.24)
 }
 function move(p,dx,dz){
  let steps=max(1,Math.ceil(hypot(dx,dz)/.16))
  for(let i=0;i<steps;i++){
   if(valid(p.x+dx/steps,p.z))p.x+=dx/steps
   if(valid(p.x,p.z+dz/steps))p.z+=dz/steps
  }
  p.y=height(p.x,p.z)
 }
 function warp(x,z){
  for(let d=0;d<6;d+=.3)for(let a=0;a<6.28;a+=.39){
   let u=x+d*cos(a),v=z+d*sin(a)
   if(valid(u,v)){player.set(u,height(u,v),v);jump=vy=0;follow.copy(player);anchor.position.copy(player);yaw=0;pitch=dungeon?.34:.15;reset();return}
  }
 }
 function spot(x,z,label,page,arg,rad=2.65){spots.push({x,z,label,page,arg,rad})}
 function objective(){
  if(dungeon)return s.boss?['Tempel geheilt',0,16]:s.seals.length===3?['Besiege Elyr',0,-16]:['Erwecke die Siegel',0,9]
  if(!s.met)return ['Sprich mit Elara',-2,7]
  if(s.boss)return ['Zum Heimathafen',5,10]
  if(s.rpg.key)return ['Betritt den Waldtempel',0,-27]
  if(s.waypoint!=null&&!s.visits.includes(s.waypoint)){
   let [x,z,n]=shrines[s.waypoint];return [n,x,z]
  }
  return ['Verdiene den Waldschlüssel',0,-27]
 }
 function win(type,x,z){
  sound('reward')
  if(type==='boss'){
   if(!s.boss){s.boss=true;s.xp+=50;s.rpg.essence+=12;s.rpg.treasure+=20;if(!s.rpg.owned.includes('nova'))s.rpg.owned.push('nova');save();go('victory')}
  }else{
   if(!s.bestiary.includes(type)){s.bestiary.push(type);s.xp+=5;s.rpg.materials.crystal+=1;save();toast('Neuer Eintrag · +5 XP und ein Kristall')}
   else toast('Der Geist ist zur Ruhe gekommen.')
  }
 }
 function marker(x,y,z,c,size=.16){
  let m=gem(scene,c,x,y,z,size,size*1.6)
  let orb=ring(scene,'#ffe0a2',x,y,z,size*1.55,.013);fx.push(t=>{m.rotation.y=t*1.8;orb.position.y=m.position.y=y+.1*sin(t*2);orb.quaternion.copy(camera.quaternion)})
  return m
 }
 function runestone(x,z,i,label,inside){
  let y=height(x,z),g=new T.Group();scene.add(g);g.position.set(x,y,z)
  block(x,z,.49);rod(g,'#304250',0,.2,0,.76,.4,.55);rod(g,'#c29b5d',0,.44,0,.56,.11,.52)
  rod(g,'#51617b',0,.67,0,.44,.38,.32)
  let c=['#80ffad','#ffcd74','#80eaff'][i],m=gem(g,c,0,1.42,0,.278,.445)
  let circle=ring(g,c,0,1.42,0,.53,.024)
  fx.push(t=>{m.rotation.y=t;m.position.y=1.42+.085*sin(t*2+i);circle.rotation.y=.4*sin(t);circle.rotation.z=t;circle.scale.setScalar((inside?s.seals:s.visits).includes(i)?1.35:1)})
  spot(x,z,label,inside?'seal':'shrine',i,3.2)
 }
 function spawn(){
  if(dungeon){
   for(let [i,x] of [-5,0,5].entries())runestone(x,i===1?6:11,i,symbols[i]+' · Siegel',true)
   spot(0,17,'Zurück nach Greenhaven','leave',null,2.4)
   spot(0,2,'Torinschrift','riddle',null,3)
   if(!s.secret){
    let bx=new T.Group();scene.add(bx);bx.position.set(13,.45,10)
    part(bx,new T.BoxGeometry(1.6,.89,1),'#813c37')
    for(let k of [-1,1])part(bx,new T.BoxGeometry(.13,.96,1.04),'#f8cb74',k*.59)
    gem(bx,'#ffec92',0,0,.53,.15);marker(13,1.72,10,'#ffc347')
    fx.push(()=>{bx.visible=!s.secret});spot(13,10,'Verborgene Truhe','secret')
   }
   if(!s.boss){
    creatures.push(combat.add('slime',3.4,6.8),combat.add('wisp',-4,5))
    if(s.seals.length===3)awaken()
   }
  }else{
   let guide=traveler({skin:'#e3ae80',shirt:'#743f76',hair:'#d8c399',cut:3,hat:0,pants:'#474168',shoes:'#473233'},{armor:'moon',weapon:'frost'})
   guide.position.set(-2,height(-2,7),7);scene.add(guide);block(-2,7,.28)
   fx.push(t=>{guide.rotation.y=Math.atan2(player.x+2,player.z-7);guide.userData.run(t,0,0,false,false)})
   marker(-2,guide.position.y+2.55,7,'#ffda67')
   spot(-2,7,'Elara · Wegweiserin','elara',null,3.6)
   spot(5,10,'Heimatreich','home',null,3.1)
   marker(5,height(5,10)+2,10,'#ffecb3')
   spot(0,-27,'Waldtempel','portal',null,4.2)
   shrines.forEach(([x,z,n],i)=>runestone(x,z,i,n,false))
   for(let [type,x,z] of [['slime',3,-2],['wisp',-6,-8],['golem',5,-17],['slime',22,2]])creatures.push(combat.add(type,x,z))
  }
 }
 let awake=false
 function awaken(){
  if(awake||s.boss)return
  awake=true;creatures.push(combat.add('boss',0,-17))
  toast('Das Tor öffnet sich · Elyr erwacht')
 }
 function rebuild(style){
  dispose(hero);dispose(pet);pet=null
  hero=traveler(style||s.style,s.rpg);anchor.add(hero)
  if(s.rpg.pet){pet=companion(s.rpg.pet);scene.add(pet);pet.position.copy(player)}
  visual=JSON.stringify([s.style,s.rpg.armor,s.rpg.weapon,s.rpg.pet])
 }
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();r.setSize(innerWidth,innerHeight,false)
 }
 function start(zone,x,z){
  active=true;dungeon=zone==='temple';s.zone=zone;reset()
  if(scene){combat.clear();anchor.removeFromParent();dispose(scene)}
  scene=new T.Scene();scene.add(anchor);camera=new T.PerspectiveCamera(54,1,.09,340)
  low=s.quality==='Low'||(s.quality==='Auto'&&innerWidth<740)
  r.shadowMap.enabled=!low;r.shadowMap.type=T.PCFSoftShadowMap
  r.setPixelRatio(min(devicePixelRatio,low?1:s.quality==='Ultra'?2:s.quality==='Medium'?1.1:1.45));resize()
  walls=[];spots=[];fx=[];creatures=[];preview=false;awake=false
  map=(dungeon?temple:green)({scene,block,low,s})
  warp(x??0,z??(dungeon?15:12));anchor.rotation.y=PI;rebuild()
  combat=battle({scene,s,player,height,move,hero:anchor,dungeon,toast,sound,win,death:()=>{warp(0,dungeon?15:12);toast('Zurück am sicheren Wegpunkt · Alles bleibt erhalten.')}})
  spawn();updateCamera(1);lastSettings=settings();save()
 }
 let lastSettings=''
 function settings(){return JSON.stringify([s.season,s.time,s.weather,s.quality])}
 function refresh(){
  if(!active)return
  if(lastSettings!==settings())return start(s.zone,player.x,player.z)
  if(visual!==JSON.stringify([s.style,s.rpg.armor,s.rpg.weapon,s.rpg.pet]))rebuild()
 }
 function nearest(){return spots.filter(o=>dist(o,player)<o.rad&&!(o.page==='secret'&&s.secret)).sort((a,b)=>dist(a,player)-dist(b,player))[0]}
 function interact(){let o=nearest();if(o)go(o.page,o.arg);else go('campaign')}
 function cast(i){if(!api.busy()&&active){if(i===4){if(jump<=.001)vy=6.4}else combat.cast(i)}}
 function reset(){held={};joy=[0,0];drag=null;aim=null}
 function key(e){
  if(e.code==='Escape'){api.escape();return}
  if(api.busy())return
  if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
  held[e.code]=true
  if(e.repeat)return
  let k=e.code
  if(k==='KeyF')interact()
  let route={KeyM:'atlas',KeyJ:'quests',KeyI:'gear',KeyB:'forge',KeyL:'daily',KeyP:'profile',KeyH:'home',KeyC:'campaign'}[k]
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
   if(dungeon&&s.seals.length===3&&!awake&&!s.boss)awaken()
   const pressed=(...a)=>Number(a.some(k=>held[k]))
   yaw+=(pressed('KeyQ')-pressed('KeyE'))*dt*2.15
   let dx=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft')+joy[0],dz=pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp')+joy[1]
   let x=dx*cos(yaw)+dz*sin(yaw),z=dz*cos(yaw)-dx*sin(yaw),n=hypot(x,z)
   let speed=pressed('ShiftLeft','ShiftRight')?7:4.7
   if(n>.07){
    const a=Math.atan2(x,z)-anchor.rotation.y;anchor.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-dt*19))
    let scale=dt*speed*(s.rpg.speedBonus||1)/max(1,n)
    move(player,x*scale,z*scale)
    if(time>foot&&jump===0){sound('step');foot=time+1.48/speed}
   }
   if(held.Digit1||held.Mouse)combat.cast(0)
   vy-=dt*16;jump=max(0,jump+dt*vy);if(!jump)vy=0
   walk+=((n>.07?1:0)-walk)*min(1,dt*13)
   combat.update(time,dt)
   map.update(time,dt)
   for(let f of fx)f(time)
  }
  let state=combat.status()
  anchor.position.copy(player)
  elapsed+=dt
  hero.userData.run(elapsed,busy?0:walk,jump,state.casting>0,state.dodging>0)
  if(pet){
   pet.position.lerp(vec(player.x+cos(yaw)*1.12,player.y+1+sin(time*2.8)*.16,player.z-sin(yaw)*1.12+.6),min(1,dt*6))
   pet.rotation.y=anchor.rotation.y;pet.userData.tick(time)
  }
  updateCamera(dt);r.render(scene,camera)
  stamp-=dt
  if(stamp<=0&&!busy){
   stamp=.075
   let o=objective(),m=vec(o[1],height(o[1],o[2])+2.65,o[2])
   let front=m.clone().sub(camera.position).dot(camera.getWorldDirection(vec()))>0
   m.project(camera)
   api.overlay({state,player,yaw,near:nearest(),dungeon,spots,creatures,objective:o,aim:front?m:null})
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
 return {start,tick,refresh,reset,key,pointer,up:e=>held[e.code]=false,resize,cast,interact,warp,position:()=>player,joy:(x,z)=>joy=[x,z],preview(style){preview=true;rebuild(style)},unpreview(){if(preview){preview=false;rebuild()}},photo(){r.render(scene,camera)},stop(){active=false;reset();if(scene){combat.clear();anchor.removeFromParent();dispose(scene);scene=null}}}
}
