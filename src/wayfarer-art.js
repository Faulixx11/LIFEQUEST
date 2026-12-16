import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {PI, sin, cos} = Math
const sides = [-1, 1], ink = 0x302336, cream = 0xffefd0, brass = 0xfcb94c, leather = 0x744033
const outfits = {
  lea:  {skin:0xf5b480, hair:0x913e29, light:0xc86134, coat:0x197656, trim:0x9bd341, lining:0x194439, scarf:0xfaa42a},
  rio:  {skin:0x995137, hair:0x302138, light:0x4e2f42, coat:0x18619a, trim:0x4edbc7, lining:0x16355f, scarf:0xff6945},
  skye: {skin:0xffca9b, hair:0xf1ba60, light:0xffdf8d, coat:0xb73040, trim:0xff6935, lining:0x402b50, scarf:0x57d5df},
  noor: {skin:0xbd734c, hair:0x2b2042, light:0x473369, coat:0x473490, trim:0xb084ff, lining:0x271e55, scarf:0x45dcd4}
}

// Bake decorations directly into the coordinate space of each joint. Each rig
// owns its buffers and paints, so a streamed-out character can be disposed alone.
function kit(low) {
  const paint = new T.MeshStandardMaterial({vertexColors:true, roughness:.8})
  const n = low ? 8 : 14
  const parts = []
  function add(g, color, x,y,z, tilt=0) {
    if (tilt) g.rotateZ(tilt)
    g.translate(x,y,z)
    g.deleteAttribute('uv')
    const tint = new T.Color(color)
    const rgb = new Float32Array(g.attributes.position.count * 3)
    for (let i=0; i<rgb.length; i+=3) tint.toArray(rgb,i)
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    parts.push(g)
  }
  function ball(c,x,y,z,w,h=w,d=w,tilt=0,steps=low?6:10) {
    add(new T.SphereGeometry(1,steps,low?4:8).scale(w,h,d),c,x,y,z,tilt)
  }
  function box(c,x,y,z,w,h,d,tilt) {
    add(new T.BoxGeometry(w,h,d),c,x,y,z,tilt)
  }
  function tube(c,x,y,z,top,height,bottom=top,depth=1,tilt) {
    add(new T.CylinderGeometry(top,bottom,height,n).scale(1,1,depth),c,x,y,z,tilt)
  }
  function span(c,a,b,r,end=r) {
    const start = new T.Vector3(...a), delta = new T.Vector3(...b).sub(start)
    const mid = start.addScaledVector(delta,.5)
    const g = new T.CylinderGeometry(end,r,delta.length(),low?6:10)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()))
    add(g,c,mid.x,mid.y,mid.z)
  }
  function ring(c,x,y,z,r,thickness,arc=2*PI,tilt=0) {
    add(new T.TorusGeometry(r,thickness,low?4:6,n+4,arc),c,x,y,z,tilt)
  }
  function star(c,x,y,z,r) {
    for (const angle of [0,PI/2]) ball(c,x,y,z,r*.26,r,r*.36,angle,6)
  }
  function translate(x,y,z) {
    for (const g of parts) g.translate(x,y,z)
  }
  function finish(parent,x=0,y=0,z=0,lit=true) {
    const mesh = new T.Mesh(mergeGeometries(parts),lit?paint:new T.MeshBasicMaterial({vertexColors:true}))
    parts.length = 0
    parent.add(mesh)
    mesh.position.set(x,y,z)
    mesh.castShadow = mesh.receiveShadow = lit
    return mesh
  }
  return {ball,box,tube,span,ring,star,translate,finish,low}
}

function face(k,id,c) {
  const {ball,ring,low} = k
  ball(c.skin,0,0,0,.26,.253,.241,0,low?12:20)
  ball(c.hair,0,.052,-.05,.282,.252,.252,0,low?10:16)
  const blush = new T.Color(c.skin).lerp(new T.Color(0xeb4c49),.46)
  for (const s of sides) {
    ball(c.skin,s*.254,-.034,0,.044,.059,.042)
    ball(blush,s*.148,-.075,.184,.039,.015,.018)
    ball(c.hair,s*.093,.046,.226,.041,.009,.009,s*.14)
    ball(c.hair,s*.224,.053,.085,.048,.118,.098,s*.23)
    if (!low) ball(brass,s*.27,-.093,.018,.02,.034,.02)
  }
  ring(ink,0,-.06,.228,.039,.006,1.9,1.5*PI-.95)
  // Side-swept locks leave the brows visible under the brim.
  for(let i=-2; i<=2; i++) {
    const x=i*.084
    ball(i===-1?c.light:c.hair,x,.151-.011*i*i,.191-x*x*1.35,
      .075,id==='rio'?.071:.097,.071,i<1?-.82:.52)
  }
}

function headwear(k,id,c) {
  const {ball,box,tube,span,star,ring,low} = k
  if (id==='lea') {
    // Leaf-green felt, tall pinion, side plait and a little daisy pin.
    for(let i=0; i<6; i++)
      ball(i%2?c.hair:c.light,-.238-.036*sin(i*.68),-.086-i*.073,-.044,.078-i*.005,.087,.09,i%2?-.46:.46)
    ball(c.scarf,-.236,-.469,-.044,.063,.029,.075)
    tube(c.coat,0,.161,0,.32,.067,.408,.9,-.055)
    tube(c.trim,0,.128,0,.406,.018,.411,.9,-.055)
    tube(c.coat,-.015,.263,0,.207,.19,.31,.93,.12)
    tube(c.lining,0,.211,0,.294,.064,.312,.95,.05)
    tube(c.trim,-.027,.362,0,.173,.033,.216,.93,.12)
    ball(cream,.319,.326,.096,.058,.205,.026,-.66)
    span(brass,[.204,.181,.126],[.389,.422,.119],.012,.003)
    for(let i=0; i<5; i++)
      ball(cream,.225+.044*cos(i*1.257),.219+.044*sin(i*1.257),.214,.035)
    ball(c.scarf,.225,.219,.245,.031)
  } else if (id==='rio') {
    for(let i=-3; i<=3; i++) {
      const a=i*.65
      ball(i%2?c.hair:c.light,.205*sin(a),.223+.018*cos(7*a),.174*cos(a),.122,.13,.116)
    }
    ball(c.hair,0,.27,-.047,.232,.137,.2)
    tube(c.trim,0,.149,0,.316,.098,.301,.99,.085)
    tube(cream,0,.123,0,.309,.012,.309,.99,.085)
    box(brass,.096,.157,.301,.058,.058,.018,.86)
    for(const s of sides) ball(c.trim,-.35,.06+s*.046,-.108,.04,.173,.05,-1+s*.33)
    ring(brass,-.27,-.103,.034,.046,.009)
  } else if (id==='skye') {
    ball(c.coat,0,.171,-.024,.314,.204,.301,0,low?10:16)
    ball(cream,.034,.381,-.045,.098)
    tube(c.trim,0,.177,0,.332,.095,.337,1.015)
    tube(c.lining,0,.168,0,.341,.056,.341,1.015)
    box(leather,0,.172,.321,.124,.028,.026)
    for (const s of sides) {
      ball(c.hair,s*.246,-.115,-.03,.07,.155,.14,-s*.13)
      ball(cream,s*.288,.017,-.01,.066,.132,.122)
      ball(c.lining,s*.127,.169,.293,.123,.119,.052)
      ring(brass,s*.127,.169,.339,.089,.015)
      ball(0x228397,s*.127,.169,.341,.083,.081,.017)
      if(!low) ball(0xbaffff,s*.127-.026,.197,.355,.043,.012,.006,.6)
    }
  } else {
    ball(c.hair,0,-.126,-.158,.297,.31,.178)
    for(const s of sides) {
      ball(c.light,s*.232,-.114,.042,.054,.203,.083,-s*.12)
      ring(brass,s*.113,-.018,.245,.081,.008)
    }
    box(brass,0,-.013,.245,.062,.012,.012)
    // An eccentric tilted crown, with a star suspended from the tip.
    tube(c.lining,0,.155,0,.346,.065,.462,.94,-.085)
    tube(brass,0,.13,0,.462,.015,.464,.94,-.085)
    span(c.coat,[0,.164,0],[-.045,.395,-.03],.312,.173)
    span(c.coat,[-.045,.375,-.03],[-.212,.528,-.046],.183,.087)
    ball(c.coat,-.065,.36,-.03,.185,.145,.176)
    ball(c.coat,-.206,.509,-.046,.102,.093,.092)
    span(c.coat,[-.206,.524,-.046],[-.382,.468,-.02],.089,.012)
    tube(c.trim,0,.209,0,.298,.063,.322,1,-.085)
    star(brass,.092,.228,.301,.083)
    span(brass,[-.38,.47,-.02],[-.38,.34,-.02],.006)
    star(brass,-.38,.326,-.02,.067)
    if(!low) for (const s of sides) star(cream,s*.132,.31,.21,.035)
  }
}

function boots(k,c) {
  const {ball,box,tube,low} = k
  for (const s of sides) {
    const x=s*.127,z=s*.034
    tube(c.lining,x,.465,z,.096,.322,.088,.96)
    tube(leather,x,.244,z,.111,.251,.091,.93)
    tube(c.lining,x,.359,z,.121,.064,.122,.94)
    tube(brass,x,.38,z,.122,.015,.123,.94)
    ball(leather,x,.109,z+.047,.115,.098,.178)
    tube(ink,x,.038,z+.046,.114,.076,.114,1.55)
    if(!low) {
      box(c.lining,x,.227,z+.088,.194,.05,.034)
      box(brass,x+s*.043,.227,z+.108,.051,.041,.014)
    }
  }
}

function coat(k,id,c) {
  const {ball,box,tube,span,star,low} = k
  const hem = id==='noor' ? -.353 : -.181
  tube(c.skin,0,.51,0,.103,.188)
  tube(id==='rio'?cream:c.coat,0,.283,0,.247,.404,.2,.79)
  tube(c.coat,0,(hem+.09)/2,0,.192,.09-hem,.28,.8)
  tube(c.trim,0,hem+.022,0,.276,.052,.283,.8)
  tube(leather,0,.084,0,.214,.085,.22,.85)
  box(brass,0,.081,.19,.116,.089,.027)
  box(c.lining,0,.081,.207,.078,.049,.015)
  if (id==='noor') {
    for(const s of sides) {
      span(brass,[s*.18,.365,.132],[0,.139,.174],.012)
      star(brass,s*.103,hem+.118,.19,.057)
    }
  } else {
    span(leather,[-.182,.082,.127],[.061,.342,.167],.035)
    box(leather,-.2,.011,.12,.166,.188,.128,-.15)
    box(0xb16937,-.201,.047,.19,.173,.087,.027,-.15)
    ball(brass,-.207,.02,.215,.019)
  }
  // Capelet, scarf and clasp.
  tube(id==='skye'?cream:c.coat,0,.417,0,.232,.161,.374,.72)
  tube(id==='skye'?cream:c.trim,0,.347,0,.362,.033,.385,.72)
  ball(c.scarf,0,.493,0,.284,.105,.232)
  ball(c.scarf,-.067,.457,.08,.226,.063,.171,-.244)
  box(brass,-.044,.392,.237,.082,.082,.026,PI/4)
  box(c.lining,-.044,.392,.255,.049,.049,.019,PI/4)
  if(id==='rio') {
    span(leather,[-.33,-.073,-.261],[.32,.56,-.261],.081)
    for(const s of sides) {
      const y=s*.312+.247
      span(brass,[s*.32,y,-.261],[s*.288,y-s*.032,-.261],.09)
      span(cream,[s*.32,y,-.261],[s*.39,y+s*.07,-.261],.057)
    }
  } else {
    box(c.lining,0,.213,-.222,.451,.4,.166)
    box(leather,0,.26,-.31,.45,.17,.041)
    box(brass,0,.197,-.343,.064,.063,.027)
    if(!low) {
      span(c.trim,[-.29,.43,-.267],[.29,.43,-.267],.087)
      for(const s of sides) span(leather,[s*.144,.43,-.267],[s*.197,.43,-.267],.09)
    }
  }
}

function sleeves(k,id,c) {
  const {ball,span} = k
  for(const s of sides) {
    const elbow = [s*.31,.18,.028]
    span(c.coat,[s*.219,.367,0],elbow,.093,.087)
    ball(c.coat,...elbow,.09)
    if (s===1) {
      if (id==='noor') forearm(k,c)
    } else {
      span(c.coat,elbow,[-.337,.011,.067],.087,.079)
      span(c.trim,[-.337,.078,.067],[-.337,.011,.067],.094)
      ball(c.skin,-.337,-.048,.067,.08,.085,.085)
    }
  }
}

function forearm(k,c) {
  k.span(c.coat,[.31,.18,.028],[.354,.209,.211],.087,.079)
  k.span(c.trim,[.354,.209,.151],[.354,.209,.211],.094)
  k.ball(c.skin,.354,.209,.262,.08,.085,.085)
}

function keepsake(k,id,c) {
  const {ball,span,box,ring,star,low} = k
  if (id==='lea') {
    ball(0xf53f34,0,.129,0,.113,.11,.105)
    span(leather,[0,.22,0],[.019,.282,0],.011)
    ball(c.trim,-.057,.254,.006,.033,.081,.022,1.132)
    if(!low) ball(cream,-.036,.169,.089,.015)
  } else if (id==='rio') {
    span(cream,[-.161,.164,0],[.18,-.147,0],.056)
    span(c.scarf,[-.038,.052,0],[.038,-.023,0],.063)
    ring(brass,.026,.004,.094,.069,.014)
    ball(c.lining,.026,.004,.094,.064,.064,.015)
    star(cream,.026,.004,.113,.052)
  } else if (id==='skye') {
    box(0xe9a356,0,.175,0,.283,.201,.248)
    box(cream,0,.175,0,.036,.212,.253)
    box(cream,0,.175,0,.288,.035,.256)
    ball(c.coat,0,.175,.133,.04,.04,.013)
    for(const s of sides) ring(c.lining,s*.034,.304,0,.032,.009)
  } else {
    ring(brass,0,.217,0,.162,.015)
    ring(c.trim,0,.217,0,.13,.008,1.6*PI,-.63)
    star(c.scarf,0,.217,0,.101)
    for(const s of sides) star(cream,s*.164,.217,0,.038)
  }
}

export function wayfarer(id,low=false) {
  const c = outfits[id], k = kit(low), root = new T.Group()
  boots(k,c)
  k.finish(root)
  coat(k,id,c)
  sleeves(k,id,c)
  const body = k.finish(root,0,.8)
  face(k,id,c)
  headwear(k,id,c)
  const head = k.finish(body,0,.776)
  for(const s of sides) {
    k.ball(ink,s*.092,0,.227,.028,.046,.015)
    k.ball(cream,s*.092-.008,.015,.241,.009,.011,.005)
  }
  const eyes = k.finish(head,0,-.018)
  keepsake(k,id,c)
  // Rotate the forearm and its cargo together at the elbow. Noor's
  // astrolabe floats independently above a stationary palm.
  const pivot = id==='noor' ? [.354,.209,.262] : [.31,.18,.028]
  if (id!=='noor') {
    k.translate(.354,.209,.262)
    forearm(k,c)
    k.translate(-pivot[0],-pivot[1],-pivot[2])
  }
  const item = k.finish(body,...pivot)
  const length = id==='skye' ? .61 : .39
  k.box(c.scarf,-length*.5,0,0,length,.127,.046)
  k.box(cream,.067-length,0,0,.029,.13,.049)
  const tail = k.finish(body,-.143,.494,-.172)
  const phase = {lea:0,rio:1.9,skye:3.1,noor:4.7}[id]
  root.userData.tick = (time=0) => {
    const t = time+phase, breath = sin(t*2.35)
    body.position.y = .8+.009*breath
    body.rotation.y = .041*sin(t*1.41)
    const glance = Math.max(0,cos(t*.91))**5
    head.rotation.set(.038*breath+.17*glance,.16*sin(t*1.32)+.28*glance,.041*cos(t*1.66))
    eyes.scale.y = 1-.95*Math.max(0,cos(t*1.71+2))**154
    tail.rotation.set(.17*sin(t*3),-.54+.17*sin(t*2.2),.37+.141*sin(t*3.1))
    if (id==='noor') {
      item.position.y = .243+.021*cos(t*2.51)
      item.rotation.y = .59*sin(t*1.6)
    } else item.rotation.x = -.07*breath-.21*glance
  }
  root.userData.tick()
  return root
}

// A double-sided guild badge on the hanging pennant.
function badge(k,id) {
  const {ball,ring,star,box,span} = k
  if (id==='lea') {
    ball(cream,.38,1.767,0,.137,.118,.074)
    for (const s of sides) ball(cream,.38+s*.087,1.957,0,.05,.101,.066,-s*.85)
  } else if (id==='rio') {
    ring(cream,.38,1.85,0,.179,.037)
    ball(brass,.38,1.85,0,.061,.142,.077,-.5)
  } else if (id==='skye') {
    box(cream,.38,1.85,0,.409,.282,.076)
    for (const s of sides) span(0xb73040,[.38,1.829,0],[.38+s*.197,1.982,0],.05)
  } else {
    ring(brass,.38,1.85,0,.187,.041,PI*1.45,.65)
    star(cream,.414,1.85,0,.157)
  }
}

export function waypost(id,low=false) {
  const c = outfits[id], k = kit(low), root = new T.Group()
  const {ball,box,tube,span} = k
  const post = -.18, lamp = -.708
  tube(0x736264,post,.136,0,.222,.272,.296)
  tube(0xc99c6b,post,.272,0,.243,.09)
  tube(leather,post,1.396,0,.091,2.38,.123)
  for(const y of [.373,2.34,2.582]) tube(brass,post,y,0,.135,.071)
  box(leather,0,2.466,0,1.79,.139,.129)
  for(const s of sides) box(brass,s*.832,2.466,0,.057,.168,.162)
  tube(c.coat,post,2.672,0,.034,.176,.194)
  ball(brass,post,2.766,0,.063)
  // Banner with a tapered, trimmed point and brass clasps.
  box(c.trim,.38,1.866,0,.692,.889,.049)
  box(c.coat,.38,1.885,0,.617,.838,.057)
  box(c.trim,.38,1.434,0,.486,.486,.039,PI/4)
  box(c.coat,.38,1.477,0,.428,.428,.047,PI/4)
  for(const s of sides) box(brass,.38+s*.241,2.335,0,.068,.229,.072)
  badge(k,id)
  // The brass-caged waylight still reads when shadow maps are disabled.
  span(ink,[lamp,2.064,0],[lamp,2.414,0],.022)
  tube(c.lining,lamp,2.071,0,.068,.17,.226)
  tube(brass,lamp,1.988,0,.221,.042)
  tube(c.lining,lamp,1.643,0,.168,.106,.094)
  for (const s of sides) span(leather,[lamp+s*.116,1.678,0],[lamp+s*.162,1.984,0],.019)
  ball(brass,lamp,1.565,0,.054,.081,.054)
  // A strapped canvas roll on a travel chest.
  box(leather,.433,.215,.164,.705,.43,.478)
  box(0xb06539,.433,.363,.164,.737,.15,.507)
  span(c.coat,[.055,.563,.151],[.81,.563,.151],.145)
  for(const s of sides) {
    const x=.433+s*.237
    box(c.lining,x,.224,.164,.061,.44,.523)
    span(c.lining,[x-.032,.563,.151],[x+.032,.563,.151],.157)
  }
  box(brass,.433,.275,.429,.106,.112,.037)
  if(!low) {
    box(ink,.433,.269,.457,.031,.047,.019)
    box(brass,.38,1.312,0,.101,.101,.072,PI/4)
    for (let i=0; i<5; i++) {
      const x=-.721+i*.107,z=.166+.105*sin(i*1.82)
      ball(i%2?0x387454:0x81b543,x,.156,z,.076,.147,.068,.8-i*.33)
      ball(i%2?cream:c.scarf,x,.214,z,.063)
    }
  }
  k.finish(root)
  tube(0xffdf83,lamp,1.831,0,.159,.3,.117)
  k.star(cream,lamp,1.844,.131,.094)
  k.finish(root,0,0,0,false)
  return root
}
