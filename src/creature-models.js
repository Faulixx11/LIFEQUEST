import {sculptWalker} from './creature-walkers.js'
// Original rigid-bone silhouettes, built with battle's existing batched sculptor.
const {sin,cos,PI}=Math
export function buildCatalogModel(root,k,group,sculpt){
  const torso=group(root),head=group(torso),segments=[],fins=[],orbits=[]
  const ink=0x202c49,light=0xffefcf,accent=k.tint,base=({
    bell:0x356b54,fox:0x8e5c4c,prism:0x426b86,moth:0x577697,ram:0x784c50,
    serpent:0xaf8758,snail:0x615175,lantern:0x287a86,lynx:0x574d78,kite:0x4a648e,
    jelly:0x754f8d,turtle:0x386f68
  })[k.model],sides=[-1,1]
  const part=(parent,fn,x=0,y=0,z=0)=>sculpt(group(parent,x,y,z),fn)
  const eyes=(p,x=.24,y=.08,z=.42)=>{for(const s of sides){
    p('clay',ink,s*x,y,z,.105,.12,.065);p('gem',light,s*x,y+.02,z+.05,.041,.065,.032,0,true)
  }}
  // The foot is the origin of each bone. Breathing and crouching alter the
  // hip height while the supporting diagonal (tripod for beetles) stays down.
  const feet=[]
  const legs=(x,z,r=.14,coat=base,sole=accent,style='paw')=>{
    const insect=style==='insect',bird=style==='bird'
    for(const s of sides)for(const d of insect?[-1,0,1]:bird?[0]:sides){
      const hip=k.h*.94,ankle=.75*r
      const foot=part(root,(p,t)=>{
        const knee=[insect?s*.03:0,hip*.53,bird?-.12:d*.06]
        t([insect?-s*.38:0,hip,0],knee,(bird||insect?.48:1.04)*r,coat)
        t(knee,[0,ankle,0],(bird||insect?.39:.77)*r,insect?sole:coat)
        p('clay',sole,0,ankle,.04,r,ankle,r*1.35)
        if(style==='paw')for(const toe of sides)p('rock',light,toe*r*.43,r*.45,r*1.05,r*.34,r*.34,r*.55)
        if(style==='bird')for(const toe of sides)t([0,ankle,0],[toe*r*.83,.04,.22],.038,sole)
        if(style==='hoof')p('gem',ink,0,r*.58,r*1.27,r*.12,r*.52,r*.26)
      },s*x,0,d*z)
      foot.matrixAutoUpdate=false
      feet.push({foot,z:d*z,sign:s*(insect?(d?1:-1):d||1)})
    }
  }
  let walker
  const plates=(p,count,r,y)=>{for(let i=0;i<count;i++){
    const a=2*PI*i/count;p('gem',i%2?light:accent,r*cos(a),y,r*sin(a),.12,.32,.13,a,true)
  }}
  switch(k.model){
    case 'bell':
      sculpt(torso,p=>{p('clay',base,0,.12,0,.6,.7,.54);p('ring',accent,0,-.23,0,.56,.11,.56);for(let i=0;i<7;i++)p('gem',accent,.48*cos(i*.9),-.22,.48*sin(i*.9),.16,.33,.13,i*.2,true)})
      sculpt(head,p=>{p('clay',light,0,.03,.35,.39,.3,.23);eyes(p,.15,.06,.55);p('gem',accent,0,.78,0,.18,.37,.18,0,true)})
      legs(.24,.24);break
    case 'fox':
    case 'lynx':{
      const fox=k.model==='fox'
      sculpt(torso,p=>{p('clay',base,0,0,0,.42,.46,.78);p('clay',light,0,-.08,.32,.34,.31,.43);for(let i=0;i<4;i++)p('gem',accent,0,.43,-.5+i*.27,.1,.2,.11,0,true)})
      head.position.set(0,.35,.61)
      sculpt(head,p=>{p('clay',base,0,0,0,.42,.42,.39);p('clay',light,0,-.16,.32,.28,.18,.28);eyes(p,.23,.06,.32);for(const s of sides){
        p('gem',base,s*.3,.43,0,.17,fox?.39:.27,.15,-s*.2)
        p('gem',accent,s*.3,.43,.09,.08,.22,.07,-s*.2,true)
        if(!fox)p('gem',ink,s*.32,.7,0,.043,.19,.04,-s*.2)
      }})
      legs(.26,.45)
      for(const s of fox?sides:[1])fins.push(part(torso,p=>{for(let i=0;i<3;i++)p(fox?'gem':'clay',i%2?accent:base,s*i*.12,i*.16,-.25-i*.29,.23-i*.04,.3-i*.045,.38,0,i===2)},s*.16,.18,-.64))
      break}
    case 'prism':
    case 'turtle':{
      const prism=k.model==='prism'
      sculpt(torso,p=>{p('clay',base,0,0,0,.69,.38,.84);p(prism?'rock':'clay',accent,0,.24,-.08,.66,.47,.77);for(let i=0;i<6;i++){
        const a=i*PI/3;p(prism?'gem':'bark',prism?(i%2?light:0x8bb1ff):base,.44*cos(a),.54,.48*sin(a),prism?.17:.09,prism?.5:.48,.14,a,true)
      }p('gem',light,0,.78,-.08,.19,.37,.2,0,true)})
      head.position.set(0,.03,.7)
      sculpt(head,p=>{p('clay',base,0,0,0,.31,.24,.37);eyes(p,.18,.03,.32)})
      legs(.51,.42,.16);break}
    case 'moth':
    case 'kite':{
      const kite=k.model==='kite'
      sculpt(torso,p=>{p('clay',base,0,0,0,.28,.39,.56);p('gem',accent,0,0,.12,.22,.38,.25,0,true)})
      head.position.set(0,.27,.39)
      sculpt(head,(p,t)=>{p('clay',base,0,0,0,.31,.3,.27);eyes(p,.16,.03,.23);for(const s of sides){t([s*.12,.17,0],[s*.36,.57,0],.035,light);p('gem',accent,s*.36,.57,0,.08,.14,.07,0,true)}})
      for(const s of sides)for(const d of sides)fins.push(part(torso,(p,t)=>{
        const span=kite?1.18:.85;t([0,0,0],[s*span,.2,d*.17],.07,base)
        for(let i=0;i<4;i++)p(kite?'gem':'clay',i%2?base:accent,s*(.18+i*.22),.05+i*.04,d*(.15+i*.13),.31,.1,.48-i*.045,s*.22,i===3)
      },s*.2,0,d*.22))
      break}
    case 'ram':
      sculpt(torso,p=>{p('rock',base,0,0,0,.63,.63,.87);p('clay',light,0,-.14,.36,.48,.41,.42);plates(p,7,.44,.53)})
      head.position.set(0,.36,.7)
      sculpt(head,(p,t)=>{p('clay',base,0,0,0,.45,.43,.42);eyes(p,.24,.04,.35);for(const s of sides){
        let last=[s*.29,.22,0];for(let i=0;i<8;i++){const a=i*.7,rr=.44-i*.037,next=[s*(.55+rr*cos(a)),.3+rr*sin(a),-.04];t(last,next,.12-i*.008,accent);last=next}
      }})
      legs(.39,.5,.18,base,accent,'hoof');break
    case 'serpent':
      sculpt(head,p=>{p('clay',base,0,0,.38,.39,.28,.45);p('gem',accent,0,.28,.43,.15,.28,.15,0,true);eyes(p,.23,.05,.69)})
      for(let i=0;i<7;i++)segments.push(part(torso,p=>{p('clay',i%2?accent:base,0,0,0,.32-i*.025,.24-i*.015,.34);p('gem',light,0,.19,0,.11,.17,.12,0,true)},0,0,-i*.25))
      break
    case 'snail':
      sculpt(torso,p=>{p('clay',base,0,-.13,0,.56,.24,.84);p('rock',base,0,.36,-.18,.64,.65,.53)})
      orbits.push(part(torso,p=>{for(let i=0;i<16;i++){const a=i*.48,r=.54-i*.027;p('gem',i%2?accent:light,r*cos(a),r*sin(a),.03,.12,.12,.1,a,true)}},0,.36,.38))
      head.position.set(0,0,.68)
      sculpt(head,(p,t)=>{p('clay',base,0,0,0,.3,.27,.33);for(const s of sides){t([s*.12,.1,0],[s*.24,.49,.1],.07,accent);p('clay',ink,s*.24,.49,.13,.11);p('gem',light,s*.24,.51,.22,.055,.07,.04,0,true)}})
      break
    case 'lantern':
      sculpt(torso,p=>{p('gem',accent,0,0,0,.32,.55,.32,0,true);p('rock',base,0,.5,0,.48,.14,.48);p('rock',base,0,-.5,0,.36,.13,.36);for(const s of sides)p('bark',light,s*.36,0,0,.07,1,.08)})
      sculpt(head,p=>eyes(p,.13,.09,.3))
      for(let i=0;i<4;i++){const a=i*PI/2;fins.push(part(torso,p=>{p('gem',base,0,-.28,0,.17,.42,.13);p('gem',accent,0,-.57,0,.09,.19,.09,0,true)},.43*cos(a),-.34,.43*sin(a)))}
      break
    case 'jelly':
      sculpt(torso,p=>{p('clay',base,0,0,0,.58,.32,.58);p('gem',accent,0,.24,0,.24,.44,.24,0,true);for(let i=0;i<8;i++){const a=i*PI/4;p('gem',accent,.47*cos(a),.12,.47*sin(a),.19,.4,.19,a,true)}})
      sculpt(head,p=>eyes(p,.19,.01,.51))
      for(let i=0;i<6;i++){const a=i*PI/3;fins.push(part(torso,p=>{p('clay',base,0,-.2,0,.09,.31,.09);p('gem',accent,0,-.49,0,.11,.23,.11,0,true)},.36*cos(a),-.21,.36*sin(a)))}
      break
    default: walker=sculptWalker(k,torso,head,sculpt,part,legs)
  }
  const evolved=walker?.evolved??part(torso,p=>{
    // Form silhouette follows the species rather than one universal crown.
    if(k.model==='fox'||k.model==='lynx'){for(const s of sides)p('gem',accent,s*.54,.25,-.68,.22,.36,.58,s*.35,true)}
    else if(k.model==='turtle'||k.model==='prism'||k.model==='snail'){plates(p,7,.52,.76);p('gem',light,0,1.04,-.1,.24,.4,.24,0,true)}
    else if(k.model==='ram'||k.model==='bell'){for(const s of sides)p('gem',light,s*.42,.85,0,.21,.53,.2,-s*.32,true)}
    else if(k.model==='serpent'){for(let i=0;i<6;i++)p('gem',accent,0,.34,-i*.25,.12,.28,.12,0,true)}
    else {for(let i=0;i<6;i++){const a=i*PI/3;p('gem',light,.74*cos(a),.08,.74*sin(a),.16,.34,.16,a,true)}p('gem',accent,0,.66,0,.21,.33,.21,0,true)}
  })
  const aura=part(torso,p=>{
    p('ring',accent,0,0,0,1.03,1.03,1.03,0,true)
    for(let i=0;i<8;i++)p('gem',light,1.03*cos(i*PI/4),1.03*sin(i*PI/4),0,.085,.085,.14,0,true)
  })
  aura.rotation.x=PI/2;aura.visible=false;evolved.visible=false
  const materials=[];root.traverse(o=>{if(o.material?.emissive)materials.push(o.material)})
  const setEvolution=n=>{evolved.visible=n>=3;aura.visible=n>=5}
  const floating=['moth','kite','lantern','jelly'].includes(k.model)
  const crawling=k.model==='snail'||k.model==='serpent'
  let resting=false,restBlend=0
  const setRoutine=value=>{resting=!!value}
  const pose=(t,moving,charge,recoil,freeze,flash,phase,spawn)=>{
    restBlend+=(Number(resting)-restBlend)*.13
    const beat=t*(walker?.cadence??8),stride=moving?Math.min(.23,k.h*.33):0
    const breathing=sin(t*(floating?3.4:2.6))*(floating?.15:.024)*(1-restBlend*.8)
    torso.position.y=k.h+breathing+Math.abs(sin(beat))*stride*.21-restBlend*(floating?.25:Math.min(.14,.12*k.h))
    torso.rotation.x=-charge*.13+recoil*.16*(1-restBlend)+restBlend*.1
    if(crawling){
      torso.position.y=k.model==='snail'?.37:.28
      torso.rotation.x=0
    }
    head.rotation.y=sin(t*1.6)*.13
    head.rotation.x=k.model==='serpent'?0:restBlend*.14+charge*.13+breathing*.32
    for(const {foot,z,sign} of feet){
      const lift=Math.max(0,sign*sin(beat))*stride*.62
      foot.position.y=lift
      foot.position.z=z-sign*cos(beat)*stride
      foot.scale.y=(torso.position.y-z*sin(torso.rotation.x)-lift)/k.h
      foot.updateMatrix()
      // Shear Z with height to keep the top of each stepping leg at its hip.
      foot.matrix.elements[6]=(z-foot.position.z)/(.94*k.h)
    }
    walker?.animate(t,stride,restBlend,charge,beat)
    segments.forEach((g,i)=>{
      const wave=t*4-i*.64,amplitude=moving?1:.4-restBlend*.31
      g.position.x=sin(wave)*.23*amplitude
      g.rotation.y=cos(wave)*.32*amplitude
    })
    fins.forEach((g,i)=>{g.rotation.z=sin(t*(floating?6:3)+i*PI)*(.34+charge*.26)*(1-restBlend*.85);g.rotation.y=sin(t*3+i)*.15})
    orbits.forEach(g=>g.rotation.z=t*.4)
    if(k.bossTier){evolved.visible=phase>=2;aura.visible=phase>=3}
    aura.rotation.z=t*.55
    for(const m of materials){m.emissive.setHex(flash?0xffebbe:freeze?0x53dfff:charge?accent:0);m.emissiveIntensity=flash?.8:freeze?.5:charge*.6}
    root.scale.setScalar(spawn*(k.bossTier?(k.bossTier==='major'?1.5:1.23):1))
  }
  return {root,pose,setEvolution,setRoutine}
}
