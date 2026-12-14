import {initEconomy} from './economy.js'
import {initVoyages} from './voyages.js'

// A correction can never claw back materials already spent on an unlock. Only
// an unchanged, most recent economy snapshot can be rolled back in this session.
const undo = new WeakMap()
const budgetKeys = ['experiences','essence','treasure','key','creative','points','materials','counts','owned','opened','skills']
const baseKeys = ['xp','coins','wood','stone','skills','receipts','zone','boss','pack','artifacts']
const pick = (obj, keys) => Object.fromEntries(keys.map(k => [k, obj[k]]))
const budget = s => structuredClone({base:pick(s,baseKeys),rpg:pick(s.rpg,budgetKeys)})

export function localDay(d=new Date()) {
 return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function validDate(value) {
 const stamp=Date.parse(value)
 return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(stamp) &&
  new Date(stamp).toISOString().slice(0,10)===value && value>='1900-01-01' && value<=localDay()
}
export function initActivity(s) {
 const r=s.rpg
 initVoyages(r)
 initEconomy(s)
 for (const k of ['favorites','paused','claims']) {
  r[k]??=[]
  if(!Array.isArray(r[k]))throw Error('Ungültiger Lebenspfad')
 }
 r.feedback??={}
 if(typeof r.feedback!=='object'||Array.isArray(r.feedback))throw Error('Ungültiges Feedback')
 if(!r.claims.every(c=>c&&typeof c.id==='string'&&typeof c.on==='string'&&Number.isFinite(Date.parse(c.on))))throw Error('Ungültige Buchung')
 for(const h of s.history??[]){
  if(!h.uid||!h.on)continue
  if(typeof h.uid!=='string'||typeof h.on!=='string'||!Number.isFinite(Date.parse(h.on)))throw Error('Ungültiger Eintrag')
  if(h.reward&&(!h.reward.materials||typeof h.reward.materials!=='object'||
   !Number.isSafeInteger(h.xp)||!Number.isSafeInteger(h.reward.gold)))throw Error('Ungültige Belohnung')
 }
 if(!r.routines.every(q=>/^habit-[a-z0-9-]+$/i.test(q.id)&&Number.isSafeInteger(q.points)&&q.points>=1&&q.points<=100&&typeof q.cat==='string'))throw Error('Ungültige Dauerquest')
}

function dayOf(h) {
 return h.on || (h.date.length===10 ? h.date : localDay(new Date(h.date)))
}
export function rewardLimit(s,q,date){
 const same=[]
 const windowDays=q.repeat==='weekly'?7:1
 for (const h of [...s.history,...s.rpg.claims]) {
  if(h.xp===0)continue
  const on=h.paidOn||dayOf(h)
  if(h.id===q.id && Math.abs(Date.parse(date)-Date.parse(on))<windowDays*86400000)
   return windowDays===7?'Wochenbonus schon erhalten':'Tagesbonus schon erhalten'
  if(on===date)same.push(h)
 }
 if(same.some(h=>h.title?.trim().toLowerCase()===q.title.trim().toLowerCase()))return 'Gleichnamige Aktivität bereits belohnt'
 if(['routine-school','routine-lesson'].includes(q.id)&&same.some(h=>['routine-school','routine-lesson'].includes(h.id)))
  return 'Schultag und Unterricht teilen sich einen Bonus'
 if(['Lernen','Bewegung','Schule'].includes(q.cat)&&same.filter(h=>h.cat===q.cat).length>=3)return 'Drei Bereichsboni erreicht'
 if(same.length>=10)return 'Zehn Tagesboni erreicht'
 return ''
}

function details(input) {
 const minutes=input.minutes===''||input.minutes==null ? null : Number(input.minutes)
 if(!validDate(input.on) || (minutes!==null&&(!Number.isInteger(minutes)||minutes<1||minutes>1440)))return null
 return {on:input.on, date:new Date(input.on+'T12:00:00').toISOString(), minutes,
  note:String(input.note??'').trim().slice(0,280), result:String(input.result??'').trim().slice(0,180)}
}
export function recordActivity(s,q,input,grant){
 const info=details(input)
 if(!info)return {error:'Bitte prüfe Datum und Dauer.'}
 if(s.rpg.paused.includes(q.id))return {error:'Diese Dauerquest ist pausiert.'}
 if(!input.uid||s.history.some(h=>h.uid===input.uid) || s.rpg.claims.some(c=>c.uid===input.uid))return {error:'Schon eingetragen.'}
 const reason=rewardLimit(s,q,info.on)
 const xp=reason?0:q.points
 const h={...info,uid:input.uid,id:q.id,title:q.title,cat:q.cat,building:q.building,guild:q.guild||'',
  eventId:input.eventId??null,unit:q.unit||'Einheit',xp,reason}
 const before=budget(s)
 if(xp){
  h.paidOn=h.on
  const gold=Math.round(xp*.8)
  s.xp+=xp;s.coins+=gold;s.wood+=2;s.stone++
  s.skills[q.cat]=(Object.hasOwn(s.skills,q.cat)?Number(s.skills[q.cat])||0:0)+xp
  if(!s.receipts[q.id]||s.receipts[q.id]<h.on)s.receipts[q.id]=h.on
  const bonus=grant(s,q)
  const materials=Object.fromEntries(Object.entries(s.rpg.materials).map(([k,v])=>[k,v-before.rpg.materials[k]]).filter(([,n])=>n))
  h.reward={gold,materials,wood:2,stone:1,bonus}
 }
 s.history.push(h)
 undo.set(s,{before,after:budget(s),h})
 return {entry:h}
}

export function editActivity(h,input){
 const info=details(input)
 if(!info||h.on!==info.on)return false
 Object.assign(h,info)
 return true
}
export function canUndo(s,h){
 const last=undo.get(s)
 return last?.h===h&&h===s.history.at(-1)&&JSON.stringify(last.after)===JSON.stringify(budget(s))
}
export function removeActivity(s,h,rollback){
 const i=s.history.indexOf(h)
 if(i===-1||!h.uid||!h.on)return false
 if(rollback){
  if(!canUndo(s,h))return false
  const {before}=undo.get(s)
  for (const [k,v] of Object.entries(before.base))if(v!==undefined)s[k]=v
  Object.assign(s.rpg,before.rpg)
 }else if(h.xp){
  // Keep the paid slot, without personal notes or results.
  s.rpg.claims.push({uid:h.uid,id:h.id,cat:h.cat,on:h.paidOn})
 }
 if(h.eventId!=null){
  const event=s.events.find(e=>e.id===h.eventId)
  if(event)event.done=event.done.filter(d=>d!==h.on)
 }
 s.history.splice(i,1)
 undo.delete(s)
 return true
}
