import * as T from 'three'

// Read-only scene decoration. The existing runestones and field collision
// continue to own interaction and actual gate access.
const themes={
 coast:{waiting:'#9bbdb5',solved:'#6dffdb',rim:'#e8c981',height:6.16},
 peak:{waiting:'#a99ab9',solved:'#ffe39e',rim:'#e5b77a',height:6.16},
 eldoria:{waiting:'#aa9aba',solved:'#8cf7df',rim:'#f2b9d8',height:5.24}
}
const positions=[[-5,11],[0,6],[5,11]]
export function dungeonSealIndicators({scene,id,solved,low=false}){
 const theme=themes[id]
 if(!Object.hasOwn(themes,id)||!Array.isArray(solved))throw Error('Ungültige Siegelanzeige')
 const root=new T.Group();root.name='dungeon-seal-indicators';scene.add(root)
 const material=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
 const waiting=material(theme.waiting),charged=material(theme.solved),rim=material(theme.rim)
 const segments=low?20:48
 const arcGeometry=new T.RingGeometry(1.24,1.33,segments,1,Math.PI*.2,Math.PI*1.6)
 const ringGeometry=new T.RingGeometry(1.24,1.38,segments)
 const diamondGeometry=new T.OctahedronGeometry(.2)
 const socketGeometry=new T.TorusGeometry(.23,.044,low?5:8,low?16:28)
 const gateGemGeometry=new T.OctahedronGeometry(.165)
 const mesh=(parent,geometry,mat,name)=>{
  const m=new T.Mesh(geometry,mat);m.name=name;parent.add(m);return m
 }
 const stations=positions.map(([x,z],i)=>{
  const group=new T.Group();group.name='seal-station-'+i;group.position.set(x,0,z);root.add(group)
  const pending=mesh(group,arcGeometry,waiting,'waiting-arc')
  const complete=mesh(group,ringGeometry,charged,'complete-ring')
  for(const m of [pending,complete]){m.rotation.x=-Math.PI/2;m.position.y=.075}
  // A filled diamond is a second, non-colour signal for an awakened stone.
  // It sits outside the runestone's collision radius and never changes access.
  const mark=mesh(group,diamondGeometry,charged,'complete-mark')
  mark.position.set(0,.15,1.43);mark.scale.y=.7
  return {group,pending,complete,mark}
 })
 const gate=new T.Group();gate.name='seal-gate-indicators';gate.position.set(0,theme.height,2.6);root.add(gate)
 const slots=Array.from({length:3},(_,i)=>{
  const group=new T.Group();group.name='gate-slot-'+i;group.position.x=(i-1)*.66;gate.add(group)
  const frame=mesh(group,socketGeometry,rim,'socket')
  const core=mesh(group,gateGemGeometry,charged,'charged-core')
  core.position.z=.07
  return {group,frame,core}
 })
 function update(t=0){
  // Solved is the same existing array used by the gate. Never mutate or
  // infer a solution from any animation; loaded saves display immediately.
  let count=0
  stations.forEach(({group,pending,complete,mark},i)=>{
   const done=solved.includes(i);if(done)count++
   group.userData.awakened=done
   pending.visible=!done;complete.visible=mark.visible=done
   mark.position.y=low?.15:.15+.035*Math.sin(t*1.4+i)
   mark.rotation.y=low?0:t*.42+i*.7
  })
  slots.forEach(({group,core,frame},i)=>{
   const done=i<count
   group.userData.charged=done;core.visible=done
   core.rotation.y=low?0:t*.65+i*.65
   frame.scale.setScalar(done?1.06:1)
  })
  root.userData.sealCount=count
 }
 update()
 return {root,update}
}
