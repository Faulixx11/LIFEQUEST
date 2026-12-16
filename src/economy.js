import {currentPlace} from './continent.js'
import {training,trainingFlags,trainingCapacity,trainingStatus,claimTraining} from './rpg-training.js'
import {marketFlags,supplyStatus,resourceSources,forestKeyReady,unlockForestKey} from './rpg-supply.js'
import {progress} from './archive.js'
import {surveys,surveyed,surveyHint} from './rpg-surveys.js'
import {regionalMaterials,regionalRecipes,provisions,regionalMarkets,extraArtifacts,workshopTalents,chronicleChests,milestoneItems,regionalCommissions,familyItems,discoveryContracts} from './rpg-content.js'
// Trade prices are also the source of truth for the market's labels.
// Crafted meals, tokens and water cannot be sold back to the merchant.
export const goods={
 ...regionalMaterials,...Object.fromEntries(Object.entries(provisions).map(([id,[name]])=>[id,[name]])),
 wood:['Holz',4],stone:['Stein',5],ore:['Sternenerz',10],thread:['Lichtfaden',10],
 crystal:['Runenkristall',10],herb:['Mondkraut',10],food:['Reisebrot',6],water:['Quellwasser'],
 stew:['Waldtopf'],silver:['Silber',14],gem:['Edelstein',20],frost:['Frostkristall',18],
 storm:['Sturmkristall',18],moon:['Mondstein',16],star:['Sternensplitter',24],
 token:['Talsiegel'],coins:['Gold'],essence:['Lebensessenz']
}
const initialPack={...Object.fromEntries([...Object.keys(regionalMaterials),...Object.keys(provisions)].map(id=>[id,0])),food:2,water:2,stew:0,silver:0,gem:0,frost:0,storm:0,moon:0,star:0,token:0}
const initialVitals={food:100,water:100,temperature:20,buff:0}
const artifacts={
 ...extraArtifacts,
 heart:['Herz des Waldes',{essence:2,herb:1},'Halbiert den Verbrauch von Sättigung auf Reisen.'],
 eye:['Auge des Sturms',{storm:1,frost:1,silver:1},'Schützt vor zusätzlichem Verbrauch durch Hitze und Kälte.'],
 compass:['Kompass der Ewigkeit',{moon:1,gem:1,star:1},'Verrät die nächste verborgene Station am Ostweg.'],
 crown:['Krone der Gelehrten',{token:3,crystal:2},'Schaltet den Tausch von Stein und Holz gegen Runenkristalle frei.']
}
export function initEconomy(s){
 for(const [key,defaults] of Object.entries({pack:initialPack,survival:initialVitals,artifacts:{heart:false,eye:false,compass:false,crown:false,fragment:!!s.wilds?.fragment,...Object.fromEntries([...Object.keys(extraArtifacts),...Object.keys(workshopTalents).map(id=>'talent_'+id),...chronicleChests.map(([id])=>'cache_'+id),...Object.keys(surveys).map(id=>'survey_'+id),...Object.keys(discoveryContracts).map(id=>'discovery_'+id),...marketFlags,...trainingFlags].map(id=>[id,false]))}})){
  const obj=s[key]??={}
  if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('Ungültige Reisedaten')
  for(const [id,base] of Object.entries(defaults)){
   const n=obj[id]??=base
   const valid=key==='artifacts'?typeof n==='boolean':key==='pack'?Number.isSafeInteger(n)&&n>=0:
    Number.isFinite(n)&&n>=(id==='temperature'?-50:0)&&n<=(id==='buff'?600:100)
   if(!valid)throw Error('Ungültige Reisedaten')
  }
 }
}
function bag(s,id){
 if(Object.hasOwn(initialPack,id))return s.pack
 if(['wood','stone','coins'].includes(id))return s
 if(id==='essence')return s.rpg
 return s.rpg.materials
}
export function gather(s,id){
 if(!Object.hasOwn(goods,id))return ''
 const b=bag(s,id)
 if(!Number.isSafeInteger(b[id])||b[id]<0||!Number.isSafeInteger(b[id]+1))return ''
 b[id]++
 return goods[id][0]
}
export function fragment(s){
 if(s.wilds)s.wilds.fragment=true
 s.artifacts.fragment=true
 return 'Herzsplitter von Sylvar'+(!s.rpg.key&&forestKeyReady(s)?' · Waldschlüssel im Inventar abholen':'')
}
const gifts={
 Lernen:'star',Sprachen:'moon',Musik:'storm',Kreativität:'gem',Entdeckung:'token',
 Erholung:'moon',Natur:'frost',Kochen:'food',Kultur:'star',Schule:'silver',
 'Persönliche Projekte':'silver',Bewegung:'storm'
}
export function questLoot(s,q){
 const id=Object.hasOwn(gifts,q.cat)?gifts[q.cat]:'token'
 const message='+1 '+gather(s,id)
 return id==='token'?message:message+' · +1 '+gather(s,'token')
}

// Called with actual distance travelled. Menus, standing still and offline
// time never contribute. Only actual, unsupplied steps cost avatar health.
const climate={frost:-12,peak:-6,storm:-6,moon:8,shadow:5,sun:38,dragon:41,coast:26}
export function travel(s,meters,region){
 if(!Number.isFinite(meters)||meters<=0)return
 const v=s.survival
 v.temperature=Object.hasOwn(climate,region)?climate[region]:20
 const cold=v.temperature<0&&!s.artifacts.eye&&!s.artifacts.talent_trail3&&!['moon','lattice','aeth_frost_armor','aeth_peak_armor'].includes(s.rpg.armor)
 const hot=v.temperature>=35&&!s.artifacts.eye&&!s.artifacts.talent_trail3&&!['tempest','aeth_sun_armor','aeth_dragon_armor'].includes(s.rpg.armor)
 v.food=Math.max(0,v.food-meters*(cold?2:1)/(s.artifacts.heart?32:16)*(s.artifacts.astral_cloak ? .8 : 1)*(s.artifacts.talent_trail1 ? .9 : 1))
 v.water=Math.max(0,v.water-meters*(hot?2:1)/12*(s.artifacts.trail_lantern ? .8 : 1)*(s.artifacts.talent_trail2 ? .9 : 1))
 v.buff=Math.max(0,v.buff-meters)
}
export const recipes={
 ...regionalRecipes,
 cook:['Waldtopf kochen',{wood:1,food:1,herb:1},{stew:1}],
 bread:['Reisebrot backen',{wood:1,stone:1},{food:2}],
 rune:['Runen schleifen',{stone:2,wood:1},{crystal:2}],
 weave:['Lichtfaden spinnen',{silver:1},{thread:2}],
 polish:['Erz veredeln',{ore:1,stone:2},{silver:1}],
 seal:['Talsiegel prägen',{silver:1,wood:2},{token:1}],
 parcel:['Talhandel',{token:1},{ore:1,herb:1}]
}
export function marketRegion(s,region){
 const current=Object.hasOwn(regionalMarkets,currentPlace(s))?currentPlace(s):'green'
 return Object.hasOwn(regionalMarkets,region)&&(region===current||region==='green'||s.wilds?.visited?.includes(region)||(['coast','peak'].includes(region)&&s.journey?.[region]?.won))?region:current
}
export function regionalPrice(s,id,region){
 const selected=marketRegion(s,region)
 if(region!=null&&region!==selected)return null
 const market=regionalMarkets[selected]
 if(!market[1].includes(id)||!Object.hasOwn(goods,id)||!goods[id][1])return null
 const discount=.15+(s.artifacts.artisan_seal ? .1 : 0)+(s.artifacts.talent_trade1 ? .05 : 0)+(s.artifacts.talent_trade2 ? .05 : 0)
 return Math.max(Math.floor(goods[id][1]/2)+1,Math.ceil(goods[id][1]*(1-discount)))
}
const avatarLevel=s=>progress(Number.isFinite(s.xp)&&s.xp>=0?s.xp:0).level
export function transact(s,action,id,region){
 const v=s.survival,a=s.artifacts
 let cost={},reward={},effect={},flag=null,gear=null,xp=0,treasure=0
 if(action==='forestKey')return unlockForestKey(s)
 if(action==='training')return claimTraining(s,id)
 if(action==='buy'||action==='sell'){
  const price=Object.hasOwn(goods,id)&&goods[id][1]
  if(!price)return false
  if(action==='buy'){cost={coins:price};reward={[id]:1}}
  else {cost={[id]:1};reward={coins:Math.floor(price/2)}}
 }else if(action==='localBuy'){
  const price=regionalPrice(s,id,region),stock=supplyStatus(s,marketRegion(s,region))
  if(!price||!stock?.next)return false
  flag=stock.next
  cost={coins:price};reward={[id]:1}
 }else if(action==='survey'&&Object.hasOwn(surveys,id)){
  flag='survey_'+id
  if(a[flag]||!surveyed(s,id))return false
  const entry=surveys[id]
  reward={[entry.material]:2,essence:entry.essence,coins:entry.coins}
  xp=entry.xp;treasure=entry.treasure
 }else if(action==='discovery'&&Object.hasOwn(discoveryContracts,id)){
  const [,,ready,discoveryXp,discoveryTreasure,loot]=discoveryContracts[id]
  flag='discovery_'+id
  if(a[flag]||!ready(s))return false
  xp=discoveryXp;treasure=discoveryTreasure;reward={...loot}
 }else if(action==='commission'&&Object.hasOwn(regionalCommissions,id)){
  if(s.rpg.owned.includes(id))return false
  const [price,materials]=regionalCommissions[id]
  cost={...materials,essence:Math.max(1,price-(s.rpg.class==='Artificer'?2:0)-(s.rpg.skills.includes('craft')?2:0))}
  gear=id
 }else if(action==='talent'&&Object.hasOwn(workshopTalents,id)){
  const [,,level,price,dep]=workshopTalents[id]
  flag='talent_'+id
  if(a[flag]||avatarLevel(s)<level||(dep&&!a['talent_'+dep]))return false
  cost={essence:price}
 }else if(action==='chronicle'){
  const chest=chronicleChests.find(([key])=>key===id)
  if(!chest)return false
  const [,level,points,,item,bonus]=chest
  flag='cache_'+id
  if(a[flag]||avatarLevel(s)<level||s.rpg.treasure<points||!Array.isArray(s.rpg.owned))return false
  gear=s.rpg.owned.includes(item)?null:item
  reward=gear?{...bonus}:{...bonus,essence:(bonus.essence||0)+15}
 }else if(action==='craft'&&Object.hasOwn(recipes,id)){
  if(id==='rune'&&!a.crown)return false
  ;[,cost,reward]=recipes[id]
  if(id==='virtual_essence'&&a.talent_trade3)reward={essence:3}
 }else if(action==='restore'&&Object.hasOwn(artifacts,id)){
  if(a[id]||(id==='heart'&&!a.fragment))return false
  cost=artifacts[id][1];flag=id
 }else if(action==='rest'){
  effect={food:Math.max(v.food,a.talent_camp1?65:50),water:100,temperature:20}
  reward.water=Math.max(0,(a.supply_case?5:3)+(a.talent_camp2?1:0)-s.pack.water)
 }else if(action==='inn'){
  cost.coins=a.talent_camp3?8:12
  effect={food:100,water:100,temperature:20,buff:600}
 }else if(action==='use'&&(['food','water','stew'].includes(id)||Object.hasOwn(provisions,id))){
  cost[id]=1
  if(id==='stew')effect={food:100,water:100,buff:600}
  else if(Object.hasOwn(provisions,id)){
   for(const [k,n] of Object.entries(provisions[id][1]))effect[k]=k==='buff'?Math.max(v.buff,n):Math.min(100,v[k]+n)
  }else effect[id]=Math.min(100,v[id]+50)
 }else return false
 if(Object.keys(effect).length&&!Object.entries(effect).some(([k,n])=>v[k]!==n)&&!reward.water)return false
 for(const [k,n] of Object.entries(cost))if(!Number.isSafeInteger(bag(s,k)[k])||bag(s,k)[k]<n)return false
 const changes=Object.entries({...cost,...reward}).map(([k])=>{
  const b=bag(s,k),before=b[k]
  return [b,k,Number.isSafeInteger(before)&&before>=0?before-(cost[k]||0)+(reward[k]||0):NaN]
 })
 if(changes.some(([,k,n])=>!Number.isSafeInteger(n)||n<0))return false
 if(xp&&(!Number.isSafeInteger(s.xp)||s.xp<0||!Number.isSafeInteger(s.xp+xp)))return false
 if(treasure&&(!Number.isSafeInteger(s.rpg.treasure)||s.rpg.treasure<0||!Number.isSafeInteger(s.rpg.treasure+treasure)))return false
 for(const [b,k,n] of changes)b[k]=n
 Object.assign(v,effect)
 if(xp)s.xp+=xp
 if(treasure)s.rpg.treasure+=treasure
 if(flag)a[flag]=true
 if(gear)s.rpg.owned.push(gear)
 return true
}
function hint(s){
 const sites=s.wilds?.collected||[]
 if(!sites.includes('herb'))return 'Gehe vom Dorf nach Osten zum Kräuterplatz (32, 10).'
 if(!sites.includes('chest'))return 'Schaue südlich des Ostwegs am Fels nach (52, 17).'
 if(!s.artifacts.fragment)return 'Sylvar wacht am Ostweg (72, 10).'
 if(!s.wilds?.open)return 'Folge dem Ostweg zur Barriere (98, 10).'
 return 'Hinter der Barriere liegt der Tempelzugang (118, 10).'
}
const pages={supplies:'Reisevorräte',market:'Talmarkt',camp:'Lagerfeuer',artifacts:'Artefakte',chronicle:'RPG-Chronik',materials:'Rohstoffatlas'}
const list=obj=>Object.entries(obj).filter(([id])=>Object.hasOwn(goods,id)).map(([id,n])=>n+' '+goods[id][0]).join(' · ')
export function economyPage(page,arg,api){
 if(!Object.hasOwn(pages,page))return false
 const {s,btn,nav,row,card,toast,panel,save,go}=api
 const v=s.survival
 function button(label,action,id){
  return btn(label,()=>{
   if(!transact(s,action,id,page==='market'?arg:undefined))return toast(['rest','use','inn'].includes(action)?'Vorrat fehlt oder Figur bereits versorgt.':'Dafür fehlen noch Ressourcen.')
   save()
   api.hud?.()
   go(page,arg,true)
   toast('✓ '+label)
  },'soft')
 }
 let html=card('<b>'+s.coins+' Gold · '+s.rpg.essence+' Essenz · '+s.pack.token+' Talsiegel</b>'+
  '<p>Sättigung '+Math.ceil(v.food)+' % · Wasser '+Math.ceil(v.water)+' % · '+v.temperature+' °C</p>'+
  (page==='camp'||page==='supplies'?'<p>Bei leerer Sättigung oder leerem Wasser kostet jeder weitere Schritt Leben. Raste gratis im Lager oder nutze deine Vorräte. Nach einer Niederlage verlierst du 8 % Gold, maximal 25. Pausen und Offline-Zeit kosten nichts.</p><small>Rückkehr zum Wegpunkt · '+(s.wildheart?.falls??0)+'</small>':'')+
  (v.buff>0?'<small>Waldkraft · noch '+Math.ceil(v.buff)+' m</small>':'')+
  row(...Object.entries(pages).filter(([id])=>id!==page).map(([id,label])=>nav(label,id))),'accent')
 if(['chronicle','supplies'].includes(page)&&!s.rpg.key)html+=card('<h3>Waldschlüssel · virtueller Weg</h3><p>Finde Mondkraut und die verborgene Truhe am Ostweg und befreie Sylvar. Hole den dauerhaften Schlüssel hier ab, ohne reale Aufgabe.</p>'+(s.rpg.key?'✓ Erhalten':forestKeyReady(s)?button('Waldschlüssel erhalten','forestKey'):'<small>Erkunde den Ostweg.</small>')+row(nav('Ostweg','trail'),nav('Weltatlas','atlas')))
 if(page==='chronicle'){
  html+=card('<h3>Stufe '+avatarLevel(s)+' · '+s.rpg.treasure+' Schatzpunkte</h3><p>Die Chronik hat keine Fristen. Schatzpunkte werden nicht ausgegeben. Jede Truhe enthält feste Beute.</p>'+row(nav('Ausrüstung','gear'),nav('Klassen','gear','class'),nav('Kampftalente','skills'),nav('Runenschmiede','forge')))
  for(const [id,level,points,name,item,bonus] of chronicleChests){
   const done=s.artifacts['cache_'+id],levelGap=Math.max(0,level-avatarLevel(s)),pointGap=Math.max(0,points-s.rpg.treasure)
   const ready=levelGap===0&&pointGap===0
   const missing=[levelGap>0?levelGap+' '+(levelGap===1?'Stufe':'Stufen'):'',pointGap>0?pointGap+' '+(pointGap===1?'Schatzpunkt':'Schatzpunkte'):''].filter(Boolean).join(' · ')
   html+=card('<h4>'+name+'</h4><p>'+milestoneItems[item][1]+' · '+list(bonus)+'</p><small>Stufe '+level+' · '+points+' Schatzpunkte</small>'+ (done?'<p>✓ Erhalten</p>':ready?button('Garantierte Beute erhalten','chronicle',id):'<p>Noch erforderlich: '+missing+'</p>'))
  }
  html+=card('<h3>Regionale Feldberichte</h3><p>Erkunde die virtuelle Welt und hole einmalig feste Belohnungen ab. Keine Frist, keine realen Aufgaben.</p>')
  for(const [id,entry] of Object.entries(surveys)){
   const done=s.artifacts['survey_'+id],ready=surveyed(s,id)
   html+=card('<h4>'+entry.name+'</h4><p>'+surveyHint(id)+'</p><small>'+entry.xp+' XP · '+entry.treasure+' Schatzpunkte · '+list({[entry.material]:2,essence:entry.essence,coins:entry.coins})+'</small>'+(done?'<p>✓ Erhalten</p>':ready?button('Feldbericht abgeben','survey',id):'<p>Region noch nicht erkundet</p>'))
  }
  html+=card('<h3>Erkundungsaufträge</h3><p>Garantierte einmalige Belohnungen für virtuelle Entdeckungen, ohne Materialkosten. Du kannst sie nach einer Pause jederzeit abholen.</p>')
  for(const [id,[name,goal,ready,xp,points,loot]] of Object.entries(discoveryContracts)){
   if(id==='eldoria_chart'&&!s.journey?.eldoria)continue
   const done=s.artifacts['discovery_'+id]
   html+=card('<h4>'+name+'</h4><p>'+goal+'</p><small>'+xp+' XP · '+points+' Schatzpunkte · '+list(loot)+'</small>'+(done?'<p>✓ Erhalten</p>':ready(s)?button('Entdeckungsbeute erhalten','discovery',id):'<p>Noch zu entdecken</p>'))
  }
  const capacity=trainingCapacity(s)
  html+=card('<h3>Abenteuer-Ausbildung · Kampftalente</h3><p>Erhalte dieselben Talentpunkte durch virtuelle Erkundung, Kapitel und Expeditionen. Reale Erlebnisse sind eine freiwillige Alternative. Insgesamt sind 12 Punkte möglich; bereits gelernte Talente zählen mit.</p><p>'+ (capacity===null?'Talentstand nicht verfügbar':capacity+' weitere Punkte möglich')+'</p>'+nav('Talentpfade öffnen','skills'))
  for(const id of Object.keys(training)){
   const t=trainingStatus(s,id)
   html+=card('<h4>'+t.name+'</h4><p>'+t.goal+'</p><small>Bis zu '+t.points+' Talentpunkte</small>'+(t.done?'<p>✓ Erhalten</p>':!t.ready?'<p>Noch zu entdecken</p>':!t.award?'<p>Alle Talentpunkte bereits verfügbar.</p>':button('+'+t.award+' Talentpunkte erhalten','training',id)))
  }
  html+=card('<h3>Werkstatt-Talentbäume</h3><p>Zusätzliche freiwillige Spezialisierungen für die Spielfigur. Sie kosten Essenz und verändern keine Kampftalentpunkte.</p>')
  for(const [id,[name,branch,level,price,dep,desc]] of Object.entries(workshopTalents)){
   const done=s.artifacts['talent_'+id],ready=avatarLevel(s)>=level&&s.rpg.essence>=price&&(!dep||s.artifacts['talent_'+dep])
   html+=card('<small>'+branch+' · Stufe '+level+' · '+price+' Essenz</small><h4>'+name+'</h4><p>'+desc+'</p>'+(dep?'<small>Voraussetzung: '+workshopTalents[dep][0]+'</small>':'')+(done?'<p>✓ Aktiv</p>':ready?button('Talent lernen','talent',id):'<p>Noch nicht verfügbar</p>'))
  }
 }else if(page==='supplies'||page==='camp'){
  html+=card('<h3>Unterwegs</h3><p>Unter „+ Aktivität“ schenken „Zeit für mich“ und „Kochen“ deiner Figur Quellwasser oder Brot. Du kannst auch kostenlos im Spiel rasten. Nur deine Spielfigur verbraucht Vorräte beim Gehen. Bei leerem Vorrat erholt sich die Ausdauer langsamer. Eine Rast ist immer möglich.</p>'+
   '<small>Brot oder Wasser geben je 50 Punkte. Waldtopf füllt beides auf und stärkt die Ausdauerregeneration auf 600 m. Mondtee: +75 Wasser, Sternensaft: +100 Wasser, Kräuterrolle: +75 Sättigung, Reisepaket: +100 beides (jeweils maximal 100).</small>'+
   row(...['food','water','stew',...Object.keys(provisions)].map(id=>button(goods[id][0]+' × '+s.pack[id],'use',id))))
  if(page==='camp'){
   html+=card('<h3>Am Feuer</h3><p>Raste kostenfrei: Sättigung und Wasser werden ergänzt. Artefakte und Werkstatttalente verbessern die Rast. Im Gasthaus erhältst du volle Vorratswerte und Waldkraft.</p>'+
    row(button('Rasten & auffüllen','rest'),button('Gasthaus · '+(s.artifacts.talent_camp3?8:12)+' Gold','inn'),nav('Regionaler Markt','market',arg)))
   for(const [id,[name,cost,reward]] of Object.entries(recipes)){
    if(id==='rune'&&!s.artifacts.crown)continue
    const result=id==='virtual_essence'&&s.artifacts.talent_trade3?{essence:3}:reward
    html+=card('<h4>'+name+'</h4><p>'+list(cost)+' → '+list(result)+'</p>'+button(name,'craft',id))
   }
   html+=card('<h3>Regionale Schmuckwerkstatt</h3><p>Alternative Herstellung der Set-Siegel aus regionalen Materialien.</p>')
   for(const [id,[price,materials]] of Object.entries(regionalCommissions)){
    const cost=Math.max(1,price-(s.rpg.class==='Artificer'?2:0)-(s.rpg.skills.includes('craft')?2:0))
    html+=card('<h4>'+familyItems[id][1]+'</h4><p>'+list({...materials,essence:cost})+'</p>'+(s.rpg.owned.includes(id)?'✓ Im Besitz':button('Siegel herstellen','commission',id)))
   }
  }else html+=card('<h3>Im Gepäck</h3><p>'+list({wood:s.wood,stone:s.stone,...s.rpg.materials,...s.pack})+'</p>'+
   '<small>Bei Frost schützen Mondstahl, Kristallmantel, Eislicht- und Wolkenbund-Gewand; bei Hitze Windweste, Sonnenchor- und Glutstern-Gewand. Talsiegel aus Erlebnissen kannst du am Feuer eintauschen.</small>'+row(nav('Schmiede','forge'),nav('Ausrüstung','gear'),nav('Dauerquests','daily')))
 }else if(page==='market'){
  const region=marketRegion(s,arg),[merchant,stock]=regionalMarkets[region]
  const supply=supplyStatus(s,region)
  html+=card('<h3>'+merchant+'</h3><p>Regionaler Vorrat: '+supply.remaining+' / '+supply.capacity+' vergünstigte Einkäufe. Ein Feldbericht und die erste Expeditionsmeisterschaft eröffnen je drei weitere Lieferungen. Pausen ändern nichts.</p>'+row(...Object.entries(regionalMarkets).filter(([id])=>marketRegion(s,id)===id).map(([id,[name]])=>nav(name,'market',id)))+row(nav('Rohstoffatlas','materials'),nav('Feldberichte','chronicle')))
  for(const id of stock)html+=card('<b>'+goods[id][0]+' × '+bag(s,id)[id]+'</b>'+(supply.remaining?button('Regional kaufen · '+regionalPrice(s,id,region),'localBuy',id):'<p>Vergünstigte Lieferung ausgeschöpft. Standardbestellung unten möglich.</p>'))
  html+='<p>Allgemeiner Markt: Standardbestellungen zu festen Goldpreisen bleiben möglich. So führen begrenzte regionale Angebote nicht zu Sackgassen. Verkauf immer unter dem niedrigsten Einkaufspreis.</p>'
  for(const [id,[name,price]] of Object.entries(goods))if(price)
   html+=card('<b>'+name+' × '+bag(s,id)[id]+'</b>'+row(button('Kaufen · '+price,'buy',id),button('Verkaufen · '+Math.floor(price/2),'sell',id)))
 }else if(page==='materials'){
  html+=card('<h3>Regionale Materialien</h3><p>Hier stehen garantierte Erwerbswege. Feldberichte liefern einmalig Material; Lagerrezepte und Standardbestellungen bleiben wiederholbar. Physische Fundpunkte sind erst nach ihrer Weltintegration verlässlich.</p>')
  for(const [id,[name,price]] of Object.entries(regionalMaterials)){
   const source=resourceSources(id,recipes)
   const reports=source.regions.map(region=>(s.artifacts['survey_'+region]?'✓ ':'◇ ')+surveys[region].name).join(' · ')
   const merchants=source.markets.map(({region,name})=>name+(marketRegion(s,region)===region?' (bekannt)':' (noch nicht erreicht)')).join(' · ')
   const conversions=source.recipes.map(({name,cost,count})=>name+': '+list(cost)+' → '+count+' '+goods[id][0]).join('<br>')
   html+=card('<h4>'+name+' × '+s.pack[id]+'</h4><p>Feldbericht: '+reports+'</p><p>Regionale Händler: '+merchants+'</p><p>'+conversions+'</p><small>Standardbestellung: '+price+' Gold</small>'+row(nav('Lagerrezepte','camp'),nav('Markt','market'),nav('Feldberichte','chronicle')))
  }
 }else{
  for(const [id,[name,cost,desc]] of Object.entries(artifacts)){
   const unlocked=s.artifacts[id]
   html+=card('<h3>'+(unlocked?'✓ ':'◇ ')+name+'</h3><p>'+desc+'</p>'+
    (unlocked?(id==='compass'?hint(s):'Aktiv'):('<small>'+(id==='heart'?(s.artifacts.fragment?'✓ ':'◇ ')+'Herzsplitter von Sylvar am Ostweg · ':'')+list(cost)+'</small>'+row(button('Rekonstruieren','restore',id)))))
  }
  html+=row(nav('Passende Erlebnisse','daily'),nav('Schatzkammer','vault'))
 }
 panel(pages[page],html)
 return true
}
