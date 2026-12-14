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
