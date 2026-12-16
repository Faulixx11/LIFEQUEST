import * as T from 'three'
import {equipment,stats} from './reality.js'
import {species,pactIds,creature,activeBond} from './battle.js'
import {creatureCatalog,optionalBossIds} from './creature-catalog.js'
import {normalizeFieldNotes,routineLabels,dayLabels,companionHint,ecologyProfile,researchIds,researchWindow} from './creature-ecology.js'
import {socialDescription} from './wildlife-social.js'

const notes={
  slime:['Greenhaven · Wiesen am Gasthof','In seinen Beeren schlummert der Frühling. Beim Hüpfen verteilt es Samen auf kahlen Wegen.'],
  wisp:['Greenhaven · Waldpfade','Es webt das letzte Licht der Dämmerung in seine Flügel. Ein einzelnes Auge liest die Sternenkarte.'],
  golem:['Greenhaven · Vor dem Waldtempel','Die Kartografen hinterließen Wegzeichen aus Stein. Einige wandern ihren Schöpfern noch heute nach.'],
  hare:['Greenhaven · Offene Wiesen','Die langen Ohren sammeln Mondlicht. Sein Schatten springt ihm manchmal voraus.'],
  owl:['Greenhaven und Stormpeak · Höhenwege','Der Sternkauz kennt die Namen verlorener Gipfel und trägt sie im Gefieder.'],
  ray:['Silver Coast · Küstenpfad','Die erste Welle nach dem Stillstand trug ihn an Land. Nun segelt er auf salziger Luft.'],
  crab:['Silver Coast · Felsufer','Im Kristall seines Panzers wächst eine winzige Kopie des versunkenen Hafens.'],
  drake:['Stormpeak · Berggrat','Er wärmt die Nester der Sturmvögel. Drei Funken verraten seinen nächsten Ruf.'],
  mini:['Greenhaven · Mondlichtung im Osten (72, 10)','Einst trug Sylvar den Mond über den Fluss. Heute prüft er Reisende mit drei Lichtern. Im goldenen Ring ist die Mitte sicher.']
}
for(const [id,k] of Object.entries(creatureCatalog))notes[id]=[k.place,k.story]
const allIds=[...pactIds,...optionalBossIds]
const behaviorLabels={curious:'Neugierig · nähert sich vorsichtig',skittish:'Scheu · hält Abstand',sentinel:'Wachsam · verteidigt seinen Standort',territorial:'Reviergebunden · hält sein Gebiet',orbit:'Kreisend · zieht weite Bahnen'}
const effects={focus:'verkürzt die Heilpause',ward:'schützt dich kurz und füllt Mana auf',renew:'gibt Lebensenergie und Ausdauer zurück',echo:'verstärkt Treffer auf offene Kerne',heal:'heilt dich',mana:'füllt Mana auf',shield:'schützt dich kurz',stamina:'gibt Ausdauer zurück',haste:'verkürzt die Frostpause',power:'verstärkt deinen Funken'}
const key=id=>'aether_'+id

// Register before the RPG save validator runs. The old Irrlicht already owns "wisp".
for(const id of pactIds){
  const k=species[id]
  equipment[key(id)]=['pet',k.name,notes[id][1],'Runensiegel im Bestiarium',{magicBonus:2}]
}
export function initFauna(s){
  const old=s.fauna,sight=Array.isArray(old?.seen)?old.seen:[]
  s.bestiary??=[]
  const observed=researchIds.filter(id=>Array.isArray(old?.observed)&&old.observed.includes(id))
  const seen=allIds.filter(id=>sight.includes(id)||s.bestiary.includes(id)||observed.includes(id))
  const bonds={}
  for(const id of pactIds){
    if(!s.rpg.owned.includes(key(id)))continue
    const b=old?.bonds?.[id]
    bonds[id]={level:Number.isInteger(b?.level)&&b.level>=1&&b.level<=5?b.level:1,xp:b?.xp===1?1:0}
    if(!seen.includes(id))seen.push(id)
  }
  s.fauna={seen,observed,fieldNotes:normalizeFieldNotes(old?.fieldNotes,observed),bonds,visual:Number.isSafeInteger(old?.visual)?old.visual:0}
  s.rpg.aim=s.rpg.aim==='facing'?'facing':'nearest'
}
export function recruit(s,id,wild=false){
  const f=s.fauna
  if(!pactIds.includes(id)||!(wild||s.bestiary.includes(id)||f.observed?.includes(id))||f.bonds[id])return false
  f.bonds[id]={level:1,xp:0}
  if(!f.seen.includes(id))f.seen.push(id)
  if(wild&&!s.wildheart.caught.includes(id))s.wildheart.caught.push(id)
  s.rpg.owned.push(key(id))
  s.rpg.pet=key(id)
  stats(s)
  return true
}
function stage(s,id){
  const b=s.fauna.bonds[id]
  return b?b.level>=3?'Weiterentwickelt':'Verbündet':s.bestiary.includes(id)?'Erforscht':s.fauna.observed?.includes(id)?'Beobachtet':s.fauna.seen.includes(id)?'Gesichtet':'Unbekannt'
}

// Share one preview context. Render on demand when rotating or switching species.
let renderer
export function preview(id,level=1){
  const mount=globalThis.document?.getElementById('aether-model')
  if(!mount)return
  try{
    renderer??=new T.WebGLRenderer({antialias:true,alpha:true})
  }catch{return}
  const canvas=renderer.domElement
  renderer.setSize(520,360,false)
  canvas.style.cssText='display:block;width:100%;max-width:320px;margin:auto;touch-action:pan-y;cursor:grab'
  mount.append(canvas)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.444,1.444,1,-1,.1,80)
  camera.position.set(0,.27,9);camera.lookAt(0,0,0)
  const sun=new T.DirectionalLight(0xffeed9,2.1)
  sun.position.set(3,5,6)
  scene.add(sun,new T.HemisphereLight(0xd0eeff,0xd3c0e0,1.8))
  const {root,pose,setEvolution}=creature(scene,id)
  setEvolution?.(level)
  pose(.23,false,0,0,0,0,1,1)
  root.scale.setScalar(1)
  const bounds=new T.Box3().setFromObject(root,true),center=bounds.getCenter(new T.Vector3())
  const scale=1.81/Math.max(...bounds.getSize(new T.Vector3()).toArray())
  root.scale.setScalar(scale)
  function draw(angle){
    root.rotation.y=angle
    root.position.copy(center).multiplyScalar(-scale).applyQuaternion(root.quaternion)
    renderer.render(scene,camera)
  }
  draw(.37)
  let start
  canvas.onpointerdown=e=>{start=e.clientX-root.rotation.y*80;canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))draw((e.clientX-start)/80)}
  // Disconnect the previous model before the canvas is mounted in a new panel.
  const observer=new MutationObserver(()=>{
    if(mount.isConnected)return
    observer.disconnect()
    root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
    if(canvas.parentElement===mount)canvas.onpointerdown=canvas.onpointermove=null
  })
  observer.observe(mount.closest('#body')||document.body,{childList:true})
}

export function faunaPage(page,arg,api){
  if(page!=='fauna'&&page!=='companions')return false
  const {s,panel,btn,nav,row,gr,card,go,refresh,toast,sound,esc}=api
  const f=s.fauna,r=s.rpg,collection=page==='companions',pet=activeBond(s)
  const ids=collection?pactIds.filter(id=>f.bonds[id]):allIds
  const id=ids.includes(arg)?arg:collection&&pet?pet.id:ids.find(i=>pactIds.includes(i)&&(s.bestiary.includes(i)||f.observed?.includes(i))&&!f.bonds[i])??ids.find(i=>f.seen.includes(i))??ids[0]
  const update=()=>{stats(s);refresh();go(page,id,true)}
  let html=row(nav('Bestiarium','fauna',null,collection?'soft':''),nav('Begleiter','companions',null,collection?'':''))
  if(collection){
    const name=r.petNames?.[r.pet]||equipment[r.pet]?.[1]
    html+=card('<small>AKTIV</small><h3>'+esc(name||'Allein unterwegs')+'</h3>Prüfungen und erstmalige Beobachtungen anderer Arten stärken eure Resonanz. Ab Stufe 3 verändert sich seine Gestalt, neue Formen erreichen auf Stufe 5 ihre volle Resonanz. Pausen kosten nichts.'+row(nav('Namen & Schmiedebegleiter','pet'),nav('Bündnis schließen','fauna')))
  }else{
    html+=card('<b>'+f.seen.length+' / '+ids.length+' gesichtet · '+Object.keys(f.bonds).length+' verbündet</b><p>Bestehe die magische Prüfung oder beobachte Feldwesen aus sicherem Abstand. Erstmalige Beobachtungen anderer Arten stärken deinen aktiven Begleiter. Sylvar erfordert seine Prüfung; freie Wächter sind nicht verbündbar.</p>'+btn('Zielwahl · '+(r.aim==='facing'?'Blickrichtung':'Nächstes Wesen'),()=>{r.aim=r.aim==='facing'?'nearest':'facing';update()},'soft'))
  }
  if(id){
    const k=species[id],b=f.bonds[id],known=f.seen.includes(id),studied=s.bestiary.includes(id)||f.observed?.includes(id)
    const note=f.fieldNotes?.[id],profile=ecologyProfile(id),hint=companionHint({id,level:b?.level??1}),research=researchWindow(id,k,null)
    const fmt=n=>String(Number(n.toFixed(1))).replace('.',',')
    const [place,story]=notes[id]
    const weak=k.affinity?(k.affinity[0]>k.affinity[1]?'Frost wirkt besonders gut.':k.affinity[1]>k.affinity[0]?'Funken wirken besonders gut.':'Beide Zauber wirken ähnlich.')+(k.guard?' Der Runenmantel wird nach dem Zauber durchlässig.':''):['Feuer','Blatt'].includes(k.element)?'Frost wirkt besonders gut.':['Wasser','Licht'].includes(k.element)?'Nutze Funken statt Frost.':'Triff den offenen Kern nach seinem Zauber.'
    const action=b?btn(r.pet===key(id)?'Pausieren':'Mitnehmen',()=>{r.pet=r.pet===key(id)?'':key(id);update()}):
      studied&&!k.bossTier?btn('Runensiegel öffnen · Verbünden',()=>{if(recruit(s,id)){sound('reward');toast(k.name+' begleitet dich.');refresh();go('companions',id)}}):''
    html+=card('<small>'+stage(s,id)+' · '+place+'</small><h3>'+(known?k.name:'Unbekannte Spur')+'</h3>'+
      (known?'<div id="aether-model" aria-label="3D-Modell zum Drehen" style="border-radius:16px;background:radial-gradient(ellipse,#395674,#10223c)"></div><small>Zum Drehen ziehen · Stufe '+k.level+' · '+k.element+'</small><p>'+story+' '+weak+'</p>'+(profile||k.behavior?'<p>'+behaviorLabels[profile?.behavior??k.behavior]+(research?' · Beobachtung: '+fmt(research.min)+'–'+fmt(research.range)+' m, '+fmt(research.seconds)+' s (ohne Begleiterbonus)':'')+'</p>':'')+(profile?'<p>Bevorzugt: '+dayLabels[profile.preferred]+' · '+profile.weather+'. Die Aktivität wechselt mit Wetter und Tageszeit.</p>':'')+(socialDescription(id)?'<p><b>Sozialverhalten:</b> '+socialDescription(id)+'</p>':'')+(note?'<p><b>Feldnotiz:</b> '+routineLabels[note.activity]+' · '+dayLabels[note.day]+' · '+note.weather+' · '+note.habitat+'</p>':'')+(hint?'<p><b>'+hint.label+'</b> · Aktiver Begleiter zeigt unentdeckte Wesen im Umkreis von '+hint.range+' m mit einer bis zu 18 Sekunden sichtbaren Wegmarke an. Die Markierung endet beim Annähern, Wechsel des Begleiters oder Beginn einer Prüfung.</p>':'')+(k.bossTier?'<b>'+ (k.bossTier==='major'?'Großer Weltwächter':'Mini-Boss')+'</b><p>Drei Prüfungsphasen · kein Bündnis.</p>':'<b>'+k.ability+'</b> '+effects[k.effect]+' bei jedem dritten Funken. +'+Math.round((k.multiplier-1)*100)+' % '+(k.perk==='jump'?'Sprungkraft':'Tempo')+'<p>Ab Stufe 3 · '+k.form+'</p>'+(k.exploration?'<p>'+ (k.exploration==='scout'?'Spurensinn · Beobachtung aus größerer Entfernung.':'Ruhefeld · Verkürzt Beobachtungen.')+'</p>':'')):'<p>Suche hier nach einem Wesen des Elements '+k.element+'.</p>')+
      (b?'<p>Stufe '+b.level+(b.level===5?' · Maximum':' · '+b.xp+' / 2 Resonanz')+'</p>':'')+action,'accent')
  }
  html+=gr(...ids.map(i=>nav('<small>'+stage(s,i)+'</small><br>'+(f.seen.includes(i)?species[i].name:species[i].element+' · ?'),page,i,i===id?'tile':'soft tile')))
  panel(collection?'Begleiter':'Bestiarium · Aetherlings',html)
  if(id&&f.seen.includes(id))preview(id,f.bonds[id]?.level??1)
  return true
}
