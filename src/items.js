import * as T from 'three'
import {box,cyl,ball} from './world.js'
const variants=[['Koralle','#ec7660','#a45139'],['Lagune','#32b9b2','#246f78'],['Honig','#ffc14a','#af6e29'],['Salbei','#86bb55','#397856'],['Flieder','#bc94eb','#8563af'],['Wolke','#fff0d6','#ccad8a'],['Marine','#5689cd','#2b4969'],['Rose','#ffadba','#c2557b']]
const forms=['Sessel','Bank','Sofa','Hocker','Tisch','Schreibtisch','Bett','Regal','Teppich','Lampe','Blumentopf','Rosengarten','Obstbaum','Tanne','Gartenzaun','Steinweg','Steg','Laterne','Brunnen','Vogelhaus','Bücherstapel','Pflanzkasten','Sonnenschirm','Kissen','Staffelei']
const radii=[.5,.74,.85,.29,.68,.75,1,.7,0,.26,.27,0,.33,.33,.68,0,0,.2,.75,.22,.2,.5,.24,.31,.4]
export const catalog=forms.flatMap((name,i)=>variants.map(([finish,c,d],j)=>({name:name+' · '+finish,c,d,i,j,rad:radii[i],price:10+Math.round(radii[i]*24)+i%4*3})))
export function furnish(id){
 let {i,c,d,j}=catalog[id],g=new T.Group(),w='#a86943',l='#f7d58d',f='#338e53'
 const b=(...a)=>box(g,...a),s=(...a)=>ball(g,...a),t=(...a)=>cyl(g,...a)
 function legs(width,depth,height){for(let x of [-width,width])for(let z of [-depth,depth])b(w,x,height/2,z,.1,height,.1)}
 function bloom(x,y,z){t(f,x,y+.23,z,.024,.44);for(let k=0;k<6;k++)s(c,x+.1*Math.cos(k*1.047),y+.45,z+.1*Math.sin(k*1.047),.1,.07,.095);s(l,x,y+.49,z,.1)}
 if(i<=5){
  const u=[1.05,1.66,1.9,.63,1.55,1.62][i],h=i>=4?.74:.46
  legs(u*.4,.26,h);b(d,0,h,0,u,.15,.86);b(c,0,h+.075,0,u*.99,.074,.84)
  if(i<3){b(d,0,.87,-.37,u,.78,.15);if(i!==1){for(let k of [-1,1])b(c,k*(u*.5-.09),.69,0,.2,.41,.88);s(c,0,.85,-.22,u*.44,.34,.16)}else for(let k=0;k<3;k++)b(l,0,.7+k*.19,-.28,u,.114,.05)}
  if(i===5){b(w,.48,.41,0,.56,.67,.67);for(let k=0;k<3;k++){b(c,.48,.18+k*.22,.37,.49,.18,.05);s(l,.48,.18+k*.22,.418,.04)}b('#fff7e2',-.24,.88,.07,.52,.025,.42)}
 }else if(i===6){
  legs(.69,.94,.37);b(w,0,.39,0,1.65,.24,2.1);b('#fff8e0',0,.6,0,1.62,.24,2.04);b(c,0,.69,.32,1.65,.2,1.46);b(d,0,.804,-.29,1.65,.04,.22);s('#fff8de',0,.8,-.73,.63,.18,.31);b(w,0,.7,-1,1.68,1.28,.13)
 }else if(i===7){
  b(d,0,.96,-.24,1.58,1.92,.1);for(let x of [-.77,.77])b(w,x,.96,0,.1,1.92,.6)
  for(let k=0;k<4;k++){b(c,0,.08+k*.61,0,1.58,.11,.61);if(k<3)for(let a=0;a<6;a++)b(variants[(j+a+k)%8][1],-.6+a*.206,.35+k*.61,0,.16,.34+a%2*.13,.36)}
 }else if(i===8||i===15||i===16){
  if(i===8){b(d,0,.008,0,2.6,.02,1.76);b(c,0,.022,0,2.41,.016,1.57);b(l,0,.034,0,.6,.01,.6).rotation.y=.785}
  if(i===15)for(let k=0;k<4;k++)t(k%2?d:c,k%2*.23-.1,.022,k*.45-.66,.32,.045,1,7)
  if(i===16){for(let k=0;k<6;k++)b(k%2?c:d,0,.036,k*.33-.83,1.74,.105,.305);for(let k of [-1,1])for(let z of [-.85,.85])t(w,k*.77,.18,z,.09,.63)}
 }else if(i===9||i===17||i===19||i===22){
  t(d,0,.06,0,.27,.12);t(w,0,.84,0,.06,1.68)
  if(i===22){for(let k=0;k<8;k++){let a=k*.7854;s(k%2?c:'#fff4ce',.49*Math.sin(a),1.82,.49*Math.cos(a),.57,.18,.57)}s(c,0,1.99,0,.6,.24,.6)}
  else if(i===19){b(c,0,1.61,0,.61,.56,.55);s('#63382b',0,1.64,.28,.112,.112,.02);t(w,0,1.5,.33,.034,.26).rotation.x=1.57;t(d,0,2.03,0,.56,.38,0,4).rotation.y=.785}
  else {t('#fff2a1',0,1.55,0,.22,.44);t(c,0,1.85,0,.36,.33,i===9?.56:0);t(d,0,1.31,0,.255,.09)}
 }else if(i===10||i===11||i===21){
  if(i===10){t(d,0,.2,0,.225,.4,1.35);t(c,0,.38,0,.326,.12);bloom(0,.42,0)}
  if(i===21)b(d,0,.21,0,1.25,.42,.52)
  if(i!==10)for(let k=-2;k<3;k++)bloom(k*.23,i===21?.4:0,.14*(k%2))
 }else if(i===12||i===13){
  t(w,0,.8,0,.17,1.6,.69)
  if(i===12){s(f,0,1.88,0,1.12);for(let k=0;k<15;k++)s(c,.97*Math.cos(k*2.39),1.52+k%4*.22,.97*Math.sin(k*2.39),.144)}
  else for(let k=0;k<3;k++)t(k===1?d:c,0,1.4+k*.55,0,1.05-k*.21,1.59,0)
 }else if(i===14){for(let k=0;k<5;k++){b(c,-.68+k*.34,.55,0,.24,1.1,.13);t(c,-.68+k*.34,1.2,0,.17,.22,0,4).rotation.y=.785}for(let y of [.22,.82])b(d,0,y,.09,1.72,.11,.1)}
 else if(i===18){t(d,0,.24,0,.86,.48);t(c,0,.46,0,.92,.16);t('#5cced5',0,.55,0,.79,.05);t(d,0,.73,0,.13,.61);t(c,0,1,0,.28,.26,1.65);s('#74dfee',0,1.31,0,.11,.32,.11)}
 else if(i===20){for(let k=0;k<4;k++)b(variants[(j+k)%8][1],0,k*.105+.06,0,.49,.101,.34).rotation.y=k*.32}
 else if(i===23){s(c,0,.16,0,.49,.2,.42);s(d,0,.34,0,.08,.04,.08)}
 else {for(let k of [-1,1])b(w,k*.24,.87,0,.09,1.82,.09).rotation.z=k*.23;b(l,0,1.16,.1,1.09,.92,.1);s(c,0,1.18,.16,.34,.32,.04);s(d,-.2,1.35,.17,.18,.18,.05)}
 return g
}
