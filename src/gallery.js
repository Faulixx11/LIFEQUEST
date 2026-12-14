import * as T from 'three'

// Each display is a canvas texture. Keep only the current exhibition on the GPU.
export function gallery(root, journal, mark, block) {
  const entries = journal.map((entry,id)=>({entry,id})).filter(x=>x.entry.exhibit)
  for (const [index,{entry,id}] of entries.slice(0,6).entries()) {
    const x = [0,-3,3][index%3], z = index<3 ? -2.35 : 0.6
    const stand = new T.Group()
    stand.position.set(x,0,z)
    root.add(stand)
    const canvas = document.createElement('canvas')
    canvas.width=512
    canvas.height=384
    const ctx=canvas.getContext('2d')
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    ctx.fillStyle='#15364b'
    ctx.fillRect(0,0,512,384)
    ctx.strokeStyle='#edc67c'
    ctx.lineWidth=7
    ctx.strokeRect(12,12,488,360)
    ctx.textAlign='center'
    ctx.fillStyle='#ffd597'
    ctx.font='bold 34px Georgia'
    ctx.fillText(entry.title,256,309,450)
    ctx.font='23px sans-serif'
    ctx.fillText(entry.date+'  ·  '+entry.kind,256,349,460)
    ctx.font='130px Georgia'
    ctx.fillText('✧',256,195)
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(entry.photo)) {
      const img = new Image()
      img.onload=()=>{
        if(!root.parent)return
        const scale=Math.min(450/img.width,232/img.height)
        const w=img.width*scale,h=img.height*scale
        ctx.drawImage(img,256-w/2,145-h/2,w,h)
        texture.needsUpdate=true
      }
      img.src=entry.photo
    }
    const frame=new T.Mesh(new T.PlaneGeometry(2.28,1.71),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}))
    frame.position.y=1.48
    frame.rotation.x=-0.26
    stand.add(frame)
    const base=new T.Mesh(new T.CylinderGeometry(.28,.65,.76,8),new T.MeshStandardMaterial({color:0xb5844a}))
    base.position.y=.38
    stand.add(base)
    mark(x,z,2,'exhibit',id,entry.title)
    block(x,z,1.1,.38)
  }
}
