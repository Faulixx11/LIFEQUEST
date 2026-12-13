// ASCENSION • Garantierte Belohnungen. Keine Auslosungen oder Fristen.
const materialNames={ore:'Sternenerz',crystal:'Runenkristall',herb:'Mondkraut',thread:'Lichtfaden'}
const materialCats={ore:['Praktische Fähigkeiten','Handwerk','Bewegung','Haushalt','Selbstständigkeit','Persönliche Projekte','Programmierung'],thread:['Kreativität','Musik','Freundschaften','Kommunikation','Fotografie','Spaß'],herb:['Erholung','Gesundheit','Natur','Kochen','Freizeit','Entspannung']}
const materialFor=cat=>Object.keys(materialCats).find(k=>materialCats[k].includes(cat))||'crystal'
const homes=['Erholung','Schule','Allgemeinwissen','Kochen','Kreativität','Musik','Bewegung','Natur','Entdeckung']
const guilds=['Freie Reisende','Archiv der Gelehrten','Waldhüter','Pfadfinder','Werkbund','Klanggilde','Sternenorden','Tafelrunde']
const defaults=[
 ['school','Ganzer Schultag','Schule',100,1,'Schultag ohne einzeln gebuchte Unterrichtsstunde'],
 ['study','Lernen','Lernen',25,1,'Eine Lerneinheit in deinem Tempo',15],
 ['art','Kreatives Werk','Kreativität',45,4,'Eine eigene Idee umgesetzt'],
 ['rest','Zeit für mich','Erholung',40,0,'Eine erholsame Pause nach deinen Bedürfnissen'],
 ['lesson','Unterrichtsstunde','Schule',20,1,'Eine einzelne Stunde statt eines ganzen Schultags',45],
 ['homework','Hausaufgaben','Schule',45,1,'Einen Abschnitt deiner Aufgaben bearbeitet',30],
 ['fr','Französisch','Sprachen',35,1,'In einer Übung gelesen, geschrieben oder gesprochen',20],
 ['knowledge','Allgemeinwissen','Allgemeinwissen',40,2,'Einen neuen Zusammenhang verstanden'],
 ['read','Lesen','Lernen',30,0,'Etwas für dich Interessantes gelesen',20],
 ['violin','Geige spielen','Musik',45,5,'Eine musikalische Übung oder freie Spielzeit',30],
 ['orchestra','Orchester','Musik',75,5,'Bei einer Probe oder einem Auftritt mitgemacht'],
 ['sport','Sport oder Gym','Bewegung',60,6,'Eine für dich passende Bewegungseinheit'],
 ['walk','Spaziergang','Natur',30,7,'Auf einem sicheren Weg frische Luft genossen'],
 ['cook','Kochen','Kochen',50,3,'Ein passendes Gericht mit bekannten Zutaten zubereitet'],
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

const equipment={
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
 ['bond','Seelenband','Gefährten','Mit Begleiter +10 Leben und +2 Kraft']
]
const chests=[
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
const recipes={oak:[8,{ore:2,thread:1}],moon:[12,{crystal:3,thread:2}],flame:[14,{ore:4,herb:2}],sun:[15,{ore:4,thread:2}],frost:[15,{crystal:4,herb:2}],storm:[15,{thread:4,crystal:2}],fox:[12,{herb:3,ore:1}],moth:[12,{thread:3,herb:1}],wisp:[12,{crystal:3,herb:1}]}
const names={power:'Kraft',armorBonus:'Schutz',magicBonus:'Magie',vitality:'Leben',speed:'% Tempo'}
const bonuses=a=>Object.entries(a).filter(([,n])=>n).map(([k,n])=>'+'+n+' '+names[k]).join(' · ')
const dateKey=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
const milestones=[1,5,10,20,50]
export function stats(s){
 const r=s.rpg,skill=k=>r.skills.includes(k)
 const total={power:skill('power')?4:0,magicBonus:skill('arc')?5:0,vitality:skill('heart')?18:0,armorBonus:skill('guard')?2:0,speed:0}
 for(let effect of [classes[r.class]?.[1],...[r.weapon,r.armor,r.pet,r.charm].map(k=>equipment[k]?.[4])])if(effect)for(let [k,n] of Object.entries(effect))total[k]+=n
 if(r.pet){if(skill('bond')){total.vitality+=10;total.power+=2}if(r.class==='Summoner')total.magicBonus+=5}
 Object.assign(r,total,{speedBonus:1+total.speed/100})
}
export function initRpg(s){
 const r=s.rpg??={}
 const old=s.history?.length||0
 const base={weapon:'spark',armor:'cloth',pet:'',charm:'',class:'Explorer',owned:['spark','cloth'],skills:[],materials:{ore:old,crystal:0,herb:0,thread:old},petNames:{},treasure:10*old,essence:old*5,key:old>=5,points:Math.min(11,Math.floor(old/2)),routines:[],counts:{},opened:{},epics:{},experiences:old,creative:false}
 for(let [k,v] of Object.entries(base))r[k]??=v
 for(let k of Object.keys(materialNames))r.materials[k]??=0
 if(!Object.hasOwn(classes,r.class))r.class='Explorer'
 for(let k of ['weapon','armor','pet','charm'])if(equipment[r[k]]?.[0]!==k||!r.owned.includes(r[k]))r[k]=base[k]
 stats(s)
}
export function dailyTemplates(s){return [...s.rpg.routines,...defaults]}
export function check(s,q){
 const today=dateKey(new Date()),last=s.receipts[q.id]
 if(last&&(!q.repeat||last===today||q.repeat==='weekly'&&Date.parse(today)-Date.parse(last)<604800000))return 'Bereits bestätigt.'
 const school='routine-school',lesson='routine-lesson'
 if((q.id===school&&s.receipts[lesson]===today)||(q.id===lesson&&s.receipts[school]===today))return 'Der Schultag und seine Stunden zählen nur einmal.'
 const same=s.history.filter(h=>dateKey(new Date(h.date))===today)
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
 if(q.permanent){
  const n=r.counts[q.id]=(r.counts[q.id]||0)+1
  if(milestones.includes(n)){r.essence+=3;msg.push('Meilenstein '+n+' · +3 Essenz')}
 }
 if(q.cat==='Kreativität'||q.cat==='Fotografie'||q.mood==='kreativ'||q.epic)r.creative=true
 if(!r.key&&(r.experiences>=5||r.experiences>=3&&r.creative)){r.key=true;msg.push('Waldschlüssel erhalten')}
 if((r.experiences%2===0||q.epic)&&r.points+r.skills.length<skillList.length){r.points++;msg.push('+1 Talentpunkt')}
 for(let [n,title] of chests)if(before<n&&r.treasure>=n)msg.push(title+' bereit')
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
const chestArt=(hue,opened)=>`<div aria-hidden="true" class="rvbox ${opened?'rvopen':''}" style="--metal:${hue}"><i></i><b>✦</b><em>✧　✦　✧</em></div>`
const specialCSS=`<style>
.rvbox{position:relative;width:120px;height:95px;margin:12px auto 20px;isolation:isolate;filter:drop-shadow(0 6px 6px #0004);color:var(--metal)}
.rvbox:before,.rvbox i{content:"";position:absolute;box-sizing:border-box;left:8px;right:8px;height:44px;bottom:0;background:linear-gradient(90deg,#181e2a 3%,var(--metal) 5% 11%,#5b402d 12%,#9a6540 48%,#67422c 86%,var(--metal) 88% 94%,#232a37 96%);border:4px solid currentColor;border-radius:4px 4px 12px 12px;box-shadow:inset 0 0 12px #100f19aa}
.rvbox i{bottom:42px;height:34px;border-radius:22px 22px 4px 4px;transform-origin:top;z-index:-1}
.rvbox b{position:absolute;left:43px;bottom:24px;width:34px;height:34px;text-align:center;line-height:28px;background:#1f2936;border:3px solid currentColor;font-size:21px;border-radius:12px}
.rvbox em{position:absolute;opacity:0;top:15px;text-align:center;width:100%;font-size:21px;font-style:normal;text-shadow:0 0 5px #fff}
.rvopen{margin-top:42px;filter:drop-shadow(0 -10px 24px var(--metal))}
.rvopen i{transform:translateY(-28px) rotate(-8deg)}
.rvopen em{opacity:1}.rvbar{display:block;width:100%;height:8px;border:0;background:#9994;accent-color:#c99541;border-radius:12px;margin:10px 0}
.rvbar::-webkit-progress-bar{background:#aaa3;border-radius:12px}
.rvbar::-webkit-progress-value{background:linear-gradient(90deg,#d59943,#ffe1a3);border-radius:12px}
@media(prefers-reduced-motion:no-preference){.rvopen i{animation:rvlid .65s ease-out}.rvopen em{animation:rvstars 1.2s ease-out}}
@keyframes rvlid{from{transform:none}70%{transform:translateY(-35px) rotate(-12deg)}}
@keyframes rvstars{0%,30%{transform:translateY(25px) scale(.3);opacity:0}70%{transform:translateY(-18px) scale(1.3);opacity:1}}
</style>`
const bar=(n,max)=>'<progress class="rvbar" max="'+max+'" value="'+Math.min(n,max)+'" aria-label="Fortschritt"></progress>'
export function reality(page,arg,api){
 const {s,panel,btn,nav,row,gr,card,field,select,esc,form,onSubmit,go,toast,save,refresh,award,categories}=api
 const r=s.rpg, view=(t,html)=>panel(t,specialCSS+html)
 const jump=(p=page,a)=>go(p,a,true)
 const earned=id=>r.owned.includes(id),own=id=>{if(!earned(id))r.owned.push(id)}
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
  return card('<small>'+esc(how)+(active?' · Aktiv':earned(id)?' · Im Besitz':' · Noch gesperrt')+'</small><h4>'+name+'</h4><p>'+story+'</p><b>'+desc(id)+'</b>'+extra+(active?['pet','charm'].includes(slot)?row(btn(slot==='pet'?'Pausieren':'Ablegen',()=>{r[slot]='';update()},'soft')):'':earned(id)?row(btn(slot==='pet'?'Mitnehmen':'Anlegen',()=>equip(id))):''),active?'accent':'')
 }
 const rvnav=()=>row(nav('Lebenspfad','reality'),nav('Schatzkammer','vault'),nav('Schmiede','forge'),nav('Ausrüstung','gear'))
 const detail=q=>'<small>+'+q.points+' XP · +'+Math.round(q.points*.8)+' Gold · +5 Essenz · +'+(r.skills.includes('luck')?12:10)+' Schatzpunkte</small>'
 if(page==='reality'){
  const threshold=r.creative?3:5,n=r.experiences
  const next=chests.find(([cost])=>cost>r.treasure)
  view('Dein Lebenspfad',badges()+card('<small>GREENHAVEN · DIE SPUR DES WÄCHTERS</small><h3>'+(r.key?'Der Waldtempel ist offen':'Ein Schlüssel aus Erinnerungen')+'</h3>'+bar(r.key?threshold:n,threshold)+(r.key?'<p>Deine Essenz hat das Siegel gelöst. Folge dem Weg nach Norden zum leuchtenden Tor. Der Schlüssel bleibt dir erhalten.</p>':'<p>Bestätige drei echte Erlebnisse, darunter ein kreatives Abenteuer. Alternativ zählen fünf beliebige Erlebnisse. Ohne Zeitlimit.</p><b>'+n+' erlebt · '+(r.creative?'Kreativer Funke entfacht':'Kreativer Funke fehlt')+'</b>')+row(nav('Dauerquests','daily',undefined,''),nav('Kreative Challenge','epic',0)))+
  card('<h4>Dein nächster Schatz</h4>'+(next?bar(r.treasure,next[0])+'<p>Noch '+(next[0]-r.treasure)+' Schatzpunkte bis zur '+next[1]+'.</p>':'<p>Alle Truhen freigeschaltet.</p>')+nav('Belohnungen ansehen','vault'))+
  gr(...[['epic','Große Abenteuer'],['quests','Questbuch'],['generator','Ideen finden'],['week','Wochenplan'],['gear','Ausrüstung'],['skills','Talente'],['forge','Schmiede'],['pet','Begleiter']].map(([k,n])=>nav(n,k,undefined,'soft tile')))+'<small>Dein Fortschritt bleibt bestehen, auch wenn du eine Pause machst. Alle Bestätigungen sind freiwillig.</small>');return
 }
 if(page==='daily'){
  const list=dailyTemplates(s),q=list.find(q=>q.id===arg),custom=r.routines.includes(q)
  if(arg==='new'||(typeof arg==='object'&&arg?.edit)){
   const old=r.routines.find(q=>q.id===arg?.edit),o=old||{}
   view(old?'Dauerquest ändern':'Eigene Dauerquest',form(field('Name','title',o.title,'text','required maxlength="64"')+field('Beschreibung','desc',o.desc,'text','maxlength="180"')+gr(field('Symbol','symbol',o.symbol||'✦','text','maxlength="4"'),select('Kategorie','cat',categories,o.cat||'Kreativität'),field('Minuten (0 für flexibel)','min',o.min??15,'number','required min="0" max="1440"'),field('XP für das Spiel','points',o.points??35,'number','required min="1" max="100"'),select('Rhythmus','repeat',[['daily','Einmal pro Tag'],['weekly','Alle sieben Tage']],o.repeat==='weekly'?'weekly':'daily'),select('Material','material',Object.entries(materialNames),o.material),select('Gebäude','building',s.buildings.map((b,i)=>[i,b.name]),o.building),select('Gilde','guild',guilds,o.guild))+field('Persönliches Ziel (optional)','goal',o.goal,'text','maxlength="120"')+'<small>Die Zeit ist ein Richtwert. Im Wochenplan kannst du die Quest einem Termin zuordnen.</small>',old?'Änderungen speichern':'Dauerquest erstellen'))
   onSubmit(f=>{
    let title=f.title.trim()
    if(!title||list.some(q=>q!==old&&q.title.toLowerCase()===title.toLowerCase()))return toast('Bitte wähle einen eigenen Namen.')
    let data={...f,id:o.id||'habit-'+Date.now().toString(36),title,repeat:f.repeat==='weekly'?'weekly':true,permanent:true,level:1,building:+f.building,min:+f.min,points:+f.points}
    if(old)Object.assign(old,data);else r.routines.unshift(data)
    save();jump('daily',data.id)
   });return
  }
  if(q){
   const n=r.counts[q.id]||0,reason=check(s,q),next=milestones.find(m=>m>n)
   view('Dauerquest',card('<small>'+esc(q.cat)+' · '+(q.min?q.min+' Min.':'Flexibel')+' · '+(q.repeat==='weekly'?'Wöchentlich':'Täglich')+'</small><h2>'+esc(q.title)+'</h2><p>'+esc(q.desc)+'</p>'+(q.goal?'<p>'+esc(q.goal)+'</p>':'')+'<small>'+esc(s.buildings[q.building]?.name)+' · '+esc(q.guild||guilds[0])+'</small>'+detail(q)+'<small>+2 '+materialNames[q.material]+' · +1 Sternenerz · +1 Lichtfaden</small>','accent')+
    (reason?card('<b>✓ '+esc(reason)+'</b>'):form(field('Erinnerung (optional)','note','','text','maxlength="280"'),'Im echten Leben erledigt'))+
    card('<h4>'+n+' Abschlüsse</h4>'+bar(n,next||50)+'<small>'+milestones.map(m=>(n>=m?'✓ ':'◇ ')+m).join(' &nbsp; ')+' · je 3 Essenz</small>')+row(nav('Alle Dauerquests','daily'),custom?nav('Bearbeiten','daily',{edit:q.id}):'',nav('Termin planen','week',{mode:'edit',prefill:{title:q.title,cat:q.cat,home:q.building,routine:q.id}}))+rvnav())
   if(!reason)onSubmit(f=>{if(award({...q,note:f.note.trim()}))jump('daily')})
   return
  }
  view('Dauerquests',row(nav('+ Eigene Dauerquest','daily','new',''),nav('Lebenspfad','reality'))+'<small>Trage ein, was du wirklich erlebt hast. Pausen zählen genauso. Alle Zeitangaben sind Vorschläge.</small>'+list.map(q=>{
   let n=r.counts[q.id]||0,reason=check(s,q)
   return card('<h4>'+esc(q.symbol||'✦')+' '+esc(q.title)+'</h4><small>'+esc(q.cat)+' · '+(q.min?q.min+' Min. · ':'')+n+'× bestätigt</small>'+detail(q)+row(nav(reason?'✓ Details':'Eintragen','daily',q.id,reason?'soft':''))+(reason?'<small>'+esc(reason)+'</small>':''))
  }).join(''));return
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
  let idx=arg==null?-1:Number(arg),entry=chests[idx]
  if(entry){
   let [threshold,title,hue,choices]=entry,picked=r.opened[idx]
   if(picked){
    const bonus=picked.startsWith('+')
    view(title,chestArt(hue,true)+card('<small>DEIN SCHATZ</small><h2>'+esc(itemName(picked))+'</h2><p>'+esc(desc(picked))+'</p>'+(bonus?'':btn(equipment[picked][0]==='pet'?'Mitnehmen':'Anlegen',()=>equip(picked))),'accent')+row(nav('Alle Truhen','vault'),nav('Schmiede','forge'),nav('Ausrüstung','gear')))
    return
   }
   view(title,chestArt(hue,false)+'<p>Wähle genau einen Schatz. Deine Punkte bleiben dir. Hast du einen Gegenstand bereits, bekommst du stattdessen 15 Essenz.</p>'+choices.map(id=>card('<h4>'+itemName(id)+'</h4><small>'+desc(id)+'</small>'+(r.treasure>=threshold?btn(earned(id)?'15 Essenz wählen und öffnen':'Wählen und öffnen',()=>{
    if(r.opened[idx]||r.treasure<threshold)return
    if(id.startsWith('+'))r.materials[id.slice(1)]+=3
    else if(earned(id))r.essence+=15
    else own(id)
    r.opened[idx]=id;save();jump('vault',idx)
   }):'<small>Noch '+(threshold-r.treasure)+' Schatzpunkte</small>'))).join('')+nav('Alle Truhen','vault'));return
  }
  let first=chests.findIndex(([n],k)=>n<=r.treasure&&!r.opened[k])
  view('Schatzkammer',badges()+'<small>Einmalige Wahl pro Truhe. Die Schwellen sind dauerhaft und kosten keine Punkte. Jede reale Aktivität bringt mindestens zehn Schatzpunkte.</small>'+chests.map(([threshold,title,hue,choices],i)=>{
    let ready=r.treasure>=threshold,opened=r.opened[i]
    return card((i===first?chestArt(hue,false):'')+'<h4>'+(opened?'✓ ':ready?'✦ ':'◇ ')+title+'</h4>'+bar(r.treasure,threshold)+'<small>'+(opened?'Erhalten · '+esc(itemName(opened)):threshold+' Schatzpunkte · '+choices.map(itemName).join(' / '))+'</small>'+nav(opened?'Dein Schatz':ready?'Belohnung wählen':'Vorschau','vault',i,ready&&!opened?'':'soft'),ready&&!opened?'accent':'')
  }).join('')+rvnav());return
 }
 if(page==='gear'){
  let tab=['weapon','armor','charm','class'].includes(arg)?arg:'weapon'
  let tabs=row(...[['weapon','Waffen'],['armor','Rüstungen'],['charm','Amulette'],['class','Klasse']].map(([id,name])=>nav(name,'gear',id,id===tab?'':'soft')))
  const summary=card('<small>STUFE '+api.level()+' · '+esc(r.class)+'</small><h4>'+itemName(r.weapon)+' · '+itemName(r.armor)+'</h4><small>'+bonuses({power:r.power,magicBonus:r.magicBonus,vitality:r.vitality,armorBonus:r.armorBonus,speed:r.speed})+'</small>','accent')
  view('Ausrüstung',summary+tabs+
    (tab==='class'?'<p>Du kannst deinen Spielstil jederzeit kostenlos wechseln. Deine Talente und Gegenstände bleiben erhalten.</p>'+Object.entries(classes).map(([id,[text,val]])=>card('<h4>'+id+'</h4><p>'+text+'</p><small>'+bonuses(val)+'</small>'+(r.class===id?'✓ Aktiv':btn('Klasse wählen',()=>{r.class=id;update('gear','class');toast(id+' gewählt')})),r.class===id?'accent':'')).join(''):
    Object.keys(equipment).filter(k=>equipment[k][0]===tab).sort((a,b)=>Number(earned(b))-Number(earned(a))).map(k=>item(k)).join(''))+row(nav('Talente','skills'),nav('Begleiter','pet'),nav('Schmiede','forge'),nav('Truhen','vault')));return
 }
 if(page==='pet'){
  const pet=r.pet
  view('Begleiter','<p>Wähle einen Gefährten für deine Reise. Es gibt keine Pflegepflicht.</p>'+(pet?form(field('Name deines Begleiters','petName',r.petNames[pet]||itemName(pet),'text','maxlength="32" required'),'Namen speichern'):'')+['fox','moth','wisp'].map(k=>item(k,r.petNames[k]?'<p>'+esc(r.petNames[k])+'</p>':'')).join('')+row(nav('Schmiede','forge'),nav('Schatzkammer','vault')))
  if(pet)onSubmit(f=>{r.petNames[pet]=f.petName.trim()||itemName(pet);save();jump('pet')})
  return
 }
 if(page==='forge'){
  const discount=(r.skills.includes('craft')?2:0)+(r.class==='Artificer'?2:0)
  const m=r.materials,can=(cost,need)=>r.essence>=cost&&Object.entries(need).every(([k,n])=>m[k]>=n)
  view('Runenschmiede',badges()+
   card('<h4>Dein Material</h4><p>'+resources(m)+'</p><small>Jedes Erlebnis liefert Sternenerz und Lichtfaden. Wissen bringt Kristalle, Natur und Erholung bringen Mondkraut.</small>')+
   row(nav('Ausrüstung','gear'),nav('Begleiter','pet'),nav('Truhen','vault'))+Object.entries(recipes).map(([id,[price,need]])=>{
    const cost=price-discount
    return card('<h4>'+itemName(id)+'</h4><small>'+desc(id)+'</small>'+(earned(id)?(r[equipment[id][0]]===id?'✓ Ausgerüstet':btn('Anlegen',()=>equip(id),'soft')):'<p>'+cost+' Essenz · '+resources(need)+'</p>'+(can(cost,need)?btn('Herstellen',()=>{
     if(earned(id)||!can(cost,need))return
     r.essence-=cost;for(let [k,n] of Object.entries(need))m[k]-=n
     own(id);save();jump('forge');toast(itemName(id)+' hergestellt')
    }):'<small>Es fehlen '+[cost>r.essence?(cost-r.essence)+' Essenz':'',...Object.entries(need).filter(([k,n])=>n>m[k]).map(([k,n])=>(n-m[k])+' × '+materialNames[k])].filter(Boolean).join(' · ')+'</small>')))
   }).join('')+card('<h4>Materialtausch</h4><p>Je ein Material für 10 Gold. Damit kannst du jedes Rezept über frei gewählte Abenteuer erreichen.</p>'+gr(...Object.entries(materialNames).map(([k,n])=>btn(n,()=>{if(s.coins<10)return toast('Du brauchst 10 Gold.');s.coins-=10;m[k]++;save();jump('forge');toast('+1 '+n)},'soft')))));return
 }
 if(page==='skills'){
  view('Talentpfade',card('<h2>'+r.points+' Talentpunkte</h2><p>Je zwei echte Erlebnisse oder eine große Challenge bringen einen Punkt, bis alle Talente erreichbar sind.</p>'+bar(r.skills.length,skillList.length)+row(nav('Zur Klasse','gear','class'),nav('Lebensbereiche','book','skills')),'accent')+
    skillList.map(([id,title,branch,text,dep])=>{
     const has=r.skills.includes(id),ready=!dep||r.skills.includes(dep)
     return card('<small>'+branch+' · '+(has?'Aktiv':'1 Punkt')+'</small><h4>'+(has?'✓ ':'')+title+'</h4><p>'+text+'</p>'+(has?'':!ready?'<small>Zuerst '+skillList.find(a=>a[0]===dep)[1]+' lernen</small>':r.points?btn('Freischalten',()=>{
      if(r.points<1||r.skills.includes(id))return
      r.skills.push(id);r.points--;update()
     }):'<small>Kein freier Punkt</small>'),has?'accent':'')
    }).join('')+(r.skills.length?btn('Alle Punkte zurückholen',()=>{r.points+=r.skills.length;r.skills=[];update()},'soft full'):''))
  return
 }
}
