// AUDIO #39: optional integration adapter. No new AudioContext, save fields or
// automatic resume. All three modules share the caller-owned context.
import {score} from '../score.js'
import {createSoundscape} from './soundscape.js'
import {createFeedback} from './feedback.js'

const instances=new WeakMap()
const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)
export function createAudioRuntime(ctx,state,{visibility=globalThis.document,clock=globalThis,random=Math.random}={}){
 const previous=instances.get(ctx)
 if(previous?.state===state)return previous.runtime
 previous?.runtime.dispose()
 const music=score(ctx,state,{visibility,clock,random})
 const space=createSoundscape(ctx,{visibility})
 const feedback=createFeedback(ctx,{visibility,getVolume:()=>state.volume})
 let disposed=false,region,mood,spatial=false
 let lastUpdate=-Infinity,previousZone=state.zone
 const available=()=>!disposed&&!visibility?.hidden&&ctx.state==='running'
 function applyScene(){music.setScene({region,mood,spatialAmbience:spatial})}
 function resetSpatial(){
  space.pause();spatial=false;lastUpdate=-Infinity
 }
 const runtime=Object.freeze({
  // Invoke directly from a trusted gesture; never from an automatic frame update.
  async unlockFromGesture(){
   if(disposed||visibility?.hidden||ctx.state==='closed')return false
   if(ctx.state!=='running'){
    try{await ctx.resume()}catch{return false}
   }
   return available()
  },
  setScene({region:nextRegion,mood:nextMood}={}){
   if(disposed)return
   if(previousZone!==state.zone){resetSpatial();previousZone=state.zone}
   region=nextRegion;mood=nextMood;applyScene()
  },
  // Nearby emitters only. Existing game loop may call this every frame:
  // spatial mixing is capped at ten updates per second of audio time.
  updateWorld(listener,emitters){
   if(disposed)return false
   if(previousZone!==state.zone){runtime.pauseScene();previousZone=state.zone}
   if(!point(listener)||!Array.isArray(emitters)){
    resetSpatial();applyScene();return false
   }
   if(!available())return false
   const enabled=Number.isFinite(state.ambience)&&state.ambience>0
   if(!enabled){
    resetSpatial();applyScene();return false
   }
   if(ctx.currentTime-lastUpdate<.1-1e-8)return false
   lastUpdate=ctx.currentTime
   if(!spatial){spatial=true;applyScene()}
   space.update(listener,emitters,state.ambience)
   return true
  },
  play(type){return available()&&feedback.play(type)},
  syncSettings(){
   if(disposed)return
   feedback.syncVolume()
   if(!Number.isFinite(state.ambience)||state.ambience<=0){resetSpatial();applyScene()}
   // Score reads music/ambience on its next scheduled beat.
  },
  pauseScene(){
   if(disposed)return
   resetSpatial();feedback.pause();region=undefined;mood=undefined;applyScene()
  },
  dispose(){
   if(disposed)return
   disposed=true
   feedback.dispose();space.dispose();music.dispose()
   if(instances.get(ctx)?.runtime===runtime)instances.delete(ctx)
  }
 })
 instances.set(ctx,{state,runtime})
 return runtime
}
