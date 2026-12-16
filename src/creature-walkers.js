// Each moving feature is a batched group on the shared field / preview rig.
// +Z faces the player. Colours baked into static geometry need no textures.
const {sin,cos,PI}=Math
const sides=[-1,1],ink=0x1b1935,cream=0xffefcf,peach=0xf98581,gold=0xffbe49
export function sculptWalker(k,body,head,sculpt,part,legs){
  const a=k.tint
  let evolved,eyes,gesture,cadence
  function face(width,y,z,r){
    eyes=part(head,p=>{
      for(const s of sides){
        p('clay',ink,s*width,0,0,r,r*1.17,r*.72)
        p('clay',cream,s*width-r*.2,r*.33,r*.59,r*.31)
        p('gem',a,s*width+r*.18,-r*.52,r*.61,r*.29,r*.2,r*.13)
      }
    },0,y,z)
  }
  function flower(p,x,y,z,size,c){
    for(let i=0;i<5;i++){
      const b=2*PI*i/5
      p('clay',c,x+size*.58*cos(b),y,z+size*.58*sin(b),size*.49,size*.37,size*.49)
    }
    p('rock',gold,x,y+size*.21,z,size*.49)
  }
  switch(k.model){
    case 'hedgehog':{
      const moss=0x287767
      cadence=11
      legs(.28,.29,.12,0xa6503d,0x6d3645)
      sculpt(body,p=>{
        p('clay',moss,0,.1,-.07,.59,.56,.67)
        p('clay',cream,0,-.09,.1,.49,.32,.49)
        for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
          const b=i*.58
          p('gem',[0x53ad72,a,0xf6d861,0x62ce84][j],.48*sin(b),.12+.47*cos(b)-.036*j*j,.22-j*.26,.16,.34,.23,-b)
        }
      })
      head.position.set(0,.05,.47)
      sculpt(head,p=>{
        p('clay',0xf3b171,0,0,0,.45,.39,.39)
        for(const s of sides){
          p('clay',0x943f3f,s*.32,.26,.02,.15,.17,.09)
          p('clay',peach,s*.32,.26,.08,.105,.115,.04)
          p('clay',cream,s*.145,-.07,.22,.215,.21,.17)
        }
        p('clay',cream,0,-.11,.34,.21,.14,.18)
        p('rock',ink,0,-.06,.512,.083,.061,.061)
      })
      face(.193,.02,.358,.078)
      const sprout=part(head,p=>{
        for(const s of sides)p('gem',s<0?a:moss,s*.096,.14,0,.089,.215,.081,-s*.75)
      },0,.35,.08)
      evolved=part(body,p=>{
        flower(p,0,.96,0,.29,cream)
        for(const s of sides)flower(p,s*.39,.79,-.23,.205,peach)
      })
      gesture=(t,w,r)=>sprout.rotation.z=.27*sin(t*4)+r*.64
      break
    }
    case 'tapir':{
      const plum=0x50335b,lilac=0xa06596
      cadence=6.9
      legs(.32,.43,.155,plum,0xcc7793,'hoof')
      sculpt(body,p=>{
        p('clay',plum,0,.02,0,.54,.55,.81)
        p('clay',cream,0,.095,-.17,.57,.53,.61)
        for(const s of sides)for(let i=0;i<3;i++)p('rock',i===1?a:lilac,s*(.555-i*.04),.13+i*.08,-.13-i*.16,.04,.079,.077)
        p('clay',a,0,.2,-.77,.12)
        flower(p,0,.63,-.23,.26,a)
      })
      head.position.set(0,.19,.61)
      sculpt(head,p=>{
        p('clay',plum,0,0,0,.47,.45,.44)
        p('clay',lilac,0,-.09,.19,.42,.3,.28)
        for(const s of sides){
          p('clay',cream,s*.33,.34,0,.19,.24,.1,-s*.55)
          p('clay',peach,s*.33,.34,.046,.15,.19,.077,-s*.55)
        }
        p('gem',a,0,.25,.36,.078,.16,.056)
      })
      face(.235,.025,.378,.087)
      const nose=part(head,(p,t)=>{
        p('clay',lilac,0,-.09,.08,.18,.21,.2)
        t([0,-.11,.11],[0,-.36,.2],.133,lilac)
        p('clay',a,0,-.356,.22,.115,.091,.092)
        for(const s of sides)p('clay',plum,s*.046,-.37,.305,.022)
      },0,-.045,.337)
      evolved=part(body,(p,t)=>{
        for(const s of sides){
          t([0,.42,-.22],[s*.27,.9,-.31],.041,0x459477)
          flower(p,s*.27,.89,-.31,.24,s<0?peach:a)
          p('gem',0x76da94,s*.46,.68,-.21,.114,.28,.14,-s*.95)
        }
      })
      gesture=(t,w,r,c)=>{nose.rotation.z=.22*sin(3*t);nose.rotation.x=-.26+.26*sin(t*2.7)-c*.85+r*.44}
      break
    }
    case 'boar':{
      const coat=0x804041,hoof=0x42263b
      cadence=8.5
      legs(.37,.45,.174,coat,hoof,'hoof')
      sculpt(body,p=>{
        p('clay',coat,0,0,0,.58,.57,.84)
        p('clay',0xb35e39,0,.13,.23,.62,.56,.57)
        for(let i=0;i<6;i++)p('gem',i%2?hoof:0xd97836,0,.59-.016*i*i,.3-i*.2,.21,.34,.21)
        for(const s of sides)for(let i=0;i<3;i++)p('gem',a,s*.568,.13-i*.055,.29-i*.2,.09,.19,.094,-s*.27)
        p('ring',coat,0,.24,-.78,.125,.125,.81)
      })
      head.position.set(0,.06,.65)
      sculpt(head,(p,t)=>{
        p('rock',coat,0,0,0,.55,.54,.56)
        p('clay',0xc46148,0,-.18,.38,.35,.28,.3)
        p('clay',peach,0,-.14,.596,.276,.174,.095)
        for(const s of sides){
          p('rock',hoof,s*.106,-.13,.683,.048,.077,.023)
          p('gem',hoof,s*.406,.354,0,.182,.264,.14,-s*.71)
          p('gem',a,s*.279,.204,.405,.16,.065,.09,s*.35)
          t([s*.22,-.25,.4],[s*.405,-.136,.5],.097,cream)
          p('gem',cream,s*.414,-.039,.504,.078,.195,.075,-s*.114)
        }
      })
      face(.265,.073,.424,.078)
      const tail=part(body,p=>p('gem',a,0,.144,-.05,.096,.178,.074),0,.28,-.77)
      evolved=part(body,p=>{
        for(const s of sides)for(let i=0;i<3;i++)p('gem',i===1?cream:a,s*.34,.63-i*.084,.31-i*.3,.16,.47-i*.052,.16,-s*.49)
      })
      gesture=(t,w,r,c)=>{tail.rotation.z=.8*sin(t*5);head.rotation.x+=.22*(1+sin(t*3))*(1-r)+c*.28}
      break
    }
    case 'newt':{
      const skin=0x3098b5,fin=0xec567c
      cadence=10.6
      legs(.391,.34,.111,skin,a)
      sculpt(body,p=>{
        p('clay',skin,0,0,0,.49,.31,.74)
        p('clay',cream,0,-.136,.08,.44,.192,.59)
        for(let i=0;i<5;i++)p('gem',a,0,.28-i*.018,.21-i*.184,.08,.13,.13)
      })
      head.position.set(0,.104,.567)
      sculpt(head,p=>{
        p('clay',skin,0,0,0,.535,.356,.428)
        p('clay',0xc9fff4,0,-.13,.18,.474,.211,.3)
        for(const s of sides){
          p('clay',peach,s*.349,-.065,.305,.094,.045,.036)
          p('clay',ink,s*.047,-.092,.477,.059,.014,.013,s*.24)
        }
      })
      face(.233,.046,.36,.088)
      const gills=sides.map(s=>part(head,(p,t)=>{
        for(let i=-1;i<=1;i++){
          const x=s*(.38-.093*i*i),y=i*.295+.054
          t([0,0,0],[x,y,0],.066,fin)
          p('clay',peach,x,y,0,.111,.075,.082,i*s*.62)
          p('gem',cream,x+s*.064,y,.048,.047)
        }
      },s*.398,.046,0))
      const tail=part(body,p=>{
        p('clay',skin,0,.038,-.275,.214,.16,.51)
        p('clay',a,0,.148,-.621,.072,.227,.403)
        p('gem',fin,0,.304,-.94,.04,.129,.256)
      },0,0,-.51)
      evolved=part(body,p=>{
        for(const s of sides)for(let i=0;i<4;i++)p('gem',i%2?a:peach,s*.201,.317-i*.022,.18-i*.197,.09,.326,.124,-s*.55)
      })
      gesture=(t,w,r,c)=>{
        gills.forEach((g,i)=>g.rotation.z=sides[i]*(.135*sin(t*4)+c*.46-r*.33))
        tail.rotation.y=sin(t*4)*(.31+w)
      }
      break
    }
    case 'wader':
    case 'peacock':{
      const fan=k.model==='peacock',coat=fan?0x304192:0xffe6c2,wing=fan?0x178b95:0xe65759,dark=fan?0x412478:0x4d3852
      cadence=fan?8:9.1
      legs(.157,0,.112,dark,gold,'bird')
      sculpt(body,(p,t)=>{
        p('clay',coat,0,0,0,.39,.39,.619)
        t([0,.046,.28],[0,.51,.36],.234,coat)
        for(const s of sides){
          p('clay',wing,s*.277,.061,-.099,.19,.303,.514)
          for(let i=0;i<3;i++)p('gem',i===1?a:dark,s*.424,.143-i*.105,-.23-i*.04,.056,.084,.331)
        }
      })
      head.position.set(0,.595,.408)
      sculpt(head,(p,t)=>{
        p('clay',coat,0,0,0,.336,.332,.336)
        p('gem',gold,0,-.06,.39,.156,.121,fan?.24:.43)
        p('gem',dark,0,-.098,fan?.443:.592,.118,.058,fan?.19:.246)
        for(const s of sides)p('gem',fan?cream:wing,s*.185,.116,.243,.069,.151,.078,-s*.92)
        for(let i=-1;i<=1;i++){
          t([0,.21,0],[i*.168,.46,-.105],.025,dark)
          p(fan?'rock':'gem',i?wing:a,i*.168,.469,-.105,.075,fan?.093:.192,.071,-i*.55)
        }
      })
      face(.184,.019,.272,.07)
      const train=part(body,p=>{
        if(fan){
          for(let i=-4;i<=4;i++){
            const b=i*.295,x=sin(b),y=cos(b)
            p('clay',i%2?dark:wing,x*.7,y*.7,0,.227,.79,.089,-b)
            p('gem',a,x*1.235,y*1.235,.078,.153,.245,.052,-b)
            p('rock',dark,x*1.222,y*1.222,.116,.086,.117,.05,-b)
            p('gem',gold,x*1.235,y*1.235,.157,.046,.079,.02,-b)
          }
        }else for(let i=-2;i<=2;i++)p('gem',i%2?a:wing,.122*i,.096,-.269,.107,.125,.445-i*i*.037,i*.315)
      },0,.095,-.487)
      evolved=part(fan?train:body,p=>{
        if(fan)for(let i=-3;i<=3;i++){
          const b=i*.335
          p('gem',i%2?cream:gold,1.52*sin(b),1.52*cos(b),0,.084,.227,.061,-b)
        }
        else for(const s of sides)for(let i=0;i<4;i++)p('gem',i%2?a:wing,s*(.37+i*.092),.275-i*.091,-.26,.136,.368,.41,-s*.76)
      })
      gesture=(t,w,r,c,b)=>{
        train.rotation.x=fan?-.32-.105*sin(t*2)-.76*r-1.6*w+.22*c:.27*sin(4*t)+.21*c
        train.scale.x=fan?1-.38*r-w+.067*sin(2*t):1
        head.position.z=.408+w*.42*sin(b*2)
        head.rotation.z=.16*sin(t*2.6)
      }
      break
    }
    case 'scarab':{
      const shell=0x187577
      cadence=10.4
      legs(.714,.423,.103,ink,0xb4693a,'insect')
      sculpt(body,p=>{
        p('rock',ink,0,0,0,.62,.316,.72)
        for(const s of sides){
          p('clay',shell,s*.224,.109,-.096,.366,.408,.679)
          for(let i=0;i<3;i++)p('gem',i===1?a:0x50c6b8,s*.392,.46-i*.053,.065-i*.24,.152,.076,.119)
        }
        p('gem',gold,0,.485,-.069,.043,.121,.62)
      })
      head.position.set(0,.01,.534)
      sculpt(head,(p,t)=>{
        p('rock',0x2a465e,0,0,0,.41,.327,.331)
        for(const s of sides){
          t([s*.214,.156,0],[s*.364,.509,.108],.038,ink)
          p('gem',a,s*.364,.509,.108,.063,.095,.064)
          t([s*.2,-.104,.154],[s*.251,-.11,.384],.083,0xc3783c)
          t([s*.251,-.11,.384],[s*.107,-.067,.523],.057,a)
        }
        t([0,.045,.244],[0,.417,.454],.076,gold)
      })
      face(.172,.017,.278,.081)
      const sun=part(head,p=>{
        p('rock',a,0,0,0,.154)
        p('gem',cream,0,0,.143,.075,.121,.036,0,true)
      },0,.494,.448)
      evolved=part(body,(p,t)=>{
        for(const s of sides){
          t([s*.364,.31,-.315],[s*.68,.827,-.257],.102,gold)
          t([s*.68,.827,-.257],[s*.394,1.161,-.232],.081,a)
          p('gem',cream,s*.394,1.161,-.232,.101,.163,.083,s*.597)
        }
      })
      gesture=(t,w,r,c)=>{sun.rotation.y=t*1.6;sun.scale.setScalar(1+c*.61+.09*sin(t*4))}
      break
    }
    case 'yak':{
      const coat=0x514b75,tuft=0x8679a0
      cadence=5.8
      legs(.396,.488,.195,coat,ink,'hoof')
      sculpt(body,p=>{
        p('clay',coat,0,.075,0,.711,.716,.943)
        p('clay',0xdef3f8,0,.342,.128,.735,.611,.748)
        for(const s of sides)for(let i=0;i<5;i++){
          const x=s*(.667-.043*(i-2)**2)
          p('gem',i%2?coat:tuft,x,-.16,.52-i*.275,.164,.572,.248,s*.062)
          p('gem',cream,x,.357,.52-i*.275,.166,.35,.21,s*.101)
        }
      })
      head.position.set(0,.243,.789)
      sculpt(head,(p,t)=>{
        p('clay',coat,0,0,0,.508,.566,.44)
        p('clay',tuft,0,-.214,.312,.354,.258,.234)
        for(const s of sides){
          p('clay',ink,s*.122,-.203,.527,.053,.041,.04)
          t([s*.313,.213,0],[s*.87,.244,0],.181,cream)
          t([s*.87,.244,0],[s*.995,.599,-.08],.114,cream)
          p('gem',a,s*1.01,.636,-.08,.085,.202,.104,-s*.208)
        }
        for(let i=-2;i<=2;i++)p('clay',cream,i*.148,.364,.24,.167,.241,.179,-i*.216)
      })
      face(.266,.021,.363,.094)
      const beard=part(head,p=>{
        for(let i=-1;i<=1;i++)p('gem',i?tuft:a,i*.116,0,0,.115,i?.235:.321,.107,-i*.239)
      },0,-.49,.192)
      evolved=part(body,p=>{
        for(let i=-2;i<=2;i++)p('gem',i%2?cream:a,i*.231,.923-i*i*.064,.029,.182,.474-i*i*.043,.159,-i*.36)
      })
      gesture=(t,w,r,c)=>{beard.rotation.x=.21*sin(t*3)-c*.37;head.rotation.x+=.12+.135*sin(t*2)}
      break
    }
    case 'gazelle':{
      const coat=0xdd8e54,mark=0x52324a
      cadence=8.7
      legs(.235,.447,.116,coat,mark,'hoof')
      sculpt(body,(p,t)=>{
        p('clay',coat,0,0,0,.381,.406,.764)
        p('clay',cream,0,-.141,.088,.342,.295,.67)
        t([0,.068,.343],[0,.704,.602],.274,coat)
        for(const s of sides){
          p('gem',mark,s*.361,.012,0,.038,.078,.494)
          p('gem',cream,s*.334,.117,0,.05,.058,.406)
        }
      })
      head.position.set(0,.667,.607)
      sculpt(head,(p,t)=>{
        p('clay',coat,0,0,0,.331,.343,.327)
        p('clay',cream,0,-.13,.221,.181,.178,.219)
        p('rock',mark,0,-.088,.432,.091,.063,.056)
        for(const s of sides){
          p('clay',coat,s*.361,.173,-.072,.125,.293,.074,-s*1.165)
          p('gem',cream,s*.381,.175,-.012,.094,.224,.036,-s*1.165)
          t([s*.152,.191,0],[s*.343,.544,-.148],.089,mark)
          t([s*.343,.544,-.148],[s*.29,.871,-.263],.065,mark)
          p('gem',a,s*.292,.861,-.251,.048,.155,.066,s*.153)
        }
      })
      face(.181,.031,.257,.069)
      const plume=part(body,p=>{
        for(let i=-1;i<=1;i++)p('gem',i?a:cream,i*.087,.161,-.053,.091,.28,.126,-i*.286)
      },0,.129,-.645)
      evolved=part(head,(p,t)=>{
        for(const s of sides){
          t([s*.31,.509,-.15],[s*.63,.643,-.172],.059,a)
          p('gem',cream,s*.701,.729,-.18,.076,.273,.072,-s*.584)
        }
      })
      gesture=(t,w,r)=>{plume.rotation.z=.51*sin(t*5);head.rotation.z=.137*sin(t*2)+r*.26}
      break
    }
    case 'pangolin':{
      const basalt=0x443249,rust=0xa23c39
      cadence=7.6
      legs(.338,.405,.148,basalt,0xf1ad64)
      const scales=(p,n,y,z,r)=>{
        for(let i=0;i<n;i++)for(let j=-2;j<=2;j++){
          const b=j*.596,h=r-.024*i*i
          p('gem',i%2?basalt:rust,h*sin(b),y+h*cos(b),z-.265*i,.251,.18,.316,-b)
          p('gem',a,(h+.131)*sin(b),y+(h+.131)*cos(b),z-.265*i,.097,.063,.159,-b)
        }
      }
      sculpt(body,p=>{
        p('clay',basalt,0,0,0,.58,.496,.821)
        p('clay',0xe89355,0,-.133,.085,.49,.331,.664)
        scales(p,5,.048,.336,.576)
      })
      head.position.set(0,.064,.594)
      sculpt(head,p=>{
        p('clay',rust,0,0,0,.383,.339,.396)
        p('clay',0xf3b371,0,-.123,.266,.254,.189,.289)
        p('rock',ink,0,-.123,.542,.096,.073,.068)
        for(const s of sides)p('gem',a,s*.22,.217,.207,.142,.068,.119,s*.292)
      })
      face(.207,.048,.313,.068)
      const tail=part(body,p=>{
        p('clay',basalt,0,-.088,-.346,.294,.209,.548)
        scales(p,4,-.131,0,.339)
      },0,0,-.673)
      evolved=part(body,p=>{
        for(let i=0;i<5;i++)p('gem',i%2?gold:a,0,.803-i*i*.023,.335-.265*i,.181,.387-i*.033,.196)
      })
      gesture=(t,w,r)=>{tail.rotation.y=(.32+w)*sin(3*t)+r*.855;tail.rotation.x=.084*sin(4*t)}
      break
    }
    default:throw new Error('Unbekanntes Modell '+k.model)
  }
  function animate(t,w,r,c,beat){
    const blink=Math.max(0,1-Math.abs(sin(t*.94+cadence)) * 14)
    eyes.scale.y=1-.91*Math.max(r,blink)
    head.rotation.x+=w*.256*sin(2*beat)
    gesture(t,w,r,c,beat)
  }
  return {animate,evolved,cadence}
}
