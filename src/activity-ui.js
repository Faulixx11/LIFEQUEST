import {canUndo, editActivity, localDay, recordActivity, removeActivity, rewardLimit} from './activity.js'
import {voyagePage} from './voyages.js'

export function activityPage(arg,api,{list,grant,materialNames,milestones,detail,bar,view}){
 if(arg?.voyage)return voyagePage(arg.voyage,api)
 const {s,btn,nav,row,card,field,esc,form,onSubmit,go,toast,save,refresh}=api
 const r=s.rpg, today=localDay()
 const open=a=>go('daily',a,true)
 const link=(text,a,style)=>nav(text,'daily',a,style)
 const tabs=()=>row(link('Dauerquests'),link('Verlauf','history'),link('Favoriten','favorites'),link('Pausiert','paused'),link('Reale Kampagnen',{voyage:'list'}),nav('Abenteuer finden','generator'))
 const q=list.find(x=>x.id===arg)
 const details=h=>field('Dauer in Minuten (optional)','minutes',h?.minutes??'','number','min="1" max="1440"')+
  field('Ergebnis (optional)','result',h?.result,'text','maxlength="180"')+
  field('Erinnerung (optional)','note',h?.note,'text','maxlength="280"')
 function reward(h){
  if(!h.reward)return esc(h.reason)+' · 0 XP'
  const {gold,materials,bonus}=h.reward
  const names=Object.entries(materials).map(([m,n])=>'+'+n+' '+materialNames[m]).join(' · ')
  return '+'+h.xp+' XP · +'+gold+' Gold · +2 Holz · +1 Stein · '+esc(names)+' · '+esc(bonus)
 }
 function toggle(key,id){
  r[key]=r[key].includes(id)?r[key].filter(x=>x!==id):[...r[key],id]
  save();open(id)
 }
 const favorite=q=>r.favorites.includes(q.id)
 const paused=q=>r.paused.includes(q.id)
 function remove(h,undo){
  const message=undo?'Eintrag samt Belohnung zurücknehmen?':'Eintrag und Notizen löschen? Erhaltene Boni bleiben gebucht.'
  if(!confirm(message))return
  if(!removeActivity(s,h,undo))return toast('Bitte öffne den Verlauf neu.')
  refresh();open('history')
 }
 if(arg?.correct){
  const h=s.history.find(h=>h.uid===arg.correct)
  if(!h)return open('history')
  view('Eintrag ändern',tabs()+card('<h3>'+esc(h.title)+'</h3>'+esc(h.on)+' · '+reward(h))+
   form(details(h)+'<small>Der Buchungstag bleibt fest. Um ihn zu wechseln, nimm den letzten Eintrag zurück und trage ihn neu ein.</small>','Korrektur speichern'))
  onSubmit(f=>{if(editActivity(h,{...f,on:h.on})){save();open('history')}})
  return
 }
 if(arg==='history'||arg?.history){
  const n=arg?.history||12
  const rows=s.history.filter(h=>h.uid&&h.on).reverse()
  view('Aktivitätsverlauf',tabs()+'<p>Die letzte Buchung dieser Sitzung kannst du samt Bonus zurücknehmen, solange der Spielstand dafür unverändert ist. Bei einer Löschung bleiben erhaltene Belohnungen und ihre Sperrfrist bestehen.</p>'+
   (rows.slice(0,n).map(h=>card(
    '<small>'+esc(h.on)+' · '+esc(h.cat)+(h.minutes?' · '+esc(h.minutes)+' Min.':'')+(h.eventId!=null?' · Wochenplan':'')+'</small>'+
    '<h3>'+esc(h.title)+'</h3><p>'+esc(h.result)+'</p><p>'+esc(h.note)+'</p><small>'+reward(h)+'</small>'+
    row(link('Korrigieren',{correct:h.uid}),canUndo(s,h)?btn('Rückgängig',()=>remove(h,true),'soft'):'',btn('Löschen',()=>remove(h,false),'soft')))).join('') || '<p>Hier erscheinen deine neuen Dauerquest-Einträge.</p>')+
   (rows.length>n?link('Mehr anzeigen',{history:n+12}):'')+nav('Alle Abenteuer und ältere Einträge','book','stats'))
  return
 }
 if(q){
  const n=r.counts[q.id]||0,reason=rewardLimit(s,q,today),next=milestones.find(m=>m>n)
  const pause=paused(q)
  const uid=crypto.getRandomValues(new Uint32Array(4)).join('-')
  const eventLinks=s.events.filter(e=>e.routine===q.id)
  view('Dauerquest',card('<small>'+esc(q.cat)+' · '+esc(q.unit||'Einheit')+' · '+(q.min?esc(q.min)+' Min.':'Flexibel')+' · '+(q.repeat==='weekly'?'Wochenbonus':'Tagesbonus')+'</small><h2>'+esc(q.title)+'</h2><p>'+esc(q.desc)+'</p><p>'+esc(q.goal)+'</p><small>'+esc(s.buildings[q.building]?.name)+' · '+esc(q.guild||'Freie Reisende')+'</small>','accent')+
   (pause?'<p>Pausiert. Du kannst jederzeit weitermachen.</p>':form(
    '<small>Heute · '+(reason?esc(reason)+' · Weitere Einheiten zählen im Verlauf.':detail(q)+' +2 '+esc(materialNames[q.material])+' · +1 Sternenerz · +1 Lichtfaden')+'</small>'+
    field('Erlebt am','on',today,'date','required min="1900-01-01" max="'+today+'"')+
    '<details><summary>Dauer, Ergebnis und Erinnerung</summary>'+details()+'</details>','Im echten Leben erledigt'))+
   row(btn(favorite(q)?'★ Entfernen':'☆ Merken',()=>toggle('favorites',q.id),'soft'),btn(pause?'Fortsetzen':'Pausieren',()=>toggle('paused',q.id),'soft'),
    r.routines.includes(q)?link('Bearbeiten',{edit:q.id}):'')+
   card('<h4>'+n+' belohnte Abschlüsse</h4>'+bar(n,next||50)+'<small>'+milestones.map(m=>(n>=m?'✓ ':'◇ ')+m).join(' &nbsp; ')+' · je 3 Essenz</small>')+
   row(nav('Termin planen','week',{mode:'edit',prefill:{title:q.title,cat:q.cat,home:q.building,routine:q.id}}),...eventLinks.map(e=>nav(esc(e.title),'week',{date:e.date})))+tabs())
  if(!pause)onSubmit(f=>{
   const {error,entry}=recordActivity(s,q,{...f,uid},grant)
   if(error)return toast(error)
   refresh();open('history')
   toast(entry.xp?'+'+entry.xp+' XP · '+entry.reward.bonus:'Im Verlauf gespeichert · '+entry.reason)
  })
  return
 }
 const visible=list.filter(x=>arg==='paused'?paused(x):!paused(x)&&(arg!=='favorites'||favorite(x)))
 visible.sort((a,b)=>Number(favorite(b))-Number(favorite(a)))
 view('Dauerquests',row(link('+ Eigene Dauerquest','new',''),nav('Lebenspfad','reality'))+tabs()+
  '<p>Jede Einheit darf ins Tagebuch. Pro Quest gibt es einen Tages- oder Wochenbonus. Für Lernen, Schule und Bewegung gelten je drei Tagesboni, insgesamt zehn für Dauerquests. Längere Einheiten geben keine zusätzlichen Punkte.</p>'+
  (arg===undefined||arg===null?'<details><summary>Direkt eintragen · heute</summary><p>Wähle nur, was du bereits erlebt hast. Für Notizen oder ein anderes Datum öffne die jeweilige Quest.</p>'+row(...visible.filter(x=>!rewardLimit(s,x,today)).slice(0,5).map(x=>{
   const uid=crypto.getRandomValues(new Uint32Array(4)).join('-')
   return btn(esc(x.title)+' · +'+x.points+' XP',()=>{
    const {entry,error}=recordActivity(s,x,{on:today,uid},grant)
    if(error)return toast(error)
    refresh();open('history');toast(entry.xp?'+'+entry.xp+' XP · '+entry.reward.bonus:entry.reason)
   },'soft')
  }))+'</details>':'')+
  (visible.map(x=>{
    const reason=rewardLimit(s,x,today)
    return card('<h4>'+(favorite(x)?'★ ':'')+esc(x.symbol||'✦')+' '+esc(x.title)+'</h4><small>'+esc(x.cat)+' · '+(r.counts[x.id]||0)+'× belohnt</small>'+
     (paused(x)?'':reason?'<small>'+esc(reason)+'</small>':detail(x))+
      row(link(paused(x)?'Details':'Eintragen',x.id,'')))
  }).join('')||'<p>Hier gibt es gerade keine Dauerquests.</p>'))
}
