import {keepers,ranks,circuit,catchPattern,caughtBeat} from './wildheart.js'
import {roadStage,insideRoad} from './story-road.js'
import {species} from './battle.js'
import {preview,recruit} from './fauna.js'

function bondPanel(ticket,api){
 const {s,panel,btn,refresh,close,toast,sound,row,go}=api
 const {id,level}=ticket,k=species[id]
 const focused=s.survival.buff>0||s.history.some(h=>h.xp>0&&h.cat==='Erholung')||s.fauna.observed.length>=3
 const pattern=catchPattern(level,focused)
 let step=0,misses=0,done=false,pointer
 const update=miss=>{
  const bar=document.getElementById('pulseBar')
  const target=bar.querySelector('b')
  target.style.left=(pattern.centres[step]-pattern.width/2)*100+'%'
  target.style.width=pattern.width*100+'%'
  bar.classList.toggle('miss',miss)
  document.getElementById('bondCount').textContent=(miss?'Knapp daneben · ':'')+'Licht '+(step+1)+' / '+pattern.centres.length+' · '+(2-misses)+' Versuche'
  pointer?.cancel()
  pointer=bar.querySelector('i').animate([{left:'0%'},{left:'100%'}],{iterations:Infinity,duration:pattern.duration,direction:'alternate',easing:'linear'})
 }
 function strike(){
  if(done||!pointer||pointer.currentTime===null)return
  const hit=caughtBeat(pattern,step,pointer.currentTime)
  if(hit)step++
  else misses++
  if(misses<2&&step<pattern.centres.length){update(!hit);return}
  done=true;pointer.cancel()
  if(!ticket.finish(hit)||!recruit(s,id,true)){
   close();toast(hit?'Dieses Wesen ist weitergezogen.':'Das Band löst sich. Versuche es in drei Sekunden erneut.');return
  }
  refresh();sound('reward')
  go('bondWon',id,true)
 }
 panel(k.name+' · St. '+level,
  '<section class="pulseCard"><div id="aether-model"></div><h3 id="bondCount" aria-live="polite"></h3>'+
  '<div id="pulseBar"><b></b><i></i></div>'+
  btn('Band knüpfen',strike,'sun full')+
  '<p>Tippe, wenn die weiße Nadel im grünen Feld steht. Am PC geht das auch mit Enter.</p>'+
  '<small>'+(focused?'Ruhige Hand aktiv · Größeres Zielfeld':'Tipp · Waldkraft, eine Erholung im Alltag oder drei beobachtete Arten vergrößern das Feld.')+'</small></section>'+
  row(btn('Versuch abbrechen',close,'soft')))
 preview(id)
 update(false)
 document.querySelector('.pulseCard button').focus({preventScroll:true})
}
const format=(s,k)=>k.name+' · '+s.wildheart.medals[k.id]+'/3'
export function wildheartPage(page,arg,api){
 if(!['ribbon','keeper','fieldLeague','wildBond','bondWon'].includes(page))return false
 const {s,panel,btn,row,nav,card,close,toast}=api
 if(page==='wildBond'){bondPanel(arg,api);return true}
 if(page==='bondWon'){
  const beast=species[arg]
  panel('Neuer Gefährte',card('<div id="aether-model"></div><h2>'+beast.name+'</h2>'+(beast.story??'')+
    '<p><b>'+beast.ability+'</b> · Bei jedem dritten Funken hilft dir dein neuer Begleiter. Stufe 3 bringt die Gestalt '+beast.form+'.</p>','accent')+
    btn('Gemeinsam weiterziehen',close,'sun full')+row(nav('Begleiter ansehen','companions',arg),nav('Wilde Liga','fieldLeague')))
  preview(arg);return true
 }
 if(page==='fieldLeague'){
  const won=Object.values(s.wildheart.medals).reduce((a,b)=>a+b,0)
  panel('Wilde Liga',card('<small>'+won+' / 12 Wappen · '+s.wildheart.caught.length+' Feldfänge</small><h3>'+(won===12?'Das Quartett der Wege':'Vier Reisende, vier Staffelduelle')+'</h3>'+
   (won===12?'Auf Skyes Brief erscheint dein Name. Auf Leas Hain fällt Regen und Rios Spur führt zurück nach Hause. Du hast alle zwölf Wappen gewonnen.':
    'Finde die gestreiften Wegposten. Jeder Reisende stellt drei Teams auf. Gegen jedes Team trittst du in einer Folge von Begegnungen an. Bleibe dabei in einem Umkreis von zwölf Metern.')+
    '<p>Wildes Wesen fangen · Beobachte es in Ruhe oder schwäche es auf 36 % Leben. Drücke G oder tippe auf Fangen. Hüter und Ligateams sind ausgenommen.</p>','accent')+
    keepers.map((k,i)=>card('<small>'+['Greenhaven','Silver Coast','Stormpeak','Eldoria'][i]+' · '+k.x+' / '+k.z+'</small><h3>'+format(s,k)+'</h3>'+k.tip+
    row(nav(insideRoad(roadStage(s),k.x,k.z)?'Staffel ansehen':'Späteres Kapitel','keeper',k.id)))).join('')+
    row(nav('Karte','continent'),nav('Begleiter','companions')))
  return true
 }
 const k=keepers.find(v=>v.id===(arg?.id??arg))
 if(!k)return false
 if(page==='ribbon'){
  panel(k.name+' · '+ranks[arg.rank],card('<h2>Wappen gewonnen</h2>+'+arg.xp+' XP · +'+(arg.rank+1)*20+' Gold · +'+(arg.rank+1)*10+' Schatzpunkte<p>'+k.story+'</p>','accent')+row(btn('Weiterreisen',close),nav('Meine Wappen','fieldLeague')))
  return true
 }
 const m=circuit(s,k),p=api.position(),near=s.zone==='green'&&Math.hypot(p.x-k.x,p.z-k.z)<3.4
 const start=()=>{if(api.compete(k.id))close();else toast('Geh zum Wegposten und beende zuerst laufende Prüfungen.')}
 panel(k.name+' · '+k.role,card('<p>„'+k.story+'“</p>'+k.tip)+
  card('<small>WILDE LIGA · '+format(s,k)+'</small><h3>'+(ranks[m.rank]??'Alle Wappen')+'</h3>'+
   m.team.map((id,i)=>'<div class="rival"><b>'+String(i+1).padStart(2,'0')+'</b> '+species[id].name+' <small>St. '+Math.round(species[id].level*m.scale)+' · '+species[id].element+'</small></div>').join('')+
   (m.rank<3?'<p>Eine Staffel ohne Pause · 12 m Radius · +'+m.xp+' XP</p>':'')+
   (m.locked||(!near?'Wegposten · X '+k.x+' / Z '+k.z:btn('Staffel starten',start,'sun full'))),'accent')+
  card('<b>'+(m.bonus?'✓ ':'')+'Startschutz · 4 Sekunden</b><p>'+k.idea+' Oder beobachte '+species[k.local].name+' im Spiel. Beides zählt gleich.</p>'+
    row(nav(k.life[0]+' eintragen','daily'),nav('Bestiarium','fauna',k.local)))+
  row(nav('Wilde Liga','fieldLeague'),nav('Landkarte','continent')))
 return true
}
