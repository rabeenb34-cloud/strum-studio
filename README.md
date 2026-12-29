# Strum Studio

Phase 1 of a webcam-controlled acoustic accompaniment instrument. Read [the architecture and test plan](PLAN.md) for the staged implementation.

## Run locally

Install Node.js 22 or 24. From the folder containing package.json run

```sh
npm ci
npm run dev -- --port 3000
```

Open http://localhost:3000 in a modern desktop browser. Camera preview needs localhost or HTTPS and camera permission. No microphone is requested. No images leave your device.

## Try it

Choose a major or minor chord. Where available, cycle through Shape to change fingering. Numbers refer to fingers from index to pinky. Repeated numbers indicate a barre. Use the progression arrows to move through the loop manually. Edit the loop and reload to check persistence.

Select a pattern and start the guide. Arrows are down and up strokes, dashes are rests. Adjust the tempo from 40 to 200 BPM. Click the speaker for silent visual practice. The only sound in this phase is a metronome click. The reference chord is a selection. Hand recognition, calibration, gesture-triggered guitar sound and timing scores are future phases.

## Verify

- Run `npm test` for voicing and fingering consistency tests.
- Run `npm run build` to type-check and generate dist.
- While the development server runs on port 3000, run `node tests/browser.mjs` in another terminal. Set CHROME to your Chromium executable if it differs from /usr/bin/chromium. Tests use simulated video, check four viewport widths, exercise the progression editor and rhythm controls and check camera shutdown and denial. Screenshots go to /tmp.
- For a device check, allow camera access, verify the mirrored preview, stop it and verify the browser camera indicator goes out. Listen for four clicks per bar with the accent on beat one. Automated tests do not measure speaker output or real camera performance.

## Files

- src/main.tsx handles selection, saved progression, help and the local camera lifecycle.
- src/chords.ts holds six-string voicings and finger numbers.
- src/Guitar.tsx draws the instrument and diagram using SVG.
- src/Rhythm.tsx runs the independent visual guide and metronome.
- src/style.css defines the responsive layout.
