import {currentPlace} from './continent.js'
// Optional archaeology at existing chapter NPCs: restore a 3x3 mosaic.
const signs=['●','◆','▲','✦'], border='—'
const def=(title,story,offset,initial,reward)=>Object.freeze({title,story,offset,initial:Object.freeze(initial),reward:Object.freeze(reward)})
export const restorations=Object.freeze({
 coast:def('Namis Gezeitenmosaik','Die neun Keramikfragmente stammen vom alten Leuchtturm. Stelle das Muster wieder her.',0,[1,3,2,2,1,3,3,2,1],{xp:100,essence:5,treasure:12,crystal:2}),
 peak:def('Ivens Windrelief','Die Steinplatten der Warte zeigen ein vergessenes Himmelszeichen. Richte ihre Kanten aus.',1,[2,1,3,1,3,2,2,3,1],{xp:140,essence:7,treasure:16,crystal:3}),
 eldoria:def('Maelis und das Spiegelmosaik','Orvyns Archiv enthält neun Spiegelplatten. Setze die überlieferten Zeichen zusammen, ohne eine Platte zu verlieren.',2,[3,2,1,3,2,1,1,3,2],{xp:180,essence:9,treasure:20,crystal:4})
})
const own=(o,k)=>Object.hasOwn(o,k)
const at=(r,c)=>r*3+c
function canonical(id){
 const d=restorations[id],symbol=(n)=>signs[(n+d.offset)%4]
 // Adjacent edges share their symbol; the twelve exterior edges are blank.
 const east=(r,c)=>symbol(r*2+c+Math.floor(r/2))
 const south=(r,c)=>symbol(r*3+c+1+Math.floor(c/2))
 return Array.from({length:9},(_,i)=>{
  const r=Math.floor(i/3),c=i%3
  return [r?south(r-1,c):border,c<2?east(r,c):border,r<2?south(r,c):border,c?east(r,c-1):border]
 })
}
export function mosaic(id,turns){
 if(!own(restorations,id)||!Array.isArray(turns)||turns.length!==9||turns.some(n=>!Number.isInteger(n)||n<0||n>3))return null
 const tiles=canonical(id).map((edges,i)=>edges.map((_,k)=>edges[(k-turns[i]+4)%4]))
 let aligned=0
 const checks=Array.from({length:9},()=>[false,false,false,false])
 for(let i=0;i<9;i++){
  const r=Math.floor(i/3),c=i%3,[n,e,s,w]=tiles[i]
  for(const [side,ok] of [[0,r?n===tiles[at(r-1,c)][2]:n===border],[1,c<2?e===tiles[at(r,c+1)][3]:e===border],[2,r<2?s===tiles[at(r+1,c)][0]:s===border],[3,c?w===tiles[at(r,c-1)][1]:w===border]])checks[i][side]=ok
  if(!r&&checks[i][0])aligned++
  if(!c&&checks[i][3])aligned++
  if(checks[i][1])aligned++
  if(checks[i][2])aligned++
 }
 return {tiles,checks,aligned,total:24,ready:aligned===24}
}
export function normalizeRestoration(id,raw){
 if(!own(restorations,id))return undefined
 if(raw!==undefined&&(!raw||typeof raw!=='object'||Array.isArray(raw)))throw Error('Ungültige Restaurierung')
 const turns=raw?.turns??restorations[id].initial,done=raw?.done??false,board=mosaic(id,turns)
 if(!board||typeof done!=='boolean'||(done&&!board.ready))throw Error('Ungültige Restaurierung')
 return {turns:[...turns],done}
}
export const restorationAvailable=(s,id)=>own(restorations,id)&&currentPlace(s)===id&&s.journey?.[id]?.met===true&&s.journey[id].sites.length===2
export function restoreAction(s,id,action,index){
 if(!restorationAvailable(s,id))return false
 const r=s.journey[id].restoration,d=restorations[id]
 if(!r||r.done)return false
 if(action==='turn'){
  if(!Number.isInteger(index)||index<0||index>=9)return false
  r.turns[index]=(r.turns[index]+1)%4;return true
 }
 if(action==='reset'){r.turns=[...d.initial];return true}
 if(action!=='claim'||!mosaic(id,r.turns)?.ready)return false
 const {xp,essence,treasure,crystal}=d.reward
 const changes=[[s,'xp',xp],[s.rpg,'essence',essence],[s.rpg,'treasure',treasure],[s.rpg.materials,'crystal',crystal]]
 if(changes.some(([o,k,n])=>!Number.isSafeInteger(o?.[k])||o[k]<0||!Number.isSafeInteger(o[k]+n)))return false
 for(const [o,k,n] of changes)o[k]+=n
 r.done=true;return 'win'
}
export function restorationPage(c,api){
 const {s,btn,card,nav,panel,row,save,go,toast}=api,d=restorations[c.id],r=s.journey[c.id].restoration,b=mosaic(c.id,r.turns)
 function play(action,i){
  const result=restoreAction(s,c.id,action,i)
  if(!result)return
  save();api.hud?.()
  if(result==='win')toast?.('Mosaik restauriert · '+d.reward.xp+' XP · '+d.reward.treasure+' Schatzpunkte')
  go('chapterRestoration',null,true)
 }
 const tiles=b.tiles.map((edges,i)=>{
  const ok=b.checks[i]
  const edge=(side)=>'<span style="color:'+(ok[side]?'#246f45':'#9e4735')+'">'+edges[side]+'</span>'
  const label='<span style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;min-width:0;align-items:center;text-align:center" aria-label="Platte '+(i+1)+', oben '+edges[0]+', rechts '+edges[1]+', unten '+edges[2]+', links '+edges[3]+'"><span></span>'+edge(0)+'<span></span>'+edge(3)+'<b>'+(i+1)+'</b>'+edge(1)+'<span></span>'+edge(2)+'<span></span></span>'
  return r.done?card(label):btn(label,()=>play('turn',i),'soft')
 }).join('')
 panel(d.title,card('<p>'+d.story+'</p><p>Drehe die Platten um 90°: Gleiche Symbole müssen sich berühren. Am Außenrand gehört jeweils ein Strich —. Grüne Zeichen passen, rote noch nicht.</p><b>'+b.aligned+' / '+b.total+' Kanten verbunden</b>')+
  '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px">'+tiles+'</div>'+
  card(r.done?'✓ Restauriert. Belohnung erhalten.':'Feste Belohnung: '+d.reward.xp+' XP · '+d.reward.essence+' Essenz · '+d.reward.treasure+' Schatzpunkte · '+d.reward.crystal+' Runenkristalle')+
  row(!r.done&&b.ready?btn('Fundstück übergeben',()=>play('claim'),'sun'):'',!r.done?btn('Platten zurücksetzen',()=>play('reset'),'soft'):'',nav('Zurück zu '+c.npc,'chapterNPC'))+
  '<p>Kein Zeitlimit und kein Verlust bei Pausen. Der Zwischenstand wird gespeichert.</p>')
 return true
}
