import test from 'node:test'
import assert from 'node:assert/strict'
import { initGrand, pathFor, expedition, act, startRun, grandPage } from '../src/grand.js'
import { initJourney } from '../src/journey.js'

function setup() {
  const s = { wilds:{seed:15}, rpg:{experiences:1, essence:0, treasure:0, owned:[]}, seals:[], xp:0, bestiary:[] }
  initJourney(s)
  initGrand(s)
  return s
}
test('Flight path follows guardian progression and side rewards cannot repeat', () => {
  const s = setup()
  assert.equal(pathFor(s).filter(a=>a.done).length,0)
  assert.equal(startRun(s),false)
  const noop=()=>'', calls=[]
  const api={s,nav:noop,row:noop,card:noop,panel:noop,save:noop,go:noop,btn:(label,fn)=>calls.push(fn)}
  grandPage('travellers',null,api)
  calls[0]()
  calls.length=0
  grandPage('travellers',null,api)
  calls[0]()
  calls[0]()
  assert.equal(s.rpg.essence,3)
  s.grand.bonds[3]=9
  assert.throws(()=>initGrand(s))
})

test('Expeditions persist, enforce adjacent moves, award once and reseed', () => {
  const s=setup()
  s.boss=s.journey.coast.won=s.journey.peak.won=true
  assert.equal(pathFor(s).filter(a=>a.done).length,3)
  const seeds=new Set()
  for(let i=0;i<50;i++){
    assert.ok(startRun(s))
    assert.equal(startRun(s),false)
    const {seed}=s.grand.run
    seeds.add(seed)
    const map=expedition(seed)
    assert.deepEqual(map,expedition(seed))
    assert.equal(act(s,4),false)
    const walk=i=>{
      assert.ok(act(s,i))
      const {kind,rune,step}=map[i]
      while(s.grand.run && !s.grand.run.seen.includes(i)){
        const r=s.grand.run
        const answer=(rune+r.phase*step+(['puzzle','relic'].includes(kind)?2*step:2))%3
        assert.notEqual(act(s,answer),'miss')
        initGrand(structuredClone(s))
      }
    }
    for(const i of [21,22,23,24,19,18,17,16,15,10,11,12,13,14,9,8,7,6,5,0,1,2,3,4])walk(i)
    assert.equal(s.grand.run,null)
    assert.equal(act(s,0),false)
    assert.equal(s.grand.mastered,i+1)
    assert.equal(s.rpg.treasure,(i+1)*20)
  }
  assert.equal(seeds.size,50)
})

test('Lost light permits a replay of the same map without affecting the campaign', () => {
  const s=setup()
  s.boss=s.journey.coast.won=s.journey.peak.won=true
  s.rpg.charm='galeheart'
  startRun(s)
  const initial=structuredClone(s)
  const map=expedition(s.grand.run.seed)
  for(const i of [21,22,23,24,19]){
    act(s,i)
    if(map[i].kind !== 'well')break
  }
  const r=s.grand.run, {rune}=map[r.at]
  for(let i=0;i<6;i++)assert.equal(act(s,rune),'miss')
  assert.equal(r.light,0)
  assert.equal(act(s,0),false)
  initGrand(s)
  assert.ok(act(s,'retry'))
  assert.deepEqual(s,initial)
})
