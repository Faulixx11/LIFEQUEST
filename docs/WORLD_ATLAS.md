# WORLD · AETHERIA Continental Atlas v1

Issue #2 — scope: world generation, scenery, collision and streaming. No changes to the integration-owned field, main, world or save modules.

## Playable scope

The existing Greenhaven route, Sylvar, gate and forest portal retain their coordinates, IDs and rules. Beyond the historic starting area the world now generates 23 landscape types (11 existing + 12 new), including Copperwood, Mistfen, Amber Dunes, Obsidian Reach, Violet Heath, Ivory Karst, Ember Grove, Glass Glacier, Petalvale and Windsteppe, plus the Silver Coast and Stormpeak districts. Districts use a seeded warped coordinate grid; terrain is continuous in world coordinates. No new dependencies.

- The road network connects regions; rivers, a continental lake, recurring ponds and a coastal bay carve terrain through one water mask. Roads are dry causeways, not animated bridge structures.
- Forest silhouettes, palms, redwoods, willows, cacti, basalt formations and heath vegetation vary by district. Existing terrain quality modes remain. Terrain palettes blend at district edges and respond to the resolved season.
- Seeded landmarks are generated from four actual mesh layouts: wayside settlements, ruin courts, sheltered walk-in rock grottoes and observatories. The entrance or centre is a camp or discoverable chest using existing F interactions. Grottoes are shallow outdoor shelters, not underground dungeon scenes. Settlements do not yet have new NPCs or interiors.
- Up to two additional deposits per eligible outer chunk use existing economy IDs. Their availability and the associated discovery chest use the existing collected-ID mechanism. World generation rejects wet placements, reserves clear footprints and checks a sampled dry corridor to the nearest road. Existing IDs (including legacy cell IDs) are never rewritten; previously uncollected far-away finds may change position/biome or disappear when newly submerged.
- Coast district anchor: world x=384, z=10. Peak district anchor: world x=0, z=-374. These anchors are reachable by the connected road network once the existing crystal barrier is unlocked. They do not automatically transport the player to chapter scenes.

## World APIs / integration handoff

The current height/inside/update/stream/sites/foes contract is retained. The following additions are optional and owned by WORLD:
- `regionAnchors` exported by `src/world-atlas.js` and re-exported by `src/wilds.js`; immutable `{x,z,radius}` per coast/peak.
- `map.safeSpawn(x,z)`: returns a finite world-only `{x,y,z}` candidate or null. It checks water, gate and deterministic scenery before any chunk mesh is loaded. It does NOT know field-level NPC/building/dungeon collision. INTEGRATION should call it as fallback for arbitrary save positions/warps, then revalidate against field.valid. Do not bypass chapter or gate permissions.
- `map.streaming`: snapshot `{active,pending,lastLoaded,lastLoadMs,maxChunkMs,radius,budget,collisionCache}`. CPU geometry-generation timings in ms, not GPU frame time.
- `frontier(...).worldAnchor`: corresponding atlas anchor. Existing Silver Coast and Stormpeak chapter maps remain intact, with protected waypoint/foe positions. Their actual NPCs, progression and portals are still separate scenes. CEO/INTEGRATION must decide coordinate adapter/scene transitions and chapter gating before joining the real chapter hubs to the atlas. Do not relocate chapter coordinates in isolation.
- New generated IDs follow `atlas:v1:i,j:resource:n` and `atlas:v1:i,j:landmark`. Persist using current collected and visited arrays; do not bump the save version. RPG may later define more resources/climate for new biome IDs; WORLD currently uses only existing resource and foe IDs. Interface may optionally expose atlas anchors/region map and streaming diagnostics. No central registrations changed.

## Streaming

A 32 m grid loads the gameplay neighbourhood (3x3) immediately, then 2 visual chunks per stream call at Low or 3 at higher quality. Resident chunks are capped at 25 / 49 respectively. On movement, already loaded cells and their spawn object identities are reused; obsolete cells and private geometry/materials are disposed. The collision cache holds at most 24 unloaded cell layouts. Terrain and collision use global coordinates so negative boundaries and pre-stream spawn checks are deterministic.

## Verification and limitations

Run `npm test` and `npm run build` (CI). New tests: `tests/world-atlas.test.js`. Coverage: all 23 biomes, fixed hubs, water, seams, roads, seed/weather stability, safe placements, save IDs, low/high budgets, teleport/collision, original frontier waypoints and resource collection via field. The existing `tests/wilds.test.js` retains the historical quest route.

A separate CPU-only sanity scan of the pure generator (default seed, 968 outer cells in a 33x33 square minus the inner 11x11) found 3,196 sites and 357 landmarks, no duplicate IDs, wet/blocked site or foe positions, sampled blocked road points or weather-dependent site IDs. This is a sampled generator check, not a browser playthrough.

Real WebGL frame time, touch/mobile, memory pressure, and visual inspection of transitions remain unmeasured. Use the streaming metrics alongside actual browser frame recordings; 3x3 initial gameplay neighbourhood creation is still synchronous, so large jumps may hitch. A complete browser traversal and long-distance precision tests are required before merging/releasing. The map is procedurally extensible, not a guarantee of unlimited floating-point precision.

CEO action: review this PR independently against current main, run the browser route on desktop and touch, then coordinate chapter-scene integration, fallback spawn use and any additional climate rules. Do not merge automatically.
