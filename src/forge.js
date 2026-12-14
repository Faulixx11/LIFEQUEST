import {familyItems,familyBlueprints,familySets,milestoneItems} from './rpg-content.js'
// All choices are deterministic. Old save files only need the original owned array.
export const additions = {
  ...familyItems, ...milestoneItems,
  thorn:['weapon','Wurzelzepter','Trägt das erste Blatt des Frühlings.','Schmiede',{vitality:17,power:3}],
  prism:['weapon','Spiegellinse','Ein geschliffener Kristall lenkt Sternenlicht.','Schmiede',{magicBonus:7,speed:5}],
  tempest:['armor','Windweste','Ihre Schließen summen in der Brise.','Schmiede',{speed:10,vitality:8}],
  lattice:['armor','Kristallmantel','Ein Netz aus feinen Quarzfasern.','Schmiede',{magicBonus:5,vitality:13}],
  halo:['armor','Himmelsrobe','Über den Wolken gewoben.','Schmiede',{armorBonus:3,magicBonus:3}],
  pearl:['charm','Gezeitenperle','Im Inneren rauscht das Meer.','Nerida · Silver Coast',{magicBonus:8,vitality:15}],
  galeheart:['charm','Sturmherz','Das Echo des höchsten Gipfels.','Auron · Stormpeak',{power:9,speed:10}],
  mirrorcompass:['charm','Spiegelkompass','Maelis und Orvyn bewahren darin die Karte der offenen Wege.','Spiegelarchiv · Eldoria',{magicBonus:6,speed:8,vitality:12}],
  aurora:['rune','Morgenlicht','Jeder dritte Sternenfunke schenkt bei Zielkontakt 4 Leben.','Schmiede',{vitality:5}],
  pulse:['rune','Pulsschlag','Die Schutzwelle lädt zusätzlich 25 Ausdauer auf.','Schmiede',{magicBonus:2}],
  gale:['rune','Windspirale','Ausweichen verkürzt die Frostpause um eine Sekunde.','Schmiede',{speed:4}]
}

export const blueprints = {
  ...familyBlueprints,
  oak:[8,{ore:2,thread:1}], moon:[12,{crystal:3,thread:2}], flame:[14,{ore:4,herb:2}],
  sun:[15,{ore:4,thread:2}], frost:[15,{crystal:4,herb:2}], storm:[15,{thread:4,crystal:2}],
  fox:[12,{herb:3,ore:1}], moth:[12,{thread:3,herb:1}], wisp:[12,{crystal:3,herb:1}],
  thorn:[10,{herb:2,ore:1}], prism:[10,{crystal:2,thread:1}],
  tempest:[14,{thread:4,ore:2}], lattice:[14,{thread:2,crystal:4}], halo:[20,{ore:4,crystal:3,thread:3}],
  aurora:[8,{herb:2,thread:1}], pulse:[8,{ore:2,thread:1}], gale:[8,{crystal:2,thread:1}]
}

export const sets = [
  ...familySets,
  ['Hüter des Waldes',['oak','thorn'],{vitality:12}],
  ['Sturmreiter',['storm','tempest'],{speed:6,power:2}],
  ['Frostwacht',['moon','frost'],{armorBonus:1,magicBonus:3}],
  ['Kristallgelehrte',['prism','lattice'],{magicBonus:5}],
  ['Drachenhüter',['sun','flame'],{power:4}],
  ['Astralreisende',['halo','nova'],{speed:6,magicBonus:3}],
  ['Himmelshüter',['halo','galeheart'],{armorBonus:1,vitality:9}]
]

export const activeSets = r => sets.filter(([,pieces]) =>
  pieces.every(id=>[r.weapon,r.armor,r.charm].includes(id)))

export function quote(r,id) {
  if (!Object.hasOwn(blueprints,id) || r.owned.includes(id)) return null
  const [price, materials] = blueprints[id]
  const cost = Math.max(1,price - (r.skills.includes('craft') ? 2 : 0) - (r.class==='Artificer' ? 2 : 0))
  const count=k=>Number.isSafeInteger(r.materials[k])&&r.materials[k]>=0?r.materials[k]:0
  const missing = Object.entries(materials).filter(([k,n])=>count(k)<n)
    .map(([k,n])=>[k,n-count(k)])
  return {cost,materials,missing,ready:missing.length===0 && Number.isSafeInteger(r.essence) && cost<=r.essence}
}

export function craft(r,id) {
  const plan=quote(r,id)
  if (!plan?.ready) return false
  const materials={...r.materials}
  for (const [k,n] of Object.entries(plan.materials)) {
    if (!Number.isSafeInteger(materials[k]) || materials[k]<n) return false
    materials[k]-=n
  }
  Object.assign(r,{materials,essence:r.essence-plan.cost,owned:[...r.owned,id]})
  return true
}

export function claim(r,idx,entry,id) {
  if (!entry || !Number.isSafeInteger(idx) || idx<0 || !Number.isSafeInteger(r.treasure) || !entry[3].includes(id) || r.opened[idx] || r.treasure<entry[0]) return false
  if (id.startsWith('+')) {
    const key=id.slice(1), n=r.materials[key]
    if (!Object.hasOwn(r.materials,key)||!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(n+3)) return false
    r.materials[key]=n+3
  }
  else if (r.owned.includes(id)) {
    if (!Number.isSafeInteger(r.essence)||r.essence<0||!Number.isSafeInteger(r.essence+15)) return false
    r.essence+=15
    r.exchanged={...r.exchanged,[idx]:true}
  } else r.owned.push(id)
  r.opened[idx]=id
  return true
}

export const signatures = {
  Guardian:['Schildlauf','Beim Ausweichen entsteht ein kurzer Schutzschild.',0xffd988],
  Spellblade:['Funkenkreis','Der dritte Sternenfunke sendet einen Lichtkreis aus.',0xff9f64],
  Elementalist:['Gletscher','Frost breitet sich über acht statt sechs Meter aus.',0x94dfff],
  Ranger:['Fernglas','Deine Sternenfunken finden Ziele bis 16 Meter.',0xacffaf],
  Mystic:['Zeitsprung','Die Schutzwelle macht Frost sofort wieder bereit.',0xdabaff],
  Artificer:['Umwandler','Jeder dritte gezielte Funke lädt 15 Ausdauer.',0xffbc66],
  Explorer:['Freier Schritt','Ausweichen kostet nur 9 Ausdauer.',0x99ffdc],
  Summoner:['Gefährtenecho','Mit Gefährten springt jeder dritte Funke auf ein zweites Ziel.',0xff9fe0],
  Druid:['Lebensquell','Frost heilt dich um 4 Leben je getroffenem Geist, maximal 12.',0x8bef83],
  'Rune Knight':['Runenkreis','Deine Schutzwelle friert nahe Geister ein.',0xb3b4ff]
}

export const mastery = {
  Guardian:'Schildlauf schützt 1,4 Sekunden.',
  Spellblade:'Der Funkenkreis reicht fünf Meter weit.',
  Elementalist:'Die Frostwelle kostet nur 12 Ausdauer.',
  Ranger:'Jeder dritte gezielte Funke verkürzt die Frostpause um eine Sekunde.',
  Mystic:'Die Schutzwelle lädt zusätzlich 20 Ausdauer.',
  Artificer:'Jeder dritte gezielte Funke verkürzt die Pause der Schutzwelle um eine Sekunde.',
  Explorer:'Ausweichen lädt 25 % schneller nach, auch mit Windschritt.',
  Summoner:'Das Echo erreicht einen zweiten Geist in bis zu acht Metern Entfernung.',
  Druid:'Frost heilt bis zu 18 Leben, sechs je Geist.',
  'Rune Knight':'Der Runenkreis erreicht Geister in vier Metern Entfernung.'
}
