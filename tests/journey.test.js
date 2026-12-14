import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { journeyPage, chapters, completeChapter, initJourney, canEnter } from '../src/journey.js'
import { frontier } from '../src/frontier.js'
import { temple } from '../src/temple.js'
import { battle } from '../src/battle.js'
test('Both new regions support exploration, sealed halls, three-phase guardians and one-time rewards', () => {
  const s = {
    zone: 'green',
    xp: 30,
    boss: true,
    rpg: { experiences: 4, owned: [], essence: 0, treasure: 0, class: 'Explorer', difficulty: 0.5 },
  }
  initJourney(s)
  // Eldoria has a different puzzle and is covered by eldoria-contract and gameplay-guidance.
  for (const chapter of chapters.filter(c=>['coast','peak'].includes(c.id))) {
    const j = s.journey[chapter.id]
    const noop = () => {},
      scene = new T.Scene(),
      walls = []
    const config = { scene, chapter, s, low: false, block: (x, z, w, d = w) => walls.push([x, z, w, d]) }
    const map = frontier(config)
    map.update(2, 0.05)
    for (const [x, z] of [[0, 12], [0, -18], [-2, 7], ...chapter.landmarks]) {
      assert.ok(map.inside(x, z))
      assert.ok(
        !walls.some(([a, b, w, h]) => Math.abs(a - x) < w + 0.24 && Math.abs(z - b) < h + 0.24),
        chapter.id + ':' + x + ',' + z,
      )
    }
    const callbacks = {}
    const api = {
      s,
      save: noop,
      toast: noop,
      close: noop,
      row: noop,
      nav: noop,
      card: noop,
      panel: noop,
      go: (page, arg) => action(page, arg),
      btn: (label, fn) => {
        callbacks[label] = fn
        return ''
      },
    }
    const action = (page, a) => journeyPage(page, a, api, (z) => (s.zone = z))
    s.zone = chapter.id
    action('chapterNPC')
    callbacks['Auftrag annehmen']()
    assert.equal(canEnter(s, chapter), false)
    action('landmark', 0)
    action('landmark', 1)
    assert.equal(canEnter(s, chapter), true)
    action('chapterPortal')
    callbacks[chapter.hall + ' betreten']()
    assert.equal(s.zone, chapter.dungeon)
    action('chapterSeal', 0)
    assert.equal(callbacks['Siegel erwecken'], undefined)
    const flood = 'Flut +3', ebb = 'Ebbe −2'
    const turns = chapter.id === 'coast'
      ? [[flood], [flood, flood, ebb], [flood, flood, ebb, flood, ebb]]
      : [['Links'], ['Links', 'Rechts'], ['Links', 'Mitte', 'Rechts']]
    for (const [stage, i] of chapter.order.entries()) {
      delete callbacks['Siegel erwecken']
      action('chapterSeal', i)
      for (const button of turns[stage]) {
        assert.equal(callbacks['Siegel erwecken'], undefined)
        callbacks[button]()
        const copy = structuredClone(s)
        initJourney(copy)
        assert.equal(copy.journey[chapter.id].setting, j.setting)
      }
      callbacks['Siegel erwecken']()
      assert.equal(j.setting, 0)
    }
    assert.deepEqual(j.solved, chapter.order)
    const hall = temple({ ...config, scene: new T.Scene(), solved: j.solved })
    hall.update(5, 0.05)
    const player = new T.Vector3(0, 0, -13)
    const fight = battle({
      scene: new T.Scene(),
      s,
      player,
      height: hall.height,
      move: (p, x, z) => {
        p.x += x
        p.z += z
      },
      hero: new T.Group(),
      dungeon: true,
      toast: noop,
      sound: noop,
      win: () => assert.ok(completeChapter(s, chapter)),
      death: () => assert.fail('Death'),
      chapter,
      solved: j.solved,
    })
    fight.add('boss', 0, -17)
    assert.match(fight.status().target.name, new RegExp(chapter.boss))
    const phases = new Set(),
      messages = new Set()
    for (let n = 0; n < 1000 && !j.won; n++) {
      const target = fight.status().target
      phases.add(target.phase)
      messages.add(target.warning)
      if (n > 70) fight.cast(0)
      fight.update(n * 0.05, 0.05)
    }
    assert.ok(j.won)
    assert.equal(phases.size, 3)
    assert.equal(completeChapter(s, chapter), false)
    assert.ok(
      messages.has(
        chapter.id === 'coast' ? 'Flutring · Unter die Flügel!' : 'Blitzkreuz · Schräg ausweichen!',
      ),
    )
    assert.ok(s.rpg.owned.includes(chapter.reward))
    fight.clear()
  }
  assert.equal(s.xp, 150)
  assert.equal(s.rpg.essence, 30)
  assert.equal(s.rpg.treasure, 50)
})
test('Legacy saves, experience route and invalid sequence', () => {
  const s = { zone: 'green', rpg: { experiences: 9 }, boss: true }
  initJourney(s)
  s.journey.coast.met = true
  assert.equal(canEnter(s, chapters[0]), true)
  assert.equal(canEnter(s, chapters[1]), false)
  s.journey.coast.solved = [0]
  assert.throws(() => initJourney(s))
})
