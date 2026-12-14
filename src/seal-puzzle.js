// Both mechanisms fit in three bits. A fresh seal always starts at zero.
const levels = [3, 4, 5]
const charges = [0b110, 0b101, 0b010]
const switches = [0b110, 0b111, 0b011]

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
