// Original pentatonic motifs. Sound starts only after a gesture.
const themes = {
 green:[62,69,74,76,69,66,64,69], home:[60,64,67,72,69,67,64,62],
 coast:[65,72,74,77,76,72,69,67], peak:[59,66,71,78,73,71,66,62],
 temple:[57,64,60,67,64,59,57,52], tide:[53,60,63,68,67,60,58,56],
 storm:[50,57,62,65,69,65,60,57]
}
export function score(ctx,s){
 const wind=ctx.createBufferSource(), tone=ctx.createBiquadFilter(), air=ctx.createGain()
 wind.buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const samples=wind.buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 wind.loop=true
 tone.type='lowpass'
 air.gain.value=0
 wind.connect(tone).connect(air).connect(ctx.destination)
 wind.start()
 let step=0
 function note(midi,volume,now){
  const osc=ctx.createOscillator(), envelope=ctx.createGain()
  osc.frequency.value=440*2**((midi-69)/12)
  envelope.gain.setValueAtTime(0,now)
  envelope.gain.linearRampToValueAtTime(volume,now+.08)
  envelope.gain.exponentialRampToValueAtTime(.00001,now+2.6)
  osc.connect(envelope).connect(ctx.destination)
  osc.start(now)
  osc.stop(now+2.7)
 }
 function tick(){
  const time=ctx.currentTime
  const rain=s.weather==='Regen'
  tone.frequency.setTargetAtTime((rain?1900:s.zone==='coast'?920:420)+120*Math.cos(step*.5),time,.45)
  air.gain.setTargetAtTime(document.hidden?0:s.ambience*.0015,time,.2)
  if(document.hidden||ctx.state!=='running')return
  const melody=themes[s.zone]||themes.green
  if(s.music>0){
   note(melody[step%8],s.music*.0007,time)
   if(step%4===0)note(melody[0]-12,s.music*.00045,time)
  }
  step++
 }
 tick()
 setInterval(tick,820)
 document.addEventListener('visibilitychange',tick)
}
