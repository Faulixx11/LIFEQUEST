// Optional, deterministic virtual cartography. No timers, purchases or real-life tasks.
export const surveys={
 green:{title:'Elaras Lichtungskarte',npc:'Elara',story:'Der alte Waldweg ist auf keiner Karte verzeichnet. Elara bittet dich, zuerst den Moosstein und dann die Baumbrücke zu markieren.',labels:['Moosstein','Baumbrücke'],map:['S.A#','.#..','..#B','#..E'],xp:20,points:5,essence:2},
 coast:{title:'Namis Hafenkarte',npc:'Nami',story:'Die wiederkehrenden Schiffe brauchen einen Weg durch den Hafen. Nami will zuerst das Lagerhaus und dann den Leuchtturm eingezeichnet haben.',labels:['Lagerhaus','Leuchtturm'],map:['S..B','.A#.','....','#..E'],xp:25,points:6,essence:3},
 peak:{title:'Ivens Karte der Wolken',npc:'Iven',story:'Der alte Wolkenpfad fehlt in den Reisebüchern. Markiere zuerst den Rastplatz und danach die Windwarte.',labels:['Rastplatz','Windwarte'],map:['S#..','..B.','A#..','...E'],xp:30,points:7,essence:4},
 eldoria:{title:'Maelis und die zweite Karte',npc:'Maelis',story:'Maelis möchte beweisen, dass die beiden Spiegelwege miteinander verbunden sind. Zeichne einen Weg über die Kartenstele und dann das Echo der Brücke.',labels:['Kartenstele','Echo der Brücke'],map:['S..#','#A..','..#B','...E'],xp:35,points:8,essence:5}
}
const own=(o,k)=>Object.hasOwn(o,k)
const cells=d=>d.map.join('')
const neighbor=(a,b)=>Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4))===1
export function surveyAvailable(s,id){
 if(!own(surveys,id))return false
 if(id==='green')return true
 if(id==='coast')return s.boss===true&&!!s.journey?.coast
 if(id==='peak')return s.journey?.coast?.won===true&&!!s.journey?.peak
 return s.journey?.peak?.won===true&&!!s.journey?.eldoria
}
export function surveyMoveAllowed(id,path,next){
 if(!own(surveys,id)||!Array.isArray(path)||!path.length||!Number.isInteger(next)||next<0||next>=16)return false
 const m=cells(surveys[id]),here=path.at(-1),tile=m[next]
 if(m[here]==='E'||tile==='#'||path.includes(next)||!neighbor(here,next))return false
 if(tile==='B'&&!path.includes(m.indexOf('A')))return false
 if(tile==='E'&&(!path.includes(m.indexOf('A'))||!path.includes(m.indexOf('B'))))return false
 return true
}
export function initSurveys(s){
 const record=s.grand.surveys??={}
 if(!record||typeof record!=='object'||Array.isArray(record))throw Error('Ungültige Kartografie')
 for(const [id,p] of Object.entries(record)){
  if(!own(surveys,id)||!p||typeof p.claimed!=='boolean'||!Array.isArray(p.path)||p.path.length<1||p.path.length>16||p.path[0]!==cells(surveys[id]).indexOf('S')||p.path.some((n,i)=>i>0&&!surveyMoveAllowed(id,p.path.slice(0,i),n)))throw Error('Ungültige Kartenroute')
 }
}
const initial=id=>({path:[cells(surveys[id]).indexOf('S')],claimed:false})
export function surveyAction(s,id,action,next){
 if(!surveyAvailable(s,id))return false
 const records=s.grand.surveys??={},p=records[id]??initial(id),d=surveys[id]
 if(action==='move'){
  if(!surveyMoveAllowed(id,p.path,next))return false
  p.path.push(next)
 }else if(action==='undo'){
  if(p.path.length===1)return false
  p.path.pop()
 }else if(action==='reset'){
  if(p.path.length===1)return false
  p.path=initial(id).path
 }else if(action==='claim'){
  if(p.claimed||cells(d)[p.path.at(-1)]!=='E')return false
  const changes=[[s,'xp',d.xp],[s.rpg,'treasure',d.points],[s.rpg,'essence',d.essence]]
  if(changes.some(([obj,k,n])=>!Number.isSafeInteger(obj[k])||obj[k]<0||!Number.isSafeInteger(obj[k]+n)))return false
  for(const [obj,k,n] of changes)obj[k]+=n
  p.claimed=true
 }else return false
 records[id]=p
 return true
}
export function surveyPage(arg,api){
 const {s,nav,card,btn,row,panel,save,go,toast}=api
 if(!surveyAvailable(s,arg)){
  panel('Kartografenaufträge',card('Zeichne einen Weg über zwei Wegzeichen bis zum Ziel. Jede Karte bietet eine garantierte einmalige Belohnung. Ohne Zeitlimit, ohne Verlust bei Pausen.')+
   Object.entries(surveys).filter(([id])=>surveyAvailable(s,id)).map(([id,d])=>card('<h3>'+d.title+'</h3><p>'+d.story+'</p>'+nav(s.grand.surveys?.[id]?.claimed?'Erneut erkunden':'Karte öffnen','fieldwork',id))).join('')+nav('Abenteuerpfad','grand'))
  return true
 }
 const id=arg,d=surveys[id],p=s.grand.surveys?.[id]??initial(id),m=cells(d),here=p.path.at(-1)
 function play(action,next){
  if(!surveyAction(s,id,action,next))return
  save();if(action==='claim'){api.hud?.();toast('Karte vollendet · +'+d.xp+' XP · +'+d.points+' Schatzpunkte · +'+d.essence+' Essenz')}
  go('fieldwork',id,true)
 }
 const grid=[...m].map((tile,i)=>{
  const label=tile==='S'?'Start':tile==='E'?'Ziel':tile==='A'?'A':tile==='B'?'B':tile==='#'?'×':'·'
  const text=(i===here?'◎ ':p.path.includes(i)?'✓ ':'')+label
  const cell='<span style="display:grid;place-items:center;min-height:44px">'+text+'</span>'
  return surveyMoveAllowed(id,p.path,i)?btn('<span aria-label="Feld '+(i+1)+'">'+text+'</span>',()=>play('move',i),'sun'):cell
 }).join('')
 const complete=m[here]==='E'
 panel(d.title,card('<small>'+d.npc+' · Kartografenauftrag</small><p>'+d.story+'</p>')+
  '<p>A: '+d.labels[0]+' → B: '+d.labels[1]+' → Ziel. Wähle benachbarte freie Felder. Bereits besuchte Felder bleiben markiert; du kannst Schritte zurücknehmen.</p>'+
  '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px">'+grid+'</div>'+
  card('Wegzeichen · '+Number(p.path.includes(m.indexOf('A')))+ ' / 1 · '+Number(p.path.includes(m.indexOf('B')))+' / 1'+
   (complete?'<p>Die Karte ist vollständig.</p>':'')+
   (p.claimed?'<p>✓ Belohnung bereits erhalten. Freies Wiederholen möglich.</p>':'<p>Feste Belohnung: '+d.xp+' XP · '+d.points+' Schatzpunkte · '+d.essence+' Essenz</p>')+
   (complete&&!p.claimed?btn('Karte abgeben',()=>play('claim'),'full sun'):''))+
  row(btn('Schritt zurück',()=>play('undo'),'soft'),btn('Karte neu beginnen',()=>play('reset'),'soft'))+
  row(nav('Alle Karten','fieldwork'),nav('Abenteuerpfad','grand')))
 return true
}
