import * as T from 'three'

// One short-lived showroom per open vault. The idle camera needs no frame loop.
export function mountTreasury(entries, r, selected, visit, opening = false) {
  const canvas = document.querySelector('#treasury')
  if (!canvas) return
  const panel = canvas.closest('#panel')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const detail = !visit
  let renderer
  try {
    renderer = new T.WebGLRenderer({canvas,antialias:true})
  } catch {
    canvas.parentElement.hidden = true
    return
  }
  const scene = new T.Scene()
  scene.background = new T.Color(0x0e1b34)
  scene.fog = new T.Fog(0x0e1b34, 5, 14)
  const eye = new T.PerspectiveCamera(42,1,.1,18)
  const key = new T.DirectionalLight(0xffe6c6,2.4)
  key.position.set(1,4,3)
  const rim = new T.DirectionalLight(0x79daff,2.5)
  rim.position.set(-2,1,-1)
  scene.add(key,rim,new T.HemisphereLight(0xcbe5ff,0xa783da,1.2))
  const box = new T.BoxGeometry()
  const stone = new T.CylinderGeometry(.5,.53,1,12)
  const diamond = new T.OctahedronGeometry(.5)
  const circle = new T.TorusGeometry(.5,.017,6,40)
  const mats = new Map()
  function mesh(parent,geo,color,x,y,z,w,h,d,glow=false){
    const id = color+':'+glow
    if(!mats.has(id)) mats.set(id,glow?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.36,metalness:.27}))
    const obj = new T.Mesh(geo,mats.get(id))
    obj.position.set(x,y,z)
    obj.scale.set(w,h,d)
    parent.add(obj)
    return obj
  }
  const spacing = 4
  const lids = [], relics = []
  for (const [i,[threshold,,metal]] of entries.entries()){
    if(detail && i!==selected) continue
    const alcove = new T.Group()
    scene.add(alcove)
    alcove.position.x = spacing*i
    const ready = r.treasure>=threshold || r.opened[i]
    const trim = ready ? metal : '#6e8198'
    const walnut = ready ? ['#76381e','#303f6e','#453052'][i%3] : '#252c44'
    mesh(alcove,box,'#24314a',0,-.12,1,4,.2,9)
    mesh(alcove,box,'#12182c',0,2,-2.2,4,6,.2)
    for (const side of [-1,1]){
      mesh(alcove,stone,'#394562',side*1.93,2,-1.62,.35,5,.35)
      for (const y of [.23,.39,2.77,3.06]) mesh(alcove,stone,trim,side*1.93,y,-1.62,.45,.07,.45)
      mesh(alcove,box,trim,side*1.37,.01,0,.035,.02,3.3)
      mesh(alcove,diamond,trim,side*1.37,1.44,-1.67,.24,.64,.24,true)
      mesh(alcove,box,trim,side*1.37,2.87,-1.67,.012,2.42,.012)
    }
    for(const scale of [2.4,2.55])mesh(alcove,circle,trim,0,1.47,-2,scale,scale,1,true)
    for(let n=0;n<12;n++){
      const a=n*Math.PI/6
      mesh(alcove,diamond,trim,Math.sin(a),1.47+Math.cos(a),-1.96,.078,.22,.07,true).rotation.z=-a
    }
    mesh(alcove,stone,'#132038',0,.12,0,2.42,.24,2.42)
    mesh(alcove,stone,trim,0,.26,0,2.24,.05,2.24)
    mesh(alcove,stone,'#384265',0,.31,0,2.2,.07,2.2)
    const chest = new T.Group()
    alcove.add(chest)
    chest.position.y=.36
    mesh(chest,box,walnut,0,.31,0,1.52,.62,.94)
    mesh(chest,box,'#0c1422',0,.628,0,1.42,.022,.86)
    const lid=new T.Group()
    chest.add(lid)
    lid.position.set(0,.66,-.48)
    lids[i]=lid
    mesh(lid,box,walnut,0,.13,.48,1.52,.24,.94)
    mesh(lid,box,'#282341',0,-.01,.48,1.34,.04,.78)
    mesh(lid,box,walnut,0,.265,.48,1.49,.1,.76)
    for(const side of [-1,1]) {
      mesh(chest,box,trim,side*.57,.32,0,.119,.62,1.01)
      mesh(lid,box,trim,side*.57,.14,.48,.12,.27,.99)
      mesh(lid,box,trim,side*.57,.27,.48,.12,.14,.8)
      for(const y of [.15,.51])mesh(chest,diamond,trim,side*.57,y,.51,.048,.048,.048,true)
    }
    for(const y of [.06,.61])mesh(chest,box,trim,0,y,0,1.58,.086,1.02)
    mesh(chest,box,trim,0,.51,.54,.32,.32,.093).rotation.z=Math.PI/4
    mesh(chest,diamond,ready?'#fffbd3':'#18253f',0,.51,.62,.18,.29,.12,true)
    relics[i]=mesh(chest,diamond,trim,0,1.21,.06,.41,.69,.41,true)
  }
  const glow = new T.PointLight(entries[selected][2],0,2.95)
  glow.position.set(selected*spacing,1.34,.08)
  scene.add(glow)
  const ray = new T.ConeGeometry(.54,1.44,20,1,true)
  const beam = new T.Mesh(ray,new T.MeshBasicMaterial({color:entries[selected][2],transparent:true,opacity:.18,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
  beam.rotation.x=Math.PI
  beam.position.set(selected*spacing,1.65,0)
  scene.add(beam)
  const stars=Array.from({length:24},()=>mesh(scene,diamond,entries[selected][2],0,0,0,.03,.08,.03,true))
  let index=selected, x=index*spacing, frame, start=performance.now()
  const label=document.getElementById('treasuryLabel')
  const skip=document.getElementById('treasurySkip')
  let animate=opening&&!reduced
  const clamp=(n,max)=>Math.min(max,Math.max(0,n))

  function draw(now){
    cancelAnimationFrame(frame)
    const target=index*spacing
    x=reduced||Math.abs(x-target)<.006 ? target : x+(target-x)*.18
    const progress=animate?clamp((now-start)/1150,1):1
    if(skip)skip.hidden=progress===1
    const lift=1-Math.pow(1-clamp(progress*1.6,1),3)
    lids.forEach((lid,i)=>{
      const open=r.opened[i]?(i===selected?lift:1):0
      lid.rotation.x=-1.96*open
      relics[i].visible=open>0
      relics[i].position.y=.75+.56*open
      relics[i].rotation.y=progress*4
    })
    glow.intensity=opening?lift*.7:0
    beam.visible=opening&&lift>.25
    stars.forEach((star,i)=>{
      star.visible=opening&&lift>.12
      const a=i*2.39+progress*.45, radius=lift*(.41+i%7*.103)
      star.position.set(x+Math.sin(a)*radius,1+progress*(.46+i%8*.19),Math.cos(a)*radius)
    })
    eye.position.set(x+.78,2.05,detail?3.15:3.88)
    eye.lookAt(x,1.12,0)
    renderer.render(scene,eye)
    if(progress<1 || x!==target) frame=requestAnimationFrame(draw)
  }
  function walk(offset) {
    if(detail)return
    index=clamp(index+offset,entries.length-1)
    const [threshold,title]=entries[index]
    label.textContent=title+' · '+(r.opened[index]?'Geöffnet':threshold<=r.treasure?'Bereit':threshold+' Punkte')
    draw(performance.now())
  }
  if (visit){
    document.getElementById('treasuryPrev').onclick=()=>walk(-1)
    document.getElementById('treasuryNext').onclick=()=>walk(1)
    document.getElementById('treasuryVisit').onclick=()=>visit(index)
    canvas.onkeydown=e=>{
      if(['ArrowRight','d','ArrowLeft','a','Enter'].includes(e.key)){
        e.preventDefault()
        e.stopPropagation()
        if(e.key==='Enter') visit(index)
        else walk(['ArrowRight','d'].includes(e.key)?1:-1)
      }
    }
    let down
    canvas.onpointerdown=e=>{down=e.clientX;canvas.setPointerCapture(e.pointerId)}
    canvas.onpointerup=e=>{
      const delta=e.clientX-down
      if(Math.abs(delta)>30)walk(-Math.sign(delta))
      else if(Math.abs(delta)<5)visit(index)
    }
    walk(0)
  }
  if(skip)skip.onclick=()=>{animate=false;draw(performance.now())}
  const resize=new ResizeObserver(()=>{
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(!width||!height)return
    renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
    renderer.setSize(width,height,false)
    eye.aspect=width/height
    eye.updateProjectionMatrix()
    draw(performance.now())
  })
  resize.observe(canvas)
  const cleanup=new MutationObserver(()=>{
    if(!panel.hidden&&canvas.isConnected)return
    cleanup.disconnect()
    resize.disconnect()
    cancelAnimationFrame(frame)
    for (const resource of [stone,box,diamond,circle,ray,beam.material,...mats.values()]) resource.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  })
  cleanup.observe(panel,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true})
}
