// Both mechanisms fit in three bits. A fresh seal always starts at zero.
const levels = [3, 4, 5]
const charges = [0b110, 0b101, 0b010]
const switches = [0b110, 0b111, 0b011]


// Eldorias Siegel nutzen denselben persistierten 3-Bit-Wert wie die älteren Tempel.
const mirrorRules = [
  { title: 'Erinnerung · Zwei gleiche Ränder', clue: 'Genau zwei Spiegel leuchten. Der linke und der rechte Spiegel zeigen denselben Zustand.', target: 5, moves: [
    ['Links wenden',v=>v^4],['Mitte wenden',v=>v^2],['Rechts wenden',v=>v^1]
  ] },
  { title: 'Beobachtung · Der einzelne Zeuge', clue: 'Genau ein Spiegel leuchtet. Die beiden äußeren Spiegel zeigen denselben Zustand.', target: 2, moves: [
    ['Linkes Paar wenden',v=>v^6],['Rechtes Paar wenden',v=>v^3],['Rechts einzeln wenden',v=>v^1]
  ] },
  { title: 'Deutung · Das andere Bild', clue: 'Genau zwei Spiegel leuchten. Mitte und rechts stimmen überein; links zeigt das Gegenteil.', target: 3, moves: [
    ['Spiegel nach links drehen',v=>((v<<1)&7)|(v>>2)],['Alle Spiegel wenden',v=>v^7],['Mitte einzeln wenden',v=>v^2]
  ] },
]
export function mirrorSealState(stage,value) {
  if(!Number.isInteger(stage)||stage<0||stage>=mirrorRules.length||!Number.isInteger(value)||value<0||value>7)return null
  const {title,clue,target,moves}=mirrorRules[stage]
  return {title,clue,ready:value===target,lights:[4,2,1].map(bit=>Boolean(value&bit)),
    moves:moves.map(([label,move])=>({label,next:move(value)}))}
}

// Read-only puzzle model shared by the accessible panel, previews and hints.
// The saved setting and every original action remain compatible with older saves.
const names=['Links','Mitte','Rechts']
const validValue=v=>Number.isInteger(v)&&v>=0&&v<=7
const stages=new Set(['coast','peak','eldoria'])
const lightBits=v=>[4,2,1].map(bit=>Boolean(v&bit))

export function sealState(id,stage,value){
  if(!stages.has(id)||!Number.isInteger(stage)||stage<0||stage>2||!validValue(value))return null
  let title,clue,ready,lights=null,target=null,moves
  if(id==='coast'){
    target=levels[stage];ready=value===target
    title='Schleuse · Gezeitenbecken'
    clue='Fülle das Becken genau bis Stufe '+target+'. Jede Schleuse bewegt immer die volle Menge.'
    moves=[{label:'Flut +3',next:value+3},{label:'Ebbe −2',next:value-2}]
  }else if(id==='peak'){
    title='Blitzableiter · Windwarte'
    clue='Schalte alle drei Lichter aus. Jeder Schalter kehrt sein Licht und die direkten Nachbarn um.'
    lights=lightBits(charges[stage]^value);ready=lights.every(x=>!x)
    moves=names.map((label,i)=>({label,next:value^switches[i]}))
  }else{
    const m=mirrorSealState(stage,value)
    ;({title,clue,ready,lights,moves}=m)
  }
  return {id,stage,value,title,clue,ready,lights,target,moves:moves.map(m=>({...m,allowed:validValue(m.next)}))}
}

// A bounded breadth-first search produces a genuinely valid next step from
// any of the eight states, rather than a hard-coded hint tied to a fresh save.
export function sealHint(id,stage,value){
  const first=sealState(id,stage,value)
  if(!first||first.ready)return null
  const queue=[{value,path:[]}],seen=new Set([value])
  for(let i=0;i<queue.length;i++){
    const current=queue[i],state=sealState(id,stage,current.value)
    if(state.ready)return {label:current.path[0],steps:current.path.length}
    for(const move of state.moves){
      if(!move.allowed||seen.has(move.next))continue
      seen.add(move.next);queue.push({value:move.next,path:[...current.path,move.label]})
    }
  }
  return null
}

function waterDiagram(value,target){
  const segments=Array.from({length:7},(_,i)=>{
    const n=i+1,wet=n<=value,goal=n===target
    return '<span style="display:grid;place-items:center;min-height:37px;border:2px solid '+(goal?'#b8872c':'#d0ddd5')+';border-radius:8px;background:'+(wet?'#176e7a':'#f1f5ee')+';color:'+(wet?'#fff':'#31594d')+';font-weight:750">'+n+(goal?' ★':'')+'</span>'
  }).join('')
  return '<div role="meter" aria-label="Wasserstand" aria-valuemin="0" aria-valuemax="7" aria-valuenow="'+value+'" aria-valuetext="'+value+' von 7, Ziel '+target+'" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px" aria-live="polite">'+segments+'</div>'+
    '<p><b>Pegel '+value+' / 7</b> · Ziel '+target+' ★</p>'
}
function lightDiagram(state){
  return '<div role="group" aria-label="Aktueller Zustand der drei Lichter" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px" aria-live="polite">'+
    state.lights.map((lit,i)=>'<div style="border:2px solid '+(lit?'#b8872c':'#a7b6ad')+';border-radius:13px;text-align:center;padding:8px 3px;background:'+(lit?'#fff1c5':'#e9eee9')+';color:#294c45"><small>'+names[i]+'</small><div style="font-size:clamp(23px,6vw,32px);line-height:1.3" aria-hidden="true">'+(lit?'◆':'◇')+'</div><b style="font-size:.87em">'+(lit?'Leuchtet':'Dunkel')+'</b></div>').join('')+'</div>'
}
function preview(state,move){
  if(!move.allowed)return move.next<0?'Zu wenig Wasser.':'Das Becken würde überlaufen.'
  const next=sealState(state.id,state.stage,move.next)
  if(next.value===state.value)return 'Keine Änderung in dieser Stellung.'
  if(state.id==='coast')return 'Pegel danach: '+next.value+' / 7.'
  return names.map((name,i)=>name+' '+(next.lights[i]?'an':'aus')).join(' · ')
}

// Invalidate callbacks whenever the panel is rendered again, even if a later
// sequence happens to return to the same numerical setting.
const renders=new WeakMap()
export function sealPuzzle(c,j,index,api){
  const {btn,card,row,panel,save,go,toast,close}=api
  if(!c||!j||typeof j!=='object'||!Array.isArray(j.solved)||!Array.isArray(c.order)||
     !Array.isArray(c.sigils)||!Number.isInteger(index)||index<0||index>=c.sigils.length)return false
  const token={};renders.set(j,token)
  const stage=j.solved.length,title=c.sigils[index]+' · '+stage+' / 3'
  if(c.order[stage]!==index){
    const status=j.solved.includes(index)?'Dieses Siegel leuchtet bereits.':'Ein anderes Siegel geht voraus.'
    const next=stage===3?'Das Tor ist offen.':c.hint
    panel(title,card(status+'<p>'+next+'</p>'))
    return true
  }
  const value=j.setting,state=sealState(c.id,stage,value)
  if(!state)return false
  function current(){
    if(renders.get(j)!==token||j.solved.length!==stage||j.setting!==value||c.order[stage]!==index)return false
    // Actual game uses the chapter's separate dungeon scene. Headless adapters
    // without a state object retain the original sealPuzzle calling contract.
    if(api.s?.journey&&(api.s.journey[c.id]!==j||api.s.zone!==c.dungeon||!j.key))return false
    return true
  }
  function adjust(next){
    if(!current())return
    if(!validValue(next))return toast(next<0?'Zu wenig Wasser.':'Das Becken würde überlaufen.')
    if(next===value)return toast('Diese Stellung bleibt unverändert.')
    renders.delete(j);j.setting=next
    save();go('chapterSeal',index,true)
  }
  function confirm(){
    if(!current()||!sealState(c.id,stage,j.setting)?.ready)return
    renders.delete(j);j.solved.push(index);j.setting=0
    save();toast(stage===2?'Das Tor ist offen!':'Siegel · '+j.solved.length+' / 3');close()
  }
  function hint(){
    if(!current())return
    const h=sealHint(c.id,stage,value)
    if(h)toast('Nächster möglicher Schritt: '+h.label+' · noch '+h.steps+' '+(h.steps===1?'Schritt':'Schritte'))
  }
  const controls=row(...state.moves.map(m=>btn(m.label,()=>adjust(m.next))))
  const previews='<details style="margin-top:10px"><summary>Wirkung der Schalter ansehen</summary>'+
    state.moves.map(m=>'<p><b>'+m.label+'</b><br>'+preview(state,m)+'</p>').join('')+'</details>'
  const display='<small>Siegel '+(stage+1)+' von 3</small><h3>'+state.title+'</h3>'+
    (state.id==='coast'?waterDiagram(value,state.target):lightDiagram(state))+
    '<p>'+state.clue+'</p>'+(state.ready?'<p role="status"><b>✓ Richtige Stellung. Du kannst das Siegel erwecken.</b></p>':'')
  panel(title,card(display+previews)+controls+
    (state.ready?btn('Siegel erwecken',confirm,'full sun'):
      row(btn('Neu beginnen',()=>adjust(0),'soft'),btn('Hinweis anzeigen',hint,'soft')))+
    card(c.hint+'<p>Kein Zeitlimit. Dein Zwischenstand wird nach jeder Änderung gespeichert.</p>'))
  return true
}
