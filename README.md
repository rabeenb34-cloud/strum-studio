# Strum Studio • Phase 2

Open Strum-Studio-Phase-2.html in current Chrome or Edge. Allow camera access. No microphone or login is required. The file contains the model, WebAssembly, scripts and fonts. Keep hardware acceleration and WebGL enabled.

Seat yourself far enough away for both palms and fingertips to fit. The view is mirrored. Keep your left palm facing the camera on the left. Lift the illustrated fingers and curl the rest, ignoring the thumb. Hold for about 0.2 seconds. A closed fist clears recognition. Try G (index), C (index and middle), Am (index and pinky) and E (four fingers).

When the detected chord appears, sweep the tip of your right index across the dashed line on the right, traveling clearly past it. Sweep back for an upstroke. Return outside the line to skip a stroke. A guide selection never triggers audio. If two hands are on one side or fingers overlap recognition can fail. The signs are simplified choices, not measured guitar fingerings. Some combinations can be difficult. Never force a finger position.

## Build and verify

Use Node 24, Python 3 and npm ci. Run npm run build to create dist/index.html and the standalone HTML one folder above this project. Serve dist with python -m http.server 3000 --directory dist and open http://localhost:3000 if local file policies block webcam access. The unbundled Vite dev page lacks embedded model assets.

Run npm test for chord, pose and crossing rules. With the built server running, node tests/browser.mjs exercises the UI using Chromium on Linux. For node tests/live.mjs, first convert Google's MediaPipe test asset https://storage.googleapis.com/mediapipe-assets/right_hands.jpg with ffmpeg -i right_hands.jpg -pix_fmt yuv420p /tmp/test.y4m. This checks model inference with a still image through simulated video. It cannot verify live playing latency or accuracy.

src/Camera.tsx submits one frame at a time to src/worker.js. MediaPipe Hand Landmarker runs locally in VIDEO mode. The app assigns roles by position. src/engine.ts estimates extension from wrist distance, requires a stable sign, then gates crossings with a dead band and cooldown. src/audio.ts synthesizes plucked strings in standard chord voicings. src/Hand.tsx draws the guide. PLAN.md is the original roadmap. Simplified signs replace the proposed invisible neck.

Model from https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task. MediaPipe Tasks Vision by Google, Apache 2.0.
