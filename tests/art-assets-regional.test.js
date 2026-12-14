import test from 'node:test';
import assert from 'node:assert/strict';
import {regionalAssetKinds,regionalAssetPalettes,makeRegionalAsset,emitRegionalAsset,drawRegionalHubAsset} from '../src/art-assets/regional-kit.js';

test('all regional variants have deterministic, frozen, bounded geometry',()=>{
 for(const kind of regionalAssetKinds)for(const region of Object.keys(regionalAssetPalettes)){
  const a=makeRegionalAsset(kind,region),b=makeRegionalAsset(kind,region,{low:true});
  assert.deepEqual(a,makeRegionalAsset(kind,region));
  assert.ok(Object.isFrozen(a)&&Object.isFrozen(a.parts)&&a.parts.every(Object.isFrozen));
  assert.ok(a.parts.length>b.parts.length);
  assert.ok(a.triangles<=600&&b.triangles<a.triangles);
  assert.equal(a.radius,b.radius);
  assert.equal(a.clearance,b.clearance);
  for(const p of a.parts){
   assert.ok(['box','cone','crystal'].includes(p.shape));
   assert.ok([p.x,p.y,p.z,p.w,p.h,p.d,p.tilt,p.turn].every(Number.isFinite));
   assert.ok(p.w>0&&p.h>0&&p.d>0);
   assert.ok(Number.isInteger(p.color)&&p.color>=0&&p.color<=0xffffff);
   const radial=p.shape==='box'?.5:1;
   const ex=radial*p.w,ey=(p.shape==='crystal'?1:.5)*p.h,ez=radial*p.d;
   const tx=Math.abs(Math.cos(p.tilt))*ex+Math.abs(Math.sin(p.tilt))*ey;
   const ty=Math.abs(Math.sin(p.tilt))*ex+Math.abs(Math.cos(p.tilt))*ey;
   const bx=Math.abs(Math.cos(p.turn))*tx+Math.abs(Math.sin(p.turn))*ez;
   const bz=Math.abs(Math.sin(p.turn))*tx+Math.abs(Math.cos(p.turn))*ez;
   assert.ok(p.y-ty>=-.05,kind+' below ground');
   if(p.y-ty<a.clearance||kind!=='gate'){
    assert.ok(Math.abs(p.x)+bx<=a.radius+.001,kind+' X footprint');
    assert.ok(Math.abs(p.z)+bz<=a.radius+.001,kind+' Z footprint');
   }
  }
 }
});

test('batch placement supports yaw and ground pivot without mutating models',()=>{
 const asset=makeRegionalAsset('beacon','eldoria'),out=[];
 assert.equal(emitRegionalAsset((...args)=>out.push(args),asset,{x:10,y:2,z:20,yaw:Math.PI/2}),true);
 assert.equal(out.length,asset.parts.length);
 for(let i=0;i<out.length;i++){
  const p=asset.parts[i],r=out[i];
  assert.ok(Math.abs(r[2]-(10+p.z))<1e-8);
  assert.ok(Math.abs(r[3]-(2+p.y))<1e-8);
  assert.ok(Math.abs(r[4]-(20-p.x))<1e-8);
  assert.equal(r[9],p.turn+Math.PI/2);
 }
 assert.equal(emitRegionalAsset(()=>assert.fail(),asset,{x:NaN}),false);
});

test('gate halves meet at the existing road centre above the walking clearance',()=>{
 const out=[],hub={id:'coast',x:384};
 for(const x of [380.5,387.5])assert.equal(drawRegionalHubAsset((...args)=>out.push(args),()=>5,{kind:'gate',x,z:4,r:.9},hub),true);
 const beams=out.filter(r=>r[0]==='box'&&r[5]===3.5&&r[6]===.5);
 assert.equal(beams.length,2);
 assert.equal(beams[0][2]+beams[0][5]/2,384);
 assert.equal(beams[1][2]-beams[1][5]/2,384);
 assert.ok(beams.every(r=>r[3]-r[6]/2>=10.15-1e-8));
});

test('hub adapter preserves fallback and rejects mismatched footprints',()=>{
 const hub={id:'eldoria',x:0},out=[];
 const place=(...args)=>out.push(args);
 assert.equal(drawRegionalHubAsset(place,()=>1,{kind:'archive',x:0,z:0,r:3},hub),false);
 assert.equal(drawRegionalHubAsset(place,()=>1,{kind:'house',x:0,z:0,r:1},hub),false);
 assert.equal(drawRegionalHubAsset(place,()=>NaN,{kind:'house',x:0,z:0,r:2},hub),false);
 assert.equal(out.length,0);
 assert.equal(drawRegionalHubAsset(place,()=>3,{kind:'house',x:0,z:0,r:2},hub,true),true);
 assert.equal(out.length,makeRegionalAsset('house','eldoria',{low:true}).parts.length);
 assert.equal(makeRegionalAsset('house','unknown'),null);
});

test('gate halves on uneven ground share one datum and fitted bases',()=>{
 const hub={id:'peak',x:0},out=[];
 const terrain=(x,z)=>10+.04*x+.018*z;
 for(const x of [-3.5,3.5])assert.equal(drawRegionalHubAsset((...args)=>out.push(args),terrain,{kind:'gate',x,z:4,r:.9},hub),true);
 const beams=out.filter(r=>r[0]==='box'&&r[5]===3.5&&r[6]===.5);
 assert.equal(beams.length,2);
 assert.equal(beams[0][3],beams[1][3]);
 assert.ok(beams[0][3]-.25>=terrain(3.5,4)+5.15-1e-8);
 const foundations=out.filter(r=>r[0]==='box'&&r[5]===1.72&&r[7]===1.72);
 assert.equal(foundations.length,2);
 assert.ok(Math.abs((foundations[0][3]+foundations[0][6]/2)-(foundations[1][3]+foundations[1][6]/2))<1e-8);
 for(const f of foundations)for(const dx of [-.86,.86])for(const dz of [-.86,.86])
  assert.ok(f[3]-f[6]/2<=terrain(f[2]+dx,f[4]+dz)+1e-8);
});

test('terrain fitting rejects malformed heights and nonstandard gate placement without partial draws',()=>{
 const hub={id:'coast',x:0};
 assert.equal(drawRegionalHubAsset(()=>assert.fail(),(x,z)=>x*3,{kind:'house',x:0,z:0,r:2},hub),false);
 assert.equal(drawRegionalHubAsset(()=>assert.fail(),(x,z)=>x===0?0:NaN,{kind:'house',x:0,z:0,r:2},hub),false);
 assert.equal(drawRegionalHubAsset(()=>assert.fail(),()=>0,{kind:'gate',x:2,z:0,r:.9},hub),false);
});

test('low detail houses retain their distinctive window panels',()=>{
 for(const region of Object.keys(regionalAssetPalettes)){
  const a=makeRegionalAsset('house',region),b=makeRegionalAsset('house',region,{low:true});
  const windows=rows=>rows.parts.filter(p=>p.color===regionalAssetPalettes[region].light&&p.w===.56&&p.h===.67);
  assert.equal(windows(a).length,4);
  assert.deepEqual(windows(a),windows(b));
 }
});
