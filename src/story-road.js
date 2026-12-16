// The same story frontier controls walking, fast travel, streamed encounters,
// map destinations and the trail overlay. No new progress flags to desync.
export function roadStage(s){
 if(!s.wilds.open)return s.met||s.boss?1:0
 if(!s.boss)return 2
 if(!s.journey?.coast?.won)return 3
 if(!s.journey.peak?.won)return 4
 return s.journey.eldoria?.won?6:5
}
export const passage=[
 'Sprich mit Elara in Greenhaven.',
 'Öffne das Kristalltor am Ostweg.',
 'Befreie Elyr im Waldtempel.',
 'Hilf Nami und befreie Nerida an der Küste.',
 'Befreie den Hüter von Stormpeak.',
 'Schließe die Spiegelreise in Eldoria ab.',
 'Freie Reise · Alle Wege stehen offen.'
]
export function insideRoad(stage,x,z){
 if(stage===6)return true
 if(Math.abs(x)<=36&&Math.abs(z)<=36)return true
 if(!stage)return false
 if(x>0&&x<=(stage===1?97.59:stage===2?140:416)&&Math.abs(z-10)<=23)return true
 if(stage<3)return false
 if(Math.abs(x-384)<=34&&Math.abs(z-10)<=34)return true
 if(stage<4)return false
 if(Math.abs(x-384)<=24&&z>=-398&&z<=10)return true
 if(x>=-25&&x<=(stage===4?408:600)&&Math.abs(z+374)<=24)return true
 return Math.abs(z+374)<=34&&(Math.abs(x)<=34||stage===5&&Math.abs(x-576)<=34)
}
export function accessible(s,p){
 if(!p)return false
 const stage=roadStage(s)
 return p.id==='gate'?stage>=1:insideRoad(stage,p.x,p.z)
}
const spine=[[0,12],[29,12],[32,10],[384,10],[384,-374],[0,-374]]
// Project both ends onto the campaign's road network. Signed distance north
// of the upper junction distinguishes the two arms leading to the final towns.
export function storyPath(s,p,end){
 const stage=roadStage(s)
 if(stage<3||stage===6||!p||!end||!accessible(s,end))return null
 const [start,west]=[0,4]
 function project({x,z}){
  if(z<-182&&Math.abs(z+374)<=Math.abs(x-384))
   return {i:west+(384-x)/384,x,z:-374,upper:true}
  if(z<10&&Math.abs(x-384)<Math.abs(z-10))
   return {i:3+(10-z)/384,x:384,z}
  return {i:x<29?x/29:x<32?1+(x-29)/3:2+(x-32)/352,x,z:x<30?12:10}
 }
 const a=project(p),b=project(end),points=[]
 const add=(x,z)=>{const prev=points.at(-1)??p;if(Math.hypot(prev.x-x,prev.z-z)>1.05)points.push({x,z})}
 const visit=i=>add(...spine[i])
 add(a.x,a.z)
 if(!(a.upper&&b.upper)){
  // Travellers starting on the eastern arm must return to the fork.
  const ai=a.upper?west:a.i,bi=b.upper?west:b.i
  if(a.upper)visit(west)
  if(ai<bi){for(let i=start;i<=west;i++)if(i>ai&&i<bi)visit(i)}
  else{for(let i=west;i>=start;i--)if(i<ai&&i>bi)visit(i)}
  if(b.upper)visit(west)
 }
 add(b.x,b.z)
 if(!points.length||points.at(-1).x!==end.x||points.at(-1).z!==end.z)points.push(end)
 return points
}
