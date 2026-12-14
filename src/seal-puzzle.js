// Both mechanisms fit in three bits. A fresh seal always starts at zero.
const levels = [3, 4, 5]
const charges = [0b110, 0b101, 0b010]
const switches = [0b110, 0b111, 0b011]


// Eldorias Siegel nutzen denselben persistierten 3-Bit-Wert wie die älteren Tempel.
const mirrorRules = [
  { title: 'Erinnerung · Zwei gleiche Ränder', clue: 'Genau zwei Spiegel leuchten. Der linke und der rechte Spiegel zeigen denselben Zustand.', target: 5, moves: [
    ['Links wenden',v=>v^4],['Mitte wenden',v=>v^2],['Rechts wenden',v=>v^1]
  ] },
  { title: 'Beobachtung · Der einzelne Zeuge', clue: 'Genau ein Spiegel leuchtet. Die beiden äußeren Spiegel zeigen denselben Zustand.', target: 2, moves: [
    ['Linkes Paar wenden',v=>v^6],['Rechtes Paar wenden',v=>v^3],['Rechts einzeln wenden',v=>v^1]
  ] },
  { title: 'Deutung · Das andere Bild', clue: 'Genau zwei Spiegel leuchten. Mitte und rechts stimmen überein; links zeigt das Gegenteil.', target: 3, moves: [
    ['Spiegel nach links drehen',v=>((v<<1)&7)|(v>>2)],['Alle Spiegel wenden',v=>v^7],['Mitte einzeln wenden',v=>v^2]
  ] },
]
export function mirrorSealState(stage,value) {
  if(!Number.isInteger(stage)||stage<0||stage>=mirrorRules.length||!Number.isInteger(value)||value<0||value>7)return null
  const {title,clue,target,moves}=mirrorRules[stage]
  return {title,clue,ready:value===target,lights:[4,2,1].map(bit=>Boolean(value&bit)),
    moves:moves.map(([label,move])=>({label,next:move(value)}))}
}

export function sealPuzzle(c, j, index, api) {
  const { btn, card, row, panel, save, go, toast, close } = api
  const stage = j.solved.length
  const title = c.sigils[index] + ' · ' + stage + ' / 3'
  if (c.order[stage] !== index) {
    const status = j.solved.includes(index) ? 'Dieses Siegel leuchtet bereits.' : 'Ein anderes Siegel geht voraus.'
    panel(title, card(status + '<p>' + (stage === 3 ? 'Das Tor ist offen.' : c.hint) + '</p>'))
    return
  }

  const value = j.setting
  function adjust(next) {
    if (j.solved.length !== stage || j.setting !== value) return
    if (next < 0 || next > 7) return toast(next < 0 ? 'Zu wenig Wasser.' : 'Das Becken würde überlaufen.')
    j.setting = next
    save()
    go('chapterSeal', index, true)
  }
  let ready, display, controls
  if (c.id === 'coast') {
    const target = levels[stage]
    ready = value === target
    display = '<h3>Schleuse · Pegel ' + value + ' / 7</h3>' +
      '<p style="font-size:1.5em;color:#067476">' + '■'.repeat(value) + '□'.repeat(7 - value) + '</p>' +
      'Fülle das Becken genau bis Stufe <b>' + target + '</b>. Jede Schleuse bewegt immer die volle Menge.'
    controls = row(btn('Flut +3', () => adjust(value + 3)), btn('Ebbe −2', () => adjust(value - 2)))
  } else if (c.id === 'eldoria') {
    const m=mirrorSealState(stage,value)
    ready=m.ready
    display='<h3>'+m.title+'</h3><p>'+['Links','Mitte','Rechts'].map((name,i)=>name+(m.lights[i]?' ◆ leuchtet':' ◇ dunkel')).join(' · ')+'</p>'+m.clue
    controls=row(...m.moves.map(({label,next})=>btn(label,()=>adjust(next))))
  } else {
    const lit = charges[stage] ^ value
    ready = lit === 0
    display = '<h3>Blitzableiter</h3><p>' +
      ['Links', 'Mitte', 'Rechts'].map((name, i) => name + (lit & (4 >> i) ? ' ⚡ an' : ' ○ aus')).join(' · ') +
      '</p>Schalte alle drei Lichter aus. Jeder Schalter kehrt sein Licht und die direkten Nachbarn um.'
    controls = row(...['Links', 'Mitte', 'Rechts'].map((name, i) => btn(name, () => adjust(value ^ switches[i]))))
  }
  panel(title, card(display) + controls + (ready
    ? btn('Siegel erwecken', () => {
        if (j.solved.length !== stage || j.setting !== value) return
        j.solved.push(index)
        j.setting = 0
        save()
        toast(stage === 2 ? 'Das Tor ist offen!' : 'Siegel · ' + j.solved.length + ' / 3')
        close()
      }, 'full sun')
    : btn('Neu beginnen', () => adjust(0), 'soft')) + card(c.hint))
}
