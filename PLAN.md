# Strum Studio • implementation plan

## Architecture

Run a single-page React and TypeScript app from localhost or HTTPS. Keep all frames in the browser. No account, application server or remote inference is needed. Use React for controls and low-rate summaries. Keep frame processing and audio scheduling independent of React renders.

- The chord catalog describes strings from bass E to treble e. A voicing contains fret numbers, muted/open strings and finger assignments. Both visualizations and the future audio engine read that same data. The reference and the recognized chord are separate states.
- Send one frame at a time from requestVideoFrameCallback to a worker running MediaPipe Hand Landmarker in video mode with two hands and locally packaged model files. Drop stale frames. Return timestamps, handedness, 21 landmarks per hand and visibility checks. Resolve handedness against a prompted left-hand raise and maintain identity by wrist continuity. Suspend on ambiguous swaps.
- A timestamped gesture engine joins a stable left-hand match with one right-hand crossing event. Only that join can request guitar audio. Neither the metronome nor the progression can trigger a chord.
- Schedule predecoded, licensed acoustic string samples in AudioContext time. Sweep only sounding strings, reversing order on upstrokes, with velocity-dependent gain, spread and damping. Start with Web Audio buffer sources and gain envelopes. Consider an AudioWorklet only if profiling shows scheduling jitter.
- Keep preferences and progression in localStorage. Store versioned, user-approved numeric templates in IndexedDB with deletion controls. Never persist images by default.

## The invisible neck

A monocular camera cannot measure pressure or prove which string was touched. A palm-normalized shape alone also loses absolute position. Combine two measurements.

1. In the mirrored preview ask the player to hold a repeatable posture with both hands visible. Record the nut and sound-hole anchors in separate guided poses. Use the vector between them for the neck axis, its perpendicular for sweep direction and their distance for scale. Ask for two edge positions to set neck width and a comfortable strum span. Reject shaky or nearly coincident anchors. Overlay both zones for confirmation.
2. Project tips onto that plane. Estimate the nearest of six string bands and fret intervals using distance from the nut proportional to 1 − 2^(-fret/12). Treat these as coarse hints. Record wrist position, palm normal and hand scale to detect drift. Ask for recentering when posture changes.
3. Compare palm-relative fingertip positions, joint curls and finger spreads against multiple labeled examples per voicing. Score all candidates including alternatives. Require a good absolute match, margin over runner-up and several consistent frames. Clear the match immediately on loss or conflict. Give finger-specific feedback only when the relevant tip is visible. For indistinguishable or occluded shapes, ask for a rotated pose or distinct personal gesture. Personal templates are calibration, not training a universal classifier.
4. Track a pick point near the right thumb and index finger. Arm outside a central band within the sound-hole zone. Require minimum travel and speed through the band. Emit once, then require exit and a short cooldown. Reset on tracking gaps. A silent return can pass outside the zone. Measure thresholds against recorded trajectories, including idle motion.
5. Timestamp both hands from the same frame. Reject stale matches or transitions at crossing time. Measure capture-to-scheduling delay separately from device output latency. Test the tradeoff between confidence and response time on real devices before setting performance claims.

## Milestones and exit tests

1. Studio UI and shared voicings. Check all diagrams against tuning, alternate shapes, responsive controls and persistence. Camera preview and rhythm controls can be exercised independently.
2. Add worker inference. Check left/right assignment, low light, hand overlap, permission denial, device removal and cleanup.
3. Calibrate the neck and strum zones. Replay rotated, translated and scaled poses. Verify out-of-zone warnings.
4. Score chords. Collect consented held-out trials for G, C, D, E, Am and Em including wrong shapes and unknown poses. Report confusion and rejection rates before expanding.
5. Classify sweeps. Replay D D U U D D U, slow returns, jitter, entry, exit and frame loss. Count missing and duplicate strokes.
6. Build acoustic playback. Check pitches and direction offline, then audition resonance, clipping and device latency.
7. Join both hands. Replay G to C changes just before and during a sweep. Require silence on stale or uncertain poses.
8. Extend rhythm practice with early/late feedback against the nearest expected stroke. Check tempo changes, free play and progression wraparound.
9. Add Train My Chords, alternative and custom templates, outlier rejection, reload and deletion. Compare held-out results before and after calibration.
10. Add opt-in landmark and event diagnostics. Profile frame time, memory, dropped frames and audio delay on ordinary laptops. Test full singing sessions. Extend the catalog with sevenths and suspended shapes after the core set passes.
