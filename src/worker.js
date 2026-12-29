import { HandLandmarker } from "@mediapipe/tasks-vision";
let tracker;
self.onmessage = async ({ data }) => {
  try {
    if (data.model) {
      self.Module = { wasmBinary: data.wasm };
      tracker = await HandLandmarker.createFromOptions(
        { wasmLoaderPath: "", wasmBinaryPath: "" },
        {
          baseOptions: { modelAssetBuffer: data.model },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.55,
          minTrackingConfidence: 0.5,
        },
      );
      self.postMessage({ ready: true });
    } else {
      const r = tracker.detectForVideo(data.frame, data.t);
      self.postMessage({ hands: r.landmarks, t: data.t });
    }
  } catch (e) {
    self.postMessage({ error: String(e) });
  } finally {
    data.frame?.close();
  }
};
