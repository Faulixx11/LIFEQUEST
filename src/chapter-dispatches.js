import {currentPlace} from './continent.js'
// Optional cross-region story quests. No currency or mandatory progress is attached.
const entry=(source,target,title,opening,carry,replies,ending)=>Object.freeze({
 source,target,title,opening,carry,replies:Object.freeze(replies.map(Object.freeze)),ending
})
export const dispatches=Object.freeze({
 coast:entry('coast','peak','Die Nachricht, die ankommt',
  'Nami hat Ivens Flaschenpost neben die Schiffsglocke gelegt. Seit die Schiffe wieder fahren, möchte sie ihm eine Antwort schicken. „Er soll wissen, dass ich nicht auf die nächste Nachricht warten muss, um den Hafen wieder zu öffnen.“',
  'Überbringe Namis Brief an Iven am südlichen Weg von Stormpeak. Du kannst erst andere Abenteuer erleben; der Brief bleibt bei dir.',
  [
   {label:'Erzähle Iven von den zurückkehrenden Schiffen',text:'Iven lächelt. „Dann war mein Signal nicht umsonst. Sag Nami, dass ich nach dem Sturm am liebsten wieder die Glocke hören möchte.“',returnText:'Iven möchte die Schiffsglocke wieder hören.'},
   {label:'Erzähle Iven, dass Nami ihn vermisst',text:'Iven faltet den Brief sorgfältig. „Ich war so beschäftigt, den Himmel zu lesen, dass ich ihr kaum geschrieben habe. Sie soll wissen, dass ich nach Hause kommen möchte.“',returnText:'Iven möchte wieder häufiger schreiben und nach Hause kommen.'}
  ],
  'Nami hängt eine zweite kleine Glocke an den Anleger. „Eine für jedes Ufer“, sagt sie. Die beiden Geschwister haben wieder einen gemeinsamen Weg, auch wenn ihre Aufgaben sie an verschiedene Orte führen.'),
 peak:entry('peak','eldoria','Die Karte hinter dem Sturm',
  'Iven untersucht Aurons Feder. Im Licht zeigt sie ein Muster, das wie eine alte Straßenkarte aussieht. „Maelis in Eldoria kann Karten besser lesen als ich. Vielleicht verrät sie uns, was die Zeichen bedeuten.“',
  'Zeige Ivens Kartenskizze Maelis in Eldoria. Sprich dort zuerst mit ihr. Kehre anschließend zu Iven zurück.',
  [
   {label:'Bitte Maelis um eine überprüfbare Erklärung',text:'Maelis vergleicht die Linien mit ihrem Archiv. „Das Muster passt zu zwei alten Wegen. Einen müssen wir vor Ort noch prüfen. Eine Karte ist eine Einladung zum Nachsehen, kein Beweis.“',returnText:'Das Muster verweist möglicherweise auf zwei alte Wege; einer bleibt unbestätigt.'},
   {label:'Bitte Maelis um die Geschichte der Karte',text:'Maelis erinnert sich an die Karten ihrer Lehrerin. „Sie zeichnete immer zwei Routen, damit niemand an einem geschlossenen Tor umkehren musste. Diese Linien erinnern mich daran.“',returnText:'Die Karte erinnert an eine Tradition gleichwertiger Reisewege.'}
  ],
  'Iven legt die Skizze neben sein Windregister. Er beginnt, sichere Beobachtungen und offene Fragen getrennt zu notieren. Die Himmelswarte wird zum Ausgangspunkt für neue Entdeckungen, nicht zum Ende der Reise.'),
 eldoria:entry('eldoria','coast','Zwei Karten, ein Hafen',
  'Nach Orvyns Befreiung zeichnet Maelis zwei Wege zum Meer. Einer folgt den alten Handelsstraßen, der andere den offenen Plätzen. „Nami soll entscheiden, was eine Reisende am Hafen zuerst wissen muss. Meine Karten sollen den Menschen dienen.“',
  'Bring Maelis’ Kartenentwurf zu Nami an der Silver Coast. Besprich mit ihr eine hilfreiche Ergänzung und kehre nach Eldoria zurück.',
  [
   {label:'Schlage gut lesbare Hinweise für Ankommende vor',text:'Nami ergänzt Wegweiser zu Fähranleger, ruhigem Sitzplatz und öffentlicher Übersichtskarte. „Wer neu ankommt, soll nicht erst alle anderen fragen müssen.“',returnText:'Nami empfiehlt klare Wegweiser und eine öffentlich zugängliche Übersicht.'},
   {label:'Schlage zwei gleichwertige Wege durch den Hafen vor',text:'Nami zeichnet eine ruhigere Route neben den Marktplatz. „Beide führen ans Wasser. Niemand muss sich durch das Gedränge schieben, um die Stadt kennenzulernen.“',returnText:'Nami empfiehlt eine ruhige Alternativroute zum belebten Marktplatz.'}
  ],
  'Maelis legt beide Karten im Spiegelarchiv aus. Orvyn fügt eine neue Legende hinzu: „Wer einen anderen Weg nimmt, ist nicht weniger weit gekommen.“ Die Sternenspur auf dem Spiegelkompass leuchtet ein wenig heller.'),
})
const locations=Object.freeze({coast:['Silver Coast','Nami'],peak:['Stormpeak','Iven'],eldoria:['Eldoria','Maelis']})
const own=(o,k)=>Object.hasOwn(o,k)
export function normalizeDispatch(id,raw){
 if(!own(dispatches,id))return undefined
 if(raw!==undefined&&(!raw||typeof raw!=='object'||Array.isArray(raw)))throw Error('Ungültiger Reisebrief')
 const stage=raw?.stage??0,choice=raw?.choice??null
 if(!Number.isInteger(stage)||stage<0||stage>3||(stage<2?choice!==null:choice!==0&&choice!==1))throw Error('Ungültiger Reisebrief')
 return {stage,choice}
}
function reachable(s,id){
 if(!s.boss||!s.journey?.[id])return false
 if(id==='coast')return true
 if(id==='peak')return s.journey.coast?.won===true
 if(id==='eldoria')return s.journey.coast?.won===true&&s.journey.peak?.won===true
 return false
}
export function dispatchState(s,id){
 if(!own(dispatches,id))return null
 const d=dispatches[id],r=s.journey?.[id]?.dispatch
 // Do not offer routes to chapters that the integrator has not registered.
 if(!r||!reachable(s,d.source)||!reachable(s,d.target)||!s.journey[id].won)return null
 const [from,fromNPC]=locations[d.source],[to,toNPC]=locations[d.target]
 const reply=r.choice===null?null:d.replies[r.choice]
 const ready=r.stage===0?currentPlace(s)===d.source&&s.journey[id].met:
  r.stage===1?currentPlace(s)===d.target&&s.journey[d.target].met:
  r.stage===2?currentPlace(s)===d.source&&s.journey[id].met:false
 const next=r.stage===0?'Sprich nach der Befreiung mit '+fromNPC+' in '+from+'.':
  r.stage===1?'Überbringe die Nachricht an '+toNPC+' in '+to+'.':
  r.stage===2?'Kehre mit der Antwort zu '+fromNPC+' in '+from+' zurück.':'Abgeschlossen · Im Reisebuch festgehalten.'
 return {d,r,reply,ready,next,from,fromNPC,to,toNPC}
}
export function dispatchAction(s,id,action,choice){
 const state=dispatchState(s,id)
 if(!state?.ready)return false
 const {r}=state
 if(action==='accept'&&r.stage===0){r.stage=1;return true}
 if(action==='deliver'&&r.stage===1&&(choice===0||choice===1)){r.stage=2;r.choice=choice;return true}
 if(action==='return'&&r.stage===2){r.stage=3;return 'complete'}
 return false
}
export function dispatchLinks(s,nav){
 const links=[]
 for(const id of Object.keys(dispatches)){
  const x=dispatchState(s,id)
  if(!x)continue
  if(currentPlace(s)===x.d.source&&(x.r.stage===0||x.r.stage===2||x.r.stage===3)||
     currentPlace(s)===x.d.target&&x.r.stage===1&&s.journey[x.d.target].met)
   links.push(nav((x.r.stage===3?'✓ ':'✉ ')+x.d.title,'chapterDispatch',{id,npc:true}))
 }
 return links.join('')
}
export function dispatchPage(arg,api){
 const id=typeof arg==='object'&&arg!==null?arg.id:arg
 const npc=typeof arg==='object'&&arg?.npc===true
 const {s,panel,nav,card,btn,row,save,go,toast}=api
 if(id===null||id===undefined||id==='journal'){
  const states=Object.keys(dispatches).map(key=>dispatchState(s,key)).filter(Boolean)
  panel('Reisebriefe · Zwischen den Regionen',card('Optionale Geschichten zwischen den Hauptakten. Besuche die Figuren vor Ort. Kein Zeitlimit, keine Pflicht und keine verlorenen Belohnungen bei einer Pause.')+
   (states.length?states.map(x=>card('<small>'+x.from+' → '+x.to+' → '+x.from+'</small><h3>'+x.d.title+'</h3><p>'+x.next+'</p>'+
    (x.reply?'<p>'+x.reply.returnText+'</p>':'')+nav(x.r.stage===3?'Rückblick':'Brief lesen','chapterDispatch',x.d.source))).join(''):card('Nach dem Abschluss der Silver Coast erscheinen hier erste Reisebriefe.'))+
   row(nav('Reisekarte','regions'),nav('Abenteuerpfad','grand')))
  return true
 }
 const x=dispatchState(s,id)
 if(!x)return false
 const {d,r,reply}=x
 const renderedStage=r.stage
 function play(action,choice){
  if(!npc||r.stage!==renderedStage||s.journey[id]?.dispatch!==r)return
  const result=dispatchAction(s,id,action,choice)
  if(!result)return
  save();if(result==='complete')toast?.('Reisebrief abgeschlossen · '+d.title)
  go('chapterDispatch',arg,true)
 }
 let content=card('<small>'+x.from+' → '+x.to+' → '+x.from+'</small><h3>'+d.title+'</h3><p>'+d.opening+'</p>')
 if(npc&&r.stage===0&&x.ready)content+=btn('Brief mitnehmen',()=>play('accept'),'full sun')
 if(r.stage>=1)content+=card(d.carry)
 if(npc&&r.stage===1&&x.ready)content+=card('<h3>'+x.toNPC+' hört dir zu</h3>')+row(...d.replies.map((a,i)=>btn(a.label,()=>play('deliver',i),'soft')))
 if(r.stage>=2)content+=card('<h3>Antwort von '+x.toNPC+'</h3><p>'+reply.text+'</p><p>'+reply.returnText+'</p>')
 if(npc&&r.stage===2&&x.ready)content+=btn('Antwort überbringen',()=>play('return'),'full sun')
 if(r.stage===3)content+=card('<h3>Abgeschlossen</h3><p>'+d.ending+'</p>')
 panel(d.title,content+card(x.next)+(!npc&&r.stage<3?card('Dies ist dein Journal. Öffne den Reisebrief im Gespräch mit der angegebenen Figur vor Ort, um die nächste Etappe zu spielen.'):'')+row(nav('Alle Reisebriefe','chapterDispatchJournal'),nav('Reisekarte','regions'),nav('Abenteuerpfad','grand')))
 return true
}
