import {field} from './field.js'
import * as T from 'three'

// One renderer and one input target for every region.
export function world(canvas,s,hook){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const trip=field(renderer,canvas,s,hook)
 let last=0
 function frame(ms){
  requestAnimationFrame(frame)
  if(hook.busy()&&!['gear','profile'].includes(hook.page()))return
  const low=s.quality==='Low'||(s.quality==='Auto'&&innerWidth<740)
  if(document.hidden||ms-last<(hook.busy()?65:low?30:14))return
  trip.tick(Math.min(.055,(ms-last)/1000))
  last=ms
 }
 addEventListener('blur',trip.reset)
 addEventListener('keyup',trip.up)
 addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.altKey&&!e.metaKey)trip.key(e)})
 for(const type of ['down','move','up','cancel'])canvas['onpointer'+type]=e=>trip.pointer(type,e)
 canvas.onwheel=e=>trip.pointer('wheel',e)
 addEventListener('resize',trip.resize)
 const pos=s.zone==='green'&&s.campPosition
 if(pos&&(pos.x<97.6||s.wilds.open)){
  trip.start(s.zone,pos.x,pos.z)
  trip.warp(pos.x,pos.z)
 }else trip.start(s.zone)
 requestAnimationFrame(frame)
 return {...trip,setup:trip.refresh,switchTo:trip.start,photo(){
  trip.photo()
  canvas.toBlob(blob=>{if(blob)hook.download(blob,'Aetheria.png')})
 }}
}
