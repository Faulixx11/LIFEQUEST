// Fixed coordinates keep collision identical on both terrain detail levels.
// Small flower beds are soft. Posts and trunks remain solid before streaming.
import {chapterHubs} from './world-hubs.js'
const props=chapterHubs.flatMap(h=>{
 const items=[]
 for(const k of [-1,1]){
  for(const z of [-8,5,16])items.push({x:h.x+k*3.65,z:h.z+z,r:.22,kind:'lamp',h,k})
  for(const [x,z] of [[6,-15],[8,-6],[13,3],[6,15],[16,15],[22,4],[22,-14],[17,-20],[21,20]]){
   const u=x*k
   if(h.structures.some(p=>Math.hypot(p.x-u,p.z-z)<p.r+2)||
     h.reserved.some(([a,b])=>Math.hypot(a-u,b-z)<2.5))continue
   items.push({x:h.x+u,z:h.z+z,r:.34,kind:'tree',h,k})
  }
 }
 return items
})
export function avenue(i,j){
 return props.filter(p=>Math.round(p.x/32)===i&&Math.round(p.z/32)===j)
}
const themes={
 coast:[0x1a897f,0x095450,0x63deb2,0xea6647,0xffdba0,0xbc8e66],
 peak:[0x246079,0x273953,0xd2fcff,0xe15439,0xdce9f4,0x75859e],
 eldoria:[0x9454a1,0x582e69,0xffb4d7,0x137983,0xe0d9ba,0x869d92]
}
export function promenade(place,height,items,i,j,low){
 const box=(...args)=>place('box',...args)
 const stone=(...args)=>place('stone',...args)
 const gem=(...args)=>place('crystal',...args)
 for(const {x,z,kind,h,k} of items){
  const y=height(x,z)
  const [leaf,shade,tip,banner,tile,base]=themes[h.id]
  if(kind==='lamp'){
   box(base,x,y+.23,z,.56,.52,.56)
   box(0x413341,x,y+2.55,z,.15,4.6,.15)
   box(0xe4ae62,x,y+4.42,z,.83,.09,.13)
   box(banner,x+k*.52,y+3.26,z,.86,2.4,.065)
   box(0xffd792,x+k*.52,y+2.25,z+.02,.86,.08,.08)
   gem(tile,x+k*.52,y+3.4,z,.31,.49,.11)
   box(0x473b48,x,y+4.7,z,.63,.1,.63)
   box(0xffeb9c,x,y+5.03,z,.43,.6,.43)
   place('cone',shade,x,y+5.5,z,.55,.44,.55)
   gem(0xffcb71,x,y+5.85,z,.13,.29,.13)
   if(k<0){
    for(let n=-4;n<=4;n++){
     const a=h.x+n*.8,b=height(h.x,z)+4.2+.034*n*n
     box(0x56434a,a,b,z,.88,.04,.05,.083*n)
     place('cone',n%2?banner:0xffd572,a,b-.24,z,.29,.54,.045,Math.PI)
    }
   }
  }else{
   const size=1+.22*Math.sin(x*193+z)
   const top=y+4.35*size
   box(0x5c4142,x,y+2.25*size,z,.46,4.55*size,.44)
   if(h.id==='peak'){
    for(let a=0;a<3;a++){
     const w=(2.65-.5*a)*size
     place('cone',a?leaf:shade,x,top+(a-1)*1.61,z,w,4*size,w)
     place('cone',tip,x,top+(a-1)*1.61+.56,z,w*.77,3.2*size,w*.77)
    }
   }else if(h.id==='coast'){
    for(let a=0;a<8;a++){
     const angle=a*Math.PI*.25
     stone(a%2?leaf:shade,x+Math.cos(angle)*1.3,top+.08,z+Math.sin(angle)*1.3,1.96,.29,.8,-.25,-angle)
     if(!low)stone(leaf,x+Math.cos(angle)*2.8,top-.63,z+Math.sin(angle)*2.8,.85,.17,.48,-.77,-angle)
    }
    stone(tip,x,top+.38,z,.6,.7,.6)
   }else{
    stone(shade,x,top-.47,z,2.48,1.49,2.4)
    for(let a=0;a<5;a++)stone(a===4?tip:leaf,x+Math.cos(a*1.6)*1.25,top+a*.32,z+Math.sin(a*1.6)*1.25,1.73,1.45,1.8)
   }
  }
  for(let n=0;n<(low?6:11);n++){
   const u=x+Math.sin(n*2.4)*1.15,v=z+Math.cos(n*2.4)*.97,b=height(u,v)
   stone(n%2?leaf:shade,u,b+.14,v,.43,.33,.41)
   gem(n%2?tip:0xffcc66,u,b+.5,v,.14,.21,.14)
  }
 }
 for(const h of chapterHubs){
  if(Math.round(h.x/32)!==i||Math.abs(j*32-h.z)>40)continue
  const [leaf,,tip,,tile,base]=themes[h.id]
  for(let a=-19;a<=21;a++){
   const z=h.z+a
   if(Math.round(z/32)!==j)continue
   for(const k of [-1,1]){
    const x=h.x+k*.92
    box(a%3===0?base:tile,x,height(x,z)-.057,z,1.79,.19,.95)
    const b=h.x+2*k
    box(base,b,height(b,z)+.006,z,.21,.19,1)
    if(a%3===0)box(0xffc465,b,height(b,z)+.11,z,.13,.045,.4)
    if(Math.abs(a)<3)continue
    for(let n=0;n<(low?3:6);n++){
     const u=b+k*(.45+n*.48+.23*Math.cos(a*4+n)),v=z+.39*Math.sin(a+n)
     const y=height(u,v)
     place('cone',n%2?leaf:tip,u,y+.13,v,.14,.24+.35*Math.abs(Math.cos(a+n)),.13,.32*Math.sin(n+a))
     if(n===1&&a%2===0)gem(0xffbb4a,u,y+.39,v,.13,.18,.13)
    }
   }
  }
 }
}
