import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createHubReview,hubReviewRegions} from './hub-review-scene.js';
const view=document.querySelector('#view'),region=document.querySelector('#region'),
 detail=document.querySelector('#detail'),version=document.querySelector('#version'),
 collider=document.querySelector('#collider'),stats=document.querySelector('#stats'),status=document.querySelector('#status');
let renderer,review,controls,observer;
function render(){
 if(!review)return;
 renderer.render(review.scene,review.camera);
 const calls=renderer.info.render.calls;
 if(!Number.isFinite(calls)||calls<=0||renderer.getContext().isContextLost())throw new Error('No valid WebGL draw');
 const m=review.metrics;
 stats.textContent=`${m.structures} Bauwerke · ${m.replaced} ersetzt · ${m.footings} Hangfundamente · ${m.triangles} Modelldreiecke · ${calls} Draw Calls inkl. Gelände/Hilfen`;
}
function resize(){
 if(!review)return;
 const w=view.clientWidth,h=view.clientHeight;
 if(w>0&&h>0){renderer.setSize(w,h,false);review.resize(w,h);render();}
}
function rebuild(){
 controls?.dispose();review?.dispose();
 review=createHubReview({region:region.value,detail:detail.value,legacy:version.value==='legacy'});
 review.setColliders(collider.checked);
 controls=new OrbitControls(review.camera,renderer.domElement);
 controls.target.copy(review.target);controls.minDistance=12;controls.maxDistance=150;
 controls.maxPolarAngle=Math.PI*.48;controls.update();controls.addEventListener('change',render);resize();
}
function verify(){
 let count=0,minCalls=Infinity;
 for(const id of hubReviewRegions)for(const level of ['high','low'])for(const mode of ['legacy','new']){
  region.value=id;detail.value=level;version.value=mode;rebuild();
  if(review.metrics.structures<1||review.metrics.triangles<1||(mode==='new'&&review.metrics.replaced<1))throw new Error('Empty review '+id);
  for(const [w,h] of [[960,540],[390,844]]){
   renderer.setSize(w,h,false);review.resize(w,h);review.setColliders(count%2===0);render();
   minCalls=Math.min(minCalls,renderer.info.render.calls);count++;
  }
 }
 document.body.dataset.reviewCheck=String(count);document.body.dataset.minCalls=String(minCalls);
 region.value='coast';detail.value='high';version.value='new';rebuild();
}
try{
 renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 view.append(renderer.domElement);
 for(const control of [region,detail,version])control.addEventListener('change',rebuild);
 collider.addEventListener('change',()=>{review.setColliders(collider.checked);render();});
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
