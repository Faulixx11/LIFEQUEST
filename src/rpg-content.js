// RPG content pack. Stable IDs: never reorder legacy chests or reuse IDs.
// All gear uses the existing five stat keys and existing equipment slots.
const families=[
 ['verdant','Greenhaven','Blattwacht',1,'herb','ore','vitality'],
 ['emerald','Emerald Highlands','Bernsteinpfad',1,'thread','herb','speed'],
 ['plains','Golden Plains','Goldwanderer',1,'ore','thread','power'],
 ['crystal','Crystal Valley','Prismenhüter',2,'crystal','thread','magicBonus'],
 ['shadow','Shadowwood','Dämmerweber',2,'thread','herb','speed'],
 ['moon','Moonlight Forest','Mondarchiv',2,'crystal','herb','vitality'],
 ['sun','Sunreach','Sonnenchor',2,'ore','crystal','power'],
 ['coast','Silver Coast','Gezeitenwacht',2,'thread','crystal','magicBonus'],
 ['frost','Frostlands','Eislicht',3,'crystal','ore','armorBonus'],
 ['ruins','Eternal Ruins','Runenchronik',3,'ore','crystal','magicBonus'],
 ['dragon','Dragon Isles','Glutstern',3,'ore','herb','power'],
 ['peak','Stormpeak','Wolkenbund',3,'thread','ore','speed'],
 ['astral','Astral Realm','Sternenarchiv',4,'crystal','thread','magicBonus']
]
const quality=['','Ungewöhnlich','Selten','Episch','Meisterwerk']
const slots=[['weapon','Fokus'],['armor','Gewand'],['charm','Siegel'],['rune','Rune']]
const magnitude=(stat,tier)=>({power:2+tier,magicBonus:3+tier,vitality:5+2*tier,armorBonus:1+Math.floor(tier/2),speed:3+tier})[stat]
export const familyItems={}
export const familyBlueprints={}
export const familySets=[]
export const regionalCommissions={}
const commissionMaterials=['bark','silk','amberdust','prismdust','silk','moonpetal','sunstone','salt','iceglass','relicdust','emberglass','cloudfiber','stardust']
for(const [familyIndex,[id,region,name,tier,a,b,focus]] of families.entries()){
 const ids=[]
 for(const [index,[slot,label]] of slots.entries()){
  const key='aeth_'+id+'_'+slot
  const effect=index===0?{[focus]:magnitude(focus,tier)+ (focus==='armorBonus'?0:2)}:
   index===1?{vitality:9+3*tier,armorBonus:1+Math.floor(tier/2)}:
   index===2?{[focus]:magnitude(focus,tier),vitality:8+tier*2}:
   {[focus]:focus==='armorBonus'?1:focus==='vitality'?3+tier:1+tier}
  // A vitality-focused charm must not overwrite its own primary effect.
  if(index===2&&focus==='vitality')effect.vitality=12+3*tier
  familyItems[key]=[slot,name+' · '+label,quality[tier]+' · '+region+'. Teil der '+name+'-Sammlung. '+(slot==='rune'?'Statischer Attributbonus.':slot==='armor'&&['frost','peak'].includes(id)?'Schützt vor zusätzlichem Sättigungsverbrauch bei Frost.':slot==='armor'&&['sun','dragon'].includes(id)?'Schützt vor zusätzlichem Wasserverbrauch bei Hitze.':''), 'Runenschmiede',effect]
  familyBlueprints[key]=[8+9*tier+index*3,{[a]:tier*2+index,[b]:tier+1, ...((a!=='ore'&&b!=='ore')?{ore:1+tier}:{})}]
  ids.push(key)
 }
 regionalCommissions[ids[2]]=[8+9*tier+6,{[commissionMaterials[familyIndex]]:tier+1,[a]:tier}]
 familySets.push([name+' · 3 Teile',ids.slice(0,3),{[focus]:focus==='armorBonus'?1:focus==='vitality'?6+tier:2+Math.floor(tier/2)}])
}
export const milestoneItems={
 aeth_legend_dawn:['weapon','Licht des ersten Morgens','Legendär · Erinnerung an die ersten Wege.','Chroniktruhe · Stufe 10',{power:7,magicBonus:6}],
 aeth_legend_tide:['charm','Neridas ewige Flut','Einzigartig · Die Stimme der Gezeiten.','Chroniktruhe · Stufe 25',{vitality:21,magicBonus:6}],
 aeth_legend_sky:['armor','Mantel der Himmelsbibliothek','Legendär · Bewahrt das Licht verlorener Sternkarten.','Chroniktruhe · Stufe 45',{vitality:25,armorBonus:3,speed:5}],
 aeth_legend_echo:['rune','Chronik des Widerhalls','Einzigartig · Statischer Attributbonus, ohne Spezialzauber.','Chroniktruhe · Stufe 70',{power:4,magicBonus:4}],
 aeth_legend_atlas:['weapon','Atlas der sieben Himmel','Legendär · Alle Wege treffen sich im Sternenlicht.','Chroniktruhe · Stufe 100',{power:10,magicBonus:9}],
 aeth_legend_eternity:['charm','Ewigkeitssiegel','Einzigartig · Zeichen einer langen Reise.','Chroniktruhe · Stufe 150',{vitality:30,magicBonus:8,speed:5}]
}
export const chronicleChests=[
 ['dawn',10,80,'Erste Morgenröte','aeth_legend_dawn',{ore:4,thread:4}],
 ['tide',25,180,'Gezeitenchronik','aeth_legend_tide',{silver:3,moon:2}],
 ['sky',45,330,'Himmelsarchiv','aeth_legend_sky',{storm:3,frost:3}],
 ['echo',70,500,'Echos der Zeit','aeth_legend_echo',{crystal:8,herb:6}],
 ['atlas',100,750,'Atlas der Welten','aeth_legend_atlas',{star:4,gem:4}],
 ['eternity',150,1000,'Ewige Chronik','aeth_legend_eternity',{essence:20,star:6}]
]
// These are additional pack counters, not core forge materials. All have a
// repeatable conversion from existing finds and an optional gold route.
export const regionalMaterials={
 bark:['Silberrinde',12],silk:['Nebelseide',14],amberdust:['Bernsteinstaub',12],
 prismdust:['Prismenstaub',16],moonpetal:['Mondblüte',16],sunstone:['Sonnenquarz',16],
 salt:['Gezeitensalz',12],iceglass:['Eisglas',18],relicdust:['Reliktstaub',18],
 emberglass:['Glutglas',20],cloudfiber:['Wolkenfaser',18],stardust:['Astralstaub',24]
}
export const regionalRecipes={
 silver_bark:['Silberrinde veredeln',{wood:2,herb:1},{bark:1}],
 mist_silk:['Nebelseide weben',{thread:2,herb:1},{silk:1}],
 amber_dust:['Bernsteinstaub sieben',{stone:2,ore:1},{amberdust:1}],
 prism_dust:['Prismenstaub mahlen',{crystal:2,stone:1},{prismdust:1}],
 moon_petal:['Mondblüte binden',{moon:1,herb:1},{moonpetal:1}],
 sun_stone:['Sonnenquarz schleifen',{gem:1,stone:1},{sunstone:1}],
 tide_salt:['Gezeitensalz gewinnen',{silver:1,stone:1},{salt:1}],
 ice_glass:['Eisglas formen',{frost:1,crystal:1},{iceglass:1}],
 relic_dust:['Reliktstaub reinigen',{silver:1,crystal:1},{relicdust:1}],
 ember_glass:['Glutglas formen',{storm:1,ore:1},{emberglass:1}],
 cloud_fiber:['Wolkenfaser spinnen',{storm:1,thread:1},{cloudfiber:1}],
 star_dust:['Astralstaub sieben',{star:1,crystal:1},{stardust:1}],
 bark_exchange:['Rindentausch',{bark:1},{herb:1}],
 silk_exchange:['Seidentausch',{silk:1},{thread:1}],
 prism_exchange:['Prismentausch',{prismdust:1},{crystal:1}],
 amber_exchange:['Bernsteintausch',{amberdust:1},{ore:1}],
 virtual_essence:['Essenz aus Erkundungsfunden',{silver:1,crystal:1},{essence:2}],
 explorer_marks:['Talsiegel aus Erkundungsfunden',{stone:2,wood:2,herb:1},{token:1}],
 pantry_tea:['Mondtee zubereiten',{water:1,herb:1},{moon_tea:1}],
 pantry_juice:['Sternensaft mischen',{water:1,moon:1},{star_juice:1}],
 pantry_roll:['Kräuterrolle backen',{food:1,herb:1},{herb_roll:1}],
 pantry_ration:['Reisepaket schnüren',{food:1,water:1,salt:1},{travel_ration:1}]
}
export const provisions={
 moon_tea:['Mondtee', {water:75,buff:200}],
 star_juice:['Sternensaft',{water:100,buff:350}],
 herb_roll:['Kräuterrolle',{food:75}],
 travel_ration:['Reisepaket',{food:100,water:100,buff:400}]
}
export const regionalMarkets={
 green:['Elara · Greenhaven',['herb','wood','bark']],
 emerald:['Mira · Emerald Highlands',['food','thread','silk']],
 plains:['Tarin · Golden Plains',['wood','ore','amberdust']],
 crystal:['Iona · Crystal Valley',['crystal','stone','prismdust']],
 shadow:['Nox · Shadowwood',['thread','herb','silk']],
 moon:['Luma · Moonlight Forest',['moon','herb','moonpetal']],
 sun:['Solin · Sunreach',['gem','stone','sunstone']],
 coast:['Nerida · Silver Coast',['silver','food','salt']],
 frost:['Eira · Frostlands',['frost','crystal','iceglass']],
 ruins:['Orren · Eternal Ruins',['silver','ore','relicdust']],
 dragon:['Rhyss · Dragon Isles',['storm','ore','emberglass']],
 peak:['Auron · Stormpeak',['storm','thread','cloudfiber']],
 astral:['Vesper · Astral Realm',['star','gem','stardust']]
}
export const extraArtifacts={
 trail_lantern:['Laterne der Pfade',{bark:2,moonpetal:1,essence:6},'Die Spielfigur verbraucht 20 % weniger Wasser auf Reisen.'],
 supply_case:['Kiste der Heimkehr',{silk:2,salt:1,essence:8},'Kostenfreie Rast füllt bis zu fünf Wasserflaschen auf.'],
 artisan_seal:['Siegel der Handwerker',{relicdust:2,prismdust:2,essence:12},'Regionale Einkäufe kosten zusätzlich 10 % weniger.'],
 astral_cloak:['Schleier der Sterne',{stardust:2,cloudfiber:2,essence:18},'Die Spielfigur verbraucht 20 % weniger Sättigung auf Reisen.']
}
// Independent workshop tree. Essence is the only spendable currency here;
// central combat talents and their respec are untouched.
export const workshopTalents={
 trail1:['Pfadkunde','Reise',5,4,null,'10 % weniger Sättigungsverbrauch.'],
 trail2:['Quellenkunde','Reise',15,8,'trail1','10 % weniger Wasserverbrauch.'],
 trail3:['Klimakunde','Reise',30,14,'trail2','Kein zusätzlicher Vorratsverbrauch bei extremem Klima.'],
 camp1:['Lagerkunde','Lager',5,4,null,'Kostenlose Rast bringt Sättigung auf mindestens 65.'],
 camp2:['Vorratskunde','Lager',15,8,'camp1','Kostenlose Rast füllt eine zusätzliche Flasche auf.'],
 camp3:['Herbergskunde','Lager',30,14,'camp2','Gasthaus kostet nur noch 8 Gold.'],
 trade1:['Marktkunde','Handel',5,4,null,'Regionale Einkäufe 5 % günstiger.'],
 trade2:['Gildenhandel','Handel',15,8,'trade1','Regionale Einkäufe weitere 5 % günstiger.'],
 trade3:['Werkbund','Handel',30,14,'trade2','Erkundungsessenz liefert eine zusätzliche Essenz.']
}

// Guaranteed, one-time virtual exploration rewards; no daily resets or real-life prerequisites.
const collected=(s,id)=>s.wilds?.collected?.includes(id)===true
const sites=(s,id)=>s.journey?.[id]?.sites?.length===2
export const discoveryContracts={
 green_trail:['Elara · Die ersten Spuren','Finde Mondkraut und die verborgene Truhe am Ostweg.',s=>collected(s,'herb')&&collected(s,'chest'),20,5,{coins:12,herb:1,wood:2}],
 sylvar_path:['Nova · Sylvars Erinnerung','Befreie Sylvar am Ostweg.',s=>s.wilds?.fragment===true,25,5,{essence:3,ore:2}],
 coast_chart:['Nami · Karte der Gezeiten','Entdecke beide Wegzeichen an der Silver Coast.',s=>sites(s,'coast'),35,8,{silver:1,salt:2,coins:20}],
 peak_chart:['Iven · Karte der Windfahnen','Entdecke beide Wegzeichen in Stormpeak.',s=>sites(s,'peak'),40,10,{storm:1,cloudfiber:2,essence:5}],
 eldoria_chart:['Maelis · Die offenen Wege','Entdecke beide Wegzeichen in Eldoria.',s=>sites(s,'eldoria'),45,12,{prismdust:2,relicdust:1,essence:6}],
 star_chart:['Atlas · Hinter dem Horizont','Schließe eine virtuelle Expedition ab.',s=>(s.grand?.completed??0)>0,50,15,{star:1,stardust:1,essence:8}],
}
