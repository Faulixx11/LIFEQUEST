# WORLD #19 / #24 — seam-safe terrain LOD (W6)

## Delivered
Near terrain keeps the original 20×20 (Low) or 32×32 (High) subdivisions. Outside the 3×3 gameplay neighbourhood, the interior uses half that density per axis, while the perimeter keeps the exact near vertices. Boundary polygons stitch the fine edges; edge heights, colors and normals are identical regardless of neighbouring LOD. The historic village transition stays at full detail. No terrain height, collision, biome, item ID, NPC or save logic was changed.

Resident chunks are promoted in place before becoming gameplay neighbours. Cosmetic downgrades and new peripheral chunk loads share the existing budget (2 Low, 3 High per stream call). Terrain and private water geometries are disposed when replaced; props, authored structures, sites, foes and shared materials are retained. The perimeter sample cache is world-instance-local, limited to 4,096 entries, and keyed by world coordinates. No new dependencies.

## Verification
Tests cover projected mesh area, triangle winding, manifold interior edges, exact matching of boundary attributes across mixed LODs, both quality modes, negative and distant coordinates, promotion/disposal, stable gameplay references, bounded streaming/cache, and safe restoration at approximately 32–65 km from the origin. First full CI (commit 0167015, run 49356890980): 97/97 tests and build passed. In a fully loaded outer region, Low has 12,192 terrain triangles rather than 20,000 (39.0% fewer); High has 46,272 rather than 100,352 (53.9% fewer). Counts exclude scenery, water and creatures. Cache optimization follows this run; final CI must be checked separately.

The existing streaming diagnostics now additionally expose nearTerrain, farTerrain, terrainTriangles, pendingLod, lastLodChanges, lastLodMs and terrainEdgeCache. CPU mesh-generation timing is not a GPU FPS measurement. The far surface is an approximation between shared samples: small changes in silhouettes/shorelines when switching detail remain possible. No browser/GPU/mobile frame-time improvement is claimed; visual transitions and actual WebGL performance still require manual verification. Long-distance tests are sampled, not proof of unlimited coordinate precision.

## Handoff
No edits to field.js, world.js, main.js, archive.js or other owners' modules. W1 story and portal integration remains #18. W2 next: distinctive geographic formations and alternate exploration routes without changing existing IDs or breaking access. Coordinate atmosphere changes with VISUAL #31, models with ART ASSETS #33, traversal permissions with TRAVERSAL #34, and runtime tests with QUALITY #40. W6 remains open until real playthrough, save/restore and desktop/mobile performance verification.
