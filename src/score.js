import {currentPlace} from './continent.js'
// Original, synthesized regional music. The caller owns AudioContext and resume().
const themes = {
 green:[62,69,74,76,69,66,64,69], 'Emerald Highlands':[67,71,74,79,78,74,71,69],
 'Crystal Valley':[72,79,83,86,83,79,76,71],'Moonlight Forest':[64,69,72,76,79,76,72,71],
 Frostlands:[57,64,69,71,72,67,64,60],Shadowwood:[59,62,66,69,67,64,62,57],
 'Dragon Isles':[50,57,62,65,64,62,57,53],Sunreach:[57,58,61,64,65,61,58,57],
 'Golden Plains':[60,64,67,72,69,67,64,62],'Eternal Ruins':[55,62,67,65,62,58,60,55],
 'Astral Realm':[61,68,73,80,78,73,71,68],
 coast:[65,72,74,77,76,72,69,67], peak:[59,66,71,78,73,71,66,62],
 temple:[57,64,60,67,64,59,57,52], tide:[53,60,63,68,67,60,58,56],
 storm:[50,57,62,65,69,65,60,57],
 eldoria:[60,67,71,76,74,71,67,64], mirror:[64,71,76,79,78,76,71,67],
 Copperwood:[57,64,69,72,76,72,67,64], Mistfen:[55,62,65,69,67,65,60,62],
 'Amber Dunes':[62,65,69,73,74,69,65,64], 'Obsidian Reach':[48,55,60,63,67,63,58,55],
 'Violet Heath':[65,69,74,77,81,77,74,72], 'Ivory Karst':[60,67,72,76,79,74,72,67],
 'Ember Grove':[57,60,64,69,72,69,65,64], 'Glass Glacier':[69,76,81,84,86,81,79,76],
 Petalvale:[72,76,79,83,84,79,77,76], Windsteppe:[55,62,67,71,74,71,69,62]
}
const activeScores=new WeakMap()
const level=value=>Number.isFinite(value)?Math.min(100,Math.max(0,value))/100:0
const ownTheme=key=>Object.hasOwn(themes,key)
const regionNames=Object.freeze({
 green:'green',Greenhaven:'green',emerald:'Emerald Highlands',crystal:'Crystal Valley',
 frost:'Frostlands',shadow:'Shadowwood',moon:'Moonlight Forest',sun:'Sunreach',
 plains:'Golden Plains',ruins:'Eternal Ruins',dragon:'Dragon Isles',astral:'Astral Realm',
 coast:'coast','Silver Coast':'coast',peak:'peak',Stormpeak:'peak',redwood:'Copperwood',
 marsh:'Mistfen',dunes:'Amber Dunes',basalt:'Obsidian Reach',lavender:'Violet Heath',
 karst:'Ivory Karst',autumn:'Ember Grove',glacier:'Glass Glacier',blossom:'Petalvale',
 steppe:'Windsteppe',Eldoria:'eldoria'
})
const regionTheme=name=>Object.hasOwn(regionNames,name)?regionNames[name]:ownTheme(name)?name:null
export function scoreTheme(state,region){
 const place=currentPlace(state)
 return place==='green'?(regionTheme(region)??regionTheme(state.wilds?.currentName)??'green'):regionTheme(place)??'green'
}
const moods=Object.freeze({
 travel:{transpose:0,volume:1,bass:4,rest:0,texture:'sine'},
 quiet:{transpose:-12,volume:.68,bass:8,rest:2,texture:'sine'},
 wonder:{transpose:0,volume:.85,bass:4,rest:0,texture:'triangle'},
 shelter:{transpose:0,volume:.65,bass:8,rest:4,texture:'sine'}
})
export function scoreMood(state,override,hour=new Date().getHours()){
 if(Object.hasOwn(moods,override))return override
 const time=state.time==='Auto'?(hour>=21||hour<6?'Nacht':hour>=18||hour<8?'Abend':'Tag'):state.time
 if(time==='Nacht'||time==='Abend')return 'quiet'
 if(state.weather==='Regen'||state.weather==='Schnee')return 'shelter'
 return 'travel'
}

// Independent music and ambience buses preserve the existing 0–100 save settings.
// No context is created/resumed here, so autoplay remains under caller control.
export function score(ctx,s,{visibility=globalThis.document,clock=globalThis,random=Math.random}={}){
 const previous=activeScores.get(ctx)
 if(previous?.state===s)return previous.controller
 previous?.controller.dispose()
 const music=ctx.createGain(), air=ctx.createGain(), tone=ctx.createBiquadFilter()
 music.gain.value=0;air.gain.value=0;tone.type='lowpass'
 music.connect(ctx.destination);tone.connect(air).connect(ctx.destination)
 const noise=ctx.createBuffer(1,Math.max(1,Math.floor(ctx.sampleRate*3)),ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=random()*2-1
 let timer=null,wind=null,step=0,region=null,disposed=false,scene=null
 const voices=new Set()
 const disconnect=node=>{try{node.disconnect()}catch{}}
 const stop=(node,when)=>{try{node.stop(when)}catch{}}
 function bus(param,value,now,seconds=.12){
  param.cancelScheduledValues(now)
  param.setTargetAtTime(value,now,seconds)
 }
 function note(midi,volume,now,duration,type='sine'){
  const osc=ctx.createOscillator(), envelope=ctx.createGain()
  osc.type=type;osc.frequency.value=440*2**((midi-69)/12)
  envelope.gain.setValueAtTime(0,now)
  envelope.gain.linearRampToValueAtTime(volume,now+.08)
  envelope.gain.exponentialRampToValueAtTime(.00001,now+duration)
  osc.connect(envelope).connect(music)
  const voice={osc,envelope}
  voices.add(voice)
  osc.onended=()=>{voices.delete(voice);disconnect(osc);disconnect(envelope)}
  osc.start(now);osc.stop(now+duration+.08)
 }
 function stopVoices(now,immediate=false){
  for(const voice of voices){
   if(immediate){disconnect(voice.osc);disconnect(voice.envelope);voice.osc.onended=null}
   stop(voice.osc,immediate?now:now+.12)
  }
  if(immediate)voices.clear()
 }
 function startWind(){
  if(wind)return
  const source=ctx.createBufferSource()
  source.buffer=noise;source.loop=true;source.connect(tone)
  source.onended=()=>disconnect(source)
  source.start();wind=source
 }
 function stopWind(now){
  if(!wind)return
  const source=wind;wind=null
  stop(source,now);disconnect(source);source.onended=null
 }
 function canPlay(){return !disposed&&!visibility?.hidden&&ctx.state==='running'}
 function pause(){
  if(timer!==null){clock.clearInterval(timer);timer=null}
  const now=ctx.currentTime
  bus(music.gain,0,now,.025);bus(air.gain,0,now,.025)
  stopWind(now);stopVoices(now)
 }
 function tick(){
  if(!canPlay()){pause();return}
  const now=ctx.currentTime
  const rain=s.weather==='Regen'
  const place=currentPlace(s)
  const context=scene?.zone===s.zone&&scene?.place===place?scene:null
  const next=scoreTheme(s,context?.region)
  const mood=moods[scoreMood(s,context?.mood)]
  if(next!==region){region=next;step=0}
  bus(music.gain,level(s.music),now)
  bus(air.gain,level(s.ambience)*(context?.spatialAmbience?.04:.15),now)
  if(level(s.ambience)>0)startWind()
  else stopWind(now)
  tone.frequency.setTargetAtTime((rain?1900:place==='coast'?920:place==='peak'?640:420)+120*Math.cos(step*.5),now,.45)
  const melody=themes[region]
  if(level(s.music)>0){
   // Moods change orchestration at the next beat without resetting the regional melody.
   if(!mood.rest||step%mood.rest!==mood.rest-1)
    note(melody[step%melody.length]+mood.transpose,.07*mood.volume,now,step%4===3?1.35:2.6,mood.texture)
   if(step%mood.bass===0)note(melody[0]-12,.045*mood.volume,now,3.1)
   if(step%8===4&&mood.rest===0)note(melody[2]-12,.025*mood.volume,now,2.1,'triangle')
  }
  step++
 }
 function sync(){
  if(!canPlay()){pause();return}
  if(timer!==null)return
  tick()
  timer=clock.setInterval(tick,820)
 }
 const controller={
  // Transient only: integration passes active biome ID/name, optional mood and whether
  // spatial ambience is active. Call on scene updates, never persist this object.
  setScene({region,mood,spatialAmbience=false}={}){
   if(disposed)return
   scene={zone:s.zone,place:currentPlace(s),region:regionTheme(region),mood:Object.hasOwn(moods,mood)?mood:null,spatialAmbience:spatialAmbience===true}
  },
  dispose(){
   if(disposed)return
   disposed=true
   if(timer!==null){clock.clearInterval(timer);timer=null}
   visibility?.removeEventListener('visibilitychange',sync)
   ctx.removeEventListener?.('statechange',sync)
   stopWind(ctx.currentTime);stopVoices(ctx.currentTime,true)
   disconnect(music);disconnect(tone);disconnect(air)
   if(activeScores.get(ctx)?.controller===controller)activeScores.delete(ctx)
  }
 }
 activeScores.set(ctx,{state:s,controller})
 visibility?.addEventListener('visibilitychange',sync)
 ctx.addEventListener?.('statechange',sync)
 sync()
 return controller
}
