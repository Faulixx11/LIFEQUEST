// Orvyn, keeper of the Mirror Archive. A chapter-specific presentation of
// the existing campaign "boss" ID; no quest or reward ownership here.
export const orvynStats=Object.freeze({
  hp:590,range:6.4,pace:2.35,reach:12,h:2.15,damage:19,tint:0xb8d9ff,
  level:15,element:'Spiegel'
})
export const orvynTechnique='Spiegelring: in der Mitte oder außerhalb des Rings bleiben. Kartenfelder: die markierten Kreise verlassen. Sternbild: die Lücken zwischen den Lichtfeldern nutzen. Nach jeder Prüfung öffnet sich der Kern.'
export function orvynPattern(phase,turn=0){
  if(phase<=1)return {mode:'mirror',radius:6.3,inner:2.65,ranged:false,offsets:[0],duration:1.75,angle:0,warning:'Spiegelring · Mitte oder außen!',colour:0xb8d9ff}
  if(phase===2)return {mode:'atlas',radius:1.42,inner:0,ranged:true,offsets:[-1,0,1],duration:1.63,angle:(turn%2)*Math.PI/2,warning:'Kartenfelder · Lichtkreise verlassen!',colour:0xf5bd84}
  return {mode:'constellation',radius:1.38,inner:0,ranged:true,offsets:[-2,-1,0,1,2],duration:1.58,angle:(turn%2)*Math.PI/2,warning:'Sternbild · Lücken zwischen den Feldern!',colour:0xd9afff}
}
export const orvynPhaseText=phase=>phase===2?'Orvyn · Kartenfelder erwachen': 'Orvyn · Das Sternbild öffnet sich'
export function buildOrvyn(root,group,sculpt){
  const {sin,cos,PI}=Math
  const ink=0x293950,silver=0xb6cfe2,blue=0x73c0dc,light=0xf0faff,gold=0xf1bd82,violet=0xc7a3ff
  const body=group(root),head=group(body,0,.91,.16)
  // Suspended archivist: tapered mantle, luminous faceted core, folded map
  // plates, articulated sleeves, independent orbital mirror frames.
  sculpt(body,(p,t)=>{
    p('rock',ink,0,-.18,0,.69,1.05,.48)
    p('gem',blue,0,.04,.48,.28,.59,.16,0,true)
    p('rock',silver,0,.47,0,.68,.22,.52)
    p('rock',ink,0,-1.03,0,.43,.28,.36)
    for(const s of [-1,1]){
      p('gem',silver,s*.44,-.28,.28,.3,.85,.19,-s*.12)
      t([s*.62,.43,0],[s*.52,-.72,.15],.055,gold)
      for(let j=0;j<4;j++)p('gem',j%2?blue:gold,s*(.42+.04*j),.28-j*.29,.44,.066,.15,.058,0,true)
    }
  })
  sculpt(head,(p,t)=>{
    p('rock',ink,0,0,0,.45,.46,.38)
    p('rock',silver,0,.08,.23,.38,.35,.19)
    p('gem',light,0,.015,.43,.14,.23,.06,0,true)
    p('gem',blue,0,.4,.03,.18,.29,.12,0,true)
    for(const s of [-1,1]){
      t([s*.28,.14,0],[s*.48,.46,-.08],.075,gold)
      p('gem',violet,s*.48,.5,-.08,.1,.19,.09,-s*.25,true)
    }
  })
  const sleeves=[]
  for(const s of [-1,1])sleeves.push(sculpt(group(body,s*.7,.37,0),(p,t)=>{
    p('rock',silver,0,0,0,.29,.28,.3)
    t([0,0,0],[s*.23,-.54,.06],.19,ink)
    p('gem',blue,s*.24,-.56,.16,.17,.34,.14,s*.24,true)
    p('rock',silver,s*.32,-.86,.18,.21,.25,.23)
  }))
  const mirrors=[]
  for(let i=0;i<6;i++)mirrors.push(sculpt(group(root),p=>{
    p('gem',silver,0,0,0,.43,.72,.125)
    p('gem',i%2?blue:violet,0,0,.11,.34,.59,.07,0,true)
    p('gem',ink,0,0,.18,.22,.43,.033)
    p('gem',light,0,0,.22,.09,.22,.024,0,true)
    for(const s of [-1,1])p('gem',gold,s*.31,0,0,.05,.22,.08,0,true)
  }))
  const crown=sculpt(group(body,0,1.49,0),p=>{
    p('ring',gold,0,0,0,.59,.59,.59,0,true)
    for(let i=0;i<8;i++){const a=i*PI/4;p('gem',i%2?light:violet,.59*cos(a),.59*sin(a),0,.08,.17,.08,a,true)}
  })
  const halo=sculpt(group(root),p=>{
    p('ring',violet,0,0,0,1.88,1.88,1.88,0,true)
    for(let i=0;i<12;i++){const a=i*PI/6;p('gem',i%2?gold:light,1.88*cos(a),1.88*sin(a),0,.07,.17,.07,a,true)}
  })
  const materials=[];root.traverse(o=>{if(o.material?.emissive)materials.push(o.material)})
  const pose=(t,moving,charge,recoil,freeze,flash,phase,spawn)=>{
    const stage=Math.max(1,Math.min(3,phase))
    body.position.y=orvynStats.h+.13*sin(t*2.1)+.14*charge
    body.rotation.x=-charge*.13+recoil*.16
    head.rotation.y=.12*sin(t*1.3)
    sleeves.forEach((g,i)=>{g.rotation.z=(i?1:-1)*(.18+.64*charge+.09*sin(t*3+i));g.rotation.x=-.19-.53*charge})
    crown.rotation.y=t*.6;crown.rotation.z=.13*sin(t*1.2)
    const count=stage===1?2:stage===2?4:6
    mirrors.forEach((g,i)=>{
      g.visible=i<count
      const a=i*2*PI/count+t*(stage===3?.64:.38)
      const r=1.36+(stage-1)*.19+charge*.38
      g.position.set(r*cos(a),orvynStats.h+.25*sin(t*2+i)+.24*(stage-1),r*sin(a))
      g.rotation.y=PI/2-a;g.rotation.z=.12*sin(t*2+i)
      g.scale.setScalar(1+charge*.12)
    })
    halo.visible=stage===3;halo.position.y=orvynStats.h+.65;halo.rotation.x=PI/2;halo.rotation.z=t*.32
    for(const m of materials){m.emissive.setHex(flash?0xffefcf:freeze?blue:charge?violet:0);m.emissiveIntensity=flash?.75:freeze?.5:charge*.45}
    root.scale.setScalar(spawn)
  }
  return {root,pose}
}
