import {beacons} from './skyways.js'
// Fixed teams and payouts. Each match is a relay, with one active rival
// at a time and no random rolls, duplicate claims or wall-clock deadlines.
export const keepers=[
 {id:'lea',name:'Lea',role:'Wildhüterin',x:3.85,z:4.85,post:1,arena:[0,1.3],colour:0xb5ff90,
  story:'Mein Saatigel hat eine Spur aus Keimen hinterlassen. Sie endet am Fuß eines Baums, der noch gar nicht gewachsen ist. Ob die Jahreszeiten durcheinandergeraten sind?',
  tip:'Achte am Dorfplatz auf den Saatigel. Lass ihm ein paar Schritte Platz und bleib ruhig, bis die Beobachtung abgeschlossen ist.',
  life:['Natur','Entdeckung'],idea:'Entdecke ein Blatt oder ein Muster in deiner Umgebung.',local:'seedhog',
  teams:[['seedhog','hare'],['budtapir','briarfox','reedshield'],['mossbell','copperboar','amberwarden']]},
 {id:'rio',name:'Rio',role:'Gezeitenkartograf',x:360,z:14,post:-1,arena:[356,10],colour:0x5df6f2,
  story:'Jede Ebbe legt dieselben drei Fußspuren frei. Doch seit gestern zeigt eine davon aufs Meer hinaus. Ich glaube, mein Molch versucht, Nami den Weg zu zeigen.',
  tip:'Am westlichen Ortseingang leben Gischtmolche. Gegen Wasser wirkt dein Sternenfunke besser als Frost.',
  life:['Kreativität','Fotografie'],idea:'Skizziere einen Ort aus dem Gedächtnis.',local:'foamnewt',
  teams:[['foamnewt','sailbeak'],['crab','ray','tideglow'],['foamnewt','prismback','stormfin']]},
 {id:'skye',name:'Skye',role:'Wolkenkurierin',x:24,z:-370,post:1,arena:[28,-374],colour:0x9bc6ff,
  story:'Ein Brief ist hundertmal an mich zurückgeflogen. Er trägt das Zeichen eines Sterns und ist an jemanden adressiert, der alle Wege gleichzeitig bereist.',
  tip:'Halte im Osten nach einem Firnyak Ausschau. Nutze das kurze Zeitfenster nach seinem Angriff.',
  life:['Bewegung','Erholung'],idea:'Mach eine Pause oder bewege dich so, wie es dir guttut.',local:'frostyak',
  teams:[['windhoof','frostyak'],['owl','rimeveil','drake'],['windhoof','frostyak','rimeoracle']]},
 {id:'noor',name:'Noor',role:'Sternleser',x:552,z:-370,post:-1,arena:[548,-374],colour:0xff9ad5,
  story:'Die Karte ist keine Karte. Leas Baum, Rios Spur und Skyes Brief sind Erinnerungen aus einer möglichen Zukunft. Gib ihnen mit deiner Reise ein Zuhause.',
  tip:'Der Mondpfau wartet westlich der Stadt. Beim Finale wird ein Ausweichschritt wertvoller als ein weiterer Funke.',
  life:['Lernen','Sprachen','Musik'],idea:'Lerne ein Wort oder hör dir eine Melodie bewusst an.',local:'nightfan',
  teams:[['sunscarab','nightfan'],['emberpang','moonpelt','starbloom'],['nightfan','stormfin','astralregent']]}
]
export const ranks=['Pfad','Wappen','Meister']
export function initWildheart(s){
 const old=s.wildheart,medals={}
 for(const {id} of keepers){
  const n=old?.medals?.[id]
  medals[id]=Number.isInteger(n)&&n>=0&&n<=ranks.length?n:0
 }
 const caught=Array.isArray(old?.caught)?[...new Set(old.caught.filter(id=>typeof id==='string'&&Object.hasOwn(s.fauna.bonds,id)))]:[]
 const lit=beacons.filter(b=>Array.isArray(old?.beacons)&&old.beacons.includes(b.id)).map(b=>b.id)
 s.wildheart={medals,caught,beacons:lit,falls:Number.isSafeInteger(old?.falls)&&old.falls>0?old.falls:0}
 if(Number.isFinite(old?.life)&&old.life>0)s.wildheart.life=old.life
 const p=s.oldTrail
 if(p&&![p.x,p.z].every(v=>Number.isFinite(v)&&Math.abs(v)<100000))delete s.oldTrail
}
export function localBond(s,k){
 return s.fauna.observed.includes(k.local)||!!s.fauna.bonds[k.local]||s.history.some(h=>h?.xp>0&&k.life.includes(h.cat))
}
export function circuit(s,k){
 const rank=s.wildheart.medals[k.id],i=keepers.indexOf(k)
 const locked=rank===3?'Meisterwappen gewonnen':!s.met&&!s.boss?'Sprich zuerst mit Elara.':
  rank===1&&![s.boss,s.journey.coast.won,s.journey.peak.won,s.journey.eldoria.won][i]?'Befreie zuerst den regionalen Hüter.':
  rank===2&&(!s.journey.eldoria.won||keepers.some(v=>s.wildheart.medals[v.id]<2))?'Beende die Geschichte und gewinne alle vier Wappen.':''
 return {rank,locked,team:k.teams[rank]??[],scale:([1.24,1.63,2.1][rank]??0)+i*.16,bonus:localBond(s,k),xp:30+rank*25}
}
export function awardCircuit(s,k,rank){
 const match=circuit(s,k)
 if(match.locked||rank!==match.rank)return false
 s.wildheart.medals[k.id]++
 s.xp+=match.xp;s.coins+=20*(rank+1);s.rpg.treasure+=10*(rank+1)
 return true
}
export function revive(s){
 const loss=Math.min(25,Math.floor(s.coins*.08))
 s.coins-=loss
 s.wildheart.falls++
 for(const key of ['food','water'])s.survival[key]=Math.max(55,s.survival[key])
 return loss
}
// Ungated by player level. A stronger beast demands a more precise bond.
// All timing is local to the attempt. The caller must still check a live target.
export function catchPattern(level,focused){
 const count=level>=7?3:2
 return {centres:[.67,.31,.54].slice(0,count),width:Math.max(.18,.35-.014*level)+(focused?.09:0),duration:Math.max(1040,1650-level*45)}
}
export function caughtBeat(pattern,step,ms){
 if(!Number.isFinite(ms)||ms<0||!Number.isInteger(step))return false
 const pos=1-Math.abs(1-ms/pattern.duration%2)
 return Math.abs(pos-pattern.centres[step])<=pattern.width/2
}

// Hand-authored sightings are in addition to the procedural biome slots.
// Stay off the road centre so every encounter can be approached deliberately.
export function sightings({weather,day}){
 const wet=weather==='Regen',snow=weather==='Schnee',night=day==='night'
 return [
  ['seedhog',2.45,7.15],['budtapir',-6,5.75],['reedshield',-16,1],
  [wet?'foamnewt':night?'moonpelt':'mossbell',-11,-12],
  ['copperboar',42,16],['briarfox',56,6],
  ['prismback',109,12],['foamnewt',129,8],
  [wet?'tideglow':night?'starbloom':'mossbell',154,12],['sandskein',182,8],
  ['sunscarab',213,12],['copperboar',245,8],['sailbeak',280,12],
  [wet?'foamnewt':'reedshield',306,8],['sailbeak',330,12],
  ['foamnewt',363,8],['sailbeak',401,12],
  ['tideglow',386,-32],['sailbeak',382,-62],['briarfox',386,-90],
  [night?'nightfan':'sunscarab',382,-123],['cinderhorn',386,-157],
  ['emberpang',382,-194],['echocoil',386,-233],['prismback',382,-268],
  [snow?'rimeveil':'windhoof',386,-297],['stormfin',382,-338],
  ['windhoof',361,-376],['frostyak',314,-372],['moonpelt',283,-376],
  ['nightfan',248,-372],['windhoof',207,-376],['rimeveil',167,-372],
  ['frostyak',128,-376],['stormfin',83,-372],['windhoof',48,-376],['frostyak',19,-372],
  ['emberpang',427,-376],[night?'nightfan':'sunscarab',467,-372],
  ['starbloom',509,-376],['nightfan',555,-376]
 ].map(([type,x,z])=>({type,x,z,scale:x>408?1.55:z< -30?1.28:x>145?1.12:1,variant:false}))
}
