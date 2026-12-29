import { HandLandmarker } from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import { Camera as Lens } from "lucide-react";
import { decode, Player, type Point } from "./engine";
import { enable, soundReady, setVolume, strum } from "./audio";
function bytes(id: string) {
  const s = atob(document.getElementById(id)!.textContent!);
  const a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return a;
}
const links = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [5, 9, 10, 11, 12],
  [9, 13, 14, 15, 16],
  [13, 17, 18, 19, 20],
  [17, 0],
];
export function Camera({
  stream,
  start,
  busy,
}: {
  stream: MediaStream | null;
  start: () => void;
  busy: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [msg, status] = useState(""),
    [chord, set] = useState(""),
    [history, log] = useState("");
  const [tip, hint] = useState(""),
    [level, adjust] = useState(75),
    [notice, notify] = useState("");
  const controls = (
    <div className="sound">
      <button
        onClick={async () => {
          try {
            await enable();
            if (!level) {
              adjust(75);
              setVolume(0.75);
            }
            strum("G", "↓");
            notify("G major · Sound check");
          } catch {
            notify("Allow sound in your browser and try again");
          }
        }}
      >
        Test sound
      </button>
      <label>
        Volume{" "}
        <input
          type="range"
          min="0"
          max="100"
          value={level}
          onChange={(e) => {
            adjust(+e.target.value);
            setVolume(+e.target.value / 100);
          }}
        />{" "}
        {level}%
      </label>
      {notice && <small role="status">{notice}</small>}
    </div>
  );
  useEffect(() => {
    if (!stream) return;
    const v = video.current!,
      c = canvas.current!,
      g = c.getContext("2d")!;
    v.srcObject = stream;
    status("Loading local hand tracker…");
    set("");
    hint("");
    notify("");
    log("");
    const player = new Player();
    let stopped = false,
      request = 0,
      w: Worker | undefined,
      tracker: HandLandmarker | undefined,
      backup = false,
      timeout = 0,
      workerUrl = "";
    function finishError(e: unknown) {
      if (stopped) return;
      stopped = true;
      clearTimeout(timeout);
      set("");
      const gl = document.createElement("canvas").getContext("webgl2");
      status(
        !gl
          ? "WebGL 2 unavailable. Enable graphics acceleration in browser settings and restart the browser."
          : "Tracker error · " +
              String(e).slice(0, 200) +
              " · Stop camera and retry.",
      );
    }
    async function fallback(reason: unknown) {
      if (stopped || backup) return;
      console.warn("Switching to in-page tracking", reason);
      backup = true;
      w?.terminate();
      w = undefined;
      clearTimeout(timeout);
      status("Starting compatibility mode…");
      try {
        const script = document.createElement("script");
        script.text = new TextDecoder().decode(bytes("js"));
        document.head.append(script);
        script.remove();
        Object.assign(window, { Module: { wasmBinary: bytes("wasm") } });
        const model = await HandLandmarker.createFromOptions(
          { wasmLoaderPath: "", wasmBinaryPath: "" },
          {
            baseOptions: { modelAssetBuffer: bytes("model"), delegate: "CPU" },
            canvas: document.createElement("canvas"),
            runningMode: "VIDEO",
            numHands: 2,
            minHandDetectionConfidence: 0.55,
            minTrackingConfidence: 0.5,
          },
        );
        if (stopped) {
          model.close();
          return;
        }
        tracker = model;
        next();
      } catch (e) {
        finishError(e);
      }
    }
    function next() {
      if (stopped) return;
      const process = async (t: number) => {
        if (stopped) return;
        try {
          if (v.readyState < 2) {
            next();
            return;
          }
          if (tracker) {
            const result = tracker.detectForVideo(v, t);
            draw(result.landmarks, t);
          } else if (w) {
            const frame = await createImageBitmap(v);
            if (stopped || !w) {
              frame.close();
              return;
            }
            w.postMessage({ frame, t }, [frame]);
          }
        } catch (e) {
          if (backup) finishError(e);
          else void fallback(e);
        }
      };
      request = v.requestVideoFrameCallback
        ? v.requestVideoFrameCallback(process)
        : requestAnimationFrame(process);
    }
    try {
      workerUrl = URL.createObjectURL(
        new Blob([bytes("js"), "\n", bytes("worker")], {
          type: "text/javascript",
        }),
      );
      w = new Worker(workerUrl);
      w.onerror = (e) => void fallback(e.message);
      timeout = window.setTimeout(() => fallback("Startup timed out"), 12000);
      w.onmessage = ({ data }) => {
        if (stopped || backup) return;
        if (data.error) return void fallback(data.error);
        if (data.ready) {
          clearTimeout(timeout);
          status("Show both hands");
          next();
          return;
        }
        draw(data.hands, data.t);
      };
      const model = bytes("model"),
        wasm = bytes("wasm");
      w.postMessage({ model, wasm }, [model.buffer, wasm.buffer]);
    } catch (e) {
      void fallback(e);
    }
    function draw(hands: Point[][], t: number) {
      const W = (c.width = v.videoWidth),
        H = (c.height = v.videoHeight);

      const left = hands.filter((p) => p[9].x > 0.51),
        right = hands.filter((p) => p[9].x < 0.49);
      const l = left.length === 1 ? left[0] : null,
        r = right.length === 1 ? right[0] : null;
      g.fillStyle =
        performance.now() - player.hit < 210 ? "#ffbd7099" : "#25dfc440";
      g.fillRect(W * 0.53, H * 0.55, W * 0.44, H * 0.1);
      g.lineWidth = W / 320;
      g.strokeStyle = "#76e4d4";
      g.setLineDash([9, 7]);
      g.beginPath();
      g.moveTo(W * 0.53, H * 0.6);
      g.lineTo(W * 0.97, H * 0.6);
      g.stroke();
      g.setLineDash([]);
      for (const p of hands) {
        g.strokeStyle = p === l ? "#ffb966" : p === r ? "#76e4d4" : "#ccc";
        for (const seq of links) {
          g.beginPath();
          for (const i of seq) g.lineTo((1 - p[i].x) * W, p[i].y * H);
          g.stroke();
        }
        for (const q of p) {
          g.fillStyle = "#fff";
          g.beginPath();
          g.arc((1 - q.x) * W, q.y * H, W / 210, 0, 7);
          g.fill();
          g.stroke();
        }
      }
      if (r) {
        g.beginPath();
        g.arc((1 - r[8].x) * W, r[8].y * H, W / 64, 0, 7);
        g.fillStyle = "#76e4d4";
        g.fill();
        g.strokeStyle = "#12342d";
        g.stroke();
      }
      const valid = performance.now() - t < 300 && !document.hidden;
      const result = player.frame(
        valid && l ? decode(l) : "",
        valid && r && r[8].x < 0.47 && r[8].x > 0.03 ? r[8].y : undefined,
        t,
      );
      set(result.chord);
      hint(
        !soundReady()
          ? "Click Test sound to enable audio"
          : !valid
            ? "Waiting for a fresh camera frame"
            : !result.chord
              ? "Raise only your left index finger and hold for G"
              : !r
                ? "Show your right hand"
                : r[8].x >= 0.47 || r[8].x <= 0.03
                  ? "Move the dot over the right side"
                  : player.side === -1
                    ? "↓ Sweep the dot below the teal band"
                    : player.side === 1
                      ? "↑ Sweep the dot above the teal band"
                      : "Move the dot above the band to start",
      );

      status(
        (l ? "Left ✓" : "Show left") +
          "   ·   " +
          (r ? "Right ✓" : "Show right") +
          (backup ? " · Compatibility mode" : ""),
      );
      if (result.dir) {
        notify("");
        strum(result.chord, result.dir);
        log((old) =>
          (old + " " + result.chord + result.dir)
            .split(" ")
            .slice(-5)
            .join(" "),
        );
      }
      next();
    }
    return () => {
      stopped = true;
      clearTimeout(timeout);
      if (v.cancelVideoFrameCallback) v.cancelVideoFrameCallback(request);
      else cancelAnimationFrame(request);
      w?.terminate();
      tracker?.close();
      if (workerUrl) URL.revokeObjectURL(workerUrl);
    };
  }, [stream]);
  return stream ? (
    <>
      <div className="readout">
        <strong>{chord || "Hold a sign"}</strong>
        <span>{msg}</span>
      </div>
      <div className="feed">
        <video ref={video} autoPlay playsInline muted />
        <canvas ref={canvas} />
      </div>
      <div className="readout">
        <span>{level ? tip : "Volume is muted"}</span>
        <b>{history}</b>
      </div>
      {controls}
    </>
  ) : (
    <div className="welcome">
      <div className="lens">
        <Lens />
      </div>
      <h1>Play with your hands</h1>
      <p>
        Frame your face and both hands. Hold a sign on the left, then sweep your
        right index finger across the entire teal band.
      </p>
      <button className="primary" disabled={busy} onClick={start}>
        {busy ? "Connecting…" : "Enable camera"}
      </button>
      {controls}
      <small>On-device tracking · No recording</small>
    </div>
  );
}
