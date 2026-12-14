# ART ASSETS #33 · NPC and travel prop kit

Independent A4 package, no dependency on unmerged PR #44 or #45. Seven original prop types: lantern, pack, survey desk, planter, signpost, bench, supply cart. Four original NPC silhouettes with role-specific outfit/accessory geometry: cartographer, merchant, ranger, archivist. Four region palettes, four NPC appearance variants and two detail levels. Static parts are merged into vertex-colored meshes; NPC head and arms keep independent pivots. Everything is authored in project code; no copied assets, downloads or external textures.

## Integration contract

```js
import {createTravelProp, createRegionalNpc, disposeArtObject} from './art-assets/travel-props.js';
const {group,footprint}=createTravelProp('surveyDesk',{region:'coast',detail:low?'low':'high'});
group.position.set(x, height(x,z), z);
scene.add(group);
// WORLD/SETTLEMENTS chooses placement, terrain alignment and colliders.
const npc=createRegionalNpc('cartographer',{region:'coast',variant:1,detail:low?'low':'high'});
npc.group.position.set(nx,height(nx,nz),nz);
scene.add(npc.group);
// Existing field/settlement system retains all IDs, dialogue and story logic.
npc.pose(elapsed,{reducedMotion:false});
// On unload: unregister interactions/colliders and disposeArtObject(group).
```

All models are metres, Y up, face +Z, pivot at ground. The NPC interactionRadius is a suggestion, not a collider. Props expose width/depth and optional offsetZ, to be rotated with the object and checked against terrain; a handheld or purely decorative prop need not block walking. Supply cart extends further towards +Z. The owner chooses collisions, not this package. The pose method animates only arms/head; it is not locomotion or an NPC scheduler. No change to avatar models or save data. Each mesh owns resources, so existing traveler.dispose can also release a group; never use both disposal paths on the same instance.

## Visual review

`createPropShowcase({region,detail})` creates a standalone Three.js scene with eleven models, ground, lighting and camera. Pass `scene` and `camera` to an existing renderer; call resize(width,height) and update(elapsed,{reducedMotion:true}) as needed, then dispose(). This is a review scene, not a new game mode. No renderer or page is installed by this package. A human browser review, portrait framing check and placement at real world locations remain required for A6.

## Integration sequence

- Keep #45's existing hub batch adapter (house, beacon, lighthouse, gate halves, obelisk) for existing geometry replacements.
- #44's standalone architecture/nature assets are complementary for placements with explicit ground rectangles and bridge surfaces. Its guide is ASSET_LIBRARY.md, avoiding a shared README collision.
- Use this kit for local prop and NPC variety. Start with a desk and cartographer on an approved Silver Coast interaction spot; preserve NPC IDs and reserve accessible approaches. Check screen, touch, collisions, CPU/GPU timings before accepting.
