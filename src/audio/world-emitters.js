// Read-only audio adapter for the existing terrain/scene contract.
// No new world objects, game-state mutations, timers, or AudioContext ownership.
import {roadDistance, waterLevel} from '../world-atlas.js'
import {chapterHubs, chapterHubAt} from '../world-hubs.js'

const KINDS = ['water','forest','wind','settlement']
const GRID = 8, RINGS = 5, MAX_PER_KIND = 6
const DUNGEONS = new Set(['temple','tide','storm','mirror'])
const LEGACY = new Set(['coast','peak','eldoria'])
const TREES = Object.freeze({oak:.7,pine:.72,willow:.82,redwood:.95,palm:.42})
const GREEN_HOUSES = [[8.7,6.2],[-11,1.8],[-15,8.5],[16,3],[22,9],[-27,20]]
const GREEN_TREES = [[-6.19,9.33],[-8.37,5.25],[4.99,2.38],[8.43,12.86],[-8.1,-.75],[-9,-12],[8.35,-12]]
const LEGACY_HOUSES = [[-8,11],[7,10],[11,2],[-10,-2]]
const radii = {water:32,forest:24,wind:48,settlement:30}
const finitePoint = p => p && Number.isFinite(p.x) && Number.isFinite(p.z)
const strength = v => Math.max(0,Math.min(1,v))
const range = (x,z) => Math.max(Math.abs(x),Math.abs(z))
const square = (a,b) => (a.x-b.x)**2+(a.z-b.z)**2
const own = (o,k) => Object.hasOwn(o,k)
const point = (kind,x,z,power,radius=radii[kind]) => ({kind,x,z,strength:power,radius})

// Existing field camera yaw is measured towards the camera from the player,
// so its camera-right vector is (cos(yaw), -sin(yaw)), just like the mixer.
// Do not add PI when the goal is screen-relative stereo.
export function fieldAudioListener(player, cameraYaw=0) {
  return finitePoint(player) ? {
    x:player.x, z:player.z, yaw:Number.isFinite(cameraYaw)?cameraYaw:0
  } : null
}

export function worldAudioMode(map, zone) {
  if(DUNGEONS.has(zone))return null
  if(typeof map?.stream==='function')return 'atlas'
  return LEGACY.has(zone)?zone:null
}

function nearest(list, listener, kind) {
  const unique = new Map()
  for(const p of list) {
    if(p.kind!==kind || !finitePoint(p) || p.strength<=0)continue
    const d2=square(p,listener)
    if(d2>=p.radius**2)continue
    const key=p.x+','+p.z
    const old=unique.get(key)
    if(!old||p.strength>old.strength)unique.set(key,{...p,d2})
  }
  // Strongest audible sources win; stable ties do not depend on chunk order.
  const weight=p=>{
    const t=1-Math.sqrt(p.d2)/p.radius
    return p.strength*t*t*(3-2*t)
  }
  return [...unique.values()].sort((a,b)=>weight(b)-weight(a)||a.x-b.x||a.z-b.z)
    .slice(0,MAX_PER_KIND).map(({d2,...p})=>p)
}

function atlasBuildings(listener, map, into) {
  for(const [x,z] of GREEN_HOUSES)into.push(point('settlement',x,z,.85,24))
  for(const h of chapterHubs) {
    // Hub structure coordinates are chapter-local; convert once here.
    if(square(h,listener)>65**2)continue
    for(const p of h.structures)if(p.kind==='house'||p.kind==='archive'||p.kind==='lighthouse')
      into.push(point('settlement',h.x+p.x,h.z+p.z,p.kind==='house'?.8:.65,26))
  }
  // Only actual generated settlement landmarks, not every campfire or chest.
  for(const p of map.sites??[]) {
    if(finitePoint(p)&&p.loot==='camp'&&typeof p.id==='string'&&p.id.endsWith(':landmark'))
      into.push(point('settlement',p.x,p.z,.65,26))
  }
}

function legacyBuildings(zone, into) {
  if(zone==='eldoria'){
    const hub=chapterHubs.find(h=>h.id===zone)
    for(const p of hub.structures)if(p.kind==='house'||p.kind==='archive')
      into.push(point('settlement',p.x,p.z,.8,26))
  }else for(const [x,z] of LEGACY_HOUSES)into.push(point('settlement',x,z,.8,24))
}

function sampleTerrain(map, mode, cx, cz, seed, biomeAt) {
  const out=[]
  const visited=new Set()
  function sample(x,z) {
    const key=x+','+z
    if(visited.has(key))return
    visited.add(key)
    const y=map.height(x,z)
    if(!Number.isFinite(y))return
    const inside=range(x,z)<=48
    const water=mode==='atlas' ? y<(inside?-.39:waterLevel)-.03 :
      mode==='coast' ? y<-.70 && range(x,z)<44 : false
    if(water){
      out.push(point('water',x,z,.85))
      return
    }
    if(mode==='atlas'){
      const b=biomeAt?.(x,z,seed)
      // Canopy ambience is a biome-area approximation, not an assertion that
      // an individual tree exists at each sample. Existing authored trees are
      // added separately. Road and hub footprints keep urban sound distinct.
      const canopy=own(TREES,b?.shape)?TREES[b.shape]:0
      if(canopy && roadDistance(x,z)>3.5 && !chapterHubAt(x,z,28) &&
        (!inside||range(x,z)>15))out.push(point('forest',x,z,canopy))
      const relief=Number.isFinite(b?.relief)?b.relief:5
      const exposed=strength(.15+relief/55+(canopy?-.12:.12))
      out.push(point('wind',x,z,exposed))
    }else if(mode==='peak'&&range(x,z)<=24){
      out.push(point('wind',x,z,.9))
    }else if(mode==='coast'&&range(x,z)<=26){
      out.push(point('wind',x,z,.48))
    }
  }
  for(let i=-RINGS;i<=RINGS;i++)for(let j=-RINGS;j<=RINGS;j++)
    sample(cx+i*GRID,cz+j*GRID)
  // Narrow Greenhaven stream can fall between the coarse lattice points.
  // Read actual height; bridge decks and dry ground are never forced wet.
  if(mode==='atlas'&&Math.abs(cz+5)<=48)
    for(let x=Math.max(-40,cx-40);x<=Math.min(40,cx+40);x+=GRID)
      for(const z of [-8,-5,-2])sample(x,z)
  if(mode==='atlas')for(const [x,z] of GREEN_TREES)
    if(range(x-cx,z-cz)<=40)out.push(point('forest',x,z,.72,18))
  return out
}

// Single bounded cache per active scene. At most 121 coarse samples plus 33
// narrow-stream probes, refreshed only on an 8 m grid/scene/seed change.
// Sites are read live because streaming can change without crossing a cell.
export function createWorldEmitterResolver() {
  let cache=null
  return Object.freeze({
    resolve({map,zone,listener,seed=86603,weather='Sonne',biomeAt}={}) {
      const mode=worldAudioMode(map,zone)
      if(!mode||!finitePoint(listener)||typeof map?.height!=='function'){
        cache=null
        return []
      }
      const cx=Math.round(listener.x/GRID)*GRID,cz=Math.round(listener.z/GRID)*GRID
      if(!cache||cache.map!==map||cache.mode!==mode||cache.cx!==cx||cache.cz!==cz||
        cache.seed!==seed||cache.biomeAt!==biomeAt){
        cache={map,mode,cx,cz,seed,biomeAt,points:sampleTerrain(map,mode,cx,cz,seed,biomeAt)}
      }
      const points=cache.points.slice()
      if(mode==='atlas')atlasBuildings(listener,map,points)
      else legacyBuildings(mode,points)
      const windFactor=weather==='Regen'?1.35:weather==='Schnee'?1.2:1
      const adjusted=points.map(p=>p.kind==='wind'?{...p,strength:strength(p.strength*windFactor)}:p)
      return KINDS.flatMap(kind=>nearest(adjusted,listener,kind))
    },
    reset(){cache=null}
  })
}

// Field-to-runtime bridge: prevents terrain resolution on every animation frame.
// The runtime owns Web Audio, user gestures and persisted volume settings.
// The field supplies its existing elapsed seconds, map and current camera yaw.
export function createWorldAudioBridge(runtime,{resolver=createWorldEmitterResolver()}={}) {
  if(!runtime||['setScene','updateWorld','pauseScene'].some(k=>typeof runtime[k]!=='function'))
    throw new TypeError('Audio runtime contract required')
  let currentMap=null,currentZone=null,lastRegion=null,lastMood=null,lastTime=-Infinity
  function pause() {
    if(currentMap!==null)runtime.pauseScene()
    resolver.reset()
    currentMap=null;currentZone=null;lastRegion=null;lastMood=null;lastTime=-Infinity
  }
  return Object.freeze({
    frame({map,zone,player,yaw=0,seed=86603,weather='Sonne',biomeAt,elapsed,mood,ambience=100}={}) {
      const listener=fieldAudioListener(player,yaw)
      if(!map||!listener||typeof zone!=='string'||!Number.isFinite(elapsed)){
        pause();return false
      }
      if(map!==currentMap||zone!==currentZone){
        pause()
        currentMap=map;currentZone=zone
      }
      // A restarted scene clock is treated as a fresh sample, not a long lockout.
      if(elapsed>=lastTime&&elapsed-lastTime<.1-1e-8)return false
      lastTime=elapsed
      const mode=worldAudioMode(map,zone)
      const regional=mode==='atlas'?(chapterHubAt(listener.x,listener.z)?.id??
        biomeAt?.(listener.x,listener.z,seed)?.id??zone):zone
      if(regional!==lastRegion||mood!==lastMood){
        runtime.setScene({region:regional,mood})
        lastRegion=regional;lastMood=mood
      }
      // Dungeons keep their own score; no outdoor sources in a local temple.
      if(!mode)return false
      const emitters=Number.isFinite(ambience)&&ambience>0?
        resolver.resolve({map,zone,listener,seed,weather,biomeAt}):[]
      return runtime.updateWorld(listener,emitters)
    },
    pause
  })
}
