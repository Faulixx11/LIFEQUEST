# WORLD · Seamless chapter districts (stage 2)

Related: #2, integration contract #18. This is the WORLD-owned half of the seamless chapter transition, not a completed story integration.

## What is actually rendered

- Silver Coast: authored lighthouse (approximately 14 m high), four coastal houses, beacon and dungeon arch.
- Stormpeak: two alpine towers, two lodges, two beacons and mountain arch.
- Eldoria: two archive buildings, two map obelisks, two houses, beacon and archive arch. New fixed atlas district using the existing ruins habitat (23 registered biomes retained). A dedicated Eldoria biome awaits the CREATURES habitat contract.
- 25 authored collision-bearing structures across the three hubs. They are inserted into the existing terrain/prop meshes by chunk; no new renderer, external assets or runtime dependency.
- A deterministic terrain blend creates a gently shaped hub surface over a 27 m core, tapering into the existing terrain by 48 m. The road remains continuous. Procedural scenery is kept out of the hub and random roaming encounters out of its immediate core, while scripted encounters remain INTEGRATION's responsibility.
- Each hub retains an existing-style camp interaction at its anchor. Legacy camp IDs are retained for coast and peak. The Eldoria fallback scene uses the same authored buildings and a compatible local layout; it no longer silently falls back to the coast.
- All existing procedural biome selections outside the new fixed Eldoria district are preserved. The first CI pass exposed the missing CREATURES habitat registration for a new biome ID; WORLD therefore deliberately keeps the existing biome registry, without modifying foreign code. The district identity remains eldoria through chapterHubs. Previously uncollected points in redesigned districts may relocate or disappear; collected and visited arrays, seed and save schema are not rewritten.

## Coordinate contract for INTEGRATION (#18)

| id | Atlas origin x | Atlas origin z | Legacy chapter arrival (local) | Dungeon portal (local) |
| --- | ---: | ---: | --- | --- |
| coast | 384 | 10 | 0,12 | 0,-18 |
| peak | 0 | -374 | 0,12 | 0,-18 |
| eldoria | 576 | -374 | 0,12 | 0,-18 |

`src/world-hubs.js` exports:
- `chapterHubs`: immutable array of three authored hub definitions; `biome` is the currently registered habitat ID (Eldoria uses `ruins`); `x,z` are atlas origins; `structures` and `reserved` use local coordinates.
- `chapterWorldPoint(id,x,z)` / `chapterLocalPoint(id,x,z)`: reversible coordinate translation returning `{x,z}` or null for unknown/invalid inputs. No permission is implied.
- `chapterHubAt(x,z,radius=30)`: hub descriptor or null. This locates the chapter core, not the entire biome.
- `hubStructuresInChunk(i,j)`: world-space authored geometry ownership; one owner per structure, even when its footprint crosses a cell seam.

The first four functions/data are also exposed through wilds exports and map instances (chapterHubs is data, not a function). For translated positions use `map.height` and `map.inside`; validate central NPC/building/dungeon collisions separately. Do not duplicate these meshes by overlaying the old exterior frontier scene.

Required central work:
1. Keep the existing outer world scene active when walking into/out of a hub. Translate NPC, landmarks, chapter foes and portal from existing chapter definitions; preserve scripted interaction semantics and chapter-specific objective.
2. Enforce existing gate and chapter availability/entry checks. Geometry can be seen before chapter activation; it must not grant rewards, activate a locked story, or unlock Eldoria prematurely.
3. Save atlas coordinates separately from current dungeon state; map older chapter-local saved positions to the appropriate anchor. Validate coordinates before accepting them and use safeSpawn with central collision checks as fallback. Dungeons retain local coordinates and independent scenes.
4. Keep return from a dungeon at its actual overworld portal. Adapt menus/fast travel/HUD to the active chapter without making every hub a new exterior scene.
5. Register Eldoria only after Campaign, Creatures and RPG contracts are ready. The current legacy journey still controls actual chapter availability.

No changes to field.js, main.js, world.js, chapter registration or save schema on this branch.

## Verification

New `tests/world-hubs.test.js` validates reversible chapter coordinates, valid points with three seeds, connected paths inside each hub via flood fill, a 1,728 m sampled road route with bounded streaming, authored primitives/collision and legacy Eldoria fallback. Updated WORLD atlas regression to cover Eldoria's fixed anchor and waypoints while retaining 23 registered biomes. The road test reports CPU chunk generation time, not browser FPS. Real keyboard/touch playthrough, GPU frame time, long-distance precision and end-to-end saves across story hubs remain outstanding.

## Next milestone

Integrate the actual chapter actors, story gates, portal transitions and save coordinates via #18, then validate the full journey. After that, WORLD should build region-specific atmosphere and additional distinctive geography (water animation, waterfalls, landmarks and LOD), while preserving working routes and save IDs.
