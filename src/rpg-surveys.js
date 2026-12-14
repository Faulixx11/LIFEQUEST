// One-time survey rewards: discovery is earned in the virtual world, not by time or real activity.
import {regionalMarkets} from './rpg-content.js'
const data=[
 ['green','bark',90,12,4,20],['emerald','silk',100,12,4,20],
 ['plains','amberdust',100,12,4,20],['crystal','prismdust',130,16,6,25],
 ['shadow','silk',130,16,6,25],['moon','moonpetal',130,16,6,25],
 ['sun','sunstone',150,18,7,30],['coast','salt',180,22,8,35],
 ['frost','iceglass',170,20,8,35],['ruins','relicdust',170,20,8,35],
 ['dragon','emberglass',190,24,9,40],['peak','cloudfiber',220,26,10,45],
 ['astral','stardust',240,30,12,50],['eldoria','relicdust',260,32,12,50]
]
export const surveys=Object.freeze(Object.fromEntries(data.map(([region,material,xp,treasure,essence,coins])=>[region,Object.freeze({
 name:region==='eldoria'?'Eldoria':regionalMarkets[region][0].split(' · ')[1],material,xp,treasure,essence,coins
})])))
export function surveyed(s,region){
 if(!Object.hasOwn(surveys,region))return false
 if(region==='green')return !!(s.wilds?.fragment || (s.wilds?.collected?.includes('herb')&&s.wilds?.collected?.includes('chest')))
 if(['coast','peak','eldoria'].includes(region))return s.journey?.[region]?.sites?.length===2
 return !!s.wilds?.visited?.includes(region)
}
export function surveyHint(region){
 return region==='green'?'Finde Mondkraut und die erste Truhe am Ostweg oder befreie Sylvar.':
 ['coast','peak','eldoria'].includes(region)?'Untersuche beide Wegzeichen der Region.':'Betritt die Region in der Welt und entdecke sie.'
}
