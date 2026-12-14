import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createHubReview,hubReviewRegions} from './hub-review-scene.js';
const view=document.querySelector('#view'),region=document.querySelector('#region'),
 detail=document.querySelector('#detail'),version=document.querySelector('#version'),
 collider=document.querySelector('#collider'),planting=document.querySelector('#planting'),stats=document.querySelector('#stats'),status=document.querySelector('#status');
let renderer,review,controls,observer,lastRegion;
function render(){
 if(!review)return;
 renderer.render(review.scene,review.camera);
 const calls=renderer.info.render.calls;
 if(!Number.isFinite(calls)||calls<=0||renderer.getContext().isContextLost())throw new Error('No valid WebGL draw');
 const m=review.metrics;
 stats.textContent=`${m.structures} Bauwerke · ${m.replaced} ersetzt · ${m.footings} Hangfundamente · ${m.plantBeds} Pflanzgruppen · ${m.triangles} Modelldreiecke · ${calls} Draw Calls inkl. Gelände/Hilfen`;
}
function resize(){
 if(!review)return;
 const w=view.clientWidth,h=view.clientHeight;
 if(w>0&&h>0){renderer.setSize(w,h,false);review.resize(w,h);render();}
}
function rebuild(){
 // Keep the exact viewpoint when switching model version or detail level.
 const previous=review&&lastRegion===region.value?{position:review.camera.position.clone(),target:controls.target.clone()}:null;
 controls?.dispose();review?.dispose();
 review=createHubReview({region:region.value,detail:detail.value,legacy:version.value==='legacy',planting:planting.checked});
 review.setColliders(collider.checked);
 controls=new OrbitControls(review.camera,renderer.domElement);
 controls.target.copy(previous?.target??review.target);
 if(previous)review.camera.position.copy(previous.position);
 lastRegion=region.value;controls.minDistance=12;controls.maxDistance=150;
 controls.maxPolarAngle=Math.PI*.48;controls.update();controls.addEventListener('change',render);resize();
}
function fingerprint(){
 // Read the just-rendered framebuffer in the review tool only. A coarse
 // sample catches blank canvases and identical legacy/new rendered output;
 // it does not judge visual taste or performance.
 const gl=renderer.getContext(),size=renderer.getDrawingBufferSize(new T.Vector2());
 const w=size.x,h=size.y,pixels=new Uint8Array(w*h*4);
 gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
 if(gl.getError()!==gl.NO_ERROR)throw new Error('Review framebuffer read failed');
 const colors=new Set(),sample=[];
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
  const x=Math.floor((i+.5)*w/64),y=Math.floor((j+.5)*h/64),k=4*(y*w+x);
  const c=(pixels[k]<<16)|(pixels[k+1]<<8)|pixels[k+2];
  sample.push(c);colors.add(((pixels[k]>>4)<<8)|((pixels[k+1]>>4)<<4)|(pixels[k+2]>>4));
 }
 return {colors:colors.size,sample};
}
function verify(){
 let count=0,minCalls=Infinity,minColors=Infinity,changedPairs=0;
 planting.checked=false;
 const legacyFrames=new Map();
 for(const id of hubReviewRegions)for(const level of ['high','low'])for(const mode of ['legacy','new']){
  region.value=id;detail.value=level;version.value=mode;rebuild();
  if(review.metrics.structures<1||review.metrics.triangles<1||(mode==='new'&&review.metrics.replaced<1))throw new Error('Empty review '+id);
  for(const [w,h] of [[960,540],[390,844]]){
   renderer.setSize(w,h,false);review.resize(w,h);review.setColliders(count%2===0);render();
   minCalls=Math.min(minCalls,renderer.info.render.calls);
   const frame=fingerprint(),key=id+':'+level+':'+w+'x'+h;
   minColors=Math.min(minColors,frame.colors);
   if(frame.colors<6)throw new Error('Blank or uniform framebuffer '+key);
   if(mode==='legacy')legacyFrames.set(key,frame.sample);
   else{
    const before=legacyFrames.get(key);
    if(!before||!frame.sample.some((c,i)=>c!==before[i]))throw new Error('No visible model change '+key);
    changedPairs++;
   }
   count++;
  }
 }
 let plantingRegions=0;
 for(const id of hubReviewRegions){
  region.value=id;detail.value='high';version.value='new';planting.checked=false;rebuild();
  renderer.setSize(960,540,false);review.resize(960,540);review.setColliders(false);render();
  const before=fingerprint();
  planting.checked=true;rebuild();renderer.setSize(960,540,false);review.resize(960,540);review.setColliders(false);render();
  if(review.metrics.plantBeds<1||review.metrics.plantParts<1)throw new Error('Empty botanical review '+id);
  if(!fingerprint().sample.some((c,i)=>c!==before.sample[i]))throw new Error('Invisible roadside planting '+id);
  plantingRegions++;
 }
 document.body.dataset.plantingRegions=String(plantingRegions);
 document.body.dataset.reviewCheck=String(count);document.body.dataset.minCalls=String(minCalls);
 document.body.dataset.pixelPairs=String(changedPairs);document.body.dataset.minColors=String(minColors);
 region.value='coast';detail.value='high';version.value='new';planting.checked=false;rebuild();
}
try{
 renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 view.append(renderer.domElement);
 for(const control of [region,detail,version,planting])control.addEventListener('change',rebuild);
 collider.addEventListener('change',()=>{review.setColliders(collider.checked);render();});
 document.querySelector('#reset').addEventListener('click',()=>{
  review.camera.position.set(43,38,47);controls.target.copy(review.target);controls.update();render();
 });
 document.querySelector('#snapshot').addEventListener('click',()=>{
  render();
  renderer.domElement.toBlob(blob=>{
   if(!blob){status.textContent='Bildexport nicht möglich.';return;}
   const link=document.createElement('a'),url=URL.createObjectURL(blob);
   link.href=url;link.download='aetheria-'+region.value+'-'+version.value+'-'+detail.value+'.png';
   link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  },'image/png');
 });
 observer=new ResizeObserver(resize);observer.observe(view);
 window.addEventListener('pagehide',e=>{
  if(e.persisted)return;
  observer.disconnect();controls?.dispose();review?.dispose();renderer.dispose();
 });
 rebuild();if(new URLSearchParams(location.search).has('verify'))verify();
 document.body.dataset.reviewReady='true';status.textContent='Bereit · Ziehen zum Drehen, Scrollen oder Pinch zum Zoomen.';
}catch(error){
 document.body.dataset.reviewReady='false';status.textContent='Fehler: '+error.message;console.error(error);
}
