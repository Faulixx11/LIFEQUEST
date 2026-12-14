import * as T from 'three'
import { ring, gem, part } from './traveler.js'
import {regionAnchors} from './world-atlas.js'
import {chapterHubs,hubLocalHeight,drawHubStructure} from './world-hubs.js'

const { sin, cos, PI, abs } = Math
// Every settlement shares the same routes. Keep the central trail clear for
// touch navigation, and batch all stationary scenery by primitive.
export function frontier({ scene, block, low, chapter }) {
  if(chapter.id==='eldoria')return eldoriaFrontier({scene,block,low})
  const high = chapter.id === 'peak'
  const sky = high ? '#645685' : '#ffc99c',
    glow = high ? '#ffcd75' : '#7bfff2'
  const cliff = high ? '#413f67' : '#bd7051',
    snow = high ? '#c3d6fd' : '#f9d79c'
  scene.background = new T.Color(sky)
  scene.fog = new T.Fog(sky, 25, 85)
  scene.add(new T.HemisphereLight(high ? '#dccdff' : '#fff3d4', '#9774a6', 1.8))
  const sun = new T.DirectionalLight(high ? '#ffd19d' : '#fff2cd', 2.4)
  sun.position.set(-20, 32, -21)
  Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, far: 90 })
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0003
  sun.castShadow = !low
  scene.add(sun)
  const moon = part(scene, new T.SphereGeometry(6, 24, 16), high ? '#fff5ce' : '#fff4bf', 17, 12, -53, true)
  moon.material.fog = false
  let seed = high ? 157 : 113
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const types = {
    box: new T.BoxGeometry(),
    rock: new T.DodecahedronGeometry(1),
    spire: new T.ConeGeometry(1, 1, 7),
    post: new T.CylinderGeometry(0.87, 1, 1, 10),
  }
  const batches = { box: [], rock: [], spire: [], post: [] },
    transform = new T.Object3D()
  function add(shape, tint, x, y, z, w, h, d = w, roll = 0) {
    transform.position.set(x, y, z)
    transform.scale.set(w, h, d)
    transform.rotation.set(0, shape === 'rock' ? rand() * PI : 0, roll)
    transform.updateMatrix()
    batches[shape].push([transform.matrix.clone(), new T.Color(tint)])
  }
  const radius = (x, z) => Math.hypot(x * 1.14, z) + 0.5 * sin(z * 0.6) + 0.6 * cos(x * 0.55)
  const height = (x, z) => {
    const r = radius(x, z)
    const h = high ? (12 - z) * 0.12 : 0
    return h + 0.12 * sin(x * 0.67) * cos(z * 0.51) + Math.min(0, 22 - r) * (high ? 3 : 0.6)
  }
  const inside = (x, z) => radius(x, z) < 21.8
  // Reserve gameplay locations from procedural scenery, independent of quality.
  const reserved=[[0,12],[-2,7],[0,-18],[12,4],[-12,-8],
    ...(chapter.landmarks??[]).map(([x,z])=>[x,z]),...(chapter.foes??[]).map(([,x,z])=>[x,z])]
  const clear=(x,z,r=2)=>reserved.every(([a,b])=>Math.hypot(x-a,z-b)>r)
  const surface = new T.PlaneGeometry(64, 64, 96, 96)
  surface.rotateX(-PI / 2)
  const pos = surface.attributes.position,
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      r = radius(x, z)
    pos.setY(i, height(x, z))
    const path = abs(x - 0.8 * sin(z * 0.32)) < 1.6 || abs(z - 6) < 1.2 || abs(z + 9) < 1.2
    const tint = new T.Color(
      r > 22 ? cliff : path ? (high ? '#756482' : '#e9ad71') : high ? '#a4a8d7' : r > 17 ? snow : '#9dc485',
    )
    tint.multiplyScalar(0.96 + 0.08 * rand()).toArray(colors, i * 3)
  }
  surface.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  surface.computeVertexNormals()
  const ground = new T.Mesh(surface, new T.MeshStandardMaterial({ vertexColors: true }))
  ground.receiveShadow = true
  scene.add(ground)
  const water = part(
    scene,
    new T.PlaneGeometry(245, 245),
    high ? '#a28abd' : '#1da7bb',
    0,
    high ? -8 : -0.67,
    0,
  )
  water.rotation.x = -PI / 2
  for (let i = 0; i < 60; i++) {
    const x = rand() * 90 - 45,
      z = rand() * 90 - 45
    if (radius(x, z) < 29) continue
    if (high) {
      const h = 10 + rand() * 22,
        w = 4 + rand() * 8
      add('spire', cliff, x, h * 0.5 - 10, z, w, h)
      add('spire', snow, x, h * 0.85 - 10, z, w * 0.32, h * 0.3)
      add('rock', '#998db8', x, -3, z, 12, 2, 7)
    } else {
      add('rock', '#53769a', x, -3, z, 7, 5 + rand() * 4, 7)
      add('rock', '#4e9684', x, 1.3, z, 5, 1.8, 5)
    }
  }
  for (let i = 0; i < 180; i++) {
    const x = rand() * 38 - 19,
      z = rand() * 42 - 21
    if (abs(x) < 5 || !inside(x, z) || abs(z - 6) < 2 || abs(z + 9) < 2 || !clear(x,z,2.5)) continue
    const y = height(x, z)
    if (i % 5 === 0) {
      add('rock', cliff, x, y, z, 1.1, 0.9, 0.82)
      block(x, z, 0.75)
      if (high) {
        for (let j = 0; j < 3; j++)
          add('spire', j === 0 ? '#423e72' : '#cfddff', x, y + 1.6 + j * 0.87, z, 1.45 - j * 0.35, 2.4)
      } else {
        add('post', '#ac603e', x, y + 1.6, z, 0.18, 3.2)
        for (let j = 0; j < 7; j++) {
          const a = (j * PI * 2) / 7
          add(
            'rock',
            j % 2 ? '#297e65' : '#3eae73',
            x + cos(a) * 0.95,
            y + 3.1,
            z + sin(a) * 0.95,
            0.85,
            0.29,
            0.8,
          )
        }
      }
    } else {
      for (let j = -1; j <= 1; j++)
        add(
          'spire',
          high ? '#9cf1fd' : j ? '#ed7966' : '#ffe6b7',
          x + j * 0.18,
          y + 0.19,
          z,
          0.13,
          0.38 + rand() * 0.5,
          0.115,
          -j * 0.4,
        )
    }
  }
  for (const [x, z] of [
    [-8, 11],
    [7, 10],
    [11, 2],
    [-10, -2],
  ]) {
    const y = height(x, z),
      h = 2 + rand()
    block(x, z, 1.6, 1.5)
    add('box', high ? '#513554' : '#ffffde', x, y + h / 2 - 0.2, z, 3, h + 0.5, 2.8)
    add('spire', high ? '#bcc8ff' : '#cc4b39', x, y + h + 1, z, 2.68, 2.3)
    add('box', '#693c33', x, y + 0.8, z + 1.42, 0.77, 1.8, 0.12)
    for (let k of [-1, 1]) add('box', '#ffce58', x + k, y + 1.31, z + 1.43, 0.57, 0.72, 0.08)
  }
  if (!high) {
    for (let i = 0; i < 6; i++)
      add('post', i % 2 ? '#f5eedb' : '#da453f', -13, i * 1.74 + 0.75, -11, 2 - i * 0.17, 1.85)
    add('post', '#ffd640', -13, 11, -11, 0.86, 1.4)
    add('spire', '#324558', -13, 12.4, -11, 1.6, 1.58)
    block(-13, -11, 1.75)
    for (let i = 0; i < 150; i++) {
      const x = rand() * 100 - 50,
        z = rand() * 100 - 50
      if (radius(x, z) > 25) add('box', '#bff8ed', x, -0.56, z, rand() * 4 + 0.4, 0.05, 0.13)
    }
  }
  // Mark the approach to each region with its own local architecture.
  for (const side of [-1,1]) {
    for (const z of [8, 3, -4, -12]) {
      const x=side*(3.25+0.38*cos(z))
      const y=height(x,z)
      const stone=high?'#6a639d':'#925032'
      add('post',stone,x,y+.51,z,.11,1.26)
      add('post','#ffe4ab',x,y+1.09,z,.19,.09)
      add('post',glow,x,y+1.31,z,.165,.37)
      add('spire',stone,x,y+1.61,z,.33,.31)
      block(x,z,.15)
      for(let j=0;j<20;j++){
        const px=x+side*(rand()-.3)*2.25,pz=z+rand()*2.2-1.1
        const py=height(px,pz)
        const size=.08+.21*rand()
        add('rock',high?'#b3c5ed':'#5b9761',px,py,pz,size*1.35,size,size)
        if(j%3===0)add(high?'spire':'rock',high?'#83f0fe':'#fff0ad',px,py+size,pz,.085,high?.62:.14,.1,.4*side)
      }
    }
    if(high){
      for(let level=0;level<4;level++){
        const z=4-level*5
        const x=side*(8+level*.9)
        const y=height(x,z)
        add('rock','#746fa6',x,y+1.1,z,1.5,2.4,1.2)
        add('spire','#d2eaff',x,y+3.4,z,1.6,3.8)
        add('spire','#94dcfa',x-side*.8,y+1.7,z,.48,4.2,.52,side*.4)
        block(x,z,1.2)
      }
    }else{
      // Mooring ropes and pennants spanning the road above the player's head.
      const x=side*4.15, z=5.1, y=height(x,z)
      add('post','#77442c',x,y+2.35,z,.12,4.9)
      add('spire','#ffe0ac',x,y+4.96,z,.22,.46)
      block(x,z,.16)
      for(let j=0;j<9;j++){
        const u=(j+.5)/9
        const h=4.05+.6*u*u
        add('box','#b47749',x*u,h,z,.48,.034,.035,side*u*.28)
        add('spire',['#e14c39','#ffdc6b','#237487'][j%3],x*u,h-.24,z,.19,.46,.046,PI+side*u*.18)
      }
    }
  }
  const base = height(0, -18)
  for (let k of [-1, 1]) {
    add('post', cliff, k * 3, base + 2.6, -18, 0.72, 5.6)
    add('spire', glow, k * 3, base + 6, -18, 1, 2)
    block(k * 3, -18, 0.77)
  }
  const gate = ring(scene, glow, 0, base + 2.5, -18, 2.45, 0.12)
  for (let j = 0; j < 12; j++) {
    const a = (PI * j) / 6
    gem(gate, '#ffecbb', cos(a) * 2.5, sin(a) * 2.5, 0, 0.19, 0.3).rotation.z = a - PI / 2
  }
  for (const [kind, batch] of Object.entries(batches)) {
    const mesh = new T.InstancedMesh(types[kind], new T.MeshStandardMaterial(), batch.length)
    batch.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, c)
    })
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
  const motes = []
  for (let i = 0; i < (low ? 170 : 540); i++) motes.push(rand() * 44 - 22, rand() * 18 - 3, rand() * 44 - 22)
  const snowflakes = new T.BufferGeometry()
  snowflakes.setAttribute('position', new T.Float32BufferAttribute(motes, 3))
  const glitter = new T.Points(
    snowflakes,
    new T.PointsMaterial({ color: high ? '#deedff' : '#fffcc9', size: high ? 0.082 : 0.057 }),
  )
  scene.add(glitter)
  return {
    inside,
    height,
    // Coordinate adapter metadata; scene transitions are owned by INTEGRATION.
    worldAnchor:regionAnchors[chapter.id],
    update(t, dt) {
      gate.rotation.z = t * 0.22
      water.position.y = -0.67 + (high ? -7.33 : 0.08 * sin(t * 1.8))
      glitter.position.x = sin(t * 0.72) * 1.5
      if (high) {
        const a = snowflakes.attributes.position
        for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) < -3 ? 15 : a.getY(i) - dt * 1.2)
        a.needsUpdate = true
      } else glitter.position.y = 0.56 * sin(t * 0.71)
    },
  }
}

// Compatibility scene for existing/local chapter coordinates. The authored
// architecture is identical to the atlas version; no coastal fallback.
function eldoriaFrontier({scene,block,low}){
 const hub=chapterHubs.find(h=>h.id==='eldoria'),localHub={...hub,x:0,z:0}
 const sky=0xb6d5d4
 scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,36,95)
 scene.add(new T.HemisphereLight(0xffefd2,0x596a76,1.7))
 const sun=new T.DirectionalLight(0xffe6bd,2.1)
 sun.position.set(-20,35,-24);sun.castShadow=!low
 Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,far:100})
 sun.shadow.mapSize.set(1024,1024);scene.add(sun)
 const height=(x,z)=>hubLocalHeight('eldoria',x,z)-hub.elevation-Math.max(0,Math.hypot(x,z)-30)*.75
 const inside=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x,z)<29.5
 const geo=new T.PlaneGeometry(84,84,low?48:84,low?48:84).rotateX(-PI/2)
 const pos=geo.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  pos.setY(i,height(x,z))
  const road=Math.min(abs(x),abs(z),abs(z-12))<1.6
  const col=new T.Color(Math.hypot(x,z)>30?0x687b82:road?0xd4c9a8:0xa2b9ae)
  col.multiplyScalar(.94+.07*sin(x*.53+z*.67));colors.push(col.r,col.g,col.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const ground=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true}));ground.receiveShadow=true;scene.add(ground)
 const types={box:new T.BoxGeometry(),cone:new T.ConeGeometry(1,1,7),crystal:new T.OctahedronGeometry()}
 const batches={box:[],cone:[],crystal:[]},tmp=new T.Object3D()
 function place(shape,c,x,y,z,w,h,d,tilt=0,turn=0){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,turn,tilt);tmp.updateMatrix()
  batches[shape].push([tmp.matrix.clone(),new T.Color(c)])
 }
 for(const p of hub.structures){
  drawHubStructure(place,height,p,localHub,low)
  block(p.x,p.z,p.r)
 }
 for(const [type,rows] of Object.entries(batches)){
  const mesh=new T.InstancedMesh(types[type],new T.MeshStandardMaterial({roughness:.72}),rows.length)
  rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=!low;mesh.receiveShadow=true;scene.add(mesh)
 }
 const marker=ring(scene,'#c7ffff',0,height(0,-18)+2.5,-18,2.45,.09)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  gem(marker,'#ffe9b2',cos(a)*2.5,sin(a)*2.5,0,.14,.27)
 }
 const points=[]
 for(let i=0;i<(low?90:240);i++){
  const a=i*2.39996323,r=5+23*((i*.618034)%1)
  points.push(cos(a)*r,1+((i*.371)%1)*7,sin(a)*r)
 }
 const dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const motes=new T.Points(dust,new T.PointsMaterial({color:0xe9fff4,size:.075,transparent:true,opacity:.8}))
 scene.add(motes)
 return {height,inside,worldAnchor:regionAnchors.eldoria,update(t){marker.rotation.z=t*.15;motes.position.y=.35*sin(t*.71)}}
}
