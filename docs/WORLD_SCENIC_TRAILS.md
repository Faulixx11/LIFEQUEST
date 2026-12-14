# WORLD #19 — scenic route network (W2/W3)

Six permanent alternative trails connect existing 96 m road-grid junctions. Their centreline geometry is independent of seed, quality and chunk streaming. Together they add about 818 m of usable paths and shorten the corresponding 1,152 m of orthogonal grid journeys by about 29%. These are physical walkable routes rather than teleport destinations or UI-only map markers.

| Route | World endpoints (x,z) |
| --- | --- |
| Westlicher Höhenweg | (-192,-182) → (-288,-278) |
| Hochland-Querweg | (288,-278) → (384,-182) |
| Seeuferpfad | (-384,202) → (-288,298) |
| Ostwindpfad | (576,202) → (672,298) |
| Wolkenpass-Zuweg | (96,-374) → (192,-278) |
| Küstenbogen | (288,10) → (384,106) |

`src/world-trails.js` defines immutable route IDs, labels, points and computed length. `scenicDistance(x,z,limit)` uses segment distance and bounding-box rejection. It extends the existing `roadDistance` in world-atlas.js, so the existing height, road tint, water causeways, prop and landmark placement automatically follow the new routes. Legacy roads are retained. The starting area and chapter hub cores are unaffected. Some previously uncollected procedural outer-world objects close to the new paths may relocate or disappear; no collected IDs, save schema, biome registry, story permissions or rewards were changed. No new runtime dependencies.

Tests cover exact legacy roads near the starting area and hubs, connected endpoints, distance reductions, dry and collision-free sampled route corridors for five seeds, intact lake/bay centres, existing gate permissions, actual streaming and save IDs. The pure-generator preflight found all six centrelines passable for five seeds (sampled maximum height change about 0.12 m per metre). Final CI must be checked separately. Browser rendering, touch controls and GPU measurements have not been performed.

WORLD PR #47 (terrain LOD) is still open; this patch intentionally does not modify wilds.js or any files changed by #47, so both improvements can be integrated independently. No central routing changes. The trail metadata can be used by INTERFACE for the world map after coordination; no new UI registration is included. This is a partial W2/W3 milestone, not completion of #19.

Next: distinctive geological formations and vistas, with the terrain/rendering changes coordinated after #47; actual story hub integration remains #18. W5 stays coordinated with TRAVERSAL #34, and visual effects with VISUAL #31.