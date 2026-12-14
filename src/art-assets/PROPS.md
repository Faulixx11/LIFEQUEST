# ART ASSETS #33 – Travel and settlement props / instancing

Eight original assets: trail sign, lantern, bench, supply crate, travel pack, cartographer, herbalist and archive keeper. Four regional palettes, low/high detail, three selectable variants (crate/NPC proportions vary; other types intentionally ignore the variant). Static NPC silhouettes, not rigs or interactions. No downloaded meshes, textures, fonts or music. Existing Three.js MIT dependency only.

## Use
```js
import {describeProp} from './art-assets/props.js';
import {createPropBatch} from './art-assets/prop-batch.js';
const description=describeProp('lantern',{region:'coast',detail:'low'});
const batch=createPropBatch([{description,x:worldX,y:groundY,z:worldZ}],{shadows:false});
scene.add(batch.group);
// Register description.blockers with the world owner's collision system,
// transformed using the same placement. Dispose batch and unregister on unload.
batch.dispose();
```
One unit = metre, origin at ground, front +Z, all primitive dimensions are full width/height/depth. The same descriptor shape as PR #44 is supported (box, cone, gem, column). PR #45 uses different primitive dimensions and needs an explicit conversion, not a direct import. Use one batch per streamed chunk/LOD, rebuild on change; no global caches. Each shape gets one InstancedMesh with per-instance colours and computed bounds; metrics exclude scene background and other passes. Do not treat draw-call count as measured FPS. No gameplay or collision system is modified.

## Preview
From repository root after npm ci, run `python -m http.server 8765`, open `http://localhost:8765/src/art-assets/props-preview.html`. This is a separate local asset studio, not an installed game screen. Region/detail selection, orbit and zoom, geometry statistics, on-demand rendering. Node tests build real Three.js CPU-side scenes, verify bounds, transforms, colors, budgets and disposal. A visual browser/device test and owner-approved world placement remain required.

## Coordination
PR #44 already develops trees, rocks, bridges and open architecture; PR #45 develops static hub replacements. PR #44 has renamed its documentation to ASSET_LIBRARY.md, eliminating the earlier README path overlap with PR #45. Coordinate the distinct geometry contracts before merging. This package deliberately introduces unique files only. SETTLEMENTS owns NPC behavior and placement; WORLD owns collision and streaming. No acceptance until actual in-game integration and visual tests. Next: coordinate one concrete landmark/prop placement with the world owner, run browser and touch checks.
