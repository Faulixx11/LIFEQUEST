import {collectionAlbums} from './albums.js'

// Content adapter, not a second save store. Optional map data comes from
// treasureMapList(s) once both COLLECTION packages are registered.
export const ALBUM_JOURNAL_ROUTE='collectionAlbums'
const esc=x=>String(x??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
const labels=Object.freeze({all:'Alle Arten',find:'Fundstücke',relic:'Relikte',vista:'Aussichtspunkte',waymark:'Wegzeichen',memory:'Erinnerungen','map-fragment':'Kartenfragmente'})
const states=Object.freeze({all:'Alle',found:'Entdeckt',missing:'Offen'})
const own=(o,k)=>Object.hasOwn(o,k)
function normalized(filters,regions){
 const f=filters??{}
 return {region:regions.some(a=>a.id===f.region)?f.region:undefined,
  kind:own(labels,f.kind)&&f.kind!=='all'?f.kind:undefined,
  status:own(states,f.status)?f.status:'all'}
}
// Each map fragment shares its original stable ID and evidence with the map
// module. No sync, no duplicate record, no reward transaction in this view.
export function collectionJournalView(s,filters={},maps=[]){
 if(!Array.isArray(maps))throw Error('Ungültige Kartenübersicht')
 const base=collectionAlbums(s),f=normalized(filters,base),seen=new Set()
 const all=base.map(a=>{
  const entries=a.entries.map(e=>({...e}))
  for(const m of maps.filter(m=>m.region===a.id)){
   if(!Array.isArray(m.fragments))throw Error('Ungültige Kartenfragmente')
   for(const p of m.fragments){
    if(typeof p.id!=='string'||!p.id.startsWith('map:'+a.id+':')||seen.has(p.id)||
       typeof p.found!=='boolean'||typeof p.title!=='string')throw Error('Ungültiges Kartenfragment')
    seen.add(p.id)
    entries.push({id:p.id,kind:'map-fragment',title:p.title,found:p.found,
     hint:p.found?null:'Öffne die regionale Schatzkarte für Hinweise.',mapId:m.id})
   }
  }
  const discovered=entries.filter(e=>e.found).length
  return {...a,discovered,total:entries.length,complete:discovered===entries.length,entries}
 })
 const totals={discovered:all.reduce((n,a)=>n+a.discovered,0),total:all.reduce((n,a)=>n+a.total,0)}
 const kinds=[...new Set(all.flatMap(a=>a.entries.map(e=>e.kind)))]
 const albums=all.filter(a=>!f.region||a.id===f.region).map(a=>({...a,entries:a.entries.filter(e=>
  (!f.kind||e.kind===f.kind)&&(f.status==='all'||(f.status==='found')===e.found))}))
 return {filters:f,totals,kinds,regions:all.map(({id,name})=>({id,name})),albums}
}
const meter=(found,total,label)=>'<p><strong>'+found+' / '+total+'</strong> '+esc(label)+'</p><progress aria-label="'+esc(label)+'" max="'+total+'" value="'+found+'" style="width:100%;height:12px;accent-color:var(--deep)"></progress>'
const glyph=Object.freeze({find:'✦',relic:'◇',vista:'△',waymark:'✧',memory:'○','map-fragment':'▱'})
export function collectionAlbumPage(page,arg,api,options={}){
 if(page!==ALBUM_JOURNAL_ROUTE)return false
 const {s,panel,btn,card,nav,row,go}=api
 const maps=options.maps?.(s)??[]
 const v=collectionJournalView(s,arg,maps),f=v.filters
 const select=(key,value)=>go(ALBUM_JOURNAL_ROUTE,{...f,[key]:value},true)
 const tabs=(key,choices,selected)=>row(...choices.map(([id,title])=>btn(esc(title),()=>select(key,id),id===selected?'sun':'soft')))
 const regionTabs=tabs('region',[[undefined,'Alle Regionen'],...v.regions.map(r=>[r.id,r.name])],f.region)
 const kindTabs=tabs('kind',[[undefined,labels.all],...v.kinds.map(k=>[k,labels[k]])],f.kind)
 const stateTabs=tabs('status',Object.entries(states),f.status)
 const reset=btn('Filter zurücksetzen',()=>go(ALBUM_JOURNAL_ROUTE,{},true),'soft')
 const cards=v.albums.map(a=>{
  const entries=a.entries.map(e=>'<div style="display:grid;grid-template-columns:30px minmax(0,1fr);gap:10px;padding:12px 0;border-top:1px solid #e6e5d1">'+
   '<span aria-hidden="true" style="font-size:23px;line-height:1.2;color:var(--deep)">'+glyph[e.kind]+'</span><div><small>'+esc(labels[e.kind])+' · '+(e.found?'Entdeckt':'Noch offen')+'</small>'+
   '<h4>'+esc(e.title)+'</h4>'+(e.hint?'<p>'+esc(e.hint)+'</p>':'')+
   (e.mapId&&options.mapRoute?nav('Schatzkarte öffnen',options.mapRoute,{id:e.mapId,hint:0}):'')+'</div></div>').join('')
  return card('<h3>'+esc(a.name)+'</h3>'+meter(a.discovered,a.total,'Entdeckungen')+
   (a.complete?'<p>✓ Album vollständig</p>':'')+
   (entries||'<p>Keine Entdeckungen für diesen Filter.</p>'))
 })
 const links=[nav('Abenteuerbuch','book')]
 if(options.mapRoute)links.unshift(nav('Schatzkarten',options.mapRoute))
 panel('Entdeckungsjournal',card('<small>ATLAS · SAMMLUNGEN</small><h3>Spuren deiner Reise</h3>'+
  '<p>Entdecke Orte, Relikte und Erinnerungen. Das Journal hält deine virtuellen Funde fest, ohne Fristen oder Nachteile bei Pausen.</p>'+
  meter(v.totals.discovered,v.totals.total,'Erreichbare Entdeckungen'),'accent')+
  card('<h4>Region</h4>'+regionTabs+'<h4>Sammlungsart</h4>'+kindTabs+'<h4>Status</h4>'+stateTabs+reset)+cards.join('')+row(...links))
 return true
}
