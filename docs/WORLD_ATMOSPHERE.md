# WORLD #19 — atmosphere and animated atlas water

Implements part of W4 and issue #24, on top of the existing authored hub geography. No central routing or save changes.

- Auto day/night uses simulation time (24 active minutes per cycle), initialized to local time once per scene; manual Tag/Abend/Nacht settings remain fixed. Paused gameplay does not advance this visual cycle. Scene reconstruction reinitializes it; persistence of the time of day is not introduced.
- Fog, sky haze, sunlight, hemisphere lighting and ground tint transition smoothly as the player crosses biome boundaries. The existing weather choice influences lighting and fog, and the existing rain/snow particles are preserved. This change does not add dynamic weather transitions or region-specific precipitation.
- Existing village river and waterfall brightness follow the day cycle. Streamed outer ponds, rivers and bays use one animated MeshStandardMaterial with world-coordinate ripples, preserving consistent phase at cell seams. Low mode omits the secondary ripple. Water height, collision, generated finds and IDs are unchanged.
- No new dependencies, no new save fields. All changes remain in WORLD files.

Tests: tests/world-atmosphere.test.js checks automatic/manual time, transition continuity, bounded fog, shader injection and live shared material uniforms, and unchanged terrain/placement logic. npm test/build via CI. The tests do not compile shaders on a real WebGL device; browser, mobile, visual quality and GPU performance still need practical verification.

Next work: W1 story/NPC/portal and save position integration remains #18 (INTEGRATION). WORLD next should complete W4 with smoothly transitioning weather/particles, then W2/W6 with distinctive waterfalls/landmarks and seam-safe terrain LOD. Coordinate movement contracts W5 with GAMEPLAY and INTEGRATION before changing shared movement. See #19 and #24; do not close either on this partial implementation.
