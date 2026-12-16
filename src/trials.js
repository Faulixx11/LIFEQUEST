// Fixed road sanctuaries. Only the named encounter grants its seal, never a
// similar free-roaming creature. Retries reset the fight, not permanent gear.
export const trials=[
 {id:'amber',title:'Bernsteinwacht',x:-96,z:10,type:'amberwarden',tint:0xffae47,scale:1,
  tale:'Die Glocke im Westen hat ihren Klang verloren. Der Wächter zeichnet erst einen Kreis, dann einen Fächer. Warte auf die Lücke im Panzer.'},
 {id:'rime',title:'Reiforakel',x:0,z:-182,type:'rimeoracle',tint:0x84e8ff,scale:1.1,
  tale:'Am Pass singt das Eis in drei Stimmen. Verlasse die aufleuchtenden Felder. Beim Ring kannst du unter die Flügel schlüpfen.'},
 {id:'eclipse',title:'Zwillingslicht',x:288,z:-182,type:'pair',tint:0xff8167,scale:1.12,
  tale:'Feuer und Eis versperren gemeinsam die Straße. Löse beide Siegel in einem Versuch. Nutze die Pause nach jedem Runenfächer.'},
 {id:'astra',title:'Astraions Sternentor',x:576,z:-182,type:'astralregent',tint:0xe9a4ff,scale:1.32,
  tale:'Auf Orvyns zweiter Karte verbinden sich die drei Lichter. Durchquere die Lücken im Sternbild und kehre für den Ring zur Mitte zurück.'}
]
export function initTrials(s){
 const t=s.trials??{}
 const known=id=>trials.some(a=>a.id===id)
 if(!t||typeof t!=='object'||Array.isArray(t)||!Array.isArray(t.won??[])||(t.won??[]).some(id=>!known(id)))throw Error('Ungültige Sternenspur')
 const won=[...new Set(t.won??[])]
 const claims={}
 for(const id of won){
  const v=t.claims?.[id]
  if(v!=null&&!['gold','essence'].includes(v))throw Error('Ungültige Truhe')
  if(v)claims[id]=v
 }
 s.trials={won,claims}
}
// A persistent exploration reward. No speed bonus in a fight or dungeon.
export function roadBonus(s){
 const lights=s.trials.won
 return lights.includes('astra')?1.5:1+.1*Math.min(lights.length,3)
}
export function lock(s,t){
 if(!s.boss)return 'Befreie zuerst Elyr im Waldtempel.'
 if(t.id==='astra'){
  if(!s.journey.eldoria?.won)return 'Finde den Spiegelkompass in Eldoria.'
  if(!trials.slice(0,3).every(v=>s.trials.won.includes(v.id)))return 'Entzünde zuerst die drei anderen Lichter.'
 }
 return ''
}
export function finishTrial(s,t){
 if(lock(s,t)||s.trials.won.includes(t.id))return false
 s.trials.won.push(t.id)
 const last=t.id==='astra'
 s.xp+=last?100:30
 s.rpg.treasure+=last?40:12
 return true
}
export function takeCache(s,id,choice){
 const state=s.trials
 if(!state.won.includes(id)||state.claims[id]||!['gold','essence'].includes(choice))return false
 if(choice==='gold')s.coins+=80
 else s.rpg.essence+=12
 state.claims[id]=choice
 return true
}
export function trialPage(page,arg,api){
 if(page!=='trials')return false
 const {s,btn,nav,card,panel,row,save,go,close,toast,hud}=api
 const p=api.position(),state=s.trials
 const claim=(id,c)=>{
  if(takeCache(s,id,c)){save();hud();go('trials',id,true);toast('Deine Wahl ist im Inventar.')}
 }
 const selected=trials.find(v=>v.id===arg)
 const list=selected?[selected]:trials
 const title=state.won.includes('astra')?'Die Sternenstraße leuchtet':'Lichter der Sternenstraße'
 panel(title,card('<small>'+state.won.length+' / 4 · Freie Prüfungen</small><p>Maelis: „An jeder Kreuzung steht ein verstummtes Licht. Findest du die drei ersten, zeigt mein Kompass, wo die Sterne landen.“</p>Eine Niederlage oder der Rückzug über 28 m beendet den Versuch. Bereits gewonnene Siegel bleiben dir. Jede Truhe gibt einmal eine feste Belohnung. Jedes Licht erhöht dein Reisetempo auf Straßen. Nach Astraion erhältst du insgesamt 50 % mehr Tempo. Im Kampf pausiert der Bonus.<p>Rückenwind · +'+Math.round((roadBonus(s)-1)*100)+' %</p>','accent')+
 list.map(t=>{
  const locked=!s.journey.eldoria?.won?'Nach dem Finale in Eldoria erreichbar.':lock(s,t),won=state.won.includes(t.id),picked=state.claims[t.id]
  const near=s.zone==='green'&&Math.hypot(p.x-t.x,p.z-t.z)<4.5
  const battle=near?btn(won?'Wiederholen · ohne Beute':'Prüfung beginnen',()=>{
   if(api.challenge(t.id))close()
   else toast('Beende zuerst deine laufende Prüfung.')
  },'full sun'):nav('Auf der Karte suchen','continent')
  return card('<h3>'+(won?'✓ ':'◇ ')+t.title+'</h3><small>X '+t.x+' · Z '+t.z+'</small><p>'+t.tale+'</p>'+
   (locked?locked:battle)+(picked?'<p>Truhe geöffnet · '+(picked==='gold'?'80 Gold':'12 Essenz')+'</p>':won?
    '<h4>Sternentruhe · Wähle deinen Schatz</h4>'+row(btn('80 Gold',()=>claim(t.id,'gold')),btn('12 Essenz',()=>claim(t.id,'essence'))):''))
 }).join('')+row(selected?nav('Alle Lichter','trials'):'',nav('Abenteuerpfad','grand'),nav('Karte','continent')))
 return true
}
