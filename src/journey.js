import { sealPuzzle } from './seal-puzzle.js'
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

export const chapterAt = (zone) => chapters.find((c) => c.id === zone || c.dungeon === zone)
export function regionName(zone) {
  const c = chapterAt(zone)
  return c ? (zone === c.id ? c.name : c.hall) : zone === 'temple' ? 'Waldtempel' : 'Greenhaven'
}
export function initJourney(s) {
  const old = s.journey
  s.journey = {}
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
    s.journey[c.id] = {
      solved,
      setting: Number.isInteger(raw?.setting) && raw.setting >= 0 && raw.setting <= 7 ? raw.setting : 0,
      sites,
      met: raw?.met === true,
      won: raw?.won === true,
      key: raw?.key === true,
      secret: raw?.secret === true,
    }
  }
  const c = chapterAt(s.zone)
  if (c && !available(s, c)) s.zone = 'green'
  if (c && s.zone === c.dungeon && !s.journey[c.id].key) s.zone = c.id
}
function available(s, c) {
  const i = chapters.indexOf(c)
  return s.boss && (!i || s.journey[chapters[i - 1].id].won)
}
export function canEnter(s, c) {
  const j = s.journey[c.id]
  return available(s, c) && (j.key || (j.met && (s.rpg.experiences >= c.threshold || j.sites.length === 2)))
}
export function completeChapter(s, c) {
  const j = s.journey[c.id]
  if (!j.key || j.solved.length < 3 || j.won || !available(s, c)) return false
  j.won = true
  s.xp += 60
  s.rpg.essence += 15
  s.rpg.treasure += 25
  if (!s.rpg.owned.includes(c.reward)) s.rpg.owned.push(c.reward)
  return true
}
export function regionsButton({ nav }) {
  return nav('Reisekarte · Alle Regionen', 'regions', null, 'full sun')
}
export function journeyPage(page, arg, api, travel) {
  const { s, panel, btn, card, nav, row, save, close, toast } = api
  const c = chapterAt(s.zone)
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
            ? '<p>' + text + '</p>' + btn('Reisen · ' + next.name, () => travel(next.id, 0, 12))
            : 'Nach dem Sieg über ' +
              (chapters.indexOf(next) === 0 ? 'Elyr' : chapters[chapters.indexOf(next) - 1].boss)),
      )
    })
    panel(
      'Die Wege Aetherias',
      card(
        '<h3>I · Greenhaven</h3>' +
          row(
            nav('Greenhaven', 'green'),
            s.boss ? btn('Elyr erneut treffen', () => travel('temple', 0, 15)) : '',
          ),
      ) +
        routes.join('') +
        nav('Abenteuerpfad', 'grand'),
    )
    return true
  }
  if (!c) return false
  const j = s.journey[c.id],
    dungeon = s.zone === c.dungeon
  const back = btn('Zurück · ' + c.name, () => travel(c.id, 0, -15))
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
      panel(
        c.npc + ' · ' + c.role,
        card(j.won ? c.ending : c.story) +
          card(c.route) +
          btn(j.met ? 'Weiterreisen' : 'Auftrag annehmen', () => {
            j.met = true
            save()
            close()
          }),
      )
      break
    case 'landmark':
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
      if (dungeon && j.key) sealPuzzle(c, j, arg, api)
      break
    case 'chapterSecret':
      if (!j.secret) {
        j.secret = true
        s.rpg.materials.crystal += 3
        save()
      }
      panel('Verstecktes Archiv', card('Drei Kristalle geborgen · ' + c.ending.split('.')[0] + '.'))
      break
    case 'chapterPortal':
    case 'campaign':
    case 'atlas':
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
      panel(
        c.boss + ' ist frei',
        card(c.ending) +
          card(arg ? c.item + ' · +60 XP · +15 Essenz · +25 Schatzpunkte' : 'Wiederholung abgeschlossen') +
          regionsButton(api) +
          row(nav('Ausrüstung', 'gear'), back),
      )
      break
    default:
      return false
  }
  return true
}
