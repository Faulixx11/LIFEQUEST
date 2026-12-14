# AUDIO #39 – Event feedback integration

`createFeedback(ctx)` provides seven original synthesized cues. Call once per existing AudioContext. No save changes, assets, external services or dependencies.

INTEGRATION: after caller-owned gesture/resume, replace legacy SFX inside main.js sound(type) with feedback.play(type,s.volume). Existing tap/step/reward remain supported. Route successful discovery, crafting and companion events to discovery/craft/companion; use unavailable only for actual rejected actions. Avoid duplicate reward sounds for the same action. Call setVolume on settings changes, pause on scene teardown, dispose when owner is destroyed. Music and spatial ambience remain independent (#42/#48). Never await or gate gameplay on audio success. This module does not resume a context or register global game events.

Acceptance: check existing three sounds and new three cues by actual browser interaction, mute while a cue is scheduled, hide/show, switch zones, test mobile autoplay and offline reload. Compare volume with music and ambience. CI fake-context tests are not a listening test. O4/O5/O6 remain open until integrated and verified.
