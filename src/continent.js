import {chapterHubAt,chapterWorldPoint,chapterHubs} from './world-hubs.js'

// s.zone describes a renderer, not a town. Only the authored centre, never
// a distant random patch with that biome, participates in the chapter story.
export function currentPlace(s){
 const p=s.campPosition
 return s.zone==='green'&&p ? chapterHubAt(p.x,p.z)?.id??'green' : s.zone
}
export function normalizeContinent(s){
 const p=s.campPosition
 if(p&&![p.x,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<100000))delete s.campPosition
 const old=chapterHubs.find(h=>h.id===s.zone)
 const before=s.version<5
 // Old builds had an independent entrance to the coast after Elyr. Honor
 // those prior unlocks without awarding Sylvar's fragment or rewriting XP.
 if(before&&s.boss)s.wilds.open=true
 if(old){
  const local=p&&Math.abs(p.x)<26&&Math.abs(p.z)<26
  s.campPosition=chapterWorldPoint(old.id,local?p.x:0,local?p.z:12)
  s.zone='green'
 }
 if(s.zone==='green'&&s.campPosition?.x>=97.6&&!s.wilds.open)delete s.campPosition
 const visited=Array.isArray(s.hubs)?s.hubs:[]
 s.hubs=chapterHubs.filter(h=>visited.includes(h.id)||s.journey[h.id].met||s.journey[h.id].won||old===h).map(h=>h.id)
 s.version=5
}
export function chapterLocation(s,chapter,x,z){
 if(s.zone!=='green')return s.zone===chapter.id
 const p=s.campPosition,q=chapterWorldPoint(chapter.id,x,z)
 return !!p&&!!q&&Math.hypot(p.x-q.x,p.z-q.z)<4.25
}
