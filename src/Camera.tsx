import { useEffect, useRef, useState } from "react";
import { Camera as Lens } from "lucide-react";
import { decode, Player, type Point } from "./engine";
import { strum } from "./audio";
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
  useEffect(() => {
    if (!stream) return;
    const v = video.current!,
      c = canvas.current!,
      g = c.getContext("2d")!;
    v.srcObject = stream;
    status("Loading local hand tracker…");
    set("");
    log("");
    const urls: string[] = [];
    function url(id: string, type = "text/javascript") {
      const s = URL.createObjectURL(new Blob([bytes(id)], { type }));
      urls.push(s);
      return s;
    }
    const w = new Worker(url("worker")),
      player = new Player();
    let stopped = false,
      request = 0;
    function fail(e: unknown) {
      console.error(e);
      status("Tracking failed · Try current Chrome or Edge");
      stopped = true;
      set("");
    }
    w.onerror = fail;
    w.postMessage({
      model: bytes("model"),
      js: url("js"),
      wasm: url("wasm", "application/wasm"),
    });
    function next() {
      if (stopped) return;
      request = v.requestVideoFrameCallback(async (t) => {
        try {
          const frame = await createImageBitmap(v);
          if (stopped) {
            frame.close();
            return;
          }
          w.postMessage({ frame, t }, [frame]);
        } catch (e) {
          if (!stopped) fail(e);
        }
      });
    }
    w.onmessage = ({ data }) => {
      if (data.error) return fail(data.error);
      if (data.ready) {
        status("Show both hands");
        next();
        return;
      }
      const W = (c.width = v.videoWidth),
        H = (c.height = v.videoHeight);
      const hands: Point[][] = data.hands;
      const left = hands.filter((p) => p[9].x > 0.51),
        right = hands.filter((p) => p[9].x < 0.49);
      const l = left.length === 1 ? left[0] : null,
        r = right.length === 1 ? right[0] : null;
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
      const valid = performance.now() - data.t < 300 && !document.hidden;
      const result = player.frame(
        valid && l ? decode(l) : "",
        valid && r && r[8].x < 0.47 && r[8].x > 0.03 ? r[8].y : undefined,
        data.t,
      );
      set(result.chord);
      status(
        (l ? "Left ✓" : "Show left") +
          "   ·   " +
          (r ? "Right ✓" : "Show right"),
      );
      if (result.dir) {
        strum(result.chord, result.dir);
        log((old) =>
          (old + " " + result.chord + result.dir)
            .split(" ")
            .slice(-5)
            .join(" "),
        );
      }
      next();
    };
    return () => {
      stopped = true;
      v.cancelVideoFrameCallback(request);
      w.terminate();
      urls.forEach((s) => URL.revokeObjectURL(s));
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
        <span>Left · Sign</span>
        <b>{history}</b>
        <span>Right · Strum ↕</span>
      </div>
    </>
  ) : (
    <div className="welcome">
      <div className="lens">
        <Lens />
      </div>
      <h1>Play with your hands</h1>
      <p>
        Frame your face and both hands. Hold a sign on the left, then sweep your
        right index finger across the teal line.
      </p>
      <button className="primary" disabled={busy} onClick={start}>
        {busy ? "Connecting…" : "Enable camera"}
      </button>
      <small>On-device tracking · No recording</small>
    </div>
  );
}
