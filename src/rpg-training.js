// Optional virtual route to the same 12 combat talent points used by real activity.
// The budget is shared with the existing real-activity grant and respec.
import {surveys,surveyed} from './rpg-surveys.js'
const validCount=n=>Number.isSafeInteger(n)&&n>=0
const sites=(s,id)=>Array.isArray(s.journey?.[id]?.sites)&&[0,1].every(i=>s.journey[id].sites.includes(i))
const east=s=>Array.isArray(s.wilds?.collected)&&['herb','chest'].every(id=>s.wilds.collected.includes(id))
const wins=(s,id)=>s.journey?.[id]?.won===true
const firstExp=s=>validCount(s.grand?.completed)&&s.grand.completed>0
const mastery=s=>firstExp(s)&&validCount(s.grand.mastered)&&s.grand.mastered>0&&s.grand.mastered<=s.grand.completed
export const TRAINING_CAP=12
export const training=Object.freeze({
 east:['Spurenleser','Finde Mondkraut und die Truhe am Ostweg.',1,east],
 sylvar:['Waldhüter','Befreie Sylvar.',1,s=>s.wilds?.fragment===true],
 elyr:['Lichtwächter','Schließe den Waldtempel ab.',2,s=>s.boss===true],
 coast:['Gezeitenkundler','Entdecke beide Wegzeichen an der Silver Coast.',1,s=>sites(s,'coast')],
 nerida:['Stimme der Flut','Schließe die Geschichte der Silver Coast ab.',1,s=>wins(s,'coast')],
 peak:['Windkundler','Entdecke beide Wegzeichen in Stormpeak.',1,s=>sites(s,'peak')],
 auron:['Himmelslotse','Schließe die Geschichte von Stormpeak ab.',1,s=>wins(s,'peak')],
 atlas:['Wegekenner','Erfülle die Entdeckungsbedingungen von acht Regionen (Feldberichte).',1,s=>Object.keys(surveys).filter(id=>surveyed(s,id)).length>=8],
 expedition:['Sternenreisender','Schließe eine virtuelle Expedition ab.',1,firstExp],
 mastery:['Sternenmeister','Schließe eine Expedition mit beiden Relikten ab.',2,mastery]
})
export const trainingFlags=Object.keys(training).map(id=>'training_'+id)
export function trainingCapacity(s){
 const r=s.rpg
 if(!r||!validCount(r.points)||!Array.isArray(r.skills)||new Set(r.skills).size!==r.skills.length)return null
 const used=r.points+r.skills.length
 return Number.isSafeInteger(used)?Math.max(0,TRAINING_CAP-used):null
}
export function trainingStatus(s,id){
 if(!Object.hasOwn(training,id))return null
 const [name,goal,points,ready]=training[id],done=s.artifacts?.['training_'+id]===true
 const capacity=trainingCapacity(s)
 return {name,goal,points,done,ready:ready(s),award:capacity===null?0:Math.min(points,capacity)}
}
export function claimTraining(s,id){
 const status=trainingStatus(s,id)
 if(!status||status.done||!status.ready||!status.award||!s.artifacts)return false
 // Both writes belong to the same synchronous transaction and existing undo snapshot.
 s.rpg.points+=status.award
 s.artifacts['training_'+id]=true
 return true
}
