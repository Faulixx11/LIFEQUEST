import {regionalMarkets,regionalMaterials} from './rpg-content.js'
import {surveys} from './rpg-surveys.js'

// Stock is a finite allotment of discounted regional goods, not a daily timer.
// Regular-price fallback orders and existing conversion recipes stay available.
const maximum=9
const slot=(region,i)=>'market_'+region+'_'+i
export const marketFlags=Object.keys(regionalMarkets).flatMap(region=>Array.from({length:maximum},(_,i)=>slot(region,i)))
export function supplyStatus(s,region){
 if(!Object.hasOwn(regionalMarkets,region))return null
 const surveyed=s.artifacts?.['survey_'+region]===true
 const expedition=(s.grand?.mastered??0)>0
 const capacity=3+(surveyed?3:0)+(expedition?3:0)
 const available=Array.from({length:capacity},(_,i)=>slot(region,i)).filter(key=>s.artifacts?.[key]!==true)
 return {capacity,remaining:available.length,next:available[0]??null,surveyed,expedition}
}

// Stable IDs for WORLD's physical resource nodes; these are a placement
// contract, not a claim that such nodes have already been placed.
export const regionalFinds=Object.freeze(Object.fromEntries(Object.entries(surveys).map(([region,entry])=>[region,entry.material])))
export function resourceSources(id,recipes){
 if(!Object.hasOwn(regionalMaterials,id))return null
 return {
  regions:Object.entries(regionalFinds).filter(([,material])=>material===id).map(([region])=>region),
  markets:Object.entries(regionalMarkets).filter(([,entry])=>entry[1].includes(id)).map(([region,[name]])=>({region,name})),
  recipes:Object.entries(recipes).filter(([,entry])=>Object.hasOwn(entry[2],id)).map(([key,[name,cost,reward]])=>({key,name,cost,count:reward[id]}))
 }
}
// Same permanent key as the optional real-activity route. The gate already
// checks this key and Sylvar's fragment; no new gate flag or reward currency.
export function forestKeyReady(s){
 const sites=s.wilds?.collected
 return s.wilds?.fragment===true && Array.isArray(sites) && sites.includes('herb') && sites.includes('chest')
}
export function unlockForestKey(s){
 if(!s.rpg||s.rpg.key||!forestKeyReady(s))return false
 s.rpg.key=true
 return true
}
