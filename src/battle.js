import * as T from 'three'
import {signatures} from './forge.js'
import {progress as levelProgress} from './archive.js'
import {biomeAt} from './wilds.js'
import {creatureCatalog,newPactIds,habitatVariant,creaturePattern} from './creature-catalog.js'
import {buildCatalogModel} from './creature-models.js'
import {ecologyEnvironment,routineSample,routineLabels,companionHint,hintText,legacyRoutineIds,ecologyProfile,researchWindow} from './creature-ecology.js'
import {orvynStats,orvynPattern,orvynPhaseText,orvynTechnique,buildOrvyn} from './orvyn.js'
import {siteSkill,chooseGuideSite,guideText} from './companion-guidance.js'
import {wildlifeRoutines} from './wildlife-social.js'

// The groups in these models are rigid animation bones. Combine their coloured
// surfaces once per bone so the antlers and individual leaves cost two draws.
const {PI,sin,cos,min,max,hypot}=Math, TAU=2*PI
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const group=(parent,x=0,y=0,z=0)=>{
  const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
}
export const species={
  hare:{name:'Mondhüpfer',hp:58,range:3.3,pace:3.5,reach:6,h:.65,damage:10,tint:0xb6b9ff},
  owl:{name:'Sternkauz',hp:74,range:7.5,pace:2.7,reach:8,h:1.48,damage:13,tint:0xba83f9},
  ray:{name:'Azursegler',hp:88,range:6.7,pace:2.95,reach:9,h:1.27,damage:14,tint:0x65e5ff},
  crab:{name:'Klippenknirps',hp:123,range:3.5,pace:1.8,reach:7,h:.51,damage:17,tint:0x69f5e1},
  drake:{name:'Glutkamm',hp:135,range:7.3,pace:3,reach:10,h:1.65,damage:18,tint:0xff8430},
  mini:{name:'Sylvar · Mondhirsch',hp:262,range:5,pace:3.1,reach:10,h:1.43,damage:17,tint:0xffe786},
  wisp:{name:'Flimmerfalter',hp:42,range:6.7,pace:2.55,reach:8.4,h:1.55,damage:9,tint:0xff9dee},
  slime:{name:'Knospenspringer',hp:53,range:4.7,pace:2.4,reach:7.6,h:.65,damage:12,tint:0xbbff7b},
  golem:{name:'Runenkoloss',hp:96,range:3.4,pace:1.85,reach:8.8,h:1.42,damage:18,tint:0x84e8ff},
  boss:{name:'Elyr · Hüter des Waldes',hp:530,range:4.8,pace:2.95,reach:11.5,h:2.18,damage:19,tint:0x69ffdf}
}

// Fixed regional levels. Each pact has its own field perk and resonance effect.
const traits={
  slime:[1,'Blatt','Knospenquell','heal','run',1.09,'Blütenkrone'],
  wisp:[2,'Licht','Lichtstrom','mana','jump',1.15,'Sonnenfalter'],
  golem:[4,'Stein','Runenschild','shield','run',1.08,'Goldkoloss'],
  hare:[2,'Mond','Mondsprung','stamina','jump',1.22,'Silberohr'],
  owl:[3,'Wind','Sternwind','haste','jump',1.19,'Nachtstern'],
  ray:[6,'Wasser','Gezeitenlied','heal','run',1.16,'Wellenkrone'],
  crab:[7,'Kristall','Korallenwall','shield','run',1.12,'Riffkönig'],
  drake:[9,'Feuer','Glutfunke','power','jump',1.17,'Sonnenkamm'],
  mini:[8,'Mond','Geweihlicht','power','run',1.18,'Vollmondhirsch']
}
Object.assign(species,creatureCatalog)
export const pactIds=[...Object.keys(traits),...newPactIds]
const isBoss=type=>type==='boss'||type==='mini'||!!creatureCatalog[type]?.bossTier
const isDiscoverable=type=>Object.hasOwn(traits,type)||Object.hasOwn(creatureCatalog,type)
for(const [id,[level,element,ability,effect,perk,multiplier,form]] of Object.entries(traits))
  Object.assign(species[id],{level,element,ability,effect,perk,multiplier,form})
for(const id of legacyRoutineIds)species[id].exploration=ecologyProfile(id).exploration
export function activeBond(s){
  const id=s.rpg?.pet?.slice(7)
  if(!id||s.rpg.pet!=='aether_'+id||!pactIds.includes(id)||!s.fauna?.bonds?.[id])return null
  return {id,...species[id],level:s.fauna.bonds[id].level}
}
export function travelBoost(s,perk){
  const bond=activeBond(s)
  return bond?.perk===perk?bond.multiplier:1
}
export function faunaPet(s){
  const bond=activeBond(s)
  if(!bond)return null
  const holder=new T.Group(),{root,pose,setEvolution,setRoutine}=creature(holder,bond.id)
  const scale=(bond.id==='mini'?.26:bond.id==='golem'?.37:.5)
  const crown=sculpt(group(holder,0,.68,0),p=>{
    p('ring',0xfed681,0,0,0,.27,.11,.14)
    for(let i=-1;i<=1;i++)p('gem',bond.tint,i*.19,.095,0,.05,i?.09:.15,.06,0,true)
  })
  // Derive animation from the actual follower transform already set by field.
  // Simulation time, not wall-clock time, controls movement, rest and feedback.
  const grounded=bond.model?!['moth','kite','jelly','lantern','bell'].includes(bond.model):['hare','crab','golem','slime','mini'].includes(bond.id)
  holder.userData.grounded=grounded
  const previous=vec()
  let lastTime=null,idle=0,movement=0,resonance=0,lastLevel=bond.level,lastXp=s.fauna.bonds[bond.id].xp
  holder.userData.tick=t=>{
    const current=s.fauna?.bonds?.[bond.id]
    if(!current)return
    const dt=lastTime===null?0:t-lastTime,gap=dist(previous,holder.position)
    const valid=dt>0&&dt<=.25&&gap<3
    if(valid){
      const speed=gap/dt
      movement+=(Number(speed>.65)-movement)*(1-Math.exp(-dt*12))
      idle=speed>.65?0:idle+dt
      resonance=max(0,resonance-dt)
    }else if(dt<0||dt>.25||gap>=3){movement=0;idle=0}
    previous.copy(holder.position);lastTime=t
    const level=current.level
    if(level>lastLevel||level===lastLevel&&current.xp>lastXp)resonance=.85
    lastLevel=level;lastXp=current.xp
    const moving=movement>.45,resting=idle>1.8&&!moving&&resonance===0
    holder.userData.motion=resonance>0?'resonating':moving?'following':resting?'resting':'idle'
    crown.visible=level>=3&&!setEvolution
    setEvolution?.(level)
    setRoutine?.(resting)
    crown.rotation.y=t*(resonance>0?2.3:1.7)
    const size=scale*(1+.035*(level-1))
    root.position.y=(grounded?0:-bond.h*size)+(resonance>0?.14*sin(PI*(1-resonance/.85)):0)
    pose(t,moving,0,0,0,0,1,size)
  }
  holder.userData.tick(0)
  return holder
}

function sculpt(bone,make){
  const primitive={
    clay:new T.IcosahedronGeometry(1,1), gem:new T.OctahedronGeometry(1),
    rock:new T.DodecahedronGeometry(1), bark:new T.CylinderGeometry(.63,1,1,7),
    ring:new T.TorusGeometry(1,.035,5,44)
  }
  const up=vec(0,1,0),temp=vec(),matrix=new T.Matrix4(),normal=new T.Matrix3()
  const layers=[0,1].map(()=>({p:[],n:[],c:[],i:[]}))
  function part(shape,c,x,y,z,w,h=w,d=w,roll=0,glowing=false){
    const g=primitive[shape],{position,normal:n}=g.attributes
    const layer=layers[+glowing],offset=layer.p.length/3,colour=new T.Color(c)
    const orient=typeof roll==='number'?new T.Quaternion().setFromAxisAngle(vec(0,0,1),roll):roll
    matrix.compose(vec(x,y,z),orient,vec(w,h,d));normal.getNormalMatrix(matrix)
    for(let i=0;i<position.count;i++){
      temp.fromBufferAttribute(position,i).applyMatrix4(matrix);layer.p.push(temp.x,temp.y,temp.z)
      temp.fromBufferAttribute(n,i).applyMatrix3(normal).normalize();layer.n.push(temp.x,temp.y,temp.z)
      layer.c.push(colour.r,colour.g,colour.b)
    }
    if(g.index)for(const i of g.index.array)layer.i.push(i+offset)
    else for(let i=0;i<position.count;i++)layer.i.push(i+offset)
  }
  function twig(a,b,r,c){
    let start=vec(...a),end=vec(...b),dir=end.clone().sub(start),mid=start.lerp(end,.5)
    let length=dir.length()
    part('bark',c,mid.x,mid.y,mid.z,r,length+r*.52,r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  make(part,twig)
  for(let j=0;j<2;j++){
    const {p,n,c,i}=layers[j]
    if(!i.length)continue
    const geo=new T.BufferGeometry()
    geo.setIndex(i);geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
    const material=j?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):new T.MeshStandardMaterial({roughness:.65,metalness:.09,vertexColors:true})
    const o=new T.Mesh(geo,material)
    o.castShadow=!j;o.receiveShadow=!j;bone.add(o)
  }
  Object.values(primitive).forEach(g=>g.dispose())
  return bone
}

export function creature(parent,type,aspect){
  const root=group(parent)
  if(type==='boss'&&aspect==='eldoria')return buildOrvyn(root,group,sculpt)
  if(Object.hasOwn(creatureCatalog,type))return buildCatalogModel(root,creatureCatalog[type],group,sculpt)
  const torso=group(root),head=group(torso)
  const sides=[-1,1],wings=[],arms=[],stones=[],pendants=[]
  const gold=0xefbc61,pale=0xffedb6,ink=0x112036,aqua=0x6affed,fern=0x1e7661,teal=0x12474c
  const kind=species[type],boss=type==='boss'
  if(type==='mini'||type==='hare'){
    // Sylvar carries a moon suspended between two flowering antlers.
    const stag=type==='mini',fur=stag?0x2d6871:0x9cadfc,belly=stag?0xe4c690:0xf2faff
    sculpt(torso,p=>{
      p('clay',fur,0,0,0,stag?.72:.46,stag?.8:.48,stag?1.26:.5)
      p('clay',belly,0,-.08,stag?.58:.19,stag?.55:.39,stag?.68:.41,stag?.69:.36)
      p('clay',belly,0,.19,stag?-1.26:-.43,.25,.28,.32)
      if(stag){
        p('clay',fur,0,.51,.86,.54,.91,.52)
        for(let i=0;i<5;i++)p('gem',i%2?gold:aqua,0,.64+i*.06,-1+i*.36,.16,.34,.21,0,true)
        for(const k of sides)for(let i=0;i<5;i++)p('gem',gold,k*.64,.22,-.65+.32*i,.08,.23,.09,k*.18)
      }
    })
    for(const k of sides)for(const j of sides)arms.push(sculpt(group(torso,k*(stag?.39:.29),-.17,j*(stag?.69:.26)),(p,t)=>{
      const h=stag?1.11:.36
      t([0,0,0],[0,-h*.52,-.1*j],stag?.24:.14,fur)
      t([0,-h*.52,-.1*j],[0,-h,.03],stag?.16:.11,belly)
      p('rock',stag?gold:fur,0,-h,.06,.17,.13,.24)
    }))
    head.position.set(0,stag?1.23:.44,stag?1.14:.36)
    sculpt(head,(p,t)=>{
      p('clay',fur,0,0,0,.54,.55,.49)
      p('clay',belly,0,-.15,.34,.32,.27,stag?.46:.2)
      p('gem',ink,0,-.1,stag?.76:.53,.106,.072,.054)
      p('gem',aqua,0,.25,.44,.112,.22,.07,0,true)
      for(const k of sides){
        p('clay',ink,k*.28,.016,.41,.087,.127,.067,k*.19)
        p('clay',pale,k*.28,.043,.468,.04,.05,.024,0,true)
        const a=stag?1.13:.34,x=k*(stag?.56:.35),y=stag?.22:.78
        p('clay',fur,x,y,0,.158,stag?.44:.64,.17,-k*a)
        p('gem',stag?gold:0xffb5c5,x,y,.13,.09,stag?.31:.49,.07,-k*a)
        if(stag){
          let last=[k*.32,.35,-.1]
          for(let j=0;j<4;j++){
            const x=k*(.54+.33*j),y=.77+.24*j
            t(last,[x,y,0],.14-j*.018,gold)
            t([x,y,0],[x-.07*k,y+.49,0],.072,gold)
            p('gem',aqua,x-.07*k,y+.54,0,.103,.25,.11,-k*.21,true)
            last=[x,y,0]
          }
        }
      }
      if(stag){
        p('ring',gold,0,1.37,0,.41)
        p('gem',pale,0,1.37,0,.18,.32,.18,0,true)
      }
    })
  }else if(type==='ray'||type==='owl'||type==='drake'){
    const ray=type==='ray',owl=type==='owl',coat=ray?0x307db6:owl?0x583f84:0xb93452
    sculpt(torso,p=>{
      p('clay',coat,0,0,0,.54,ray?.26:.67,ray?.81:.51)
      p('clay',pale,0,-.1,.13,.46,ray?.18:.55,ray?.7:.45)
      for(let j=0;j<5;j++)p('gem',j%2?gold:kind.tint,0,-j*.059,-.46-j*.21,.19-j*.023,.17,.35,0,true)
    })
    head.position.set(0,ray?.04:.5,ray?.51:.26)
    sculpt(head,p=>{
      p('clay',coat,0,0,0,.53,ray?.25:.49,.43)
      for(const k of sides){
        if(!ray)p('gem',owl?coat:gold,k*.37,.37,0,.15,.4,.14,-k*.45)
        if(owl)p('clay',pale,k*.23,0,.29,.26,.273,.15)
        p('clay',ink,k*.23,.02,owl?.415:.34,.126,.129,.087)
        p('gem',kind.tint,k*.23,.045,owl?.49:.419,.049,.097,.04,0,true)
      }
      if(owl)p('gem',gold,0,-.12,.434,.113,.171,.18)
      if(type==='drake'){
        p('rock',0xde5b3e,0,-.14,.47,.33,.23,.39)
        p('gem',0xffe491,0,.4,.27,.15,.37,.11,0,true)
        for(const k of sides){
          p('gem',ink,k*.128,-.06,.77,.048,.057,.048)
          p('gem',pale,k*.177,-.31,.662,.058,.13,.057)
          p('gem',gold,k*.47,-.02,.08,.28,.094,.1,k*.41)
        }
      }
    })
    for(const k of sides)wings.push(sculpt(group(torso,k*.38,.09,0),(p,t)=>{
      if(type==='drake'){
        t([0,0,0],[k*.69,.51,0],.1,gold)
        t([k*.69,.51,0],[k*1.35,-.11,0],.075,gold)
        for(let i=0;i<5;i++){
          const x=.23+i*.226,y=.12-.05*Math.abs(i-2)
          p('gem',i%2?0xf06831:coat,k*x,y,0,.31,.52,.09,k*.17)
          p('gem',kind.tint,k*x,y,.1,.047,.39,.036,k*.17,true)
        }
        return
      }
      const span=owl?.91:1.26
      t([0,0,.21],[k*span,.13,.13],.092,gold)
      for(let i=0;i<6;i++){
        const u=i/5,x=k*(.1+span*u)
        p(ray?'clay':'gem',i%2?coat:kind.tint,x,.13*u,-.15,.31,.112,.83-.47*u)
        p('gem',pale,x,.095+.13*u,-.14,.073,.035,.23-.13*u,0,true)
      }
    }))
  }else if(type==='crab'){
    sculpt(torso,(p,t)=>{
      p('rock',0xc05245,0,0,0,.79,.43,.63)
      p('rock',0xffb062,0,.16,0,.7,.33,.57)
      p('gem',kind.tint,0,.39,0,.29,.51,.27,0,true)
      for(const k of sides){
        p('clay',ink,k*.26,.22,.45,.12,.17,.11)
        p('clay',pale,k*.26,.26,.542,.054,.072,.04,0,true)
        for(let i=-1;i<=1;i++){
          t([k*.46,0,.29*i],[k*.89,.06,.49*i],.11,gold)
          t([k*.89,.06,.49*i],[k*.99,-.48,.54*i],.095,0xdf6141)
        }
      }
    })
    for(const k of sides)arms.push(sculpt(group(torso,k*.62,.05,.44),(p,t)=>{
      t([0,0,0],[k*.22,.08,.41],.125,0xc05245)
      p('rock',0xff805a,k*.22,.09,.43,.31,.3,.28)
      for(const j of sides)p('gem',pale,k*.22,.1+j*.16,.71,.12,.091,.26)
    }))
  }else if(type==='wisp'){
    sculpt(torso,p=>{
      p('gem',0x563778,0,.03,0,.36,.72,.37)
      p('clay',0x9664cd,0,.11,.08,.36,.35,.32)
      p('ring',gold,0,.11,.356,.24,.24,.24)
      p('clay',0xfff0ce,0,.11,.38,.156,.174,.071,0,true)
      p('gem',ink,0,.11,.449,.057,.12,.02)
      p('gem',0xff96e8,0,-.7,0,.083,.165,.084,0,true)
      for(const k of sides)p('gem',gold,.15*k,.424,0,.049,.31,.05,-k*.43)
    })
    for(const k of sides)wings.push(sculpt(group(torso,k*.16,.04,-.05),p=>{
      for(const j of sides){
        const f=j>0?1:.72
        p('clay',0x65439a,.42*k*f,.33*j*f,0,.23*f,.65*f,.064,-k*j*.84)
        p('clay',j>0?0xb885ff:0x7286ec,.49*k*f,.37*j*f,.042,.159*f,.52*f,.05,-k*j*.84,true)
        p('gem',0xffd69a,.598*k*f,.46*j*f,.094,.084*f,.154*f,.031,-k*j*.84,true)
      }
    }))
  }else if(type==='slime'||type==='hare'){
    sculpt(torso,(p,t)=>{
      p('clay',0x229578,0,.52,0,.69,.56,.63)
      p('clay',0x7ccf60,0,.64,.04,.65,.52,.62)
      p('clay',0xe6ef9b,0,.47,.35,.51,.37,.31)
      for(const k of sides){
        p('clay',0x376b5a,k*.48,.18,.27,.25,.175,.28)
        p('clay',ink,k*.21,.65,.631,.081,.113,.039,-k*.17)
        p('clay',0xffffff,k*.21,.686,.672,.027,.039,.013,0,true)
        p('clay',0xff9d64,k*.332,.517,.587,.068,.035,.035)
        p('clay',0x427e3e,k*.438,.985,0,.122,.43,.204,-k*.92)
        p('gem',0xe0ff87,k*.434,1.055,.128,.077,.314,.048,-k*.92,true)
        t([0,.98,0],[k*.165,1.43,-.14],.039,0x366544)
        p('clay',k>0?0xffbe5b:0xef8c52,k*.165,1.435,-.14,.134,.15,.123)
      }
      p('gem',0xffef83,0,.948,.481,.105,.15,.081,0,true)
    })
  }else if(type==='golem'){
    const rock=0x475976,face=0x8899ac
    sculpt(torso,p=>{
      p('rock',rock,0,0,0,.704,.67,.514)
      p('rock',face,0,.17,.1,.713,.45,.48)
      p('gem',ink,0,.087,.52,.32,.398,.173)
      p('gem',aqua,0,.087,.6,.18,.266,.165,0,true)
      p('rock',rock,0,-.64,0,.49,.31,.38)
      p('gem',aqua,0,-.58,0,.205,.44,.237,0,true)
    })
    sculpt(head,p=>{
      p('rock',rock,0,.826,0,.48,.394,.43)
      p('rock',face,0,.971,0,.49,.249,.463)
      p('gem',aqua,0,.806,.384,.333,.067,.067,0,true)
      for(const k of sides)p('gem',gold,k*.334,1.21,.04,.082,.296,.071,-k*.395)
    })
    for(const k of sides){
      arms.push(sculpt(group(torso,k*.875,.294,0),p=>{
        p('rock',face,0,0,0,.436,.43,.5)
        p('gem',aqua,0,-.39,0,.134,.386,.134,0,true)
        p('rock',rock,k*.055,-.78,.11,.343,.412,.402)
        p('rock',face,k*.056,-.992,.127,.352,.182,.398)
        p('gem',gold,.044*k,-.775,.506,.128,.17,.054)
      }))
      stones.push(sculpt(group(root,k*.32,.23,0),p=>p('rock',rock,0,0,0,.306,.256,.406)))
    }
  }else if(aspect==='coast'){
    // Nerida, a manta carrying the last lighthouse of the drowned city.
    sculpt(torso,(p,t)=>{
      p('clay',0x1b639a,0,0,0,1.3,.73,1.91)
      p('clay',0xa3ede7,0,-.22,.21,1.26,.53,1.73)
      p('ring',gold,0,.2,1.85,.52)
      p('clay',aqua,0,.2,1.85,.36,.36,.22,0,true)
      // The beacon sits in a copper lantern room above a banded stone tower.
      p('bark',ink,0,.78,-.29,.83,.57,.83)
      p('bark',0xd1f4ef,0,1.31,-.29,.55,1.02,.55)
      p('bark',0xd55658,0,1.34,-.29,.49,.28,.49)
      p('bark',gold,0,1.82,-.29,.61,.16,.61)
      p('bark',pale,0,2.14,-.29,.335,.55,.335,0,true)
      for(let j=0;j<6;j++){
        const x=.38*cos(j*PI/3),z=.38*sin(j*PI/3)-.29
        t([x,1.84,z],[x,2.44,z],.05,ink)
      }
      p('bark',0xca5154,0,2.55,-.29,.62,.34,.62)
      p('gem',gold,0,2.8,-.29,.36,.43,.36)
      p('clay',pale,0,3.21,-.29,.104,.104,.104,0,true)
      for(const k of sides){
        p('clay',ink,k*.79,.28,1.29,.21,.23,.22)
        p('clay',pale,k*.82,.33,1.46,.079,.095,.075,0,true)
        t([k*.7,.04,1.3],[k*1.14,.36,2.1],.21,0x1b639a)
        t([k*1.14,.36,2.1],[k*1.33,.81,2.18],.127,gold)
        p('gem',aqua,k*1.36,.91,2.19,.078,.166,.078,-k*.32,true)
        for(let i=0;i<4;i++){
          p('gem',teal,k*(.42+.135*i),-.39,1.4-i*.154,.05,.16,.08,-k*.28)
          p('gem',0x66ccdf,k*(.53+.12*i),.6+i*.11,-.54-i*.13,.18,.65,.16,-k*(.22+i*.17))
        }
      }
      for(let j=0;j<7;j++)p('gem',j%2?aqua:teal,0,.31*sin(j*.59),-1.6-j*.45,.26-j*.027,.25-j*.027,.51,0,j%2!==0)
    })
    for(const k of sides)wings.push(sculpt(group(torso,k*.84,0,0),(p,t)=>{
      let last=[0,.05,1.32]
      for(let j=0;j<=11;j++){
        const u=j/11,x=k*(.1+3.46*u),y=.32*sin(PI*u)+.5*u**4,z=-1.52*u*u
        const depth=1.44-1.29*u,thickness=.32-.23*u
        p('clay',j<4?0x184778:j<8?0x236ca3:0x279cba,x,y,z,.54,thickness,depth)
        const edge=[x,y,z+depth*.89]
        t(last,edge,.095-.047*u,j%3?gold:pale)
        last=edge
        p('gem',aqua,x,y+thickness,z,.11,.08,depth*.29,0,true)
        p('clay',pale,x,y+thickness*.8,z+depth*.49,.052,.044,.052,0,true)
      }
      p('gem',gold,k*3.77,.68,-1.69,.13,.59,.22,-k*.82)
    }))
    stones.push(sculpt(group(torso,0,2.15,-.61),p=>{
      p('ring',gold,0,0,0,1.11)
      for(let i=0;i<8;i++){
        const a=i*PI/4
        p('gem',i%2?pale:aqua,1.11*cos(a),1.11*sin(a),0,.085,i%2?.13:.28,.09,a-PI/2,true)
      }
    }))
  }else if(aspect==='peak'){
    // Auron, the stormbird. Each wing sweeps independently of the crown.
    const plum=0x8c2653,flame=0xff8430
    sculpt(torso,p=>{
      p('clay',plum,0,0,0,.97,1.35,.86)
      p('gem',gold,0,-.18,.54,.91,1.24,.52)
      p('gem',pale,0,-.14,.93,.41,.76,.27,0,true)
      for(let i=-3;i<=3;i++){
        const q=new T.Quaternion().setFromEuler(new T.Euler(.98,0,i*.32))
        p('gem',i%2?0xe25435:plum,i*.42,-1,-1.24,.39,1.82,.22,q)
        p('gem',i%2?gold:flame,i*.58,-1.24,-1.64,.165,1.13,.14,q,true)
      }
      for(const k of sides)for(let i=0;i<4;i++)
        p('gem',i%2?0xffbe55:0xd54d38,k*(.47+i*.08),-.55+i*.28,.63,.24,.52,.19,-k*.59)
    })
    head.position.set(0,1.18,.48)
    sculpt(head,p=>{
      p('clay',plum,0,0,0,.8,.83,.76)
      p('gem',gold,0,-.18,.78,.28,.34,.58)
      p('gem',0xd25b2c,0,-.36,1.15,.146,.245,.21)
      p('gem',gold,0,.73,.11,.29,1.14,.29)
      p('gem',pale,0,.48,.67,.12,.32,.11,0,true)
      for(const k of sides){
        p('gem',ink,k*.39,.08,.56,.47,.248,.17,k*.39)
        p('gem',pale,k*.38,.09,.63,.36,.12,.14,k*.39,true)
        p('gem',plum,k*.345,.073,.762,.043,.082,.038)
        p('gem',gold,k*.52,.31,.59,.108,.54,.12,-k*1.12)
        p('gem',flame,k*.46,.68,0,.28,.89,.26,-k*.5,true)
      }
    })
    for(const k of sides)wings.push(sculpt(group(torso,k*.74,.63,0),(p,t)=>{
      // Overlapping primary feathers fan out from the wing joint.
      p('clay',plum,k*.99,.28,0,1.48,.57,.42,k*.28)
      t([0,.31,.32],[k*1.91,.96,.29],.152,gold)
      for(let i=0;i<10;i++){
        const a=.31+i*.191,len=1.04+i*.059
        const x=k*(.21+i*.181+len*.71*sin(a)),y=.08*i-len*.71*cos(a),z=-.34+i*.046
        p('gem',i%2?0xc33444:plum,x,y,z,.436,len,.22,k*a)
        p('gem',flame,x+k*.25*sin(a),y-.25*cos(a),z+.12,.28,len-.17,.13,k*a,true)
        p('gem',pale,x+k*.47*sin(a),y-.47*cos(a),z+.22,.068,len-.42,.06,k*a,true)
        p('gem',i%2?gold:0xff9a32,k*(.19+i*.211),.068*i,.39,.235,.63,.148,k*(a*.69))
      }
      p('ring',gold,k*1.86,.68,.52,.316)
      p('gem',pale,k*1.86,.68,.52,.164,.3,.11,0,true)
    }))
    stones.push(sculpt(group(torso,0,1,-1.08),p=>{
      p('ring',gold,0,0,0,1.91)
      for(let i=0;i<16;i++){
        const a=i*PI/8
        p('gem',pale,2*cos(a),2*sin(a),0,.072,.35,.08,a-PI/2,true)
      }
    }))
  }else{
    // Elyr is an old forest spirit bound into walking, root-shaped armour.
    const ivory=0xe6d9b1,wood=0x624536
    sculpt(torso,(p,t)=>{
      p('rock',teal,0,-.016,0,1.04,1.14,.675)
      p('rock',fern,0,.456,0,1.24,.704,.682)
      p('ring',gold,0,.09,.643,.536,.57,.45)
      p('gem',aqua,0,.09,.664,.381,.531,.27,0,true)
      p('gem',0xe0ffff,0,.09,.859,.16,.28,.1,0,true)
      for(const k of sides){
        for(let i=0;i<6;i++){
          const x=k*(.23+.18*i),angle=k*(.23+i*.11)
          p('clay',i%2?0x156557:teal,x,-.43+i*.11,-.59,.38,1.58,.22,angle)
          p('gem',i%2?0x9acf67:fern,x,-.43+i*.11,-.78,.23,1.45,.09,angle)
        }
        for(let i=0;i<5;i++){
          let x=k*(.31+.146*i)
          p('gem',i%2?fern:teal,x,-.78+.075*i,.14,.238,.816,.379,k*.23)
          p('gem',gold,x+k*.124,-1.24+.074*i,.31,.054,.184,.076,k*.23)
        }
        t([k*.53,.69,.46],[k*1.14,.86,.27],.194,wood)
        t([k*.19,-.591,.51],[k*.84,.198,.459],.134,gold)
        p('gem',pale,k*.52,.483,.598,.212,.53,.147,-k*.86)
      }
    })
    head.position.set(0,1.25,.25)
    sculpt(head,(p,t)=>{
      p('rock',teal,0,-.07,0,.765,.856,.665)
      p('clay',ivory,0,.126,.31,.624,.556,.428)
      p('gem',ivory,0,-.303,.541,.498,.792,.386)
      p('gem',gold,0,-.236,.655,.27,.706,.31)
      p('gem',aqua,0,.294,.762,.159,.334,.121,0,true)
      for(const k of sides){
        p('gem',ink,k*.336,-.117,.725,.341,.153,.106,k*.33)
        p('gem',aqua,k*.336,-.117,.794,.25,.084,.093,k*.33,true)
        p('gem',fern,k*.84,.064,.117,.22,.609,.144,-k*1.26)
        p('gem',gold,k*.88,.06,.192,.099,.462,.093,-k*1.26)
        const points=[ [.414,.348,.09],[.909,.714,.045],[1.33,1.024,-.016],[1.67,1.441,-.038],[1.766,1.956,-.133] ]
        const fork=(a,b,r,c)=>t([a[0]*k,a[1],a[2]],[b[0]*k,b[1],b[2]],r,c)
        for(let j=1;j<points.length;j++)fork(points[j-1],points[j],.225-.037*j,j<3?wood:gold)
        fork(points[1],[.865,1.32,-.069],.116,wood)
        fork([.865,1.32,-.069],[.608,1.804,-.089],.074,gold)
        fork([.865,1.32,-.069],[1.16,1.65,-.089],.048,gold)
        fork(points[2],[1.96,.955,-.03],.092,wood)
        fork([1.96,.955,-.03],[2.28,1.267,-.151],.063,gold)
        for(const [x,y,a] of [[.696,1.38,.69],[1.006,1.291,-.64],[1.568,1.648,.68],[1.864,1.534,-.765],[2.101,1.213,.359],[1.64,.92,1.14]]){
          p('clay',y>1.3?0x71d592:fern,x*k,y,-.04,.118,.296,.093,k*a)
        }
        p('gem',aqua,k*1.797,2.035,-.113,.065,.19,.076,-k*.213,true)
      }
    })
    for(const k of sides){
      pendants.push(sculpt(group(head,k*1.96,.955,-.03),(p,t)=>{
        t([0,0,0],[0,-.55,0],.024,gold)
        p('bark',gold,0,-.52,0,.165,.14,.165)
        p('gem',aqua,0,-.74,0,.155,.258,.155,0,true)
        p('ring',gold,0,-.73,0,.21,.29,.21)
        p('gem',gold,0,-1.06,0,.055,.15,.055)
      }))
      arms.push(sculpt(group(torso,k*1.218,.443,0),(p,t)=>{
        p('rock',wood,0,0,0,.577,.555,.585)
        for(let j=0;j<4;j++)p('gem',j%2?fern:teal,k*(.229+j*.118),.307+j*.112,-.181,.27,.681,.314,-k*(.406+j*.215))
        p('rock',gold,k*.044,.187,.153,.562,.314,.496)
        p('gem',aqua,k*.073,.16,.621,.13,.223,.11,0,true)
        t([0,-.225,0],[k*.256,-.96,.2],.281,wood)
        p('rock',teal,k*.165,-1.113,.271,.458,.636,.463)
        p('rock',gold,k*.164,-.828,.214,.493,.16,.494)
        for(let i=-1;i<=1;i++)p('gem',ivory,k*.165+.189*i,-1.617,.439,.132,.384,.179,i*.102)
      }))
    }
    const wreath=group(torso,0,1.46,-.62)
    sculpt(wreath,p=>{
      p('ring',gold,0,0,0,1.247,1.247,1.247)
      for(let j=0;j<16;j++){
        const a=j*PI/8
        p('gem',j%2?gold:aqua,1.33*cos(a),1.33*sin(a),0,.065,j%2?.13:.256,.065,a-PI/2,! (j%2))
      }
    })
    stones.push(wreath)
  }
  const surfaces=[]
  root.traverse(o=>{if(o.material?.emissive)surfaces.push(o.material)})
  let resting=false,restBlend=0
  const setRoutine=value=>{resting=!!value}
  const pose=(t,moving,charge,recoil,freeze,flash,phase,spawn)=>{
    restBlend+=(Number(resting)-restBlend)*.13
    const w=sin(t*3.1)*(1-restBlend*.8)
    if(type==='slime'){
      const leap=max(0,sin(t*7.6))*(moving?.53:.063)*(1-restBlend*.9)
      torso.position.y=leap+(type==='hare'?.65:0)
      torso.scale.set(1+.12*charge,1+leap*.23-.27*charge-.13*recoil+.04*w,1+.12*charge)
    }else{
      torso.position.y=kind.h+.09*w+.08*charge-restBlend*.12
      torso.rotation.x=.038*w-.19*charge+.23*recoil
      head.rotation.y=.076*sin(t*1.45)
      head.rotation.x=.069*w+.09*charge+restBlend*.12
    }
    wings.forEach((g,i)=>{
      if(boss)g.rotation.z=(i*2-1)*(.09+charge*.47+.32*sin(t*(aspect==='peak'?4.4:2.55)))
      else if(type!=='wisp')g.rotation.z=(i*2-1)*(.1+.54*sin(t*(type==='ray'?3:7))*(1-restBlend*.85))
      else g.rotation.y=(i*2-1)*(.33+.706*sin(t*15)*(1-restBlend*.85))
    })
    arms.forEach((g,i)=>g.rotation.x=arms.length===4?([1,-1,-1,1][i]*sin(t*8)*(moving?.56:.065)+charge*.18):-(.22+charge*2.15+recoil*.57)+(i*2-1)*sin(t*5.2)*(moving?.413:.115))
    pendants.forEach((g,i)=>{
      g.rotation.z=sin(t*2.83+i)*.19+(2*i-1)*charge*.54
      g.rotation.x=-torso.rotation.x-head.rotation.x+.14*sin(t*3.4)
    })
    if(boss){
      stones[0].rotation.z=t*.133*phase
      const scale=1+charge*.081
      stones[0].scale.setScalar(scale)
    }else stones.forEach((g,i)=>{g.position.y=.23+max(0,(i*2-1)*sin(t*5.2))*(moving?.33:0)})
    for(const m of surfaces){
      m.emissive.setHex(flash>0?0xffe6bd:freeze>0?0x47dfff:charge?0xff6935:phase>1?0x85216a:0)
      m.emissiveIntensity=flash>0?.77:freeze>0?.55:charge?charge*.52:.27
    }
    root.scale.setScalar(spawn)
  }
  return {root,pose,setRoutine}
}

export function battle({scene,s,player,height,move,hero,dungeon,toast,sound,win,death,chapter,save=()=>{},solved=s.seals,nearbySites=()=>[],visiblePath=()=>true}){
  const root=group(scene),enemies=[],effects=[],resources=new Set()
  const environment=ecologyEnvironment(s),hinted=new Set(),streamed=new Map()
  let hintCooldown=0,guide=null,sitePoll=0
  const hintedSites=new Set()
  const cfg=()=>s.rpg||{},bonus=k=>+cfg()[k]||0,skill=k=>cfg().skills?.includes(k)
  // The explicitly selected story difficulty keeps its gentler progression.
  const gapFor=e=>cfg().difficulty<1?0:clamp(e.k.level-levelProgress(s.xp||0).level,0,10)
  const maxHealth=()=>100+bonus('vitality')+min(35,levelProgress(s.xp||0).level-1)
  const durations=[.39,4,10,1.15],cooldowns=[0,0,0,0]
  const track=o=>{resources.add(o);return o}
  const shard=track(new T.OctahedronGeometry(1))
  const circle=track(new T.RingGeometry(.947,1,64))
  const ball=track(new T.IcosahedronGeometry(1,1))
  const halo=track(new T.TorusGeometry(1,.018,4,48))
  const base=track(new T.CircleGeometry(1,24))
  const aqua=0x65fff2,amber=0xffdb70,fire=0xff7752,frost=0x93dfff
  let hp=maxHealth(),mana=100,stamina=100,shield=0,casting=0,dodging=0,hurt=0,grace=0,quiet=0,clock=0
  let combo=0,dash=vec(),off=false,maxHp=hp,regenDelay=0
  if(Number.isFinite(s.wildheart?.life))hp=clamp(s.wildheart.life,1,maxHp)
  let relay=null,catchLock=0
  const materials=new Map()
  function material(color,alpha=1,blend=false){
    let id=color+':'+alpha+':'+blend
    if(!materials.has(id))materials.set(id,track(new T.MeshBasicMaterial({
      color,transparent:true,opacity:alpha,depthWrite:false,side:T.DoubleSide,toneMapped:false,
      blending:blend?T.AdditiveBlending:T.NormalBlending
    })))
    return materials.get(id)
  }
  function particle(g,col,size,parent=root,alpha=1,blend=false){
    let o=new T.Mesh(g,material(col,alpha,blend))
    o.scale.setScalar(size);o.renderOrder=3;parent.add(o);return o
  }
  function fx(obj,duration,tick,done){
    tick(0,obj)
    effects.push({obj,duration,tick,done,age:0})
  }
  function burst(pos,col,count=9,radius=.8){
    for(let i=0;i<count;i++){
      const a=i*2.4,r=radius*(.21+Math.random()*.91),v=vec(r*cos(a),radius*(.28+Math.random()),r*sin(a))
      const start=pos.clone(),sz=.032+min(1.7,r)*.062
      fx(particle(shard,col,sz),.28+Math.random()*.35,(p,o)=>{
        o.position.copy(start).addScaledVector(v,p);o.position.y-=p*p*.47
        o.rotation.z=p*5+a;o.scale.set(sz*(1-p),sz*2.8*(1-p),sz*(1-p))
      })
    }
  }
  function wave(pos,col,r=1.3,duration=.37){
    const origin=pos.clone()
    const o=particle(circle,col,1)
    o.rotation.x=-PI/2;o.position.copy(origin);o.position.y+=.13
    fx(o,duration,(p,o)=>o.scale.setScalar(r*(.1+.9*Math.sin(p*PI*.5))))
    const glow=particle(halo,col,1,root,.66,true)
    glow.rotation.x=-PI/2;glow.position.copy(origin)
    fx(glow,duration,(p,m)=>{m.scale.setScalar(r*(.09+.84*p));m.position.y=origin.y+.16+p*.41})
  }
  const cover=group(root)
  particle(ball,aqua,1,cover,.18,true)
  for(let i=0;i<2;i++)particle(halo,aqua,1.024,cover,.87).rotation.x=i===0?PI*.5:.69
  cover.visible=false
  function clearGuide(){
    guide?.marker.removeFromParent()
    guide=null
  }
  function beginGuide(bond,target,actor=null){
    clearGuide()
    const marker=group(root),ring=particle(halo,bond.tint,.72,marker,.85,true)
    ring.rotation.x=-PI/2
    const gem=particle(shard,bond.tint,.27,marker,.96)
    gem.position.y=.6
    guide={marker,ring,gem,bondId:bond.id,target,actor,remaining:18,range:(actor?companionHint(bond):siteSkill(bond)).range}
    marker.position.set(target.x,height(target.x,target.z)+.75,target.z)
  }
  function updateGuide(dt){
    const bond=activeBond(s)
    if(dungeon||!bond||enemies.some(e=>e.active)){clearGuide();return}
    if(guide){
      const actor=guide.actor
      if(bond.id!==guide.bondId||guide.remaining<=0||
        actor&&(!enemies.includes(actor)||gated(actor)||actor.hp<=0)||
        !actor&&s.wilds?.collected?.includes(guide.target.id)){
        clearGuide()
      }else{
        if(actor){guide.target.x=actor.p.x;guide.target.z=actor.p.z}
        const d=dist(player,guide.target)
        if(d<3.2||d>guide.range+3||guide.marker.parent!==root)clearGuide()
        else{
          guide.remaining-=dt
          guide.marker.position.set(guide.target.x,height(guide.target.x,guide.target.z)+1.8+.18*sin(clock*3),guide.target.z)
          guide.gem.rotation.y=clock*2
          guide.ring.scale.setScalar(.66+.12*sin(clock*2))
        }
      }
    }
    sitePoll=max(0,sitePoll-dt)
    if(sitePoll>0||!siteSkill(bond))return
    sitePoll=.5
    if(guide?.actor)return
    if(!guide&&hintCooldown>0)return
    let sites=[]
    try{if(typeof nearbySites==='function')sites=nearbySites()}catch{clearGuide();sitePoll=2;return}
    if(guide){
      const found=chooseGuideSite(s,bond,player,Array.isArray(sites)?sites.filter(p=>p?.id===guide.target.id):[])
      if(!found){clearGuide();return}
      guide.target=found;return
    }
    const candidate=chooseGuideSite(s,bond,player,sites,hintedSites)
    if(!candidate)return
    hintedSites.add(candidate.id)
    // Keep session memory bounded during very long journeys.
    if(hintedSites.size>256)hintedSites.delete(hintedSites.values().next().value)
    hintCooldown=5
    beginGuide(bond,candidate)
    toast(bond.name+' · '+siteSkill(bond).label+': '+guideText(player,candidate,hero.rotation.y))
    sound('tap')
  }
  function add(type,x,z,options={}){
    const {scale=1}=options
    if(off||!Object.hasOwn(species,type)||!Number.isFinite(x)||!Number.isFinite(z))return
    const slot=options.type===type&&options.x===x&&options.z===z?x+','+z:null
    if(slot!==null&&streamed.has(slot))return streamed.get(slot)
    // field.stream passes the original descriptor; authored encounters do not.
    if(!dungeon&&!chapter&&options.variant!==false&&options.type===type&&options.x===x&&options.z===z){
      const seed=s.wilds?.seed
      type=habitatVariant(type,(typeof options.biome==='string'?options.biome:biomeAt(x,z,seed).id),x,z,seed)
    }
    const model=creature(root,type,type==='boss'?chapter?.id:null),p=model.root.position
    let k=type==='boss'&&chapter?{...species.boss,name:chapter.boss+' · '+chapter.hall,tint:chapter.id==='coast'?0x98edff:0xffac45,...(chapter.id==='eldoria'?orvynStats:{})}:species[type]
    const factor=clamp(Number(scale)||1,.7,3)
    const level=k.level??(chapter?.id==='peak'?13:chapter?10:7)
    k={...k,level:Math.max(1,Math.round(level*factor)),hp:Math.round(k.hp*factor),damage:Math.round(k.damage*Math.sqrt(factor))}
    if(options.evolved){model.setEvolution?.(5);k.name=k.form}
    if(options.rival)k.name='◆ '+k.name
    p.set(x,height(x,z),z)
    model.root.traverse(o=>{if(o.geometry){track(o.geometry);track(o.material)}})
    const shadow=particle(base,0x15122e,isBoss(type)?1.5:type==='golem'?.9:.6,model.root,.26)
    shadow.renderOrder=0;shadow.rotation.x=-PI/2;shadow.position.y=.044
    const e={...model,type,k,p,home:p.clone(),hp:k.hp,phase:1,wind:null,lock:0,freeze:0,
      combo:0,active:false,seed:x*2.37+z,flash:0,opening:0,age:0,observation:0,slot,activity:null,habitat:typeof options.biome==='string'?options.biome:chapter?.id??biomeAt(x,z,s.wilds?.seed).id}
    e.rival=!!options.rival
    if(e.rival){relay=e;e.active=true;e.lock=1}
    enemies.push(e)
    if(slot!==null)streamed.set(slot,model.root)
    model.pose(0,false,0,0,0,0,1,.04)
    return model.root
  }
  function release(model){
    model.removeFromParent()
    model.traverse(o=>{
      // Shadow shares the battle's base and transparent material.
      if(o.geometry&&o.geometry!==base)for(const item of [o.geometry,o.material]){
        resources.delete(item);item.dispose()
      }
    })
  }
  function remove(model){
    const e=enemies.find(m=>m.root===model)
    if(!e)return false
    if(guide?.actor===e)clearGuide()
    if(relay===e)relay=null
    endWind(e);enemies.splice(enemies.indexOf(e),1);e.hp=0
    if(e.slot!==null)streamed.delete(e.slot)
    release(model)
    return true
  }
  function nearest(range=12){
    let best=null,near=range
    for(const e of enemies){
      const d=dist(player,e.p)
      if(cfg().aim==='facing'&&d>1.5&&(sin(hero.rotation.y)*(e.p.x-player.x)+cos(hero.rotation.y)*(e.p.z-player.z))<d*.36)continue
      if(!gated(e)&&d<near&&e.hp>0&&Math.abs(player.y-e.p.y)<5){near=d;best=e}
    }
    return best
  }
  function offer(e){
    if(off||dungeon||relay||catchLock>0||!s.fauna||!e||e.hp<=0||isBoss(e.type)||!pactIds.includes(e.type)||s.fauna.bonds[e.type])return null
    const studied=s.fauna.observed?.includes(e.type)&&!e.active
    const ready=studied||e.hp<=e.k.hp*.36
    const near=dist(player,e.p)<=(studied?12:6.5)
    return {ready:ready&&near&&visiblePath(e.p),hint:!ready?'Beobachten oder auf 36 % schwächen':!near?'Näher heran · 6 m':'Freie Sicht suchen'}
  }
  function attempt(){
    const e=nearest()
    if(!offer(e)?.ready)return null
    // A ticket cannot be reused, retargeted or applied across a scene change.
    let used=false
    return {id:e.type,level:e.k.level,finish(hit){
      if(used||off||!enemies.includes(e)||!offer(e)?.ready)return false
      used=true
      if(!hit){catchLock=3;return false}
      const at=e.p.clone()
      if(!remove(e.root))return false
      wave(at,e.k.tint,2.4);burst(at.add(vec(0,e.k.h,0)),e.k.tint,22,1.8)
      return true
    }}
  }
  function endWind(e){
    if(!e.wind)return
    e.wind.marker.removeFromParent()
    for(const g of e.wind.geo){resources.delete(g);g.dispose()}
    e.wind=null
  }
  function resetEnemy(e){
    endWind(e)
    e.hp=e.k.hp;e.p.copy(e.home);e.active=false;e.phase=1
    e.combo=e.freeze=e.flash=e.opening=e.lock=e.observation=0
  }
  function growBond(amount){
    const pet=activeBond(s)
    if(!pet||pet.level>=5)return false
    const b=s.fauna.bonds[pet.id]
    b.xp+=amount
    while(b.xp>=2&&b.level<5){
      b.xp=b.level===4?0:b.xp-2;b.level++
      if(b.level===3)s.fauna.visual++
      toast(pet.name+' · Stufe '+b.level+(b.level===3?' · '+pet.form:''))
    }
    return true
  }
  function spellHit(e,amount,ice=false){
    if(e.hp<=0||off)return
    e.active=true;e.flash=.115
    const exposed=e.opening>0
    const element=e.k.element
    const affinity=e.k.affinity?.[ice?0:1]??(ice?(['Feuer','Blatt'].includes(element)?1.4:['Licht','Wasser'].includes(element)?.75:1):(['Licht','Wasser'].includes(element)?1.2:1))
    // A level gap matters most against a closed guard. Reading the wind-up
    // and striking in the recovery window bypasses this reduction entirely.
    const gap=gapFor(e)
    const guard=exposed?1:(e.k.guard??1)*(1-gap*.043)*(cfg().difficulty<1?1:isBoss(e.type)?.85:e.rival?.86:1)
    const damage=Math.max(1,Math.round(amount*(exposed?1.32:1)*affinity*guard))
    e.hp=max(0,e.hp-damage)
    const at=e.p.clone();at.y+=e.k.h
    burst(at,ice?frost:exposed?amber:aqua,6,.63)
    if(!e.hp){
      if(guide?.actor===e)clearGuide()
      endWind(e);enemies.splice(enemies.indexOf(e),1)
      if(e.slot!==null)streamed.delete(e.slot)
      burst(at,e.k.tint,isBoss(e.type)?38:17,isBoss(e.type)?4.2:1.55)
      wave(e.p,e.k.tint,2)
      const y=e.p.y
      e.root.userData.retiring=true
      fx(e.root,.51,(p,o)=>{o.position.y=y+p*.68;o.scale.setScalar(1-p*p);o.rotation.y+=.1},()=>release(e.root))
      if(s.fauna&&isDiscoverable(e.type)&&!s.fauna.seen.includes(e.type))s.fauna.seen.push(e.type)
      if(relay===e)relay=null
      if(!e.rival&&growBond(isBoss(e.type)?3:1))save()
      sound('reward');win(e.type,e.p.x,e.p.z,e.root)
      return
    }
    if(ice){
      e.freeze=(skill('frost')?2.36:1.36)*(isBoss(e.type)?.31:1)
      if(!isBoss(e.type)){endWind(e);e.lock=.48}
    }
    if(isBoss(e.type)){
      const phase=e.hp<e.k.hp*.31?3:e.hp<e.k.hp*.68?2:1
      if(phase>e.phase){
        e.phase=phase;e.lock=.66;e.opening=0;endWind(e)
        wave(e.p,amber,3.8,.58);burst(at,amber,19,2)
        toast(e.type==='boss'&&chapter?.id==='eldoria'?orvynPhaseText(phase)+' · '+orvynPattern(phase).warning:e.k.bossTier?(e.k.name+' · Phase '+phase+' · '+creaturePattern(e.type,phase,0).warning):e.type==='mini'?(phase===2?'Sylvar ruft drei Mondlichter. Verlasse die Kreise.':'Vollmond · Im Ring bleibt die Mitte sicher.'):chapter?.technique??(phase===2?'Elyr ruft die Wurzeln. Weiche den Kreisen aus.':'Letzte Phase · Im Ring bleibt die Mitte sicher.'))
      }
    }
  }
  function cast(index){
    if(off||!Number.isInteger(index)||index<0||index>=4||cooldowns[index]>0||hp<=0)return false
    const r=cfg(),role=r.class
    const color=signatures[role]?.[2]??aqua
    const mastered=skill('mastery')
    const cost=[0,mastered&&role==='Elementalist'?12:21,0,role==='Explorer'?9:19][index]
    const manaCost=[0,28,40,0][index]
    if(mana<manaCost){toast('Mana fehlt · Sternenfunken laden es auf.');return false}
    if(stamina<cost){toast('Die Ausdauer lädt sich wieder auf.');return false}
    const e=nearest(role==='Ranger'?16:12),magic=bonus('magicBonus')
    durations[3]=(skill('dash')?.86:1.15)*(mastered&&role==='Explorer'?.75:1)
    cooldowns[index]=durations[index]
    for(const enemy of enemies)enemy.observation=0
    stamina-=cost;mana-=manaCost
    if(cost)regenDelay=.37
    if(index!==3)casting=index===0?.245:.45
    sound(index===2?'reward':'tap')
    const pos=player.clone();pos.y+=1.03
    if(index===0){
      if(e)hero.rotation.y=Math.atan2(e.p.x-player.x,e.p.z-player.z)
      const a=hero.rotation.y
      const far=pos.clone().add(vec(sin(a)*10,.04,cos(a)*10))
      const start=pos.clone().add(vec(.31*cos(a)+.32*sin(a),.12,.32*cos(a)-.31*sin(a)))
      const charged=++combo%3===0,tint=charged?color:r.weapon==='frost'?frost:aqua
      if(charged&&e){
        if(r.rune==='aurora')hp=min(maxHp,hp+4)
        if(role==='Artificer'){
          stamina=min(100,stamina+15)
          if(mastered)cooldowns[2]=max(0,cooldowns[2]-1)
        }
        if(role==='Ranger'&&mastered)cooldowns[1]=max(0,cooldowns[1]-1)
        if(role==='Spellblade'){
          const reach=mastered?5:3.8
          wave(player,color,reach)
          for(const m of [...enemies])if(!gated(m)&&dist(player,m.p)<reach)spellHit(m,9+magic*.3)
        }
        if(role==='Summoner'&&r.pet){
          const second=enemies.find(m=>m!==e&&!gated(m)&&dist(e.p,m.p)<(mastered?8:5))
          if(second){wave(second.p,color,1.4);spellHit(second,12+magic*.5)}
        }
      }
      const tail=group(root)
      const core=particle(ball,0xffffff,.127,tail)
      particle(ball,tint,charged?.31:.247,tail,.6,true)
      const trail=Array.from({length:5},(_,i)=>particle(shard,tint,(5-i)*.024,tail,.94))
      const velocity=e?dist(player,e.p)/42:.245
      const target=far.clone()
      fx(tail,max(.089,velocity),(p,g)=>{
        if(e){target.copy(e.p);target.y+=e.k.h}
        g.position.copy(start).lerp(target,p);g.position.y+=.34*sin(p*PI)
        g.lookAt(target)
        core.rotation.y=p*TAU
        trail.forEach((o,j)=>{o.position.set(.085*sin(j+p*8),.085*cos(j+p*8),-j*.19);o.rotation.z=j+p*TAU})
      },()=>{
        if(!e||!e.hp)return
        mana=min(100,mana+4)
        const pet=charged&&activeBond(s)
        if(pet){
          const n=pet.level
          if(pet.effect==='heal')hp=min(maxHp,hp+2+n)
          if(pet.effect==='shield')shield=max(shield,.28+.08*n)
          if(pet.effect==='stamina')stamina=min(100,stamina+8+n*2)
          if(pet.effect==='mana')mana=min(100,mana+7+2*n)
          if(pet.effect==='haste')cooldowns[1]=max(0,cooldowns[1]-.4-.12*n)
          if(pet.effect==='focus')cooldowns[2]=max(0,cooldowns[2]-.65-.18*n)
          if(pet.effect==='ward'){shield=max(shield,.25+.07*n);mana=min(100,mana+4+n)}
          if(pet.effect==='renew'){hp=min(maxHp,hp+1+n);stamina=min(100,stamina+5+n)}
          burst(target,pet.tint,8,1.12)
          wave(player,pet.tint,1.65)
        }
        spellHit(e,(12+bonus('power')+.24*magic)*(charged?1.5:1)+(pet?pet.level+(pet.effect==='power'?7:pet.effect==='echo'&&e.opening>0?10:2):0))
      })
    }else if(index===1){
      const radius=role==='Elementalist'?8:6
      wave(player,color,radius,.46)
      for(let i=0;i<19;i++){
        const a=i*TAU/19,origin=player.clone()
        fx(particle(shard,i%2?frost:0xffffff,.2),.63,(p,o)=>{
          const r=radius*Math.min(1,p*1.63)
          o.position.copy(origin).add(vec(cos(a)*r,.24+.26*sin(p*PI),sin(a)*r))
          o.rotation.z=cos(a)*.5;o.rotation.x=-sin(a)*.5
          o.scale.set(.12,sin(PI*p)*.79,.12)
        })
      }
      const targets=enemies.filter(m=>!gated(m)&&dist(player,m.p)<radius+.01)
      for(const m of targets)spellHit(m,28+magic*1.5,true)
      if(role==='Druid')hp=min(maxHp,hp+min(3,targets.length)*(mastered?6:4))
    }else if(index===2){
      shield=2.65
      hp=min(maxHp,hp+30+Math.round(.48*magic)+(skill('heal')?12:0))
      if(role==='Mystic'){
        cooldowns[1]=0
        if(mastered)stamina=min(100,stamina+20)
      }
      const reach=role==='Rune Knight'&&mastered?4:2.4
      if(role==='Rune Knight'){
        for(const m of [...enemies])if(!gated(m)&&dist(player,m.p)<reach)spellHit(m,6,true)
      }
      if(r.rune==='pulse')stamina=min(100,stamina+25)
      wave(player,color,reach);burst(pos,color,12,1.12)
    }else{
      dodging=.265
      dash.set(sin(hero.rotation.y),0,cos(hero.rotation.y));grace=.44
      if(role==='Guardian')shield=max(shield,mastered?1.4:.88)
      if(r.rune==='gale')cooldowns[1]=max(0,cooldowns[1]-1)
      burst(pos,color,8,.7)
    }
    return true
  }
  function takeHit(raw){
    if(shield>0||grace>0||hurt>0||hp<=0||off)return
    const difficulty=clamp(bonus('difficulty')||1,.45,1.6)
    hp=max(0,hp-max(2,Math.round(max(raw*.32,raw-bonus('armorBonus'))*difficulty)))
    hurt=.5;quiet=0;combo=0
    const at=player.clone();at.y+=1
    burst(at,fire,11,.83);sound('tap')
  }
  function gated(e){
    if(relay&&relay!==e)return true
    return dungeon&&((e.type==='boss'&&e.home.z<=-10&&player.z>=-5)||
      (Array.isArray(solved)&&solved.length<3&&(player.z>2)!==(e.p.z>2)))
  }
  function warn(e){
    const stag=e.type==='mini',boss=isBoss(e.type),turn=e.combo++,hard=bonus('difficulty')>=1.2,legend=bonus('difficulty')>=1.5
    const custom=e.type==='boss'&&chapter?.id==='eldoria'?orvynPattern(e.phase,turn):creaturePattern(e.type,e.phase,turn)
    const tide=e.type==='boss'&&chapter?.id==='coast',storm=e.type==='boss'&&chapter?.id==='peak'
    const donut=stag&&e.phase>=2?turn%2===0:tide?turn%2===0:boss&&!storm&&e.phase===3&&turn%3===2
    const rain=storm||!donut&&(boss&&e.phase>=2&&turn%3===1||stag&&e.phase>1||e.type==='drake'||hard&&turn%2===1)
    const ranged=custom?.ranged??(['owl','ray','wisp','slime'].includes(e.type)||rain||boss&&dist(player,e.p)>4.6&&!donut)
    const radius=custom?.radius??(storm?1.64:tide&&donut?8.7:donut?6.6:rain?2.16:ranged?(boss?2.36:1.72):boss?4.8:3.98)
    const inner=custom?.inner??(donut?tide?3.5-e.phase*.39:2.53:0)
    const duration=(legend?.8:hard?.91:1)*(custom?.duration??(storm?1.77-e.phase*.17:boss?(rain?1.39:donut?1.64:1.23):e.type==='golem'?1.39:1.09))
    const cross=storm&&e.phase===3&&turn%2===0
    const warning=custom?.warning??(stag?(donut?'Mondring · Zur Mitte!':rain?'Mondlichter · Kreise verlassen!':'Geweihlicht · Ausweichen!'):e.type==='drake'?'Glutfächer · Kreise verlassen!':storm?cross?'Blitzkreuz · Schräg ausweichen!':'Blitzreihe · Linie verlassen!':tide?donut?'Flutring · Unter die Flügel!':'Ebbe · Weg vom Leuchten!':donut?'Dornring · In die Mitte!':rain?'Wurzelfächer · Kreis verlassen!':ranged?'Lichtfall · Ausweichen!':'Erschütterung · Zurück!')
    const marker=group(root),geo=[],points=[]
    const pattern=custom?.offsets??(storm||legend&&rain?[-2,-1,0,1,2]:rain?[-1,0,1]:[0])
    if(cross)pattern.push(3,4,5,6)
    for(const n of pattern){
      const pos=(ranged?player:e.p).clone()
      const a=Math.atan2(e.p.z-player.z,e.p.x-player.x)+(custom?.angle??0)
      if(storm){
        const offset=n>2?[-2,-1,1,2][n-3]:n
        if(n>2||!cross&&e.phase>1&&turn%2===1)pos.z+=offset*3
        else pos.x+=offset*3
      }else{
        pos.x+=sin(a)*n*3.48;pos.z-=cos(a)*n*3.48
      }
      pos.y=height(pos.x,pos.z)
      const g=group(marker,pos.x,pos.y+.076,pos.z)
      const colour=custom?(custom.colour??e.k.tint):stag?0xffba57:storm?0xffbe38:tide?0x78edff:donut?0xff5eb9:0xff5338
      const surface=(inr,outr,alpha)=>{
        let ring=track(new T.RingGeometry(inr,outr,52,dungeon?1:6));geo.push(ring)
        ring.rotateX(-PI/2)
        const arr=ring.attributes.position
        if(!dungeon)for(let i=0;i<arr.count;i++)arr.setY(i,height(pos.x+arr.getX(i),pos.z+arr.getZ(i))-pos.y)
        return particle(ring,colour,1,g,alpha)
      }
      surface(inner,radius,.24);surface(radius-.106,radius,1)
      if(inner)surface(inner,inner+.094,1)
      const pulse=particle(circle,0xffd284,1,g,.96)
      pulse.rotation.x=-PI/2;pulse.position.y=.044;pulse.renderOrder=5
      const sigil=particle(shard,0xff945d,.26,g)
      points.push({pos,pulse,sigil})
    }
    e.wind={marker,geo,radius,inner,warning,duration,points,elapsed:0,colour:custom?.colour}
  }
  function act(e,dt){
    const w=e.wind
    w.elapsed+=dt
    const progress=clamp(w.elapsed/w.duration)
    for(const item of w.points){
      item.pulse.scale.setScalar(w.inner+(w.radius-w.inner)*progress)
      item.sigil.position.y=.56+.54*(1-progress)
      item.sigil.rotation.y=clock*6
      if(progress>=1){
        const d=dist(item.pos,player)
        if(d<w.radius&&d>=w.inner&&player.y-item.pos.y<2.7){
          const gap=gapFor(e)
          takeHit(e.k.damage+e.phase-1+gap+(e.rival?4:0))
        }
        if(e.type==='boss'&&chapter?.id==='peak'){
          const bolt=particle(shard,0xfff9cd,1)
          bolt.position.copy(item.pos);bolt.position.y+=5
          fx(bolt,.26,(p,m)=>m.scale.set(.55*(1-p),5,.55*(1-p)))
        }
        wave(item.pos,w.colour??(e.k.pattern||e.type==='boss'&&chapter?e.k.tint:fire),w.radius,.27)
        burst(item.pos,w.colour??(e.k.pattern?e.k.tint:fire),isBoss(e.type)?16:9,w.radius*.6)
      }
    }
    if(progress>=1){
      endWind(e)
      e.opening=isBoss(e.type)?.96:e.k.guard?1.05:.61
      e.lock=(isBoss(e.type)?1.66-e.phase*.176:1.54)
      if(!hurt)sound('step')
    }
    return progress
  }
  function updateEnemy(e,dt,routine){
    const {p,root:o,type,k}=e,boss=isBoss(type)
    const d=dist(player,p)
    o.visible=d<43
    if(!o.visible&&!e.active){e.observation=0;return}
    e.age+=dt;e.flash=max(0,e.flash-dt)
    const blocked=gated(e)
    e.activity=routine?.activity??null
    const bond=activeBond(s),hint=companionHint(bond)
    if(!dungeon&&!boss&&!blocked&&hint&&hintCooldown<=0&&!guide&&!enemies.some(other=>other.active)&&s.fauna&&!s.fauna.seen.includes(type)&&!hinted.has(type)&&d>=13&&d<=hint.range&&Math.abs(player.y-p.y)<5){
      hinted.add(type);hintCooldown=5
      beginGuide(bond,{id:type,label:k.name,x:p.x,z:p.z},e)
      toast(hintText(bond,hint.kind,k.name,d)+' · '+guideText(player,guide.target,hero.rotation.y).split(' · ').at(-1));sound('tap')
      wave(p,bond.tint,hint.kind==='wind'?2.8:1.6,.9)
      if(hint.kind==='light')burst(p.clone().add(vec(0,k.h,0)),bond.tint,8,1.1)
    }
    if(!blocked&&(d<13||e.active)&&isDiscoverable(type)&&s.fauna&&!s.fauna.seen.includes(type)){
      s.fauna.seen.push(type);save()
      toast(k.name+' gesichtet · Bestiarium')
    }
    // Outdoor research also works for the eight legacy field species.
    // Keep old encounter ranges, and never award campaign progress here.
    const research=!e.rival&&(!dungeon||k.model)&&!boss&&s.fauna?researchWindow(type,k,bond):null
    let observing=false
    if(research){
      const {min:minimum,range,seconds}=research
      const observed=s.fauna.observed??(s.fauna.observed=[])
      if(!e.active&&!blocked&&d>=minimum&&d<=range&&Math.abs(player.y-p.y)<3&&casting===0&&dodging===0&&!observed.includes(type)){
        observing=true;e.observation+=dt
        if(e.observation>=seconds){
          observed.push(type);e.observation=0
          if(!s.fauna.seen.includes(type))s.fauna.seen.push(type)
          if(routine){s.fauna.fieldNotes??={};s.fauna.fieldNotes[type]={activity:routine.activity,day:environment.day,weather:environment.weather,habitat:e.habitat}}
          // First observation of a distinct species is a peaceful bond activity;
          // the persistent observed list makes this a one-time event.
          const grew=bond&&bond.id!==type&&growBond(1)
          save();toast(k.name+' beobachtet · '+(s.bestiary?.includes(type)?'Feldnotiz ergänzt':'Runensiegel verfügbar')+(grew?' · Begleiterresonanz +1':''))
        }
      }else e.observation=0
    }else e.observation=0
    const trigger=k.model&&!boss?(k.behavior==='territorial'?5:3):k.reach
    if(!e.active&&d<trigger&&!blocked){
      e.active=true;e.lock=boss?1.29:.42
      if(boss){
        toast(type==='boss'&&chapter?.id==='eldoria'?orvynTechnique:k.bossTier?k.name+' · '+creaturePattern(type,1,0).warning:type==='mini'?'Sylvar · Weiche dem Geweihlicht aus und nutze die Pause.':chapter?.technique??'Elyr erwacht · Triff den Wächter direkt nach seinem Zauber.')
        wave(p,amber,5,.9);burst(p.clone().add(vec(0,2,0)),aqua,18,2.4)
      }
    }
    if(e.active&&(!e.rival&&(d>17||dist(player,e.home)>(boss?17:15.5))||blocked)){
      resetEnemy(e)
    }
    let moving=false,charge=0,t=clock+e.seed
    if(e.freeze>0)e.freeze=max(0,e.freeze-dt)
    else if(e.active){
      e.lock=max(0,e.lock-dt);e.opening=max(0,e.opening-dt)
      const dx=player.x-p.x,dz=player.z-p.z,angle=Math.atan2(dx,dz),da=angle-o.rotation.y
      o.rotation.y+=Math.atan2(sin(da),cos(da))*min(1,dt*9.5)
      if(e.wind)charge=act(e,dt)
      else if(e.opening===0){
        if(!e.lock&&(d<k.range||boss&&d<12&&e.combo%2===1))warn(e)
        else {
          const orbit=k.behavior==='orbit'?2.4*sin(t*1.7):k.behavior==='skittish'?1.6*sin(t*2.5):type==='crab'?2.8*sin(t*1.8):['wisp','ray','owl'].includes(type)?1.6*sin(t*1.6):0
          let speed=d>k.range*.52?k.pace:d<(boss?2.04:k.behavior==='skittish'?2.2:.75)?-1.6:0
          if(type==='slime'||type==='hare')speed*=.75+max(0,sin(t*7.6))*.68
          if(k.behavior==='sentinel')speed*=.66
          if(boss)speed*=1+.162*(e.phase-1)
          let x=sin(angle)*speed+cos(angle)*orbit,z=cos(angle)*speed-sin(angle)*orbit
          for(const other of enemies){
            if(e===other)continue
            const gap=dist(p,other.p),w=boss||isBoss(other.type)?2.21:1.46
            if(gap<w&&gap>.001){x+=(p.x-other.p.x)*(w-gap)*2/gap;z+=(p.z-other.p.z)*(w-gap)*2/gap}
          }
          if(dungeon&&boss&&e.home.z<=-10&&p.z+z*dt>-6.7)z=min(0,z)
          if(hypot(x,z)>.05){move(p,x*dt,z*dt);moving=true}
        }
      }
    }else if(routine&&!blocked){
      let dx=observing?0:routine.dx*dt,dz=observing?0:routine.dz*dt
      const px=p.x,py=p.y,pz=p.z
      // A collision callback may accept only one axis. Validate the actual
      // resulting position, not just the requested two-axis movement.
      if(d>=trigger&&hypot(player.x-p.x-dx,player.z-p.z-dz)<min(d,trigger+.15)){dx=0;dz=0}
      if(hypot(dx,dz)>.001){
        const before=hypot(px-e.home.x,pz-e.home.z),radius=ecologyProfile(type).radius
        move(p,dx,dz)
        const after=hypot(p.x-e.home.x,p.z-e.home.z)
        if(after>max(before,radius)+.0001||d>=trigger&&dist(player,p)<trigger)p.set(px,py,pz)
      }
      moving=hypot(p.x-px,p.z-pz)>.0001
      const socialLook=Number.isFinite(routine.lookX)&&Number.isFinite(routine.lookZ)
      if(moving||routine.focus||observing||socialLook){
        const a=routine.focus||observing?Math.atan2(player.x-p.x,player.z-p.z):moving?Math.atan2(p.x-px,p.z-pz):Math.atan2(routine.lookX-p.x,routine.lookZ-p.z)
        const da=a-o.rotation.y;o.rotation.y+=Math.atan2(sin(da),cos(da))*min(1,dt*4)
      }
      e.setRoutine?.(routine.resting&&!moving)
    }else{
      const roam=k.behavior==='sentinel'?.2:k.behavior==='orbit'?1.8:1
      let dx=e.home.x+sin(t*.72)*.89*roam-p.x,dz=e.home.z+cos(t*.41)*.46*roam-p.z
      if(!blocked&&d>3&&d<9&&dist(p,e.home)<3){
        const pace=k.behavior==='curious'&&d>5.5?.7:k.behavior==='skittish'&&d<5?-.95:0
        if(pace){dx=(player.x-p.x)*pace/d;dz=(player.z-p.z)*pace/d}
      }
      if(!boss&&hypot(dx,dz)>.13){move(p,dx*dt*.61,dz*dt*.61);moving=!!k.model}
      o.rotation.y=k.behavior==='curious'&&d<9?Math.atan2(player.x-p.x,player.z-p.z):.37*sin(t*.73)
    }
    if(e.active||!routine||blocked)e.setRoutine?.(false)
    p.y=height(p.x,p.z)
    e.pose(t,moving,charge,e.opening,e.freeze,e.flash,e.phase,min(1,.26+e.age*2.35))
  }
  function flush(){
    for(const effect of effects){
      if(effect.obj.userData.retiring)release(effect.obj)
      else effect.obj.removeFromParent()
    }
    effects.length=0
  }
  function update(t,dt,meters=0){
    if(off)return
    dt=clamp(dt,0,.1);clock+=dt
    let fresh=maxHealth()
    if(fresh!==maxHp){hp=clamp(hp+fresh-maxHp,1,fresh);maxHp=fresh}
    for(let i=0;i<cooldowns.length;i++)cooldowns[i]=max(0,cooldowns[i]-dt)
    shield=max(0,shield-dt);grace=max(0,grace-dt);hurt=max(0,hurt-dt)
    casting=max(0,casting-dt);regenDelay=max(0,regenDelay-dt)
    catchLock=max(0,catchLock-dt)
    const survival=s.survival
    const depleted=survival?.food===0||survival?.water===0
    if(depleted&&meters>0&&meters<3)hp=max(0,hp-meters*(survival.food===0&&survival.water===0?.85:.45))
    const recovery=survival?.buff>0?1.15:survival?.food===0||survival?.water===0?.8:1
    if(!regenDelay)stamina=min(100,stamina+(skill('flow')?23.8:17)*dt*recovery)
    mana=min(100,mana+dt*(quiet>3?15:4))
    if(dodging>0){
      const step=min(dodging,dt)*13.2
      const n=Math.ceil(step/.19)
      for(let j=0;j<n;j++)move(player,dash.x*step/n,dash.z*step/n)
      dodging=max(0,dodging-dt)
      if(Math.floor(t*80)%3!==1)burst(player.clone().add(vec(0,.64,0)),frost,2,.48)
    }
    cover.visible=shield>0
    if(cover.visible){cover.position.copy(player);cover.position.y+=.99;cover.rotation.y=clock*2.2}
    for(let i=effects.length-1;i>=0;i--){
      const f=effects[i]
      f.age+=dt
      const p=clamp(f.age/f.duration)
      f.tick(p,f.obj)
      if(p>=1){
        f.obj.removeFromParent();effects.splice(i,1)
        f.done?.()
        if(off)return
      }
    }
    hintCooldown=max(0,hintCooldown-dt)
    // Social decisions share a single immutable local snapshot. This also
    // avoids sampling idle routines for invisible or already active actors.
    const local=[]
    if(!dungeon)for(const e of enemies){
      if(e.active||isBoss(e.type)||dist(player,e.p)>=43||gated(e))continue
      const profile=ecologyProfile(e.type)
      if(!profile)continue
      const routine=routineSample(e.type,{time:t,seed:s.wilds?.seed,home:e.home,position:e.p,player,environment})
      local.push({actor:e,id:e.type,home:e.home,position:e.p,habitat:e.habitat,radius:profile.radius,routine})
    }
    const routines=wildlifeRoutines(local)
    for(const e of enemies)updateEnemy(e,dt,routines.get(e)??null)
    updateGuide(dt)
    quiet=enemies.some(e=>e.active)?0:quiet+dt
    if(!hp){
      flush();clearGuide();enemies.forEach(resetEnemy)
      hp=maxHp;mana=stamina=100;cooldowns.fill(0);combo=0;shield=casting=dodging=quiet=0;grace=2.2
      if(s.wildheart)s.wildheart.life=hp
      death();return
    }
    if(quiet>5&&!depleted)hp=min(maxHp,hp+dt*4.8)
    if(s.wildheart)s.wildheart.life=hp
  }
  function status(){
    const e=nearest()
    return {catchable:offer(e),engaged:enemies.some(enemy=>enemy.active),hp:Math.ceil(hp),maxHp,mana:Math.floor(mana),maxMana:100,stamina:Math.floor(stamina),maxStamina:100,shield,casting,dodging,cooldowns,durations,count:enemies.length,hurt,
      guide:guide?{id:guide.target.id,kind:guide.actor?'creature':guide.target.kind,text:guideText(player,guide.target,hero.rotation.y)}:null,
      target:e?{name:e.k.name,level:e.k.level,element:e.k.element,hp:e.hp,maxHp:e.k.hp,boss:isBoss(e.type),phase:e.phase,distance:dist(player,e.p),activity:e.active?null:e.activity,
        warning:e.freeze>0?'Eingefroren':e.wind?.warning||(e.opening>0?'Kern offen · +32 %':e.observation>0?'Beobachten · '+Math.min(99,Math.floor(100*e.observation/researchWindow(e.type,e.k,activeBond(s)).seconds))+' %':e.k.guard&&e.active?'Runenmantel · Auf Öffnung warten':!e.active&&e.activity?routineLabels[e.activity]:'')}:null}
  }
  function clear(){
    off=true;clearGuide();root.removeFromParent();flush()
    enemies.length=0;streamed.clear();hinted.clear();hintedSites.clear()
    for(const g of resources)g.dispose()
    resources.clear();materials.clear()
  }
  return {update,cast,add,remove,status,clear,attempt,prepareRelay(focused){
    flush();clearGuide();enemies.forEach(resetEnemy)
    if(focused)shield=max(shield,4)
  }}
}

