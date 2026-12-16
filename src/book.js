import {activeBond} from './battle.js'
import {chapterHubAt,biomeAt,gateNeeds} from './wilds.js'
import {progress} from './archive.js'
import {equipment} from './reality.js'
import {chapters,regionName} from './journey.js'

const pages=[
 ['grand','Meine Reise','Welt','Abenteuerpfad und Etappen'],
 ['continent','Kontinent','Welt','Fußwege und eigene Ziele'],
 ['skyways','Fernfeuer','Welt','Acht ferne Reiseportale'],
 ['fieldLeague','Wilde Liga','Welt','Vier Reisende und ihre Teams'],
 ['trials','Sternenstraße','Welt','Prüfungen und Sternentruhen'],
 ['atlas','Weltatlas','Welt','Karte und Schnellreise'],
 ['campaign','Hauptgeschichte','Welt','Mission und nächste Ziele'],
 ['reality','Real-Life-Abenteuer','Alltag','Mein Leben und Erlebnisse'],
 ['daily','Dauerquests','Alltag','Aktivität eintragen'],
 ['epic','Challenges','Alltag','Große Abenteuer in Etappen'],
 ['supplies','Inventar','Sammlung','Vorräte und Materialien'],
 ['gear','Ausrüstung','Sammlung','Klasse und Sets'],
 ['fauna','Bestiarium','Sammlung','Aetherlings entdecken'],
 ['companions','Begleiter','Sammlung','Bindungen und Fähigkeiten'],
 ['artifacts','Artefaktarchiv','Sammlung','Fragmente zusammensetzen'],
 ['bossarchive','Bossarchiv','Sammlung','Hüter und Belohnungen'],
 ['forge','Schmiede','Sammlung','Rezepte und Herstellung'],
 ['vault','Schatzsammlung','Sammlung','Schatzkammer und Truhen'],
 ['expeditions','Expeditionen','Welt','Reisen nach der Kampagne'],
 ['settings','Einstellungen','System','Ton, Grafik und Sicherungen'],
 ['profile','Charakter','System','Aussehen und Name'],
 ['skills','Talente','Sammlung','Punkte vergeben'],
 ['regions','Regionen','Welt','Reiseziele freischalten'],
 ['camp','Lager','Welt','Rasten und versorgen'],
 ['market','Markt','Welt','Waren und Handel'],
 ['travellers','Reisegruppe','Welt','Begegnungen und Aufträge'],
 ['guilds','Gilden','Welt','Gildenfortschritt'],
 ['quests','Quests','Alltag','Auftragsliste'],
 ['generator','Abenteuer finden','Alltag','Ideen nach Interesse'],
 ['week','Wochenplan','Alltag','Termine und Kalender'],
 ['book','Erinnerungen','Alltag','Tagebuch und Projekte','journal'],
 ['photo','Foto','System','Welt aufnehmen']
]
const $=id=>document.getElementById(id)
let liveRegion=''
const region=s=>s.zone==='green'&&liveRegion||regionName(s.zone)
const wallet=s=>`<span title="Gold">● ${s.coins}</span><span title="Life Essence">◆ ${s.rpg.essence}</span><span title="Schatzpunkte">✦ ${s.rpg.treasure}</span>`
const pet=s=>s.rpg.petNames[s.rpg.pet]||equipment[s.rpg.pet]?.[1]
export function bookPage(page,arg,api){
 const {s,esc,nav,panel,row,card}=api,r=s.rpg
 if(page==='bossarchive'){
  const bosses=[
   ['Sylvar','Ostweg · Greenhaven',s.wilds?.fragment,'Artefaktfragment'],
   ['Elyr','Waldtempel',s.boss,'Sternenherz'],
   ...chapters.map(c=>[c.boss,c.hall,s.journey[c.id].won,c.item])
  ]
  panel('Bossarchiv',bosses.map(([name,place,won,reward])=>card(`<small>${place}</small><h2>${name}</h2><p>${won?'✓ Besiegt':'Offen'} · ${reward}</p>`,won?'accent':'')).join('')+nav('Zur Karte','atlas'))
  return true
 }
 if(!['menu','adventureMenu','book'].includes(page)||page==='book'&&arg)return false
 const p=progress(s.xp)
 const active=s.active.filter(k=>typeof k==='string'&&!k.startsWith('story')).map(k=>api.find?.(k)).filter(Boolean)
 const gear=['weapon','armor','charm','rune'].map(k=>equipment[r[k]]).filter(Boolean)
 const target=$('objective')?.lastChild?.textContent||'Sprich mit Elara'
 const next=!s.wilds.open?'Crystal Valley · '+(gateNeeds(s).join(' + ')||'Barriere öffnen')
 :!s.boss?'Silver Coast · Besiege Elyr':!s.journey.coast.won?'Stormpeak · Besiege Nerida':!s.journey.peak.won?'Eldoria · Besiege Auron':!s.journey.eldoria.won?'Spiegelarchiv · Besiege Orvyn':s.trials.won.includes('astra')?'Alle vier Lichter entzündet':'Sternenstraße · Finde die vier Lichter'
 const challenges=Object.entries(r.epics).filter(([id,a])=>!s.receipts['epic-'+id]&&Array.isArray(a)&&a.some(Boolean))
 const summary=(key,label,value)=>nav(`<span>${label}</span>${esc(value)}`,key,null,'folioLine')
 panel('Abenteuerbuch',`<main id="folio">
 <section class="travel">
 <div class="crest">✦ &nbsp; ${esc(region(s))} &nbsp; ✦</div>
 <h2>${esc(s.name)} · Stufe ${p.level}</h2>
 <progress max="100" value="${p.percent}" aria-label="Stufenfortschritt"></progress>
 <small>${s.xp} XP gesamt · ${p.remaining?p.remaining+' XP bis zum Aufstieg':'Höchststufe'}</small>
 <div class="purse">${wallet(s)}</div>
 ${summary('campaign','Hauptziel',target)}
 ${summary('regions','Nächste Freischaltung',next)}
 ${summary('quests','Aktive reale Quests',active.map(q=>q.title).join(' · ')||'Quest auswählen')}
 ${summary('epic','Challenges',challenges.length?challenges.map(([i,a])=>'Nr. '+(+i+1)+' · '+a.filter(Boolean).length+'/3').join(' / '):'Challenge wählen')}
 ${summary('companions','Begleiter',pet(s)||'Begleiter entdecken')}
 <details><summary>Ausrüstung · ${gear.map(o=>esc(o[1])).join(' · ')}</summary>
 ${gear.map(o=>'<p><b>'+esc(o[1])+'</b> · '+esc(o[2])+'</p>').join('')}</details>
 ${row(nav('+ Aktivität','daily',null,''),nav('Schatzkammer','vault'))}
 </section>
 <section class="contents"><h3>Kapitel</h3>
 <div class="bookTools"><input id="lookup" type="search" aria-label="Kapitel suchen" placeholder="Suchen …"><select aria-label="Kapitel filtern" id="kind"><option value="">Alle</option><option>Welt</option><option>Alltag</option><option>Sammlung</option><option>System</option></select><select id="sortBook" aria-label="Sortierung"><option>Nr.</option><option>A–Z</option></select></div>
 <div id="chapters">${pages.map(([key,title,kind,desc,id],i)=>nav('<span>'+title+'</span><small>'+desc+'</small>',key,id,'leafLink')).join('')}</div>
 <p hidden id="noPage">Kein Kapitel gefunden.</p>
 <details><summary>Steuerung</summary><p>WASD zum Laufen, Umschalt zum Sprinten, F zur Interaktion und Leertaste zum Springen. Ziehen oder Q/E dreht die Kamera. 1–4 löst Fähigkeiten aus. H öffnet das Buch, M die Karte, L die Dauerquests. Auf dem Touchscreen helfen dir der Stick links und die Tasten rechts.</p></details>
 </section></main>`)
 const buttons=[...$('chapters').children]
 buttons.forEach((b,i)=>{
  b.dataset.n=String(i+1).padStart(2,'0')
  b.setAttribute('aria-label',pages[i][1])
 })
 function filter(){
  const q=$('lookup').value.trim().toLocaleLowerCase('de')
  const list=buttons.map((button,i)=>({button,i}))
  if($('sortBook').selectedIndex)list.sort((a,b)=>pages[a.i][1].localeCompare(pages[b.i][1],'de'))
  for(const {button,i} of list){
   button.hidden=!!($('kind').value&&pages[i][2]!==$('kind').value)||!button.textContent.toLocaleLowerCase('de').includes(q)
   $('chapters').append(button)
  }
  $('noPage').hidden=buttons.some(b=>!b.hidden)
 }
 $('lookup').oninput=$('kind').onchange=$('sortBook').onchange=filter
 return true
}

export function updateBookHUD(s,portrait,v,pos){
 if(v){
  const mana=$('mana')
  if(!mana)return
  if(pos&&s.zone==='green'){
   const name=chapterHubAt(pos.x,pos.z)?.name??biomeAt(pos.x,pos.z,s.wilds.seed).name
   if(liveRegion!==name||$('radar')?.querySelector('span')?.textContent!==name){
    liveRegion=name
    const badge=document.querySelector("#radar span")
    if(badge)badge.textContent=name
    $('objective').dataset.place=[name,s.time,s.weather].join(' · ')
   }
  }
  const amounts=[v.hp,v.mana??100,v.stamina].map(Math.ceil).join(' · ')
  if($('values').textContent!==amounts)$('values').textContent=amounts
  mana.style.width=(v.mana??100)*100/(v.maxMana||100)+'%'
  const a=s.survival
  if(a){
   const text=!a.food||!a.water?'⚠ Leerer Vorrat · Rasten':`Satt ${Math.round(a.food)}%  H₂O ${Math.round(a.water)}%   ${Math.round(a.temperature)} °C`
   if($('survival').textContent!==text)$('survival').textContent=text
  }
  return
 }
 const stats=$('vitals')
 if(!stats)return
 const p=progress(s.xp)
 stats.querySelector('button').insertAdjacentHTML('afterbegin','<i class="face">'+(portrait||'')+'</i>')
 stats.insertAdjacentHTML('beforeend',`<div class="levelXP" style="width:${p.percent}%"></div><small id="values" title="Leben · Mana · Ausdauer"></small><button id="survival" title="Sättigung · Wasser · Temperatur" data-nav="camp"></button>`)
 $('health').insertAdjacentHTML('afterend','<div id="mana"></div>')
 $('objective').dataset.place=[region(s),s.time,s.weather].join('  ·  ')
 $('realmUI').insertAdjacentHTML('beforeend','<button id="wallet" class="purse" data-nav="supplies" aria-label="Gold, Life Essence und Schatzpunkte · Inventar">'+wallet(s)+'</button>')
 const links=[['menu','Buch','Abenteuerbuch (H)'],['reality','Mein Leben','Reale Abenteuer'],['supplies','Inventar','Verbrauchsgegenstände'],['companions','Begleiter','Begleiterfähigkeit']]
 const bond=activeBond(s)
 if(bond)links[3]=['companions',bond.ability,bond.ability+' · Jeder dritte Treffer']
 const icons=[...$('quick').querySelectorAll('svg')]
 $('quick').innerHTML=links.map(([key,label,title],i)=>'<button data-nav="'+key+'" title="'+title+'">'+(icons[[1,0,2,3][i]]?.outerHTML||'')+label+'</button>').join('')
}
