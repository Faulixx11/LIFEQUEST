import {orvynTechnique} from './orvyn.js'
import {currentPlace,chapterLocation} from './continent.js'
import { sealPuzzle } from './seal-puzzle.js'
import {restorations,normalizeRestoration,restorationAvailable,restorationPage} from './chapter-restoration.js'
import {dispatches,normalizeDispatch,dispatchLinks,dispatchPage} from './chapter-dispatches.js'
// Persistent chapter state is independent of the scene and of repeat encounters.
export const chapters = [
  {
    id: 'coast',
    dungeon: 'tide',
    act: 'II',
    title: 'Die vergessene Flut',
    name: 'Silver Coast',
    hall: 'Versunkene Hallen',
    npc: 'Nami',
    role: 'Leuchthüterin',
    boss: 'Nerida',
    reward: 'pearl',
    item: 'Gezeitenperle',
    threshold: 6,
    story:
      'Elyrs Licht ist übers Meer bis zu uns gelangt. Doch seit dem Riss steht die Flut still. Nerida hält unsere Boote fest, weil sie das letzte Schiff ihres Bruders noch erwartet.',
    route:
      'Das versunkene Tor liegt im Norden. Sammle sechs Erlebnisse insgesamt oder finde die versteckte Schiffsglocke am Westufer und erklimme den Oststrand.',
    landmarks: [
      [-14, 6, 'Schiffsglocke'],
      [13, -9, 'Oststrand'],
    ],
    sigils: ['Hafen', 'Regen', 'Fluss'],
    order: [1, 2, 0],
    hint: 'Folge dem Weg des Wassers. Es fällt aus den Wolken, fließt durch das Land und erreicht zuletzt die Boote.',
    technique:
      'Neridas Flutwellen lösen sich in der Mitte auf. Laufe unter ihre Flügel, wenn das Wasser steigt.',
    ending:
      'Eine Flaschenpost treibt ans Ufer. „Ich bin in den Bergen, Schwester.“ Nerida gibt die Schiffe frei. Über den weißen Gipfeln blinkt ein Notsignal.',
    foes: [
      ['wisp', 5, -3],
      ['slime', -9, -6],
      ['golem', -3, -14],
    ],
  },
  {
    id: 'peak',
    dungeon: 'storm',
    act: 'III',
    title: 'Der letzte Blitz',
    name: 'Stormpeak',
    hall: 'Himmelswarte',
    npc: 'Iven',
    role: 'Wolkenlotse',
    boss: 'Auron',
    reward: 'galeheart',
    item: 'Sturmherz',
    threshold: 9,
    story:
      'Meine Schwester hat meine Nachricht gefunden! Auron, unser Sonnenvogel, fängt die Blitze des Risses mit seinen Flügeln. Er kann die Ladung nur in der alten Warte abgeben.',
    route:
      'Die Warte liegt am nördlichen Grat. Sammle neun Erlebnisse insgesamt oder richte die beiden Windfahnen im Westen und Osten aus.',
    landmarks: [
      [-14, 6, 'Westfahne'],
      [13, -9, 'Ostfahne'],
    ],
    sigils: ['Donner', 'Stille', 'Blitz'],
    order: [2, 0, 1],
    hint: 'Was siehst du zuerst, was hörst du danach und was bleibt, wenn das Gewitter abgezogen ist?',
    technique:
      'Blitze schlagen in Reihen ein. Verlasse die Linie seitlich. Ab der zweiten Phase wechselt die Richtung.',
    ending:
      'Der Donner verklingt. Auron legt eine glühende Feder in Ivens Hand. Unter euch ziehen die ersten Schiffe wieder ihre Bahnen. Die Küste und die Berge sind verbunden.',
    foes: [
      ['golem', -6, -4],
      ['wisp', 7, -5],
      ['wisp', -3, -15],
    ],
  },
]

// Act IV shares the existing chapter progression and the atlas renderer.
export const eldoriaChapter = {
  id: 'eldoria',
  dungeon: 'mirror',
  act: 'IV',
  title: 'Die Stadt der verlorenen Karten',
  name: 'Eldoria',
  hall: 'Spiegelarchiv',
  npc: 'Maelis',
  role: 'Kartografin der offenen Wege',
  boss: 'Orvyn',
  reward: 'mirrorcompass',
  item: 'Spiegelkompass',
  threshold: 12,
  story: 'Aurons letzte Feder war keine Antwort, sondern ein Wegweiser. Willkommen in Eldoria. Früher zeichnete ich jede Straße selbst. Seit der Riss unsere Spiegel erreicht hat, verschwinden Wege, sobald zwei Karten einander widersprechen. Orvyn, der Hüter des Archivs, bewahrt nur noch eine einzige Karte. Ich habe ihn jahrelang verteidigt, doch nun fehlen selbst die Häuser meiner Nachbarn. Hilf mir, den Unterschied zwischen einer Beobachtung und einer Vermutung wiederzufinden.',
  route: 'Das Spiegelarchiv liegt im Norden. Sammle insgesamt zwölf freiwillige Erlebnisse oder untersuche die Kartenstele im Westen und das Echo der Brücke im Osten. Beide Wege öffnen dasselbe Tor; keine reale Aufgabe ist erforderlich.',
  landmarks: [[-14,6,'Kartenstele'],[13,-9,'Echo der Brücke']],
  sigils: ['Deutung','Erinnerung','Beobachtung'],
  order: [1,2,0],
  hint: 'Zuerst erinnern wir uns an die alte Karte. Dann prüfen wir, was tatsächlich vor uns liegt. Erst zuletzt deuten wir, was wir gesehen haben.',
  technique: orvynTechnique,
  ending: 'Orvyn legt seine einzige Karte auf den Tisch. „Ich wollte verhindern, dass wir uns noch einmal verirren. Aber ich habe dabei alle anderen Wege ausgelöscht.“ Maelis zeichnet eine zweite Route daneben. Die Karten leuchten zugleich. Im Spiegelkompass erscheint eine Sternenspur, die zu den weiter entfernten Regionen führt. Eldoria öffnet seine Tore: Nicht eine einzige richtige Reise, sondern viele erreichbare Wege sind sein neues Versprechen.',
  foes: [['wisp',5,-3],['golem',-9,-6],['slime',-3,-14]],
}

chapters.push(eldoriaChapter)
export const chapterAt = (zone) => chapters.find((c) => c.id === zone || c.dungeon === zone)
export function regionName(zone) {
  const c = chapterAt(zone)
  return c ? (zone === c.id ? c.name : c.hall) : zone === 'temple' ? 'Waldtempel' : 'Greenhaven'
}
export function initJourney(s) {
  const old = s.journey
  const normalized = {}
  for (const c of chapters) {
    const raw = old?.[c.id]
    const solved = raw?.solved ?? []
    const sites = raw?.sites ?? []
    if (
      !Array.isArray(solved) ||
      solved.length > 3 ||
      solved.some((v, i) => c.order[i] !== v) ||
      !Array.isArray(sites) ||
      sites.length > 2 ||
      sites.some((i) => i !== 0 && i !== 1) ||
      new Set(sites).size !== sites.length
    )
      throw Error('Ungültiger Kampagnenstand')
    normalized[c.id] = {
      solved:[...solved],
      setting: Number.isInteger(raw?.setting) && raw.setting >= 0 && raw.setting <= 7 ? raw.setting : 0,
      sites:[...sites],
      met: raw?.met === true,
      won: raw?.won === true,
      key: raw?.key === true,
      secret: raw?.secret === true,
      ...(Object.hasOwn(restorations,c.id)?{restoration:normalizeRestoration(c.id,raw?.restoration)}:{}),
      ...(Object.hasOwn(dispatches,c.id)?{dispatch:normalizeDispatch(c.id,raw?.dispatch)}:{})
    }
  }
  // Publish only after every chapter has passed validation.
  s.journey=normalized
  const c = chapterAt(s.zone)
  if (c && !available(s, c)) s.zone = 'green'
  if (c && s.zone === c.dungeon && !s.journey[c.id].key) s.zone = c.id
}
export function available(s,c){
  const i=chapters.indexOf(c)
  return i>=0&&s?.boss===true&&chapters.slice(0,i).every(prev=>s.journey?.[prev.id]?.won===true)
}
const safeBalance=n=>Number.isSafeInteger(n)&&n>=0
const canCredit=(obj,key,amount)=>safeBalance(obj?.[key])&&safeBalance(obj[key]+amount)
export function canEnter(s,c){
  if(!available(s,c))return false
  const j=s.journey?.[c.id]
  return !!(j&&(j.key===true||(j.met===true&&(s.rpg?.experiences>=c.threshold||j.sites?.length===2))))
}
export function completeChapter(s,c){
  if(!available(s,c))return false
  const j=s.journey?.[c.id],r=s.rpg
  if(!j||j.key!==true||j.won||!Array.isArray(j.solved)||j.solved.length!==c.order.length||
     c.order.some((v,i)=>j.solved[i]!==v)||!Array.isArray(r?.owned))return false
  const credits=[[s,'xp',60],[r,'essence',15],[r,'treasure',25]]
  if(credits.some(([obj,key,amount])=>!canCredit(obj,key,amount)))return false
  for(const [obj,key,amount] of credits)obj[key]+=amount
  if(!r.owned.includes(c.reward))r.owned.push(c.reward)
  j.won=true
  return true
}
export function regionsButton({ nav }) {
  return nav('Reisekarte · Alle Regionen', 'regions', null, 'full sun')
}
export function journeyPage(page, arg, api, travel) {
  const { s, panel, btn, card, nav, row, save, close, toast } = api
  const c = chapterAt(currentPlace(s))
  if(page==='chapterDispatchJournal')return dispatchPage('journal',api)
  if(page==='chapterDispatch')return dispatchPage(arg,api)
  if (page === 'regions') {
    const routes = chapters.map((next) => {
      const progress = s.journey[next.id]
      const text = progress.won
        ? '✓ ' + next.boss + ' befreit'
        : !progress.met
          ? 'Sprich mit ' + next.npc
          : canEnter(s, next)
            ? next.hall + ' geöffnet'
            : next.route
      return card(
        '<h3>' +
          next.act +
          ' · ' +
          next.name +
          '</h3>' +
          (available(s, next)
            ? '<p>' + text + '</p>' + (s.hubs?.includes(next.id) && (s.wilds.open || next.id==='peak')
               ? btn('Reisen · ' + next.name, () => {if(available(s,next)&&s.hubs?.includes(next.id)&&(s.wilds.open||next.id==='peak'))travel(next.id,0,12)})
               : nav('Erst zu Fuß entdecken','continent'))
            : 'Nach dem Sieg über ' +
              (chapters.indexOf(next) === 0 ? 'Elyr' : chapters[chapters.indexOf(next) - 1].boss)),
      )
    })
    panel(
      'Die Wege Aetherias',
      nav('Kontinent und Wegführung','continent',null,'full sun')+
      card(
        '<h3>I · Greenhaven</h3>' +
          row(
            nav('Greenhaven', 'green'),
            s.boss ? btn('Elyr erneut treffen', () => {if(s.boss===true)travel('temple',0,15)}) : '',
          ),
      ) +
        routes.join('') +
        row(nav('Reisebriefe','chapterDispatchJournal'),nav('Abenteuerpfad', 'grand')),
    )
    return true
  }
  if (!c) return false
  if(!available(s,c)){
    if(!['chapterNPC','chapterPortal','landmark','campaign'].includes(page))return false
    const prev=chapters[chapters.indexOf(c)-1]
    panel(c.name,card('Die Stadt ist frei erkundbar. Für diesen Teil der Geschichte musst du zuerst '+(prev?.boss??'Elyr')+' befreien.')+nav('Abenteuerpfad','grand'))
    return true
  }
  if(page==='chapterPortal'&&!chapterLocation(s,c,0,-18))return false
  if(page==='chapterNPC'&&!chapterLocation(s,c,-2,7))return false
  const j=s.journey?.[c.id],zone=s.zone,dungeon=zone===c.dungeon
  if(!j)return false
  const current=()=>s.zone===zone&&chapterAt(currentPlace(s))===c&&s.journey?.[c.id]===j&&available(s,c)
  const back=btn('Zurück · '+c.name,()=>{if(current())travel(c.id,0,-15)})
  const hint = card(
    '<h3>' +
      c.hall +
      '</h3><p>' +
      c.hint +
      '</p>Erweckt · ' +
      (j.solved.map((i) => c.sigils[i]).join(' → ') || '0 / 3') +
      '<p>' +
      c.technique +
      '</p>',
  )
  switch (page) {
    case 'chapterNPC':
      if(dungeon)return false
      panel(
        c.npc + ' · ' + c.role,
        card(j.won ? c.ending : c.story) +
          card(c.route) +
          (!dungeon?dispatchLinks(s,nav):'') +
          nav('Kartografenauftrag','fieldwork',c.id) +
          (restorationAvailable(s,c.id)?nav('Archäologie · '+restorations[c.id].title,'chapterRestoration'):!dungeon&&Object.hasOwn(restorations,c.id)?card('Archäologie: Sprich mit '+c.npc+' und untersuche beide Wegzeichen.'):'') +
          btn(j.met ? 'Weiterreisen' : 'Auftrag annehmen', () => {
            if(!current()||!chapterLocation(s,c,-2,7))return
            if(!j.met){j.met=true;save()}
            close()
          }),
      )
      break
    case 'chapterRestoration':
      if(!dungeon && available(s,c) && restorationAvailable(s,c.id))return restorationPage(c,api)
      return false
    case 'landmark':
      if(dungeon || !available(s,c) || !Number.isInteger(arg) || arg<0 || arg>=c.landmarks.length)return false
      if(!chapterLocation(s,c,...c.landmarks[arg]))return false
      if (!j.sites.includes(arg)) {
        j.sites.push(arg)
        save()
      }
      panel(
        c.landmarks[arg][2],
        card('Wegzeichen · ' + j.sites.length + ' / 2') + card(c.route) + nav('Kampagne', 'campaign'),
      )
      break
    case 'chapterSeal':
      if(!dungeon||!j.key||!Number.isInteger(arg)||arg<0||arg>=c.sigils.length)return false
      sealPuzzle(c,j,arg,api)
      break
    case 'chapterSecret':
      if(!dungeon || !j.key || !available(s,c))return false
      if(j.secret){
        panel('Verstecktes Archiv',card('✓ Fundstück bereits geborgen. Die Erinnerung bleibt erhalten.'))
        break
      }
      if(!canCredit(s.rpg?.materials,'crystal',3)){
        panel('Verstecktes Archiv',card('Die Kristalle können mit diesem Spielstand derzeit nicht verbucht werden. Es wurde nichts verändert.'))
        break
      }
      s.rpg.materials.crystal+=3;j.secret=true;save()
      panel('Verstecktes Archiv',card('Drei Kristalle geborgen · '+c.ending.split('.')[0]+'.'))
      break
    case 'chapterPortal':
    case 'campaign':
      panel(
        c.act + ' · ' + c.title,
        regionsButton(api) +
          (dungeon
            ? hint + back
            : card(
                !j.met
                  ? 'Sprich mit ' + c.npc + ' am südlichen Weg.'
                  : c.route +
                      '<p>Erlebnisse · ' +
                      s.rpg.experiences +
                      ' / ' +
                      c.threshold +
                      ' · Wegzeichen · ' +
                      j.sites.length +
                      ' / 2</p>',
              ) +
              (page === 'chapterPortal' && canEnter(s, c)
                ? btn(
                    c.hall + (j.won ? ' · Wiederholen ohne Beute' : ' betreten'),
                    () => {
                      if(!current()||!chapterLocation(s,c,0,-18)||!canEnter(s,c))return
                      j.key = true
                      travel(c.dungeon, 0, 15)
                    },
                    'full sun',
                  )
                : '') +
              row(nav('Echte Abenteuer', 'reality'), nav('Dauerquests', 'daily'))) +
          row(nav('Abenteuerpfad', 'grand'), nav('Reisegruppe', 'travellers')),
      )
      break
    case 'chapterWin':
      if(!dungeon||!j.won)return false
      panel(
        c.boss + ' ist frei',
        card(c.ending) +
          card(arg ? c.item + ' · +60 XP · +15 Essenz · +25 Schatzpunkte' : 'Wiederholung abgeschlossen') +
          regionsButton(api) +
          row(nav('Reisebriefe','chapterDispatchJournal'),nav('Ausrüstung', 'gear'), back),
      )
      break
    default:
      return false
  }
  return true
}
