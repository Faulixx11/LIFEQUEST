// Optional cartography puzzles at the existing NPCs. Stable, deterministic maps.
// Cell indices are row-major 0..24. No real-world input, timers or random rewards.
const def=(title,start,goal,via,blocked,clue,reward)=>Object.freeze({title,start,goal,via,blocked:Object.freeze(blocked),clue,reward:Object.freeze(reward)})
export const maps=Object.freeze({
 coast:def('Namis Gezeitenkarte',20,4,12,[1,6,8,11,16,19,23],'Zeichne den Weg vom Hafen über die Lotsenboje zum Leuchtturm. Die dunklen Felder sind überflutet.',{xp:100,essence:5,treasure:12,crystal:2}),
 peak:def('Ivens Windkarte',24,0,13,[5,7,10,12,17,21,22],'Finde vom Schutzhaus über den Windmesser zur Warte. Dunkle Felder sind unpassierbare Grate.',{xp:140,essence:7,treasure:16,crystal:3}),
 eldoria:def('Maelis und die zwei Karten',20,4,7,[0,3,6,11,13,16,18,23],'Beginne am Stadttor, überprüfe die Beobachtungsstele und zeichne den Weg zum Archiv. Dunkle Felder sind verschwundene Straßen.',{xp:180,essence:9,treasure:20,crystal:4})
})
const adjacent=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1
export const validCell=n=>Number.isInteger(n)&&n>=0&&n<25
export function normalizeResearch(id,raw){
 const m=maps[id]
 if(!m)return undefined
 const path=raw?.path??[m.start],done=raw?.done??false
 if(typeof done!=='boolean'||!Array.isArray(path)||path.length<1||path.length>25||path[0]!==m.start||
   new Set(path).size!==path.length||path.some((v,i)=>!validCell(v)||m.blocked.includes(v)||(i>0&&!adjacent(path[i-1],v)))||
   (path.includes(m.goal)&&(!done||path.at(-1)!==m.goal||!path.includes(m.via)))||
   (done&&path.at(-1)!==m.goal))throw Error('Ungültige Kartenforschung')
 return {path:[...path],done}
}
export function researchMove(s,id,move){
 const m=maps[id],j=s.journey?.[id],r=j?.research
 if(!m||!r||!j.met||s.zone!==id||r.done)return false
 if(move==='reset'){r.path=[m.start];return true}
 const at=r.path.at(-1)
 if(move==='back'){if(r.path.length===1)return false;r.path.pop();return true}
 if(!validCell(move)||!adjacent(at,move)||m.blocked.includes(move)||r.path.includes(move))return false
 if(move===m.goal){
  if(!r.path.includes(m.via))return false
  const {xp,essence,treasure,crystal}=m.reward
  const changes=[[s,'xp',xp],[s.rpg,'essence',essence],[s.rpg,'treasure',treasure],[s.rpg.materials,'crystal',crystal]]
  if(changes.some(([o,k,n])=>!Number.isSafeInteger(o?.[k])||o[k]<0||!Number.isSafeInteger(o[k]+n)))return false
  for(const [o,k,n] of changes)o[k]+=n
  r.path.push(move);r.done=true;return 'win'
 }
 r.path.push(move);return true
}
export function researchPage(c,api){
 const {s,btn,card,nav,row,panel,save,go,toast}=api,m=maps[c.id],r=s.journey[c.id].research
 if(!m||!r)return false
 const play=move=>{
  const result=researchMove(s,c.id,move)
  if(!result)return
  save();api.hud?.()
  if(result==='win')toast?.('Karte bestätigt · '+m.reward.xp+' XP · '+m.reward.treasure+' Schatzpunkte')
  go('chapterResearch',null,true)
 }
 const at=r.path.at(-1)
 const grid=Array.from({length:25},(_,i)=>{
  const label=i===at?'◎':i===m.start?'Start':i===m.goal?'Ziel':i===m.via?'Stele':m.blocked.includes(i)?'■':r.path.includes(i)?'·':'○'
  const can=!r.done&&adjacent(at,i)&&!m.blocked.includes(i)&&!r.path.includes(i)&&(i!==m.goal||r.path.includes(m.via))
  return can?btn('<span aria-label="Feld '+(i+1)+'">'+label+'</span>',()=>play(i),'sun'):
   '<span style="display:grid;place-items:center;min-height:44px;background:'+(m.blocked.includes(i)?'#344258;color:white':i===at?'#e7b958;color:#302614':'#d7e4dc;color:#23433c')+';border-radius:8px">'+label+'</span>'
 }).join('')
 panel(m.title,card('<p>'+m.clue+'</p><small>Stele '+(r.path.includes(m.via)?'✓':'◇')+' · '+(r.done?'Karte abgeschlossen':'Weg zeichnen')+'</small>')+
  '<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px">'+grid+'</div>'+
  (r.done?card('✓ Karte bestätigt. Garantiert erhalten: '+m.reward.xp+' XP · '+m.reward.essence+' Essenz · '+m.reward.treasure+' Schatzpunkte · '+m.reward.crystal+' Runenkristalle.'):
  row(btn('Schritt zurück',()=>play('back'),'soft'),btn('Karte neu beginnen',()=>play('reset'),'soft')))+
  '<p>Der Weg bleibt beim Verlassen gespeichert. Zurücksetzen kostet nichts. Nur der erste Abschluss wird belohnt.</p>'+nav('Zurück zu '+c.npc,'chapterNPC'))
 return true
}
