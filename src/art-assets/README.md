# Regional architecture kit – ART ASSETS #33

Original code-built models, no downloads or external licenses beyond the existing Three.js dependency. World units are metres, Y up, +Z front, pivot on the ground. Five model types with four palettes and two geometry detail levels; no runtime mesh allocations or global caches. Renderers keep ownership of batching and resource disposal.

## WORLD integration

The streamed world uses the two detail levels for all 25 chapter structures. The shared batcher owns geometry disposal. The promenade adds regional landscaping and lights with fixed lamp and trunk footprints. Chapter progress remains separate from geometry.

The kit emits existing box, cone and crystal primitives. The lighthouse, house, beacon, obelisk and both gate halves preserve the existing square collision footprints at their default orientation. Gate overhead beams begin at 5.15 m. House doors are decorative, not accessible interiors. The model-level yaw utility is for other placements; rotating assets requires checking the local collision footprint again. Low detail omits trim, without changing collision radii, structural roof or gate clearance.

## Verification
Tests cover deterministic geometry, material values, triangle limits, conservative footprints, yaw transforms, gate beam alignment and fallback. See docs/TEST_REPORT.md for browser and touch coverage.

## Terrain and comparison
The foundation is fitted to rotated corners, and both gate halves share the highest sampled road datum. Unexpected steep or invalid terrain retains the existing fallback. The synchronized before/after preview compares the historical pre-3.1 builder against the current regional architecture. Run a static server from the repository root after npm ci, then open src/art-assets/hub-preview.html. This is a review scene, not gameplay or FPS verification.
