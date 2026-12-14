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

Four region palettes: green, coast, peak, eldoria. Trees have distinct mountain, coast and broadleaf silhouettes. Low detail uses the same collision and deck data as high detail. The library uses local shared unit meshes and materials with explicit release and disposal; it is not an instancing implementation.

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

## Abnahme / handoff
A1, A2, A3 and A5 partial implementation, not accepted yet. Unit tests cover variants, triangle budgets, clearance, rotation and resource lifetime. Real world placement, visual comparison, terrain and player collision remain unverified. Next: coordinate an actual Silver Coast/Eldoria landmark placement with WORLD and INTEGRATION, verify in a browser, then add a batch/instancing adapter. Do not replace existing chapter geography, NPCs, buildings or saves until their owners approve a specific placement.
