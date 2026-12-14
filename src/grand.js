import {currentPlace} from './continent.js'
import {initSurveys,surveyPage} from './field-surveys.js'
import { chapterAt, chapters, regionName } from './journey.js'

// The path reads the original quest flags so imported saves keep every unlock.
export function pathFor(s) {
  const { wilds: w, rpg: r } = s
  const path = [{
    title: 'I · Der Riss', region: 'Greenhaven', done: s.boss,
    reward: 'Elyrs Krone · Passage zur Silver Coast',
    stages: [
      [s.met, 'Sprich am südlichen Weg mit Elara.'],
      [r.key, 'Waldschlüssel · Sylvar und drei Schreine, alternativ 3 Erlebnisse mit kreativem Funken oder 5 beliebige (' + r.experiences + ' erlebt).'],
      [w.fragment, 'Folge dem Ostweg und befreie Sylvar für das Kristallfragment.'],
      [w.open, 'Öffne die Barriere hinter Sylvar mit Schlüssel und Fragment.'],
      [s.seals.length === 3, 'Betritt den Waldtempel und wecke Blatt, Mond und Stern (' + s.seals.length + '/3).'],
      [s.boss, 'Befreie Elyr im Norden des Tempels.'],
    ],
  }]
  for (const c of chapters) {
    const j = s.journey[c.id]
    path.push({
      title: c.act + ' · ' + c.title, region: c.name, done: j.won,
      reward: c.item + (chapters[chapters.indexOf(c)+1] ? ' · Passage nach '+chapters[chapters.indexOf(c)+1].name : ' · Expeditionen'),
      stages: [
        [path.at(-1).done, 'Schließe „' + path.at(-1).title + '“ ab.'],
        [j.met, 'Sprich am südlichen Weg mit ' + c.npc + '.'],
        [j.key || j.sites.length === 2 || r.experiences >= c.threshold,
          c.landmarks.map(l => l[2]).join(' und ') + ' erkunden (' + j.sites.length + '/2) oder ' + c.threshold + ' Erlebnisse sammeln.'],
        [j.key, 'Betritt das Tor im Norden.'],
        [j.solved.length === 3, c.hall + ' · Löse die Siegel (' + j.solved.length + '/3).'],
        [j.won, 'Befreie ' + c.boss + '.'],
      ],
    })
  }
  return path
}

const party = [
  ['Elara', 'Reiseführerin', 'reality', 'Lebenspfad',
    'Früher ging ich allein. Was würdest du in unser erstes Tagebuch schreiben?',
    'Erlebe eine frei gewählte Aktivität.', s => s.rpg.experiences > 0,
    'Ich lese jetzt am Feuer aus unserem Tagebuch vor. Selbst Finn hört zu.'],
  ['Kael', 'Abenteurer', 'regions', 'Reisekarte',
    'Die Schiffsglocke meines Vaters liegt am Westufer. Hörst du sie noch?',
    'Finde die Schiffsglocke an der Silver Coast.', s => s.journey.coast.sites.includes(0),
    'Ich habe sie am Anleger aufgehängt. Jetzt finden die Boote auch im Nebel zurück.'],
  ['Lyra', 'Magieforscherin', 'grand', 'Abenteuerpfad',
    'Meine Tinte verblasst am Riss. Vielleicht lässt sie sich mit Waldlicht binden.',
    'Erwecke die drei Waldsiegel.', s => s.seals.length === 3,
    'Die Buchstaben leuchten jetzt im Dunkeln. Ich unterrichte die erste Nachtklasse.'],
  ['Thoren', 'Schmied', 'forge', 'Schmiede',
    'Ich lerne noch, wie man Sterne in Fäden einwebt. Probierst du meinen Entwurf?',
    'Schmiede eine Windweste oder einen Kristallmantel.', s => s.rpg.owned.some(x => ['tempest','lattice'].includes(x)),
    'Der Stoff hält! Morgen kommt meine erste Lieferung für die Wolkenlotsen.'],
  ['Atlas', 'Kartograf', 'regions', 'Reisekarte',
    'Auf meiner Karte zeigen zwei Windpfeile gegeneinander. Wo liegt der Fehler?',
    'Richte beide Windfahnen in Stormpeak aus.', s => s.journey.peak.sites.length === 2,
    'Beide stimmen. Wir haben einen Wirbel entdeckt! Die neue Karte dreht sich mit dem Wind.'],
  ['Nova', 'Artefaktforscherin', 'atlas', 'Weltatlas',
    'Im Osten soll ein Stein im Takt des Waldes schlagen. Ich möchte seinen Puls aufzeichnen.',
    'Erhalte Sylvars Fragment.', s => s.wilds.fragment,
    'Sein Rhythmus führt durch den Nebel. Ich baue jetzt Kompasse für die Reisenden.'],
  ['Finn', 'Rivale', 'expeditions', 'Expeditionen',
    'Wer findet zuerst beide Relikte auf einer Expedition? Ich nehme den linken Weg!',
    'Beende eine Expedition mit beiden Relikten.', s => s.grand.mastered > 0,
    'Du warst schneller. Beim nächsten Mal zeichne ich den Rückweg für uns beide.'],
  ['Arin', 'Kreaturenforscher', 'fauna', 'Bestiarium',
    'Ich kenne nur die Spuren im Lehm. Wem gehören sie?',
    'Sammle drei verschiedene Bestiariumseinträge.', s => s.bestiary.length >= 3,
    'Zum ersten Mal kann ich ihre Wanderwege vorhersagen. Das Feldbuch ist fertig!'],
]

const integer = (n, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= max
const cells = 25
export function initGrand(s) {
  const g = s.grand ??= { bonds: party.map(() => 0), completed: 0, mastered: 0, run: null }
  if (!Array.isArray(g.bonds) || g.bonds.length !== party.length || !g.bonds.every(x => integer(x, 2)) ||
    !integer(g.completed) || !integer(g.mastered, g.completed)) throw Error('Ungültige Reisegruppe')
  initSurveys(s)
  const r = g.run
  if (r !== null && (!r || !integer(r.seed, 0xffffffff) || !integer(r.at, 24) ||
    !integer(r.light, 6) || !integer(r.phase, 2) || !Array.isArray(r.seen) || r.seen[0] !== 20 ||
    !r.seen.every(i => integer(i, 24)) || new Set(r.seen).size !== r.seen.length ||
    r.seen.includes(4) || (r.phase && r.at !== 4))) throw Error('Ungültige Expedition')
  if(r!==null){
    const map=expedition(r.seed)
    if(r.seen.some((i,n)=>n>0&&!r.seen.slice(0,n).some(j=>adjacent(i,j)))||
       (!r.seen.includes(r.at)&&!r.seen.some(i=>adjacent(i,r.at)))||
       (r.at===4&&r.seen.filter(i=>map[i].kind==='seal').length!==3))throw Error('Ungültiger Expeditionsweg')
  }
}

const landscapes = [
  ['Frostlands','Eisluchs','❄','#346589'], ['Sunreach','Sandläufer','☀','#95552b'],
  ['Shadowwood','Nebelfalter','☾','#5a407c'], ['Dragon Isles','Glutdrache','♨','#9a4146'],
  ['Emerald Highlands','Felswidder','♣','#28756b'], ['Azure Archipelago','Wellenfuchs','≈','#286591'],
]
const elements = ['Glut', 'Blatt', 'Wasser']
const symbols = { start:'⌂', seal:'◆', relic:'★', well:'✚', foe:'✦', gate:'♜', puzzle:'?' }
export function expedition(seed) {
  let n = seed >>> 0
  const rand = limit => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return Math.floor(n / 4294967296 * limit)
  }
  const first = rand(landscapes.length)
  const second = (first + 1 + rand(landscapes.length - 1)) % landscapes.length
  const kinds = ['seal','seal','seal','relic','relic','well','well','well','well']
  while (kinds.length < cells - 2) kinds.push(rand(3) ? 'foe' : 'puzzle')
  return Array.from({length:cells}, (_,i) => ({
    kind: i === 20 ? 'start' : i === 4 ? 'gate' : kinds.splice(rand(kinds.length),1)[0],
    land: landscapes[Math.floor(i/5) + rand(2) >= 3 ? first : second],
    rune: rand(3), step: 1 + rand(2),
  }))
}
const adjacent = (i,j) => Math.abs(i%5-j%5) + Math.abs(Math.floor(i/5)-Math.floor(j/5)) === 1
export const unlocked = s => !!(s.boss && s.journey.coast.won && s.journey.peak.won)
export function startRun(s) {
  const g = s.grand
  if (!unlocked(s) || g.run) return false
  let seed = Math.imul(g.completed + 1, 0x9e3779b9) ^ s.wilds.seed
  seed = Math.imul(seed ^ (seed >>> 16), 0x85ebca6b) >>> 0
  g.run = {seed, seen:[20], at:20, phase:0, light:s.rpg.charm === 'galeheart' ? 6 : 5}
  return true
}
function inspect(r) {
  const map = expedition(r.seed), room = map[r.at]
  const count = kind => r.seen.filter(i => map[i].kind === kind).length
  const target = (room.rune + r.phase * room.step) % 3
  const puzzle = ['puzzle','relic'].includes(room.kind)
  return { map, room, seals:count('seal'), relics:count('relic'), target, puzzle,
    answer:puzzle ? (target + 2 * room.step) % 3 : (target + 2) % 3 }
}
export function act(s, move) {
  const g = s.grand, r = g.run
  if (!unlocked(s) || !r) return false
  if(move==='discard'){g.run=null;return 'discarded'}
  const { map, room, seals, relics, answer } = inspect(r)
  if (!r.light) {
    if (move !== 'retry') return false
    g.run = null
    return startRun(s)
  }
  if(move&&typeof move==='object'){
    const target=move.retreat
    if(r.seen.includes(r.at)||!integer(target,24)||!r.seen.includes(target)||!adjacent(target,r.at))return false
    r.at=target;r.phase=0;return 'retreat'
  }
  if (r.seen.includes(r.at)) {
    if (!integer(move,24) || !adjacent(move,r.at) || (move === 4 && seals < 3)) return false
    r.at = move
    if (!r.seen.includes(move) && map[move].kind === 'well') {
      r.seen.push(move)
      r.light = Math.min(6,r.light + 2)
    }
  } else {
    if (!integer(move,2)) return false
    if (move !== answer) {
      r.light--
      return 'miss'
    }
    if (room.kind === 'gate') {
      if (seals < 3) return false
      if (r.phase===2) {
        const changes=[[g,'completed',1],[g,'mastered',relics===2?1:0],[s,'xp',35],
          [s.rpg,'essence',8],[s.rpg,'treasure',10+relics*5]]
        if(changes.some(([o,k,n])=>!integer(o?.[k])||!integer(o[k]+n)))return false
        for(const [o,k,n] of changes)o[k]+=n
        g.run = null
        return 'win'
      }
      r.phase++
    } else r.seen.push(r.at)
  }
  return true
}

function constellation(path) {
  const count = path.filter(a => a.done).length
  const coordinates = Array.from({length:path.length+1},(_,i)=>[34+74*i,i%2?27:52])
  const width=68+74*path.length
  const points = a => a.map(pair=>pair.join(',')).join(' ')
  return `<svg style="width:100%;height:auto;max-height:110px" viewBox="0 0 ${width} 80" aria-hidden="true">
    <polyline points="${points(coordinates)}" stroke="#bea264" fill="none" stroke-width="3" stroke-dasharray="4 4"/>
    <polyline points="${points(coordinates.slice(0,count+1))}" stroke="#307260" fill="none" stroke-width="4"/>
    ${coordinates.map(([x,y],i)=>`<g transform="translate(${x} ${y})">
      ${i===count?'<circle r="23" fill="none" stroke="#be7a21" stroke-width="2"/>':''}
      <circle r="19" fill="${i<count?'#307260':i===count?'#ffcd57':'#d9dfd4'}"/>
      <text y="5" text-anchor="middle" fill="${i<count?'white':'#294a43'}">${['I','II','III','IV','V','VI','VII','VIII','IX','X'][i]??i+1}</text>
    </g>`).join('')}</svg>`
}

function board(api,arg) {
  const {s,btn,row,card,save,go,toast} = api
  const r = s.grand.run
  const {map, room, target, seals, relics, puzzle} = inspect(r)
  const free = r.seen.includes(r.at)
  const snapshot=[r.at,r.phase,r.light,r.seen.length]
  const same=()=>s.grand.run===r&&[r.at,r.phase,r.light,r.seen.length].every((v,i)=>v===snapshot[i])
  function play(move) {
    if(!same())return
    const result = act(s,move)
    if (!result) return
    save()
    if (result === 'win') {
      api.hud?.()
      api.sparkles?.()
      toast('Expedition geschafft · +35 XP · +8 Essenz · +' + (10 + 5 * relics) + ' Schatzpunkte')
    }
    if (result === 'miss') toast('Das Zeichen verblasst · −1 Licht')
    if(result==='retreat')toast('Zum letzten sicheren Weg zurück · Licht unverändert')
    if(result==='discarded')toast('Expedition beendet · Hauptgeschichte und Belohnungen unverändert')
    go('expeditions',null,true)
  }
  if(arg?.confirmDiscard===true)return card('<h3>Diese Runde verwerfen?</h3><p>Nur der aktuelle Kartenweg wird zurückgesetzt. Hauptgeschichte, frühere Expeditionen und erhaltene Belohnungen bleiben unverändert.</p>')+
    row(btn('Runde verwerfen',()=>play('discard'),'soft'),btn('Weiterspielen',()=>{if(same())go('expeditions',null,true)},'sun'))
  const grid = map.map(({kind,land},i) => {
    const here = i === r.at, near = adjacent(i,r.at), seen = r.seen.includes(i)
    const icon = here ? '◎' : seen ? '·' : kind === 'gate' || near ? symbols[kind] : land[2]
    const style = 'display:grid;place-items:center;min-height:42px;border-radius:12px;background:' +
      (here ? '#ffca54;color:#52391a' : land[3] + ';color:white;opacity:' + (seen ? '.65' : '.85'))
    if (r.light && free && near && (i !== 4 || seals === 3)) {
      const direction = ({'-5':'Norden','5':'Süden','-1':'Westen','1':'Osten'})[i-r.at]
      return btn('<span aria-label="' + direction + '">' + icon + '</span>',()=>play(i),'sun')
    }
    return '<span style="' + style + '">' + icon + '</span>'
  }).join('')
  let action
  if (!r.light) action = 'Deine Laterne ist erloschen. ' + btn('Dieselbe Karte neu versuchen',()=>play('retry'))
  else if (free) action = 'Wähle ein goldenes Nachbarfeld. Finde drei Siegel ◆ und erreiche den Turm ♜ im Nordosten.'
  else {
    const name = room.kind === 'gate' ? 'Turmhüter · Runde ' + (r.phase+1) + '/3' :
      room.kind === 'seal' ? 'Siegelwache' : room.kind === 'relic' ? 'Sternenrelikt' : puzzle ? 'Runenpfad' : room.land[1]
    action = '<b>' + name + '</b><p>' + (puzzle ?
      'Ergänze die Folge mit gleichen Schritten im Kreis Glut → Blatt → Wasser → Glut.<br>' +
      elements[target] + ' → ' + elements[(target+room.step)%3] + ' → ?' :
      'Bändige ' + elements[target] + '. Glut besiegt Blatt, Blatt besiegt Wasser und Wasser besiegt Glut.') +
      '</p>' + row(...elements.map((e,i)=>btn(e,()=>play(i))))
  }
  const retreat=r.light&&!free?row(...r.seen.filter(i=>adjacent(i,r.at)).map(i=>{
    const direction=({'-5':'Norden','5':'Süden','-1':'Westen','1':'Osten'})[i-r.at]
    return btn('Rückzug · '+direction,()=>play({retreat:i}),'soft')
  })) : ''
  return '<small>' + map[20].land[0] + ' → ' + map[4].land[0] + ' · Seed ' + r.seed + '</small>' +
    '<h3>' + room.land[0] + ' · Licht ' + r.light + ' · ◆ ' + seals + '/3 · ★ ' + relics + '/2</h3>' +
    '<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px">' + grid + '</div>' +
    card(action,'accent') + retreat + '<p>◎ Du · ✚ Quelle (+2 Licht) · ✦ Kreatur · ? Rätsel · ★ Relikt. Fehler kosten ein Licht. Dein Weg bleibt beim Verlassen gespeichert. Rückzug aus einem offenen Feld kostet kein Licht.</p>'+
    row(navBack(),btn('Runde verwerfen…',()=>{if(same())go('expeditions',{confirmDiscard:true},true)},'soft'))
  function navBack(){return btn('Pausieren · Abenteuerpfad',()=>{if(same())go('grand',null,true)},'soft')}
}

export function grandPage(page,arg,api) {
  const {s,nav,card,btn,row,go,panel,save} = api
  const g = s.grand
  if (page === 'fieldwork') return surveyPage(arg,api)
  if (page === 'grand') {
    const path = pathFor(s)
    const now = path.find(a=>!a.done)
    const next = now?.stages.find(([done])=>!done)?.[1] || 'Starte eine Expedition.'
    const expeditionAct=['I','II','III','IV','V','VI','VII','VIII','IX','X'][path.length]??String(path.length+1)
    panel('Mein Abenteuerpfad',
      constellation(path) + card('<small>Standort · ' + regionName(currentPlace(s)) + '</small><h3>' + (now?.title || expeditionAct+' · Hinter dem Horizont') +
        '</h3><p>' + next + '</p>' + row(nav('Kontinent','continent'),nav('Sternenstraße','trials'),nav('Regionen','regions'),nav('Reisegruppe','travellers'),nav('Kartografenaufträge','fieldwork'),nav('Reisebriefe','chapterDispatchJournal'),nav('Erlebnisse','reality')),'accent') +
      path.map(a=>card('<h3>' + (a.done ? '✓ ' : a === now ? '◉ ' : '○ ') + a.title + ' · ' + a.region + '</h3>' +
        (a.done ? '' : '<div style="border-left:3px solid #e4b54d;padding-left:12px">' +
          a.stages.map(([done,text])=>'<p>' + (done ? '✓ ' : '◇ ') + text + '</p>').join('') + '</div>') +
        '<small>' + a.reward + '</small>')).join('') +
      nav(expeditionAct+' · Expeditionen','expeditions',null,'full sun'))
  } else if (page === 'travellers') {
    const local = chapterAt(currentPlace(s))?.id
    const here = local === 'coast' ? [1,3,7] : local === 'peak' ? [4,6] : [0,2,5]
    const order = [...here, ...party.map((_,i)=>i).filter(i=>!here.includes(i))]
    panel('Die Reisegruppe',order.map(i=>{
      const [name,role,link,label,intro,task,check,end] = party[i]
      const level = g.bonds[i]
      const ready = check(s)
      function talk() {
        if (g.bonds[i] !== level || level === 2 || (level && !check(s))) return
        g.bonds[i]++
        if (level) { s.rpg.essence += 3; api.hud?.() }
        save()
        go(page,null,true)
      }
      return card('<small>' + (here.includes(i) ? 'Vor Ort · ' : 'Brief · ') + role + '</small><h3>' + name + (level === 2 ? ' · Vertraut' : '') + '</h3>„' +
        (level === 2 ? end : intro) + '“' + (level === 2 ? '' : '<p>' + task + '</p>') +
        row(level === 0 ? btn('Auftrag annehmen',talk) : level === 1 && ready ? btn('Berichten · +3 Essenz',talk,'sun') : '',nav(label,link)))
    }).join(''))
  } else if (page === 'expeditions') {
    panel('Expeditionen', !unlocked(s) ? card('Befreie Elyr, Nerida und Auron, um den Sternenweg zu öffnen.') + nav('Abenteuerpfad','grand') :
      (g.run ? board(api,arg) : card('<h3>Der Sternenweg</h3>Erkunde zwei verbundene Landschaften auf einer Spielkarte. Löse drei Siegel und besänftige den Turmhüter. Ein angelegtes Sturmherz spendet ein Licht mehr.' +
        '<p>35 XP · 8 Essenz · 10 Schatzpunkte und je 5 weitere pro Relikt. Finde beide für die Meisterschaft.</p>' +
        btn('Expedition starten',()=>{if(startRun(s)){save();go(page,null,true)}},'full sun')) ) +
      '<p>Abgeschlossen · ' + g.completed + ' &nbsp; Meisterschaften · ' + g.mastered + '</p>' + nav('Reisegruppe','travellers'))
  } else return false
  return true
}
