# Regional architecture kit – ART ASSETS #33

Original code-built models, no downloads or external licenses beyond the existing Three.js dependency. World units are metres, Y up, +Z front, pivot on the ground. Five model types with four palettes and two geometry detail levels; no runtime mesh allocations or global caches. Renderers keep ownership of batching and resource disposal.

## WORLD integration (not yet enabled)
Import drawRegionalHubAsset from ./art-assets/regional-kit.js in the owner-controlled world-hubs.js or caller. Before the existing primitive fallback, call it with place, height, point, hub, low and return early only if it returns true. Thread the existing low flag from wilds/frontier if desired. Keep hub layout, collision radius, story gates, terrain, and save data unchanged. The existing drawHubStructure fallback remains for archive, spire and any unsupported point. The adapter uses the existing hub centre x to orient the two gate halves.

The kit emits existing box, cone and crystal primitives. The lighthouse, house, beacon, obelisk and both gate halves preserve the existing square collision footprints at their default orientation. Gate overhead beams begin at 5.15 m. House doors are decorative, not accessible interiors. The model-level yaw utility is for other placements; rotating assets requires checking the local collision footprint again. Low detail omits trim, without changing collision radii, structural roof or gate clearance.

## Verification
Tests cover deterministic geometry, material values, triangle limits, conservative footprints, yaw transforms, gate beam alignment and fallback. Full integration, visual comparison, browser and mobile tests remain required before A1/A3 acceptance. No claim is made for scene rendering or FPS improvements from this standalone module.
