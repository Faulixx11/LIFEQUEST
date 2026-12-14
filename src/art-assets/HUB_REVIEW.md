# ART #33 · integration candidate and atlas review

This draft snapshots exact files of #44, #45, #55 and #56 to test the four proposals together. It is not a request to merge all four independently and then merge the draft. Animated NPCs (#55) and static instanced NPCs (#56) overlap conceptually: prefer #55 for interactive characters, #56 for distant decorative figures or compatible props; do not register both at the same place. #44 supplies explicit rectangular colliders and deck surfaces for future open architecture; #45 supplies existing hub replacements that retain WORLD's square collision contract.

## Integration
`drawArtHubStructure(place,height,point,hub=point.hub,low=false)` is a drop-in rendering adapter for existing chapter hub structures. Uses #45 when the model fits the original footprint, otherwise calls the unchanged WORLD builder. Extends solid plinths down to sampled terrain corners when necessary. Does not move structures, alter collisions, or affect NPCs, terrain, progression, or saves. WORLD/INTEGRATION must choose to import the adapter and pass the existing quality flag at its existing draw call. No changes to wilds.js/frontier.js/world-hubs.js.

## Browser review, offline
Run npm ci from the repository root, then:
```sh
node src/art-assets/build-hub-review.mjs
```
Open art-review/hub-review.html in Chrome/Chromium. Standalone bundle: no CDN/server. Compare original/new geometry on actual atlas elevation, select region and detail, toggle collider outlines, orbit and zoom. Version/LOD toggles retain the camera viewpoint. Reset and save PNG buttons support repeatable comparisons. This is a reduced review scene, not the playable game: no story, NPCs, streamed surroundings, full shading pipeline or collisions are simulated. The outline shows the original square WORLD footprint. Tests include 3 seeds, both detail levels, original fallback parity, ground clearance, footing and real atlas inside() checks. The browser smoke attempts headless WebGL when Chromium is installed; otherwise explicitly skips. It reads a coarse framebuffer sample to reject blank/uniform frames and requires visibly different before/after output for 12 matching viewport/region/LOD pairs. This is not a subjective visual approval. CPU geometry and software-WebGL draw-call counts are not GPU/FPS benchmarks.

## Merge / acceptance
Pinned to #44 c3849d0, #45 9a4474d, #55 fa08adf, #56 baf3a2b. If originating PRs change, refresh candidate or use latest main and run tests again. Do not merge this draft alongside its constituent PRs without explicit INTEGRATION decision. Once source PRs are integrated, reduce candidate to new bridge/review files or explicitly supersede source PRs. Verify actual gameplay and mobile touch before A6 acceptance. Original project code, existing Three.js/esbuild dependencies, no copied assets.
