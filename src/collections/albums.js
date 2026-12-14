// COLLECTION #37: persistent journal for existing, authored virtual discoveries.
// IDs are independent of meshes, chapter coordinates and UI labels. RPG owns rewards.
const has=(array,value)=>Array.isArray(array)&&array.includes(value)
const regionData=[
 ['green','Greenhaven',()=>true],
 ['coast','Silver Coast',s=>s.boss===true&&!!s.journey?.coast],
 ['peak','Stormpeak',s=>s.journey?.coast?.won===true&&!!s.journey?.peak],
 ['eldoria','Eldoria',s=>s.journey?.peak?.won===true&&!!s.journey?.eldoria]
]
const regions=Object.freeze(Object.fromEntries(regionData.map(([id,name,available])=>[id,Object.freeze({name,available})])))
const data=[
 ['green','moonherb','find','Mondkraut','Suche am Ostweg bei (32, 10).',s=>has(s.wilds?.collected,'herb')],
 ['green','hidden-chest','relic','Verborgene Truhe','Folge dem Ostweg zur Truhe bei (52, 17).',s=>has(s.wilds?.collected,'chest')],
 ['green','sylvar-fragment','relic','Sylvars Kristallfragment','Folge dem Ostweg zu Sylvar.',s=>s.wilds?.fragment===true],
 ['green','elyr-memory','memory','Elyrs Befreiung','Setze deine Reise im Waldtempel fort.',s=>s.boss===true],
 ['coast','ship-bell','relic','Schiffsglocke','Untersuche das westliche Ufer.',s=>has(s.journey?.coast?.sites,0)],
 ['coast','east-beach','vista','Oststrand','Erkunde den Strand im Osten.',s=>has(s.journey?.coast?.sites,1)],
 ['coast','hidden-archive','relic','Verstecktes Archiv','Untersuche die Geheimnisse der Versunkenen Hallen.',s=>s.journey?.coast?.secret===true],
 ['coast','nerida-memory','memory','Neridas Befreiung','Vollende die Geschichte der Silver Coast.',s=>s.journey?.coast?.won===true],
 ['peak','west-banner','waymark','Westfahne','Untersuche die Windfahne im Westen.',s=>has(s.journey?.peak?.sites,0)],
 ['peak','east-banner','waymark','Ostfahne','Untersuche die Windfahne im Osten.',s=>has(s.journey?.peak?.sites,1)],
 ['peak','hidden-archive','relic','Verstecktes Archiv','Untersuche die Geheimnisse der Himmelswarte.',s=>s.journey?.peak?.secret===true],
 ['peak','auron-memory','memory','Aurons Befreiung','Vollende die Geschichte von Stormpeak.',s=>s.journey?.peak?.won===true],
 ['eldoria','map-stele','waymark','Kartenstele','Untersuche die Stele im Westen.',s=>has(s.journey?.eldoria?.sites,0)],
 ['eldoria','bridge-echo','waymark','Echo der Brücke','Untersuche das Wegzeichen im Osten.',s=>has(s.journey?.eldoria?.sites,1)],
 ['eldoria','hidden-archive','relic','Verstecktes Archiv','Untersuche die Geheimnisse des Spiegelarchivs.',s=>s.journey?.eldoria?.secret===true],
 ['eldoria','orvyn-memory','memory','Orvyns Befreiung','Vollende die Geschichte von Eldoria.',s=>s.journey?.eldoria?.won===true]
]
export const collectionEntries=Object.freeze(data.map(([region,key,kind,title,hint,evidence])=>Object.freeze({
 id:'collection:'+region+':'+key,region,kind,title,hint,evidence
})))
const ids=new Set(collectionEntries.map(e=>e.id))
const kinds=new Set(collectionEntries.map(e=>e.kind))
function storedIds(s){
 if(!Object.hasOwn(s,'collections'))return []
 const record=s.collections
 if(!record||typeof record!=='object'||Array.isArray(record)||!Object.hasOwn(record,'found')||
    !Array.isArray(record.found)||record.found.length>ids.size||
    record.found.some(id=>typeof id!=='string'||!ids.has(id))||
    new Set(record.found).size!==record.found.length)throw Error('Ungültiger Sammlungsstand')
 return record.found
}
// Additive save field, never reconstructs or replaces other systems' state.
export function initCollections(s){
 storedIds(s)
 if(!Object.hasOwn(s,'collections'))s.collections={found:[]}
 return s.collections
}
function detected(s){
 return collectionEntries.filter(e=>regions[e.region].available(s)&&e.evidence(s)).map(e=>e.id)
}
// Returns only newly recorded IDs. Repeated interactions, init and reload do not re-emit.
export function syncCollections(s){
 const record=initCollections(s),seen=new Set(record.found)
 const added=detected(s).filter(id=>!seen.has(id))
 if(added.length)record.found.push(...added)
 return added
}
// A read-only projection of saved and current evidence; no reward or save mutation.
export function collectionAlbums(s,{region,kind,status='all'}={}){
 if(region!==undefined&&!Object.hasOwn(regions,region))throw Error('Unbekannte Region')
 if(kind!==undefined&&!kinds.has(kind))throw Error('Unbekannte Sammlungsart')
 if(!['all','found','missing'].includes(status))throw Error('Unbekannter Sammlungsfilter')
 const found=new Set([...storedIds(s),...detected(s)])
 return regionData.filter(([id,,available])=>available(s)&&(!region||region===id)).map(([id,name])=>{
  const all=collectionEntries.filter(e=>e.region===id)
  const discovered=all.filter(e=>found.has(e.id)).length
  const entries=all.filter(e=>(!kind||kind===e.kind)&&(status==='all'||(status==='found')===found.has(e.id)))
   .map(({id,kind,title,hint})=>({id,kind,title,found:found.has(id),hint:found.has(id)?null:hint}))
  return {id,name,discovered,total:all.length,complete:discovered===all.length,entries}
 })
}
