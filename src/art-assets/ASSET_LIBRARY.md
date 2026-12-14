# Regional Asset Library · #33

Original code-generated Three.js architecture and nature props. No downloads, external models, textures or runtime services. Uses the existing MIT-licensed Three.js dependency. This package is independent from WORLD's existing hub layouts and from creature models.

## Available models
| Kind | Purpose | Collision/height |
| --- | --- | --- |
| gate | landmark with open road passage | two columns |
| market | walk-up fabric stall | posts and rear counter |
| bridge | 6-metre straight timber crossing | rails, explicit deck surface |
| archive | open colonnaded pavilion | four columns and side rails |
| waystone | regional marker | square pedestal |
| tree | regional foliage silhouettes, 3 sizes | trunk only |
| outcrop | regional rocks, optional crystal | solid base |

Four region palettes: green, coast, peak, eldoria. Trees have distinct mountain, coast and broadleaf silhouettes. Low detail uses the same collision and deck data as high detail. The library uses local shared unit meshes and materials with explicit release and disposal; static chunk instancing is also available.

## Integration example
```js
import {createAssetLibrary, worldRectangles} from './art-assets/asset-library.js';
const assets = createAssetLibrary({shadows: !low});
const instance = assets.instantiate('gate', {region:'eldoria', detail:low?'low':'high'});
instance.group.position.set(x, groundY, z);
scene.add(instance.group);
const blockers = worldRectangles(instance.description.blockers, {x,z});
 // Register each rectangle with the world owner's collision system.
 // On unloading: instance.release(); unregister the same collision entries.
 // When the owning world is destroyed: assets.dispose().
```
One unit is one metre, Y up, front +Z, pivot at ground centre. For a quarter turn, set group.rotation.y to quarterTurns * Math.PI/2 and use the same quarterTurns for worldRectangles. Uniform scale must match between group and rectangles. Surface y is relative to the pivot; the caller adds groundY and owns all terrain, bridge access and height checks. Do not register one solid bounding box for an open gate or archive. Existing circular blockers cannot be substituted without checking clearance. Never dispose an individual shared mesh geometry or material.

## Static chunk batch

```js
const batch = assets.instantiateBatch([
 {id:'coast-tree-01',kind:'tree',options:{region:'coast',detail:'low'},x:12,y:4,z:9,quarterTurns:1},
 {id:'coast-tree-02',kind:'tree',options:{region:'coast',detail:'low',variant:1},x:16,y:4.2,z:9}
]);
scene.add(batch.group);
// Register batch.placements[].blockers and .surfaces with WORLD.
// Surfaces in batch metadata have absolute Y, unlike worldRectangles alone.
// Raycast: batch.pick(hit.object, hit.instanceId) returns the placement ID.
// On unload: unregister metadata, then batch.release().
```
One static InstancedMesh per shape/material pair. Up to 512 placements per batch, unique IDs, quarter-turn rotation and uniform scale. Use one batch per streamed chunk; rebuild affected batches when detail level changes, rather than a global batch. Coordinates are relative to the owning scene (use an identity group transform when registering absolute collision coordinates). Batch disposal releases instance buffers, not shared geometry or materials. This is separate from #45's existing primitive-place adapter; choose either depending on the world owner's renderer. No automatic streaming, collider registration or visual acceptance is claimed.

## Abnahme / handoff
A1, A2, A3 and A5 partial implementation, not accepted yet. Unit tests cover variants, triangle budgets, clearance, rotation and resource lifetime. Real world placement, visual comparison, terrain and player collision remain unverified. Next: coordinate an actual Silver Coast/Eldoria landmark placement with WORLD and INTEGRATION, verify in a browser, then measure chunk draw calls and GPU timings. Do not replace existing chapter geography, NPCs, buildings or saves until their owners approve a specific placement.
