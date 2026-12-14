// COLLECTION #37 L3: assemble fragments of old maps using existing virtual
// landmarks. No new spawn points, economy mutations, timers, or real-life tasks.
const has=(list,id)=>Array.isArray(list)&&list.includes(id)
const registered=(s,id)=>!!s.journey?.[id]
const visible={
 green:()=>true,
 coast:s=>s.boss===true&&registered(s,'coast'),
 peak:s=>s.boss===true&&s.journey?.coast?.won===true&&registered(s,'peak'),
 eldoria:s=>s.boss===true&&s.journey?.coast?.won===true&&s.journey?.peak?.won===true&&registered(s,'eldoria')
}
function fragment(region,key,title,inscription,location,evidence){
 return Object.freeze({id:'map:'+region+':'+key,title,inscription,location:Object.freeze(location),evidence})
}
const pos=(zone,x,z,space)=>({zone,x,z,space})
function chapterMap(region,title,npc,west,east,dungeon,hall,story,clue,inscriptions){
 const f=(key,title,i,x,z)=>fragment(region,key,title,inscriptions[i],pos(region,x,z,'chapter-local'),
  s=>i===0?s.journey?.[region]?.met===true:has(s.journey?.[region]?.sites,i-1))
 const guide=f('guide',npc,0,-2,7),left=f('west',west,1,-14,6),right=f('east',east,2,13,-9)
 return {region,title,story,clue,fragments:[right,guide,left],order:[guide.id,left.id,right.id],
  target:{zone:dungeon,name:hall,interaction:'chapterSecret',hint:'Suche die verborgene Truhe in '+hall+'.'},
  treasure:s=>s.journey?.[region]?.secret===true}
}
const herb=fragment('green','herb','Mondkraut','Hier beginnt die Reise: ein Blatt am Wegrand.',pos('green',32,10,'world'),s=>has(s.wilds?.collected,'herb'))
const chest=fragment('green','chest','Wegtruhe','Zwischen Blatt und Hüter liegt eine alte Truhe.',pos('green',52,17,'world'),s=>has(s.wilds?.collected,'chest'))
const sylvar=fragment('green','sylvar','Sylvars Spur','Hinter der Truhe wacht der Hüter über den Kristallpfad.',pos('green',72,10,'world'),s=>s.wilds?.fragment===true)
const records=[
 {region:'green',title:'Die vergessene Waldkarte',story:'Drei Skizzen eines alten Wanderers beschreiben den Weg zum geheimen Archiv.',
  clue:'Lies die Skizzen als Reise von Greenhaven nach Osten. Was liegt zwischen Pflanze und Hüter?',
  fragments:[sylvar,herb,chest],order:[herb.id,chest.id,sylvar.id],
  target:{zone:'temple',name:'Waldtempel',interaction:'secret',hint:'Suche das geheime Archiv im Waldtempel.'},treasure:s=>s.secret===true},
 chapterMap('coast','Die Karte der Heimkehr','Nami','Schiffsglocke','Oststrand','tide','den Versunkenen Hallen',
  'Eine alte Hafenskizze führt zu einem Versteck unter der Küste. Die Leuchthüterin kennt den ersten Teil.',
  'Beginne bei der Leuchthüterin. Folge dem Ruf der Glocke, dann dem Ufer zum Sonnenaufgang.',
  ['Eine Stimme am Hafen weist den Weg.','Der Ruf der Glocke trägt über das Westufer.','Das letzte Zeichen liegt am Strand im Osten.']),
 chapterMap('peak','Die Karte der Windwarte','Iven','Westfahne','Ostfahne','storm','der Himmelswarte',
  'Ein verschollener Wolkenlotse hinterließ eine Skizze, die nur im richtigen Windverlauf verständlich wird.',
  'Der Lotse steht am Anfang. Lies danach die beiden Fahnen von Westen nach Osten.',
  ['Der Wolkenlotse erklärt den Anfang des Pfades.','Die erste Fahne empfängt den Westwind.','Die zweite Fahne weist nach Osten.']),
 chapterMap('eldoria','Die Karte der zwei Wahrheiten','Maelis','Kartenstele','Echo der Brücke','mirror','dem Spiegelarchiv',
  'Drei Aufzeichnungen erzählen von einem Weg, den eine einzelne Karte nicht beweisen kann.',
  'Erinnere dich an die Kartografin, beobachte die Stele, vergleiche zuletzt das Echo.',
  ['Maelis erinnert sich an eine frühere Karte.','Die Stele ist das erste überprüfbare Zeichen.','Das Echo ergänzt die Beobachtung der Stele.'])
]
export const treasureMaps=Object.freeze(Object.fromEntries(records.map(m=>{
 const id='map:'+m.region
 return [id,Object.freeze({...m,id,fragments:Object.freeze(m.fragments),order:Object.freeze(m.order),target:Object.freeze(m.target)})]
})))
const own=(o,k)=>Object.hasOwn(o,k)
const empty=()=>({placed:[],verified:false})
const validOrder=(m,placed)=>placed.length===m.order.length&&placed.every((id,i)=>id===m.order[i])
function readState(s){
 if(!own(s,'collectionMaps'))return {}
 const saved=s.collectionMaps
 if(!saved||typeof saved!=='object'||Array.isArray(saved))throw Error('Ungültiger Schatzkartenstand')
 for(const [id,p] of Object.entries(saved)){
  const m=own(treasureMaps,id)?treasureMaps[id]:null
  if(!m||!p||typeof p!=='object'||Array.isArray(p)||typeof p.verified!=='boolean'||!Array.isArray(p.placed)||
     p.placed.length>m.fragments.length||new Set(p.placed).size!==p.placed.length||
     p.placed.some(key=>!m.fragments.some(f=>f.id===key))||(p.verified&&!validOrder(m,p.placed)))throw Error('Ungültige Schatzkartenroute')
 }
 return saved
}
export function initTreasureMaps(s){
 readState(s)
 if(!own(s,'collectionMaps'))s.collectionMaps={}
 return s.collectionMaps
}
function available(s,m){return visible[m.region](s)}
function foundFragments(s,m){return m.fragments.filter(f=>f.evidence(s))}
function current(s,id){
 const saved=readState(s),m=own(treasureMaps,id)?treasureMaps[id]:null
 return m&&available(s,m)?{m,p:saved[id]??empty(),found:foundFragments(s,m)}:null
}
// UI can call place/undo/reset/verify; wrong solutions never consume anything.
// Only a discovered fragment may be placed, and a verified map stays solved.
export function treasureMapAction(s,id,action,fragmentId){
 const ctx=current(s,id)
 if(!ctx)return false
 const {m,p,found}=ctx
 if(p.verified)return false
 const next={placed:[...p.placed],verified:false}
 if(action==='place'){
  if(!found.some(f=>f.id===fragmentId)||next.placed.includes(fragmentId))return false
  next.placed.push(fragmentId)
 }else if(action==='undo'){
  if(!next.placed.length)return false
  next.placed.pop()
 }else if(action==='reset'){
  if(!next.placed.length)return false
  next.placed=[]
 }else if(action==='verify'){
  if(!validOrder(m,next.placed)||!next.placed.every(key=>found.some(f=>f.id===key)))return false
  next.verified=true
 }else return false
 initTreasureMaps(s)[id]=next
 return true
}
// Read-only projection. Hint levels are optional and have no cost.
// Exact fragment anchors are available only at level 2. Chapter-local anchors
// must be transformed by WORLD when those chapters move into the overworld.
export function treasureMapView(s,id,hintLevel=0){
 if(!Number.isInteger(hintLevel)||hintLevel<0||hintLevel>2)throw Error('Ungültige Hinweistiefe')
 const ctx=current(s,id)
 if(!ctx)return null
 const {m,p,found}=ctx,known=new Set(found.map(f=>f.id))
 return {id:m.id,region:m.region,title:m.title,story:m.story,fragmentCount:known.size,total:m.fragments.length,
  placed:[...p.placed],verified:p.verified,complete:p.verified&&m.treasure(s),
  clue:hintLevel>=1?m.clue:null,
  fragments:m.fragments.map(f=>({id:f.id,title:f.title,found:known.has(f.id),
    inscription:known.has(f.id)?f.inscription:null,
    location:hintLevel===2?{...f.location}:null})),
  target:p.verified?{...m.target}:null}
}
export function treasureMapList(s){
 return Object.keys(treasureMaps).map(id=>treasureMapView(s,id)).filter(Boolean)
}
// RPG may query this eligibility before its own atomic, once-only claim.
// COLLECTION must never pay a reward; existing dungeon loot remains unchanged.
export function treasureMapCompleted(s,id){return treasureMapView(s,id)?.complete===true}
