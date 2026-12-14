import {treasureMapList,treasureMapView,treasureMapAction} from './treasure-maps.js'

// Content-specific view. INTEGRATION registers this route; no global CSS or DOM
// listeners. INTERFACE may supply its own overview/atlas/reward destinations.
export const MAP_JOURNAL_ROUTE='collectionMaps'
const esc=x=>String(x??'').replace(/[<>"'&]/g,c=>'&#'+c.charCodeAt(0)+';')
const regionNames=Object.freeze({green:'Greenhaven',coast:'Silver Coast',peak:'Stormpeak',eldoria:'Eldoria'})
const palette=Object.freeze({
 green:['#f3e7c7','#53775a','#344b39'],
 coast:['#f5e8ce','#367879','#245658'],
 peak:['#e8e9e9','#62728c','#39495e'],
 eldoria:['#eee5d4','#84755e','#514b41']
})
const progress=(n,total,label)=>'<p><strong>'+n+' / '+total+'</strong> '+esc(label)+'</p><progress aria-label="'+esc(label)+'" max="'+total+'" value="'+n+'" style="width:100%;height:12px;accent-color:var(--deep)"></progress>'
function headerArt(v){
 const [paper,accent,ink]=palette[v.region]
 // Abstract, decorative manuscript: never imply this is the navigable terrain.
 return '<svg aria-hidden="true" focusable="false" viewBox="0 0 320 88" style="display:block;width:100%;height:auto;border-radius:12px;background:'+paper+'">'+
 '<path d="M0 68 Q45 44 85 60 T170 58 T245 49 T320 62 V88 H0Z" fill="'+accent+'" opacity=".22"/>'+
 '<path d="M8 73 Q76 13 130 53 T244 36 L307 16" stroke="'+ink+'" stroke-dasharray="4 5" stroke-width="2" fill="none" opacity=".75"/>'+
 [40,160,280].map((x,i)=>'<circle cx="'+x+'" cy="'+[53,47,24][i]+'" r="8" fill="'+(i<v.fragmentCount?accent:paper)+'" stroke="'+ink+'" stroke-width="1.5"/>').join('')+
 '<path d="M298 64 L307 42 L316 64 L307 60Z" fill="'+ink+'"/><text x="307" y="77" text-anchor="middle" fill="'+ink+'" font-size="9">N</text></svg>'
}
const targetArg=(id,hint=0,notice='')=>({id,hint,notice})
function locationText(p){
 if(!p)return ''
 const space=p.space==='chapter-local'?'Regionalkarte':'Weltkarte'
 return space+' · X '+p.x+' · Z '+p.z
}
const notices=Object.freeze({wrong:'Diese Reihenfolge stimmt noch nicht. Lies die Inschriften oder nimm ein Fragment zurück.',verified:'Die Karte ist entschlüsselt. Der Zielhinweis ist jetzt sichtbar.'})
function footer(api,options){
 const links=[]
 if(options.albumRoute)links.push(api.nav('Entdeckungsalbum',options.albumRoute))
 links.push(api.nav('Abenteuerbuch','book'))
 return api.row(...links)
}
export function mapJournalPage(page,arg,api,options={}){
 if(page!==MAP_JOURNAL_ROUTE)return false
 const {s,panel,btn,card,nav,row,go,save}=api
 const id=typeof arg==='string'?arg:arg?.id
 const hint=Number.isInteger(arg?.hint)&&arg.hint>=0&&arg.hint<=2?arg.hint:0
 const v=typeof id==='string'?treasureMapView(s,id,hint):null
 if(!v){
  const cards=treasureMapList(s).map(m=>card(headerArt(m)+'<small>'+esc(regionNames[m.region])+'</small><h3>'+esc(m.title)+'</h3>'+
   progress(m.fragmentCount,m.total,'Kartenfragmente')+'<p>'+ (m.complete?'✓ Archiv gefunden':m.verified?'Ziel entschlüsselt':'Karte rekonstruieren')+'</p>'+
   nav(m.complete?'Karte ansehen':'Karte öffnen',MAP_JOURNAL_ROUTE,targetArg(m.id),'full sun')))
  panel('Schatzkarten',card('<p>Spüre alte Manuskripte an bekannten Orten auf. Ordne ihre Inschriften und entschlüssle das Archiv. Hinweise sind freiwillig; eine Pause kostet nichts.</p>')+cards.join('')+footer(api,options))
  return true
 }
 const refresh=(nextHint=hint,notice='')=>go(MAP_JOURNAL_ROUTE,targetArg(v.id,nextHint,notice),true)
 function play(action,key){
  const accepted=treasureMapAction(s,v.id,action,key)
  if(accepted){
   save()
   refresh(hint,action==='verify'?'verified':'')
  }else if(action==='verify')refresh(hint,'wrong')
 }
 const byId=new Map(v.fragments.map(f=>[f.id,f]))
 const slots=Array.from({length:v.total},(_,i)=>{
  const f=byId.get(v.placed[i])
  return '<li style="padding:10px;border:1px '+(f?'solid':'dashed')+' #b6b7a3;border-radius:12px;background:'+(f?'#fff9e3':'#f6f5eb')+';min-height:44px">'+
    '<small>Abschnitt '+(i+1)+'</small><br><strong>'+esc(f?.title??'Leerer Platz')+'</strong></li>'
 }).join('')
 const fragments=v.fragments.map(f=>{
  const placed=v.placed.includes(f.id)
  return '<div style="padding:12px 0;border-top:1px solid #e6e5d1"><h4>'+esc(f.title)+'</h4>'+
   '<p>'+(!f.found?'Noch nicht gefunden.':esc(f.inscription))+'</p>'+
   (f.location?'<small>'+esc(locationText(f.location))+'</small>':'')+
   (placed?'<p>✓ In der Karte platziert</p>':f.found&&!v.verified?row(btn('Einfügen · '+esc(f.title),()=>play('place',f.id),'soft')):'')+'</div>'
 }).join('')
 const notice=Object.hasOwn(notices,arg?.notice)?'<p role="status">'+esc(notices[arg.notice])+'</p>':''
 const hintControls=row(...[0,1,2].map(n=>btn(['Ohne Hinweis','Inschrift-Hilfe','Fundorte'][n],()=>refresh(n),n===hint?'sun':'soft')))
 let body=card(headerArt(v)+'<small>'+esc(regionNames[v.region])+'</small><p>'+esc(v.story)+'</p>'+progress(v.fragmentCount,v.total,'Kartenfragmente'))+
  card('<h3>Manuskript</h3><ol aria-label="Reihenfolge der Kartenfragmente" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:7px;list-style:none;padding:0;margin:10px 0">'+slots+'</ol>'+
   notice+(!v.verified?'<p>Lege die Fragmente in die richtige Reihenfolge.</p>'+row(
    v.placed.length?btn('Zurücknehmen',()=>play('undo'),'soft'):'',
    v.placed.length?btn('Neu ordnen',()=>play('reset'),'soft'):'',
    v.placed.length===v.total?btn('Reihenfolge prüfen',()=>play('verify'),'sun'):''):'<p>✓ Karte entschlüsselt</p>'))+
  card('<h3>Fragmente</h3>'+hintControls+(v.clue?'<p>'+esc(v.clue)+'</p>':'')+fragments)
 if(v.target){
  body+=card('<h3>'+ (v.complete?'Archiv gefunden':'Zielhinweis')+'</h3><p>'+esc(v.target.hint)+'</p>'+
   (v.complete?'<p>✓ Die Entdeckung ist abgeschlossen. Bereits erhaltene Archivbeute bleibt erhalten.</p>':'<p>Erkunde das Archiv im Spiel, um die Karte abzuschließen.</p>')+
   (v.complete&&options.rewardRoute?nav('Zur Belohnungsübersicht',options.rewardRoute):'')+
   (!v.complete&&options.atlasRoute?nav('Reisekarte öffnen',options.atlasRoute):''),'accent')
 }
 panel(v.title,body+row(nav('Alle Schatzkarten',MAP_JOURNAL_ROUTE))+footer(api,options))
 return true
}
