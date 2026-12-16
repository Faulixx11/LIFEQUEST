import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {wayfarer,waypost} from '../src/wayfarer-art.js'
import {dispose} from '../src/traveler.js'

const ids = ['lea','rio','skye','noor']

function inspect(root, drawLimit) {
  let triangles = 0, calls = 0
  root.traverse(m => {
    if (!m.isMesh) return
    calls++
    const {position,normal,color} = m.geometry.attributes
    for (const attr of [position,normal,color]) {
      assert.equal(attr.count,position.count)
      assert.ok(attr.array.every(Number.isFinite))
    }
    assert.ok(m.geometry.index.array.every(i => i<position.count))
    triangles += m.geometry.index.count / 3
  })
  assert.ok(calls>0 && calls<=drawLimit)
  return triangles
}

function grounded(root, minHeight, maxHeight) {
  const box = new T.Box3().setFromObject(root,true)
  assert.ok(Math.abs(box.min.y)<1e-6)
  assert.ok(box.max.y>minHeight && box.max.y<maxHeight)
  return box
}

for (const id of ids) {
  test(id+' idles in place and keeps both boots grounded at either detail level', () => {
    const counts = [false,true].map(low => {
      const rig = wayfarer(id,low)
      const triangles = inspect(rig,6)
      const worldMatrices = () => {
        rig.updateMatrixWorld()
        const matrices = []
        rig.traverse(m => matrices.push(...m.matrixWorld.elements))
        return matrices
      }
      const initial = worldMatrices()
      for (const t of [.4,2,7.3,1240]) {
        rig.userData.tick(t)
        grounded(rig,1.88,2.24)
        assert.notDeepEqual(worldMatrices(),initial)
      }
      rig.userData.tick(0)
      assert.deepEqual(worldMatrices(),initial)
      dispose(rig)
      return triangles
    })
    assert.ok(counts[0]<10500 && counts[1]<counts[0]*.45)
  })
  test(id+' waypost stays inside the trail footprint at either detail level', () => {
    const counts = [false,true].map(low => {
      const post = waypost(id,low)
      const triangles = inspect(post,2)
      const {min,max} = grounded(post,2.7,2.9)
      assert.ok(Math.hypot(Math.max(-min.x,max.x),Math.max(-min.z,max.z))<=1.1)
      dispose(post)
      return triangles
    })
    assert.ok(counts[0]<3500 && counts[1]<counts[0]*.45)
  })
}

test('streamed rigs own their buffers and shared paints and release each once', () => {
  const scene = new T.Scene()
  const resources = root => {
    const set = new Set()
    root.traverse(m => {
      if (m.isMesh) set.add(m.geometry).add(m.material)
    })
    return set
  }
  for(const build of [wayfarer,waypost]) {
    const a=build('lea'), b=build('lea')
    scene.add(a,b)
    const owned=resources(a), remaining=resources(b)
    for (const r of owned) assert.ok(!remaining.has(r))
    const disposed=[]
    for (const r of [...owned,...remaining]) r.addEventListener('dispose',() => disposed.push(r))
    dispose(a)
    assert.equal(disposed.length,owned.size)
    assert.deepEqual(new Set(disposed),owned)
    assert.equal(a.parent,null)
    assert.equal(b.parent,scene)
    dispose(b)
  }
})
