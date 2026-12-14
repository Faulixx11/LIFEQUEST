import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {buildHubReview} from '../src/art-assets/build-hub-review.mjs';
const chrome=[process.env.CHROME,'google-chrome','chromium','chromium-browser'].filter(Boolean)
 .find(bin=>spawnSync(bin,['--version'],{timeout:3000,stdio:'ignore'}).status===0);
test('standalone hub review bundles offline without touching the game build',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'aetheria-review-'));
 try{
  const path=await buildHubReview(join(dir,'review.html')),html=await readFile(path,'utf8');
  assert.match(html,/Hub Art Review/);assert.match(html,/reviewReady/);
  assert.doesNotMatch(html,/<script[^>]+src=/i);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('Chromium WebGL smoke: visible before/after differences for all hubs at desktop/portrait sizes',
 {skip:chrome?false:'No Chromium/Chrome executable installed',timeout:60000},async()=>{
 const dir=await mkdtemp(join(tmpdir(),'aetheria-webgl-'));
 try{
  const path=await buildHubReview(join(dir,'review.html'));
  const url=pathToFileURL(path);url.searchParams.set('verify','1');
  const result=spawnSync(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader',
   '--enable-unsafe-swiftshader','--window-size=1100,800','--user-data-dir='+join(dir,'profile'),'--dump-dom',url.href],
   {encoding:'utf8',timeout:45000,maxBuffer:16*1024*1024});
  assert.equal(result.status,0,result.error?.message??result.stderr?.slice(-2500));
  const body=result.stdout.match(/<body[^>]*>/)?.[0]??'';
  assert.match(body,/data-review-ready="true"/,result.stderr?.slice(-3000));
  assert.match(body,/data-review-check="24"/);assert.match(body,/data-min-calls="[1-9][0-9]*"/);
  assert.match(body,/data-pixel-pairs="12"/);assert.match(body,/data-planting-regions="3"/);assert.match(body,/data-min-colors="(?:[6-9]|[1-9][0-9]+)"/);
  const metric=body.match(/data-min-colors="(\d+)"/);console.log('WebGL verified 24 frames, 12 visible comparison pairs; minimum quantized colors: '+metric[1]);
 }finally{await rm(dir,{recursive:true,force:true});}
});
