import {questLoot} from './economy.js'
// ASCENSION • Garantierte Belohnungen. Keine Auslosungen oder Fristen.
import {initActivity} from './activity.js'
import {activityPage} from './activity-ui.js'
const materialNames={ore:'Sternenerz',crystal:'Runenkristall',herb:'Mondkraut',thread:'Lichtfaden'}
const materialCats={ore:['Praktische Fähigkeiten','Handwerk','Bewegung','Haushalt','Selbstständigkeit','Persönliche Projekte','Programmierung'],thread:['Kreativität','Musik','Freundschaften','Kommunikation','Fotografie','Spaß'],herb:['Erholung','Gesundheit','Natur','Kochen','Freizeit','Entspannung']}
const materialFor=cat=>Object.keys(materialCats).find(k=>materialCats[k].includes(cat))||'crystal'
const homes=['Erholung','Schule','Allgemeinwissen','Kochen','Kreativität','Musik','Bewegung','Natur','Entdeckung']
import {houses} from './guilds.js'
const guilds=['Freie Reisende',...houses.map(h=>h[0])]
const defaults=[
 ['school','Ganzer Schultag','Schule',100,1,'Schultag ohne einzeln gebuchte Unterrichtsstunde'],
 ['study','Lernen','Lernen',25,1,'Eine Lerneinheit in deinem Tempo',15],
 ['art','Kreatives Werk','Kreativität',45,4,'Eine eigene Idee umgesetzt'],
 ['rest','Zeit für mich','Erholung',40,0,'Eine erholsame Pause nach deinen Bedürfnissen, etwa eine Trinkpause. Deine Figur bekommt Quellwasser.'],
 ['lesson','Unterrichtsstunde','Schule',20,1,'Eine einzelne Stunde statt eines ganzen Schultags',45],
 ['homework','Hausaufgaben','Schule',45,1,'Einen Abschnitt deiner Aufgaben bearbeitet',30],
 ['fr','Französisch','Sprachen',35,1,'In einer Übung gelesen, geschrieben oder gesprochen',20],
 ['knowledge','Allgemeinwissen','Allgemeinwissen',40,2,'Einen neuen Zusammenhang verstanden'],
 ['read','Lesen','Lernen',30,0,'Etwas für dich Interessantes gelesen',20],
 ['violin','Geige spielen','Musik',45,5,'Eine musikalische Übung oder freie Spielzeit',30],
 ['orchestra','Orchester','Musik',75,5,'Bei einer Probe oder einem Auftritt mitgemacht'],
 ['sport','Sport oder Gym','Bewegung',60,6,'Eine für dich passende Bewegungseinheit'],
 ['walk','Spaziergang','Natur',30,7,'Auf einem sicheren Weg frische Luft genossen'],
 ['cook','Kochen','Kochen',50,3,'Ein passendes Gericht mit bekannten Zutaten zubereitet. Deine Figur bekommt Reisebrot.'],
 ['trip','Unternehmung','Entdeckung',60,8,'Einen Ausflug oder Besuch erlebt'],
 ['project','Persönliches Projekt','Persönliche Projekte',45,4,'An deinem eigenen Vorhaben gearbeitet',30],
 ['meet','Freizeit mit Freunden','Freundschaften',40,3,'Zeit gemeinsam verbracht'],
 ['play','Gemeinsamer Spieleabend','Spaß',45,0,'Zusammen ein Spiel ausprobiert'],
 ['artclass','Kunst und Gestaltung','Kreativität',35,4,'Eine Technik ausprobiert oder an einem Bild gearbeitet'],
 ['music','Musikzeit','Musik',35,5,'Ein Instrument gespielt oder bewusst Musik gehört'],
 ['park','Natur entdecken','Natur',40,7,'Eine Beobachtung in der Natur gemacht'],
 ['grow','Pflanzenpflege','Natur',30,7,'Dich um eine Zimmer- oder Gartenpflanze gekümmert'],
 ['maker','Bauen oder Reparieren','Praktische Fähigkeiten',45,4,'Etwas Nützliches gestaltet oder instand gesetzt'],
 ['code','Programmieren','Persönliche Projekte',45,4,'Eine Funktion umgesetzt oder einen Fehler behoben'],
 ['help','Jemanden unterstützen','Kommunikation',35,0,'Bei einer verabredeten Aufgabe geholfen'],
 ['visit','Kultur erleben','Kultur',55,2,'Eine Ausstellung oder Vorstellung besucht'],
 ['language','Sprachpraxis','Sprachen',35,1,'Ein Gespräch oder eine kleine Erzählung ausprobiert'],
 ['kitchen','Backen','Kochen',50,3,'Eine Backidee mit geeigneter Hilfe umgesetzt'],
 ['photo','Fotografie','Kreativität',35,4,'Mit Licht, Perspektive oder Farben experimentiert'],
 ['journal','Ein schöner Moment','Erholung',30,0,'Eine Erinnerung für dich festgehalten'],
 ['home','Zuhause mithelfen','Haushalt',30,0,'Eine praktische Aufgabe übernommen'],
 ['plan','Ein Vorhaben planen','Organisation',30,0,'Einen nächsten machbaren Schritt festgelegt']
].map(([id,title,cat,points,building,desc,min=0])=>({id:'routine-'+id,title,cat,points,building,desc,min,level:1,material:materialFor(cat),permanent:true,repeat:true}))

import { additions, blueprints, quote, craft, activeSets, sets, claim, signatures, mastery } from './forge.js'
import { mountTreasury } from './treasury.js'

export const equipment={
 ...additions,
 spark:['weapon','Reisefunke','Ein kleiner Fokus aus Greenhaven.','Start',{}],
 sun:['weapon','Sonnenklinge','Die goldene Rune bündelt deinen Lichtstoß.','Silbertruhe oder Schmiede',{power:7,magicBonus:2}],
 frost:['weapon','Raureifstab','Ein Splitter der gefrorenen Quelle.','Silbertruhe oder Schmiede',{magicBonus:10,vitality:5}],
 storm:['weapon','Sturmbogen','Seine Sehne besteht aus einem Gewitterblitz.','Silbertruhe oder Schmiede',{speed:7,power:4,magicBonus:4}],
 nova:['weapon','Sternenherz','Ein Echo des einstigen Waldwächters.','Sieg im Waldtempel',{power:9,magicBonus:11,vitality:10}],
 cloth:['armor','Reisegewand','Mit den Farben aus deinem Profil.','Start',{}],
 oak:['armor','Waldhüter-Rüstung','Bronze und schimmerndes Blattwerk.','Schmiede oder Goldtruhe',{armorBonus:3,vitality:20}],
 moon:['armor','Mondstahl-Rüstung','Silberblau wie der Himmel über den Ruinen.','Schmiede oder Goldtruhe',{armorBonus:2,magicBonus:7}],
 flame:['armor','Glutpanzer','Goldene Linien im roten Gewebe.','Schmiede oder Goldtruhe',{armorBonus:2,power:6}],
 fox:['pet','Emberfox','Ein kleiner Fuchs mit einem leuchtenden Schweif.','Schmiede oder Kristalltruhe',{power:3}],
 moth:['pet','Mondfalter','Findet selbst im Dunkeln den Pfad.','Schmiede oder Kristalltruhe',{magicBonus:4}],
 wisp:['pet','Irrlicht','Begleitet dich mit sanftem Licht.','Schmiede oder Kristalltruhe',{vitality:16}],
 amber:['charm','Bernsteinsiegel','Das Zeichen der ersten Kartografen.','Antike Truhe',{vitality:15,armorBonus:1}],
 echo:['charm','Echoprisma','Ein Klang aus der Tiefe.','Antike Truhe',{magicBonus:5,power:2}],
 scale:['charm','Sonnenschuppe','Ein Schimmer aus alten Drachenreichen.','Drachentruhe',{power:6,vitality:8}],
 wing:['charm','Aschenfeder','Warm selbst im Schnee.','Drachentruhe',{speed:10,magicBonus:4}],
 dawn:['charm','Polarstern','Ein Wegweiser über den Wolken.','Himmelstruhe',{speed:12,vitality:20}],
 night:['charm','Nachtkompass','Zeigt auf den nächsten Stern.','Himmelstruhe',{power:5,magicBonus:6}],
 sky:['charm','Siegel des Aufstiegs','Bewahrt das Licht deiner Erlebnisse.','Ascension-Truhe',{armorBonus:3,magicBonus:9}],
 root:['charm','Wurzel der Welt','Eine Verbindung zu deiner Heimat.','Ascension-Truhe',{vitality:30,power:8}]
}
const classes={
 Guardian:['Schutz', {armorBonus:3,vitality:12}],Spellblade:['Licht und Magie',{power:3,magicBonus:4}],
 Elementalist:['Elementarmagie',{magicBonus:8}],Ranger:['Agilität',{speed:8,power:3}],Mystic:['Lebenskraft und Magie',{vitality:15,magicBonus:4}],
 Artificer:['Handwerk · 2 Essenz Rabatt',{power:3,armorBonus:1}],Explorer:['Erkundung',{speed:10,vitality:8}],
 Summoner:['Mit Begleiter zusätzlich +5 Magie',{vitality:10,power:2}],Druid:['Naturkraft',{vitality:26}], 'Rune Knight':['Runenschutz',{armorBonus:2,magicBonus:3}]
}
const skillList=[
 ['power','Lichtstoß','Kampf','+4 Kraft'],
 ['guard','Bronzehaut','Kampf','+2 Schutz','power'],
 ['dash','Windschritt','Bewegung','Ausweichen lädt 25 % schneller nach'],
 ['flow','Rückenwind','Bewegung','40 % schnellere Ausdauerregeneration','dash'],
 ['heart','Wurzelherz','Natur','+18 Leben'],
 ['heal','Quelllicht','Natur','Heilung stellt 12 weitere Lebenspunkte her','heart'],
 ['arc','Sternenstaub','Magie','+5 Magie'],
 ['frost','Winteratem','Magie','Frost hält eine Sekunde länger','arc'],
 ['craft','Runenweber','Werkstatt','2 Essenz Rabatt auf jedes Rezept'],
 ['luck','Schatzkarte','Werkstatt','+2 Schatzpunkte je echtem Erlebnis','craft'],
 ['bond','Seelenband','Gefährten','Mit Begleiter +10 Leben und +2 Kraft'],
 ['mastery','Klassenmeisterschaft','Klasse','Dein aktiver Klassenbonus entwickelt sich mit.','power']
]
export const chests=[
 [10,'Holztruhe','#df9957',['+ore','+thread']],
 [20,'Eisentruhe','#96b8cc',['+crystal','+herb']],
 [30,'Silbertruhe','#cdf5ff',['sun','frost','storm']],
 [60,'Goldtruhe','#ffc247',['oak','moon','flame']],
 [100,'Kristalltruhe','#7cfff0',['fox','moth','wisp']],
 [170,'Antike Truhe','#f0b976',['amber','echo']],
 [260,'Drachentruhe','#ff8170',['scale','wing']],
 [380,'Himmelstruhe','#a0b6ff',['dawn','night']],
 [550,'Ascension-Truhe','#e6b1ff',['sky','root']]
]
const slots=['weapon','armor','charm','pet','rune']
const names={power:'Kraft',armorBonus:'Schutz',magicBonus:'Magie',vitality:'Leben',speed:'% Tempo'}
const bonuses=a=>Object.entries(a).filter(([,n])=>n).map(([k,n])=>'+'+n+' '+names[k]).join(' · ')
const dateKey=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
const milestones=[1,5,10,20,50]
export function stats(s){
 const r=s.rpg,skill=k=>r.skills.includes(k)
 const total={power:skill('power')?4:0,magicBonus:skill('arc')?5:0,vitality:skill('heart')?18:0,armorBonus:skill('guard')?2:0,speed:0}
 for(let effect of [classes[r.class]?.[1],...slots.map(k=>equipment[r[k]]?.[4]),...activeSets(r).map(set=>set[2])])if(effect)for(let [k,n] of Object.entries(effect))total[k]+=n
 if(r.pet){if(skill('bond')){total.vitality+=10;total.power+=2}if(r.class==='Summoner')total.magicBonus+=5}
 Object.assign(r,total,{speedBonus:1+total.speed/100})
}
export function initRpg(s){
 const r=s.rpg??={}
 const old=s.history?.length||0
 const base={rune:'',weapon:'spark',armor:'cloth',pet:'',charm:'',class:'Explorer',owned:['spark','cloth'],skills:[],materials:{ore:old,crystal:0,herb:0,thread:old},petNames:{},treasure:10*old,essence:old*5,key:old>=5,points:Math.min(skillList.length,Math.floor(old/2)),routines:[],counts:{},opened:{},epics:{},experiences:old,creative:false}
 for(let [k,v] of Object.entries(base))r[k]??=v
 for(let k of Object.keys(materialNames))r.materials[k]??=0
 initActivity(s)
 if(!Object.hasOwn(classes,r.class))r.class='Explorer'
 for(let k of slots)if(equipment[r[k]]?.[0]!==k||!r.owned.includes(r[k]))r[k]=base[k]
 if (Array.isArray(r.opened) || typeof r.opened!=='object') throw Error('Ungültige Truhendaten')
 for (const [i,id] of Object.entries(r.opened)) if (!chests[i]?.[3]?.includes(id)) throw Error('Unbekannter Schatz')
 stats(s)
}
export function dailyTemplates(s){return [...s.rpg.routines,...defaults]}
export function check(s,q){
 const today=dateKey(new Date()),last=s.receipts[q.id]
 if(last&&(!q.repeat||last===today||q.repeat==='weekly'&&Date.parse(today)-Date.parse(last)<604800000))return 'Bereits bestätigt.'
 const school='routine-school',lesson='routine-lesson'
 if((q.id===school&&s.receipts[lesson]===today)||(q.id===lesson&&s.receipts[school]===today))return 'Der Schultag und seine Stunden zählen nur einmal.'
 const same=s.history.filter(h=>h.xp!==0&&dateKey(new Date(h.date))===today)
 if(same.some(h=>h.title.trim().toLowerCase()===q.title.trim().toLowerCase()))return 'Diese Aktivität ist heute schon eingetragen.'
 if(['Bewegung','Lernen','Schule'].includes(q.cat)&&same.filter(h=>h.cat===q.cat).length>=3)return 'Für diesen Bereich hast du heute alle Boni erhalten. Zeit für eine Pause?'
 return ''
}
export function grant(s,q){
 const r=s.rpg,mat=Object.hasOwn(materialNames,q.material)?q.material:materialFor(q.cat)
 const gained=q.epic?15:5,tp=(q.epic?20:10)+(r.skills.includes('luck')?2:0),before=r.treasure
 r.experiences++;r.essence+=gained;r.treasure+=tp
 r.materials.ore++;r.materials.thread++;r.materials[mat]+=2
 const msg=['+'+gained+' Essenz','+'+tp+' Schatzpunkte']
 // The daily ledger checks duplicates and includes pack in its undo snapshot.
 if(q.id==='routine-rest'&&Number.isSafeInteger(s.pack?.water)&&s.pack.water<Number.MAX_SAFE_INTEGER){s.pack.water++;msg.push('+1 Quellwasser')}
 if(q.permanent){
  const n=r.counts[q.id]=(r.counts[q.id]||0)+1
  if(milestones.includes(n)){r.essence+=3;msg.push('Meilenstein '+n+' · +3 Essenz')}
 }
 if(q.cat==='Kreativität'||q.cat==='Fotografie'||q.mood==='kreativ'||q.epic)r.creative=true
 if(!r.key&&(r.experiences>=5||r.experiences>=3&&r.creative)){r.key=true;msg.push('Waldschlüssel erhalten')}
 if((r.experiences%2===0||q.epic)&&r.points+r.skills.length<skillList.length){r.points++;msg.push('+1 Talentpunkt')}
 for(let [n,title] of chests)if(before<n&&r.treasure>=n)msg.push(title+' bereit')
 const extra=questLoot(s,q)
 if(extra)msg.push(extra)
 return msg.join(' · ')
}

const epics=[
 ['Wappen von Greenhaven','Kreativität','Dein Zeichen soll die Reisenden am Waldtor begrüßen.',['Wähle eine Eigenschaft, die du dir für deine Welt wünschst.','Skizziere ein Sinnbild dafür oder beschreibe es in Worten.','Gib dem Wappen zwei Farben und einen Namen.']],
 ['Der Atlas der Winde','Entdeckung','Die Gelehrten suchen einen neuen Weg durch die Berge.',['Wähle einen Ort auf einer Karte, den du kaum kennst.','Erkunde sein Klima und eine Besonderheit der Landschaft.','Zeichne eine Reiseroute oder beschreibe sie als Reisebericht.']],
 ['Das Festmahl','Kochen','Auf dem Dorfplatz soll es nach deinem Lieblingsessen riechen.',['Finde zwei Gerichte, die mit deinen Vorräten und Bedürfnissen vereinbar sind.','Bereite eines davon mit geeigneter Hilfe zu oder gestalte eine Menükarte.','Halte eine eigene Variation im Rezeptbuch fest.']],
 ['Klang der Ruinen','Musik','Der Klanggilde fehlt die Erinnerung an einen verlorenen Saal.',['Wähle zwei Stücke, die du bereits hören darfst.','Vergleiche, wie die Anfänge wirken.','Zeichne für jedes Stück ein Bühnenbild oder beschreibe eine Szene dazu.']],
 ['Waldarchiv','Natur','Die Waldhüter möchten die alte Lichtung wieder begrünen.',['Wähle einen heimischen Baum im Buch oder auf einem sicheren Weg.','Halte eine Besonderheit von Blatt oder Rinde fest.','Finde heraus, welche Tiere von diesem Baum profitieren.']],
 ['Siegel der Sprachen','Sprachen','Eine Reisende braucht eine Begrüßung für das nächste Tor.',['Wähle eine Sprache und ein Reiseziel.','Lerne einen Gruß und eine höfliche Frage.','Spiele das Gespräch allein oder mit einer vertrauten Person durch.']],
 ['Gilde der Erfinder','Persönliche Projekte','Dem Werkbund ist eine fabelhaft komplizierte Idee zugelaufen.',['Wähle ein Alltagsproblem, das du gern lösen würdest.','Baue eine kleine Papier- oder Softwareversion.','Teste sie und ändere eine Sache anhand des Ergebnisses.']],
 ['Die stille Bucht','Erholung','Ein stiller Platz gehört zu jeder guten Reise.',['Finde einen angenehmen Ruheplatz.','Nimm dir dort freie Zeit ohne Leistungsziel.','Wähle einen Namen oder eine Farbe für diesen Moment.']],
 ['Die Karte des Miteinanders','Freundschaften','Das Tor öffnet sich auch für geteilte Erinnerungen.',['Wähle eine Erinnerung an einen schönen gemeinsamen Moment.','Gestalte eine Postkarte, Zeichnung oder private Notiz dazu.','Entscheide, ob du sie behalten oder einer vertrauten Person zeigen möchtest.']],
 ['Stadt der Zukunft','Allgemeinwissen','Greenhaven braucht Platz für mehr als eine Gilde.',['Wähle eine Stadt am Wasser und betrachte ihren Grundriss.','Plane ein Stadtviertel mit kurzen Wegen und einem Park.','Erkläre, wie es bei großer Hitze angenehm bleiben könnte.']]
]
const resources=(o)=>Object.entries(o).map(([m,n])=>n+' × '+materialNames[m]).join(' · ')
const treasuryView = (aisle,opening=false) =>
 '<div><canvas id="treasury" aria-label="Schatzkammer" '+(aisle?'tabindex="0"':'')+'></canvas>'+
 (aisle?'<b id="treasuryLabel" aria-live="polite"></b><div class="row">'+
 '<button type="button" class="soft" id="treasuryPrev" aria-label="Vorige Truhe">←</button>'+
 '<button type="button" id="treasuryVisit">Truhe ansehen</button>'+
 '<button type="button" class="soft" id="treasuryNext" aria-label="Nächste Truhe">→</button></div>':
 opening?'<button type="button" id="treasurySkip" class="soft mini">Überspringen</button>':'')+'</div>'
const specialCSS=`<style>
#treasury{width:100%;height:clamp(170px,30dvh,230px);display:block;touch-action:pan-y;border-radius:20px;margin:12px 0;background:#111b34;cursor:pointer}
.talentTree{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr));gap:8px;align-items:end}
.talentNode .card{padding:10px;margin:4px 0;overflow-wrap:anywhere}
.talentNode button{max-width:100%;font-size:13px}
.rvbar{display:block;width:100%;height:8px;border:0;background:#9994;accent-color:#c99541;border-radius:12px;margin:10px 0}
.rvbar::-webkit-progress-bar{background:#aaa3;border-radius:12px}
.rvbar::-webkit-progress-value{background:linear-gradient(90deg,#d59943,#ffe1a3);border-radius:12px}
</style>`
const bar=(n,max)=>'<progress class="rvbar" max="'+max+'" value="'+Math.min(n,max)+'" aria-label="Fortschritt"></progress>'
export function reality(page,arg,api){
 const {s,panel,btn,nav,row,gr,card,field,select,esc,form,onSubmit,go,toast,save,refresh,award,categories}=api
 const r=s.rpg, view=(t,html)=>panel(t,specialCSS+html)
 const jump=(p=page,a)=>go(p,a,true)
 const earned=id=>r.owned.includes(id)
 const update=(p=page,a)=>{stats(s);refresh();jump(p,a)}
 const itemName=id=>id.startsWith('+')?'3 × '+materialNames[id.slice(1)]:equipment[id]?.[1]||''
 const desc=id=>id.startsWith('+')?'Direkt für die Schmiede':bonuses(equipment[id]?.[4]||{})
 const badges=()=>card('<b>✧ '+r.essence+' Essenz &nbsp; ◆ '+r.treasure+' Schatzpunkte</b><small>'+s.coins+' Gold · '+r.points+' Talentpunkte · '+(r.key?'Waldschlüssel erhalten':'Waldschlüssel fehlt')+'</small>','accent')
 const equip=id=>{
  if(!earned(id)||!equipment[id])return
  r[equipment[id][0]]=id;stats(s);refresh();api.close();toast(itemName(id)+' ausgerüstet')
 }
 const item=(id,extra='')=>{
  let [slot,name,story,how]=equipment[id],active=r[slot]===id
  return card('<small>'+esc(how)+(active?' · Aktiv':earned(id)?' · Im Besitz':' · Noch gesperrt')+'</small><h4>'+name+'</h4><p>'+story+'</p><b>'+desc(id)+'</b>'+extra+(active?['pet','charm','rune'].includes(slot)?row(btn(slot==='pet'?'Pausieren':'Ablegen',()=>{r[slot]='';update()},'soft')):'':earned(id)?row(btn(slot==='pet'?'Mitnehmen':'Anlegen',()=>equip(id))):''),active?'accent':'')
 }
 const rvnav=()=>row(nav('Lebenspfad','reality'),nav('Schatzkammer','vault'),nav('Schmiede','forge'),nav('Ausrüstung','gear'))
 const detail=q=>'<small>+'+q.points+' XP · +'+Math.round(q.points*.8)+' Gold · +5 Essenz · +'+(r.skills.includes('luck')?12:10)+' Schatzpunkte</small>'
 if(page==='reality'){
  const threshold=r.creative?3:5,n=r.experiences
  const next=chests.find(([cost])=>cost>r.treasure)
  view('Dein Lebenspfad',badges()+card('<small>GREENHAVEN · DIE SPUR DES WÄCHTERS</small><h3>'+(r.key?'Der Waldtempel ist offen':'Ein Schlüssel aus Erinnerungen')+'</h3>'+bar(r.key?threshold:n,threshold)+(r.key?'<p>Deine Essenz hat das Siegel gelöst. Folge dem Weg nach Norden zum leuchtenden Tor. Der Schlüssel bleibt dir erhalten.</p>':'<p>Bestätige drei echte Erlebnisse, darunter ein kreatives Abenteuer. Alternativ zählen fünf beliebige Erlebnisse. Auch ganz im Spiel möglich, mit Sylvars Fragment und allen drei Schreinen.</p><b>'+n+' erlebt · '+(r.creative?'Kreativer Funke entfacht':'Kreativer Funke fehlt')+'</b>')+row(nav('Dauerquests','daily',undefined,''),nav('Kreative Challenge','epic',0)))+
  card('<h4>Dein nächster Schatz</h4>'+(next?bar(r.treasure,next[0])+'<p>Noch '+(next[0]-r.treasure)+' Schatzpunkte bis zur '+next[1]+'.</p>':'<p>Alle Truhen freigeschaltet.</p>')+nav('Belohnungen ansehen','vault'))+
  gr(...[['epic','Große Abenteuer'],['quests','Questbuch'],['generator','Ideen finden'],['week','Wochenplan'],['gear','Ausrüstung'],['skills','Talente'],['forge','Schmiede'],['pet','Begleiter']].map(([k,n])=>nav(n,k,undefined,'soft tile')))+'<small>Dein Fortschritt bleibt bestehen, auch wenn du eine Pause machst. Alle Bestätigungen sind freiwillig.</small>');return
 }
 if(page==='daily'){
  const list=dailyTemplates(s)
  if(arg==='new'||(typeof arg==='object'&&arg?.edit)){
   const old=r.routines.find(q=>q.id===arg?.edit),o=old||{}
   view(old?'Dauerquest ändern':'Eigene Dauerquest',form(field('Name','title',o.title,'text','required maxlength="64"')+field('Beschreibung','desc',o.desc,'text','maxlength="180"')+gr(field('Symbol','symbol',o.symbol||'✦','text','maxlength="4"'),field('Einheit','unit',o.unit||'Einheit','text','maxlength="32"'),select('Kategorie','cat',categories,o.cat||'Kreativität'),field('Minuten (0 für flexibel)','min',o.min??15,'number','required min="0" max="1440"'),field('XP für das Spiel','points',o.points??35,'number','required min="1" max="100"'),select('Rhythmus','repeat',[['daily','Bonus einmal pro Tag'],['weekly','Alle sieben Tage']],o.repeat==='weekly'?'weekly':'daily'),select('Material','material',Object.entries(materialNames),o.material),select('Gebäude','building',s.buildings.map((b,i)=>[i,b.name]),o.building),select('Gilde','guild',guilds,o.guild))+field('Persönliches Ziel (optional)','goal',o.goal,'text','maxlength="120"')+'<small>Die Zeit ist ein Richtwert. Im Wochenplan kannst du die Quest einem Termin zuordnen.</small>',old?'Änderungen speichern':'Dauerquest erstellen'))
   onSubmit(f=>{
    let title=f.title.trim()
    if(!title||list.some(q=>q!==old&&q.title.toLowerCase()===title.toLowerCase()))return toast('Bitte wähle einen eigenen Namen.')
    let data={...f,id:o.id||'habit-'+crypto.getRandomValues(new Uint32Array(4)).join('-'),title,repeat:f.repeat==='weekly'?'weekly':true,permanent:true,level:1,building:+f.building,min:+f.min,points:+f.points}
    if(old)Object.assign(old,data);else r.routines.unshift(data)
    save();jump('daily',data.id)
   });return
  }
  return activityPage(arg,api,{list,grant,materialNames,milestones,detail,bar,view})
 }
 if(page==='epic'){
  let idx=arg==null?-1:Number(arg),ep=epics[idx]
  if(!ep){
   view('Große Abenteuer','<p>Entdecke eine kleine Geschichte in drei Etappen. Du entscheidest, wann du weitermachst.</p>'+epics.map(([title,cat,intro,steps],i)=>{
    let n=r.epics[i]?.filter(Boolean).length||0
    return card('<small>'+cat+' · '+n+' / '+steps.length+'</small><h4>'+title+'</h4>'+bar(n,steps.length)+'<p>'+intro+'</p>'+nav(s.receipts['epic-'+i]?'✓ Erlebt':n?'Fortsetzen':'Auswählen','epic',i,''))
   }).join(''));return
  }
  let [title,cat,intro,steps]=ep,flags=r.epics[idx]||[],n=flags.filter(Boolean).length,id='epic-'+idx
  const done=!!s.receipts[id],q={id,cat,title,min:30,level:3,epic:true,repeat:false,points:75}
  view('Großes Abenteuer',card('<small>'+cat+' · '+n+' / '+steps.length+'</small><h2>'+title+'</h2><p>'+intro+'</p>'+bar(n,steps.length)+'<b>75 XP · 60 Gold · 15 Essenz · '+(r.skills.includes('luck')?22:20)+' Schatzpunkte</b>','accent')+'<p>Markiere jeden Schritt nach deinem echten Erlebnis. Lass dir dafür so viel Zeit, wie du möchtest.</p>'+steps.map((step,k)=>card('<h4>'+(k+1)+'. '+step+'</h4>'+(done?'':row(btn(flags[k]?'✓ Erledigt · zurücknehmen':'Schritt erledigt',()=>{flags[k]=!flags[k];r.epics[idx]=flags;save();jump('epic',idx)},flags[k]?'soft':''))))).join('')+
   (done?card('✓ Belohnung erhalten'):n===steps.length?form(field('Was bleibt dir in Erinnerung?','note','','text','maxlength="280"'),'Challenge abschließen'):'<small>Nach allen drei Etappen kannst du das Abenteuer abschließen.</small>')+row(nav('Andere Challenge','epic'),nav('Lebenspfad','reality'),nav('Schatzkammer','vault')))
  if(!done&&n===steps.length)onSubmit(f=>{if(award({...q,note:f.note.trim()}))jump('epic',idx)})
  return
 }

 if(page==='vault'){
  const opening=!!arg?.opening
  const idx=arg==null?-1:Number(arg?.index??arg)
  const entry=chests[idx]
  const received=i=>r.exchanged?.[i]?'15 Essenz':itemName(r.opened[i])
  if(entry){
   const [threshold,title,,choices]=entry,picked=r.opened[idx]
   if(picked){
    const bonus=picked.startsWith('+')||r.exchanged?.[idx]
    const equipButton=bonus?'':btn(equipment[picked][0]==='pet'?'Mitnehmen':'Anlegen',()=>equip(picked))
    view(title,treasuryView(false,opening)+card('<small>DEIN SCHATZ</small><h2>'+esc(received(idx))+'</h2><p>'+
      esc(r.exchanged?.[idx]?'Tausch für '+itemName(picked):desc(picked))+'</p>'+equipButton,'accent')+
      row(nav('Alle Truhen','vault'),nav('Schmiede','forge'),nav('Ausrüstung','gear')))
    mountTreasury(chests,r,idx,null,opening)
    return
   }
   view(title,treasuryView(false)+'<p>Wähle genau einen Schatz. Deine Punkte bleiben dir. Bereits besessene Gegenstände kannst du gegen 15 Essenz eintauschen.</p>'+choices.map(id=>{
    const choose=btn(earned(id)?'15 Essenz wählen und öffnen':'Wählen und öffnen',()=>{
      if(!claim(r,idx,entry,id))return
      save();api.sound?.('reward');jump('vault',{index:idx,opening:true})
    })
    return card('<h4>'+itemName(id)+'</h4><small>'+desc(id)+'</small>'+(r.treasure>=threshold?choose:'<small>Noch '+(threshold-r.treasure)+' Schatzpunkte</small>'))
   }).join('')+nav('Alle Truhen','vault'))
   mountTreasury(chests,r,idx)
   return
  }
  let first=chests.findIndex(([n],k)=>n<=r.treasure&&!r.opened[k])
  if(first<0)first=Math.max(0,chests.findIndex((_,k)=>!r.opened[k]))
  view('Schatzkammer',treasuryView(true)+badges()+'<small>Wische durch die Halle oder nutze die Pfeile. Jede Truhe bleibt verfügbar. Du bekommst eine feste Belohnung deiner Wahl.</small>'+chests.map(([threshold,title,,choices],i)=>{
    const ready=r.treasure>=threshold,opened=r.opened[i]
    return card('<h4>'+(opened?'✓ ':ready?'✦ ':'◇ ')+title+'</h4>'+bar(r.treasure,threshold)+'<small>'+(opened?'Erhalten · '+esc(received(i)):threshold+' Schatzpunkte · '+choices.map(itemName).join(' / '))+'</small>'+nav(opened?'Dein Schatz':ready?'Belohnung wählen':'Vorschau','vault',i,ready&&!opened?'':'soft'),ready&&!opened?'accent':'')
  }).join('')+rvnav())
  mountTreasury(chests,r,first,i=>go('vault',i))
  return
 }
 if(page==='gear'){
  let tab=['weapon','armor','charm','class','rune','sets'].includes(arg)?arg:'weapon'
  let tabs=row(...[['weapon','Waffen'],['armor','Rüstungen'],['charm','Amulette'],['rune','Runen'],['sets','Sets'],['class','Klasse']].map(([id,name])=>nav(name,'gear',id,id===tab?'':'soft')))
  const summary=card('<small>STUFE '+api.level()+' · '+esc(r.class)+'</small><h4>'+itemName(r.weapon)+' · '+itemName(r.armor)+(r.rune?' · '+itemName(r.rune):'')+'</h4><small>'+bonuses({power:r.power,magicBonus:r.magicBonus,vitality:r.vitality,armorBonus:r.armorBonus,speed:r.speed})+'</small><p>'+signatures[r.class].slice(0,2).join(' · ')+'</p>'+activeSets(r).map(([name,,effect])=>'<b>'+name+' · '+bonuses(effect)+'</b>').join('<br>'),'accent')
  view('Ausrüstung',summary+tabs+
    (tab==='sets'?sets.map(([name,ids,effect])=>{
      const active=ids.every(id=>r[equipment[id][0]]===id)
      return card('<h4>'+name+'</h4><small>'+bonuses(effect)+'</small><p>'+ids.map(id=>(earned(id)?'✓ ':'◇ ')+itemName(id)).join(' + ')+'</p>'+
        (active?'Aktiv':ids.every(earned)?btn('Set anlegen',()=>{
          for(const id of ids)r[equipment[id][0]]=id
          stats(s);refresh();api.close();toast(name+' angelegt')
        }):ids.map(id=>!earned(id)?'<small>'+esc(equipment[id][3])+'</small>':'').join('')),active?'accent':'')
    }).join(''):
    tab==='class'?'<p>Du kannst deinen Spielstil jederzeit kostenlos wechseln. Deine Talente und Gegenstände bleiben erhalten.</p>'+Object.entries(classes).map(([id,[text,val]])=>card('<h4>'+id+'</h4><b>'+signatures[id][0]+'</b><p>'+signatures[id][1]+'</p><p>'+text+'</p><small>'+bonuses(val)+'</small>'+(r.class===id?'✓ Aktiv':btn('Klasse wählen',()=>{r.class=id;update('gear','class');toast(id+' gewählt')})),r.class===id?'accent':'')).join(''):
    Object.keys(equipment).filter(k=>equipment[k][0]===tab).sort((a,b)=>Number(earned(b))-Number(earned(a))).map(k=>item(k)).join(''))+row(nav('Talente','skills'),nav('Begleiter','pet'),nav('Schmiede','forge'),nav('Truhen','vault')));return
 }
 if(page==='pet'){
  const pet=r.pet
  view('Begleiter','<p>Wähle einen Gefährten für deine Reise. Es gibt keine Pflegepflicht.</p>'+(pet?form(field('Name deines Begleiters','petName',r.petNames[pet]||itemName(pet),'text','maxlength="32" required'),'Namen speichern'):'')+['fox','moth','wisp'].map(k=>item(k,r.petNames[k]?'<p>'+esc(r.petNames[k])+'</p>':'')).join('')+row(nav('Schmiede','forge'),nav('Schatzkammer','vault')))
  if(pet)onSubmit(f=>{r.petNames[pet]=f.petName.trim()||itemName(pet);save();jump('pet')})
  return
 }
 if(page==='forge'){
  const m=r.materials
  view('Runenschmiede',badges()+
   card('<h4>Dein Material</h4><p>'+resources(m)+'</p><small>Jedes Erlebnis liefert Sternenerz und Lichtfaden. Wissen bringt Kristalle, Natur und Erholung bringen Mondkraut.</small>')+
   row(nav('Ausrüstung','gear'),nav('Sets','gear','sets'),nav('Begleiter','pet'),nav('Truhen','vault'))+Object.keys(blueprints).map(id=>{
    const plan=quote(r,id)
    const head='<h4>'+itemName(id)+'</h4><p>'+equipment[id][2]+'</p><small>'+desc(id)+'</small>'
    if(!plan)return card(head+(r[equipment[id][0]]===id?'✓ Ausgerüstet':btn('Anlegen',()=>equip(id),'soft')))
    const price='<p>'+plan.cost+' Essenz · '+resources(plan.materials)+'</p>'
    const shortfall=[plan.cost>r.essence?(plan.cost-r.essence)+' Essenz':'',resources(Object.fromEntries(plan.missing))].filter(Boolean).join(' · ')
    return card(head+price+(plan.ready?btn('Herstellen',()=>{
     if(!craft(r,id))return
     save();jump('forge');toast(itemName(id)+' hergestellt')
    }):'<small>Es fehlen '+shortfall+'</small>'))
   }).join('')+card('<h4>Materialtausch</h4><p>Je ein Material für 10 Gold. Damit kannst du jedes Rezept über frei gewählte Abenteuer erreichen.</p>'+gr(...Object.entries(materialNames).map(([k,n])=>btn(n,()=>{if(s.coins<10)return toast('Du brauchst 10 Gold.');s.coins-=10;m[k]++;save();jump('forge');toast('+1 '+n)},'soft')))));return
 }
 if(page==='skills'){
  view('Talentpfade',card('<h2>'+r.points+' Talentpunkte</h2><p>Je zwei echte Erlebnisse oder eine große Challenge bringen einen Punkt, bis alle Talente erreichbar sind.</p>'+bar(r.skills.length,skillList.length)+row(nav('Zur Klasse','gear','class'),nav('Lebensbereiche','book','skills')),'accent')+
    '<div class="talentTree">'+skillList.map(([id,title,branch,text,dep])=>{
     const has=r.skills.includes(id),ready=!dep||r.skills.includes(dep)
     if(id==='mastery'){
      title=signatures[r.class][0]+' · Meisterschaft'
      text=mastery[r.class]+' Das Talent wechselt mit deiner Klasse.'
     }
     return '<div class="talentNode">'+(dep?'<small>↳ '+skillList.find(a=>a[0]===dep)[1]+'</small>':'')+card('<small>'+branch+' · '+(has?'Aktiv':'1 Punkt')+'</small><h4>'+(has?'✓ ':'')+title+'</h4><p>'+text+'</p>'+(has?'':!ready?'<small>Zuerst '+skillList.find(a=>a[0]===dep)[1]+' lernen</small>':r.points?btn('Freischalten',()=>{
      if(r.points<1||r.skills.includes(id))return
      r.skills.push(id);r.points--;update()
     }):'<small>Kein freier Punkt</small>'),has?'accent':'')+'</div>'
    }).join('')+'</div>'+(r.skills.length?btn('Alle Punkte zurückholen',()=>{r.points+=r.skills.length;r.skills=[];update()},'soft full'):''))
  return
 }
}
