// One transaction checks the revision and stores both the snapshot and its predecessor.
const legacyKey = 'lifequest-v1'
export async function archive() {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open('lifequest-infinity', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('saves')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  db.onversionchange = () => db.close()
  let revision = 0
  function read(slot = 'current') {
    return new Promise((resolve, reject) => {
      const request = db.transaction('saves').objectStore('saves').get(slot)
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const row = request.result
        if (slot === 'current') revision = row?.revision ?? 0
        try {
          resolve(row?.raw ?? localStorage.getItem(legacyKey + (slot === 'current' ? '' : '-' + slot)))
        } catch (e) { reject(e) }
      }
    })
  }
  function write(raw, slot = 'current', preserve = false) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction('saves','readwrite')
      const store = tx.objectStore('saves')
      const current = store.get('current')
      let conflict = false
      current.onsuccess = () => {
        const previous = current.result
        if ((previous?.revision ?? 0) !== revision) {
          conflict = true
          tx.abort()
          return
        }
        if (preserve && previous) store.put(previous, 'previous')
        store.put({revision: revision + 1, raw}, slot)
      }
      tx.oncomplete = () => {
        if (slot === 'current') revision++
        resolve()
      }
      tx.onabort = () => reject(conflict ? Error('Ein anderer Tab hat gespeichert. Bitte exportieren und neu laden.') : tx.error)
    })
  }
  return {read,write}
}

// Up to level 100 the threshold stays at or below the old linear curve.
export const LEVEL_CAP=150
export function progress(xp) {
  let start = 0
  for (let level = 1; level < LEVEL_CAP; level++) {
    const cost = 65 + Math.floor(70 * (level - 1) / 98)
    if (xp < start + cost) return {level, percent: 100 * (xp - start) / cost, remaining: start + cost - xp}
    start += cost
  }
  return {level:LEVEL_CAP, percent:100, remaining:0}
}
