// Stable data-only registry. Existing IDs and campaign bosses remain in battle.js.
// A habitat is the biome ID returned by WORLD, not a display name.
const entry=(name,element,level,hp,damage,tint,model,habitats,behavior,pattern,ability,effect,perk,multiplier,form,exploration,story,place,extra={})=>({
  name,element,level,hp,damage,tint,model,habitats,behavior,pattern,ability,effect,perk,multiplier,form,exploration,story,place,
  range:extra.range??5,pace:extra.pace??2.6,reach:extra.reach??8,h:extra.h??1.1,
  observe:extra.observe??3,affinity:extra.affinity??[1,1],...extra
})
export const creatureCatalog={
  mossbell:entry('Moosglocke','Blatt',2,68,10,0x93f4b1,'bell',['emerald','plains','redwood','blossom'],'curious','pulse','Wurzelatem','renew','run',1.09,'Hainlaterne','calm','Eine wandernde Glocke aus Moos, die auf leise Schritte antwortet.','Emerald Highlands · Golden Plains · Copperwood · Petalvale',{h:.85,range:4,affinity:[1.35,1]}),
  briarfox:entry('Dornfuchs','Blatt',4,90,13,0x9fe879,'fox',['shadow','emerald','redwood','autumn'],'skittish','fan','Rankenschritt','stamina','run',1.15,'Heckenflamme','scout','Seine beiden Blattschweife zeichnen grüne Pfade in die Dämmerung.','Shadowwood · Emerald Highlands · Copperwood · Ember Grove',{pace:3.6,h:.94,affinity:[1.4,1]}),
  prismback:entry('Prismrücken','Kristall',5,142,15,0x8feaff,'prism',['crystal','ruins','karst','glacier'],'sentinel','ring','Prismenmantel','ward','jump',1.1,'Spektralpanzer','calm','Sein gläserner Rücken fängt jeden Lichtstrahl in einer anderen Farbe.','Crystal Valley · Eternal Ruins · Ivory Karst · Glass Glacier',{pace:1.75,h:.75,range:4.5,affinity:[.85,1.1],guard:.72}),
  rimeveil:entry('Reifschleier','Eis',5,82,12,0xc0eeff,'moth',['frost','glacier','peak'],'skittish','scatter','Reifatem','focus','jump',1.18,'Aurorafalter','scout','Seine Flügel malen flüchtige Eisblumen, die nur im Morgenlicht zu sehen sind.','Frostlands · Glass Glacier · Stormpeak',{h:1.6,range:6.4,affinity:[.65,1.15]}),
  cinderhorn:entry('Aschenhorn','Feuer',7,138,17,0xff945d,'ram',['sun','dragon','basalt','autumn'],'territorial','pulse','Glutmantel','power','run',1.12,'Sonnenwidder','calm','Zwischen seinen Spiralen glimmt das Licht eines erloschenen Berges.','Sunreach · Dragon Isles · Obsidian Reach · Ember Grove',{range:4.4,h:1.25,pace:3.2,affinity:[1.45,.9]}),
  sandskein:entry('Dünenband','Wind',6,100,14,0xffce88,'serpent',['sun','plains','dunes','steppe'],'orbit','fan','Sandtanz','haste','run',1.19,'Goldwirbel','scout','Es gleitet in weiten Schleifen über den Sand und sammelt wandernde Geräusche.','Sunreach · Golden Plains · Amber Dunes · Windsteppe',{h:.66,range:5.7,pace:3.25,affinity:[1,1.05]}),
  echocoil:entry('Echospirale','Stein',6,158,15,0xd7b9ff,'snail',['ruins','basalt','karst'],'sentinel','ring','Echokammer','shield','run',1.08,'Resonanzgewölbe','calm','In den Windungen seines Gehäuses hallen die Töne vergessener Hallen.','Eternal Ruins · Obsidian Reach · Ivory Karst',{h:.72,pace:1.55,range:4.7,guard:.62,affinity:[.9,1]}),
  tideglow:entry('Flutlaterne','Wasser',6,104,14,0x61e8da,'lantern',['crystal','astral','coast','marsh'],'curious','scatter','Quelllicht','mana','jump',1.16,'Gezeitenstern','scout','Sie schwebt wie eine Laterne über stillen Quellen und zeigt verlorene Wege.','Crystal Valley · Astral Realm · Silver Coast · Mistfen',{h:1.5,range:6.5,affinity:[.75,1.25]}),
  moonpelt:entry('Mondluchs','Mond',7,125,17,0xb8a5ff,'lynx',['moon','shadow','lavender'],'skittish','fan','Mondspur','echo','run',1.17,'Silberpfote','scout','Sein Gesicht trägt ein Sternbild; nur ruhige Reisende sehen die ganze Karte.','Moonlight Forest · Shadowwood · Violet Heath',{h:1.08,pace:3.5,affinity:[1,1.05]}),
  stormfin:entry('Sturmflosse','Wind',9,150,18,0x9eafff,'kite',['frost','dragon','peak','steppe'],'orbit','scatter','Sturmsegel','haste','jump',1.23,'Donnersegel','scout','Sie spannt vier Segel aus Wolkenstoff und trägt funkelnde Strömungen zwischen den Gipfeln.','Frostlands · Dragon Isles · Stormpeak · Windsteppe',{h:1.7,range:7.2,pace:3.2,affinity:[1.1,1]}),
  starbloom:entry('Sternblüte','Licht',10,136,18,0xf6baff,'jelly',['astral','lavender','blossom'],'curious','ring','Sternensaat','focus','jump',1.21,'Kosmosblüte','calm','Ihre Blütenblätter öffnen sich zu einer kleinen, schwebenden Sternwarte.','Astral Realm · Violet Heath · Petalvale',{h:1.55,range:6.7,affinity:[.8,1.2]}),
  reedshield:entry('Schilfschild','Blatt',3,110,12,0x8ad3a2,'turtle',['green','plains','marsh','coast'],'sentinel','pulse','Schilfsegen','renew','run',1.1,'Inselgarten','calm','Auf seinem Rücken wachsen kleine Schilfinseln, in denen Lichtpunkte ruhen.','Greenhaven · Golden Plains · Mistfen · Silver Coast',{h:.67,pace:1.8,range:4,guard:.74,affinity:[1.35,1]}),
  seedhog:entry('Saatigel','Blatt',1,54,9,0xc0ef73,'hedgehog',['green','emerald','plains','blossom'],'curious','pulse','Keimkraft','renew','run',1.08,'Wanderwiese','calm','Im Herbst vergräbt er ganze Wiesen. Im Frühling zeigt eine Spur aus gelben Blüten, wo er geschlafen hat.','Greenhaven · Emerald Highlands · Golden Plains · Petalvale',{h:.53,pace:2.1,range:3.6,affinity:[1.28,1]}),
  budtapir:entry('Traumtapir','Mond',3,92,11,0xf5a0ca,'tapir',['green','shadow','blossom','lavender'],'curious','scatter','Blütentraum','focus','jump',1.13,'Traumgarten','calm','Mit seinem Rüssel sammelt er den Duft der letzten Blüten. Beim Einschlafen flüstert er ihre Namen.','Greenhaven · Shadowwood · Petalvale · Violet Heath',{h:.79,range:5.8,pace:2.3,affinity:[1,1.08]}),
  copperboar:entry('Kupferkeiler','Stein',4,118,14,0xffad5e,'boar',['redwood','autumn','emerald'],'territorial','pulse','Kupferschwarte','shield','run',1.12,'Erzrücken','calm','Seine Hauer klingen wie kleine Glocken, wenn er unter den Wurzeln der Kupferbäume nach Erz gräbt.','Copperwood · Ember Grove · Emerald Highlands',{h:.9,range:4,pace:3,guard:.86,affinity:[.94,1.15]}),
  foamnewt:entry('Gischtmolch','Wasser',4,86,12,0x71fff1,'newt',['coast','marsh','crystal'],'curious','fan','Brandungsquell','heal','jump',1.15,'Korallensaum','calm','Bei Ebbe trägt er in seinen Kiemen winzige Wellen von einem Gezeitentümpel zum nächsten.','Silver Coast · Mistfen · Crystal Valley',{h:.45,range:5.2,pace:2.65,affinity:[.74,1.19]}),
  sailbeak:entry('Segelschnabel','Wind',5,94,13,0xffb375,'wader',['coast','marsh','steppe'],'skittish','scatter','Segelwind','haste','run',1.16,'Morgenrot','scout','Bleibt er im Schilf stehen, fängt seine Haube den Wind. Fischer lesen daran das Wetter für die Überfahrt ab.','Silver Coast · Mistfen · Windsteppe',{h:1.04,range:6.1,pace:3.4,affinity:[1.1,1]}),
  sunscarab:entry('Sonnenkäfer','Licht',6,132,14,0xffd566,'scarab',['sun','dunes','ruins','basalt'],'sentinel','ring','Sonnenschild','ward','run',1.1,'Sonnenbogen','calm','Er schiebt eine helle Perle über den Sand. Sobald die Sonne sinkt, wirft die Perle ihren eigenen Schatten.','Sunreach · Amber Dunes · Eternal Ruins · Obsidian Reach',{h:.57,range:4.7,pace:1.9,guard:.8,affinity:[.87,1.12]}),
  frostyak:entry('Firnyak','Eis',7,162,16,0x96edff,'yak',['peak','frost','glacier'],'sentinel','pulse','Firnatem','stamina','run',1.13,'Gletscherkrone','calm','Nach einem Schneesturm stehen die Kleinsten der Herde windgeschützt zwischen seinen langen Fellsträhnen.','Stormpeak · Frostlands · Glass Glacier',{h:1.02,range:4.1,pace:2.15,guard:.85,affinity:[.65,1.22]}),
  windhoof:entry('Windgazelle','Wind',6,105,14,0xb0f9d1,'gazelle',['steppe','karst','peak','dunes'],'skittish','fan','Weitsprung','stamina','jump',1.21,'Himmelsläuferin','scout','Bevor sie einen Pass überquert, dreht sie den Kopf, bis ihre Hörner mit dem Wind im Einklang singen.','Windsteppe · Ivory Karst · Stormpeak · Amber Dunes',{h:1.03,range:5.6,pace:3.8,affinity:[1.1,.98]}),
  emberpang:entry('Glutschupper','Feuer',8,148,18,0xff8553,'pangolin',['dragon','basalt','sun'],'territorial','ring','Glutkern','power','run',1.14,'Lavakamm','calm','Zwischen seinen Schuppen glüht noch die Wärme des Sommers. In kalten Nächten wickelt er sich in seinen Schwanz.','Dragon Isles · Obsidian Reach · Sunreach',{h:.67,range:4.9,pace:2.45,affinity:[1.4,.84]}),
  nightfan:entry('Mondpfau','Mond',9,140,17,0x8febff,'peacock',['astral','moon','lavender','shadow'],'orbit','scatter','Nachtecho','echo','jump',1.19,'Sternenrad','scout','Sein Rad zeigt den Mond in allen Phasen zugleich. Wo eine Feder ausfällt, fehlt am Himmel für eine Nacht ein Stern.','Astral Realm · Moonlight Forest · Violet Heath · Shadowwood',{h:.75,range:6.5,pace:3,affinity:[1,1.12]}),
  amberwarden:entry('Bernsteinwacht','Stein',8,300,18,0xffbc69,'ram',['ruins','sun','basalt','karst'],'territorial','pulse',null,null,null,1,null,null,'Ein freier Wächter, dessen goldene Runen in drei Takten aufleuchten.','Sunreach · Eternal Ruins · Obsidian Reach · Ivory Karst',{h:1.5,range:5.2,pace:2.6,bossTier:'mini',phases:['pulse','fan','ring'],guard:.8,affinity:[1,1]}),
  rimeoracle:entry('Reiforakel','Eis',9,330,19,0xa6ebff,'moth',['frost','moon','glacier','peak'],'orbit','scatter',null,null,null,1,null,null,'Seine Frostkreise folgen dem Rhythmus der Nordlichter.','Frostlands · Moonlight Forest · Glass Glacier · Stormpeak',{h:2,range:6.8,bossTier:'mini',phases:['scatter','ring','fan'],affinity:[.7,1.18]}),
  astralregent:entry('Astraion · Sternenregent','Licht',13,560,22,0xf6c0ff,'jelly',['astral','dragon'],'sentinel','ring',null,null,null,1,null,null,'Ein freier Sternenhüter, der drei unterschiedliche Konstellationen prüft.','Astral Realm · Dragon Isles',{h:2.25,range:7,pace:2.45,bossTier:'major',phases:['ring','scatter','fan'],guard:.82,affinity:[.85,1.2]})
}
export const newPactIds=Object.keys(creatureCatalog).filter(id=>!creatureCatalog[id].bossTier)
export const optionalBossIds=Object.keys(creatureCatalog).filter(id=>creatureCatalog[id].bossTier)
export const habitatPool=(biome,{bosses=false}={})=>(bosses?optionalBossIds:newPactIds).filter(id=>creatureCatalog[id].habitats.includes(biome))
const hash=(x,z,seed,salt)=>{
  let n=Math.imul(Math.round(x*16),0x1f123bb5)^Math.imul(Math.round(z*16),0x5491333)^Math.imul(seed|0,31)^salt
  n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b)
  return ((n^(n>>>16))>>>0)/4294967296
}
// Legacy streamed slots only; no extra enemies or changes to coordinates.
// Explicit new IDs, story encounters and authored slots are never replaced.
export function habitatVariant(type,biome,x,z,seed=86603){
  if(!['hare','owl','ray','crab','drake','wisp','slime','golem'].includes(type))return type
  if(!Number.isFinite(x)||!Number.isFinite(z))return type
  const p=habitatPool(biome),bosses=habitatPool(biome,{bosses:true})
  const roll=hash(x,z,seed,0x532ab)
  if(bosses.length&&roll<.055)return bosses[Math.floor(hash(x,z,seed,0x721eb)*bosses.length)]
  if(!p.length||roll>.74)return type
  return p[Math.floor(hash(x,z,seed,0x134cd)*p.length)]
}
export function creaturePattern(id,phase,turn){
  const k=creatureCatalog[id]
  if(!k)return null
  const mode=k.phases?.[Math.max(0,Math.min(2,phase-1))]??k.pattern
  const p={
    pulse:{radius:4.2,inner:0,ranged:false,offsets:[0],duration:1.24,warning:'Resonanzwelle · Aus dem Kreis!'},
    ring:{radius:6.1,inner:2.5,ranged:false,offsets:[0],duration:1.56,warning:'Runenring · Mitte oder außen!'},
    fan:{radius:1.65,inner:0,ranged:true,offsets:[-1,0,1],duration:1.28,warning:'Runenfächer · Zwischenräume nutzen!'},
    scatter:{radius:1.7,inner:0,ranged:true,offsets:[-1,0,1],duration:1.48,warning:'Sternenfelder · Kreise verlassen!'}
  }[mode]
  if(k.bossTier&&phase===3&&mode!=='ring')p.offsets=[-2,-1,0,1,2]
  return {...p,mode,angle:mode==='scatter'?Math.PI/2*(turn%2):0,duration:Math.max(1,p.duration-(phase-1)*.09)}
}
export function fieldObservation(k,bond){
  const scout=bond?.exploration==='scout',calm=bond?.exploration==='calm'
  return {range:scout?11:8,seconds:Math.max(1.5,k.observe-(calm?.85:0))}
}
