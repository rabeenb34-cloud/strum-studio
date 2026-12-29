import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  BookOpen,
  Camera,
  CameraOff,
  ChevronRight,
  ChevronLeft,
  Music2,
  Repeat2,
  SlidersHorizontal,
  X,
  Check,
  Plus,
  Trash2,
  LockKeyhole,
  Guitar as Icon,
} from "lucide-react";
import "@fontsource-variable/manrope";
import { catalog, roots, shape, title, fingers } from "./chords";
import { Diagram, Guitar } from "./Guitar";
import { Rhythm } from "./Rhythm";
import "./style.css";
function App() {
  const [key, select] = useState("G"),
    [variant, change] = useState(0);
  const [sequence, save] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem("sequence") || '["G","D","Em","C"]'),
  );
  const [position, move] = useState(0),
    [draft, edit] = useState<string[]>([]);
  const guide = useRef<HTMLDialogElement>(null),
    editor = useRef<HTMLDialogElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null),
    [busy, setBusy] = useState(false),
    [error, warn] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!stream) return;
    video.current!.srcObject = stream;
    const track = stream.getVideoTracks()[0];
    track.onended = () => {
      setStream(null);
      warn("Camera disconnected. Reconnect and try again.");
    };
    const stop = () => stream.getTracks().forEach((t) => t.stop());
    window.addEventListener("pagehide", stop);
    return () => {
      stop();
      window.removeEventListener("pagehide", stop);
    };
  }, [stream]);
  async function toggle() {
    if (stream) {
      setStream(null);
      return;
    }
    setBusy(true);
    warn("");
    try {
      setStream(
        await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: false,
        }),
      );
    } catch {
      warn(
        "Camera unavailable. Check device access and permissions on localhost or HTTPS.",
      );
    } finally {
      setBusy(false);
    }
  }
  function pick(k: string, i = sequence.indexOf(k)) {
    select(k);
    change(0);
    move(i);
  }
  const minor = key.endsWith("m"),
    notes = shape(key, variant);
  const next = (position + 1) % sequence.length;
  return (
    <>
      <header>
        <nav>
          <div className="brand">
            <AudioLines />
            Strum<span>Studio</span>
          </div>
          <button className="plain" onClick={() => guide.current!.showModal()}>
            <BookOpen />
            Quick guide
          </button>
          <button className="primary" disabled={busy} onClick={toggle}>
            {stream ? <CameraOff /> : <Camera />}
            {busy ? "Connecting…" : stream ? "Stop camera" : "Start camera"}
          </button>
        </nav>
      </header>
      <main>
        <aside className="panel">
          <h2>
            <Music2 />
            Chord library
          </h2>
          <div className="tabs">
            {["Major", "Minor"].map((label, i) => (
              <button
                key={label}
                aria-pressed={minor === !!i}
                onClick={() => pick(key[0] + (i ? "m" : ""))}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="keys">
            {roots
              .map((r) => r + (minor ? "m" : ""))
              .map((k) => (
                <button
                  key={k}
                  aria-pressed={k === key}
                  onClick={() => pick(k)}
                >
                  {k}
                </button>
              ))}
          </div>
          <hr />
          <div className="row">
            <strong>{title(key)}</strong>
            {catalog[key].length > 1 && (
              <button
                className="variant"
                onClick={() => change((variant + 1) % catalog[key].length)}
              >
                Shape {variant + 1}/{catalog[key].length}
                <Repeat2 />
              </button>
            )}
          </div>
          <Diagram notes={notes} />
          <div className="instructions">
            {notes
              .filter((n) => n.finger)
              .sort((a, b) => a.finger - b.finger)
              .map((n) => (
                <div className="line" key={n.i}>
                  <b>{n.finger}</b>
                  {fingers[n.finger]}
                  <span>
                    {n.string} · fret {n.fret}
                  </span>
                </div>
              ))}
          </div>
          <div className="legend">
            {[0, -1].map(
              (f) =>
                notes.some((n) => n.fret === f) && (
                  <div key={f}>
                    {f ? "× Mute" : "○ Open"} &nbsp;{" "}
                    {notes
                      .filter((n) => n.fret === f)
                      .map((n) => n.string)
                      .join(", ")}
                  </div>
                ),
            )}
          </div>
        </aside>
        <article>
          <section className="panel stage">
            <div className="row">
              <div>
                <small>REFERENCE CHORD</small>
                <h1>
                  {key[0]} <span>{minor ? "Minor" : "Major"}</span>
                </h1>
              </div>
              <div className="badge">
                <Icon />
                Standard tuning
              </div>
            </div>
            <Guitar notes={notes} />
            <div className="status">
              {stream ? <Camera /> : <CameraOff />}
              {stream
                ? "Local preview only · Tracking unavailable"
                : "Camera off"}
              <span> E A D G B e </span>
            </div>
            {stream && <video autoPlay muted playsInline ref={video} />}
            {error && (
              <div className="error" role="alert">
                {error}
                <button onClick={() => warn("")} aria-label="Dismiss">
                  <X />
                </button>
              </div>
            )}
          </section>
          <section className="panel progression">
            <div className="row">
              <h2>
                <Repeat2 />
                Chord progression
              </h2>
              <button
                className="plain"
                onClick={() => {
                  edit([...sequence]);
                  editor.current!.showModal();
                }}
              >
                <SlidersHorizontal />
                Edit
              </button>
            </div>
            <div className="steps">
              <button
                aria-label="Previous chord"
                onClick={() => {
                  const i = position < 1 ? sequence.length - 1 : position - 1;
                  pick(sequence[i], i);
                }}
              >
                <ChevronLeft />
              </button>
              {sequence.map((k, i) => (
                <button
                  key={i}
                  aria-pressed={position === i}
                  onClick={() => pick(k, i)}
                >
                  {k}
                  {next === i && sequence.length > 1 && <small>Next</small>}
                </button>
              ))}
              <button
                aria-label="Next chord"
                onClick={() => pick(sequence[next], next)}
              >
                <ChevronRight />
              </button>
            </div>
          </section>
        </article>
        <Rhythm />
        <footer>
          <LockKeyhole />
          Camera stays on this device
          <span>Phase 1 · Reference & rhythm practice</span>
        </footer>
      </main>
      <dialog ref={guide}>
        <div className="row">
          <h2>Quick guide</h2>
          <button aria-label="Close" onClick={() => guide.current!.close()}>
            <X />
          </button>
        </div>
        <p>
          Pick a chord. Read the diagram from low E on the left to high e on the
          right. On the guitar, low E is at the top. A repeated finger number
          means a barre across strings.
        </p>
        <p>
          Use the progression arrows to change references. Edit saves a loop of
          up to eight chords in this browser.
        </p>
        <p>
          Start the rhythm guide and follow ↓ down, ↑ up and – rest. Each column
          lasts half a beat. Mute the click for a visual guide.
        </p>
        <p>
          Start camera to check your framing. Keep both hands visible, with your
          fretting hand on the left of the mirrored preview. This version has no
          hand detection or guitar audio yet.
        </p>
      </dialog>
      <dialog ref={editor}>
        <div className="row">
          <h2>Edit progression</h2>
          <button aria-label="Cancel" onClick={() => editor.current!.close()}>
            <X />
          </button>
        </div>
        {draft.map((k, i) => (
          <div className="row field" key={i}>
            {i + 1}
            <select
              aria-label={"Chord " + (i + 1)}
              value={k}
              onChange={(e) =>
                edit(draft.map((v, j) => (i === j ? e.target.value : v)))
              }
            >
              {Object.keys(catalog).map((c) => (
                <option key={c} value={c}>
                  {title(c)}
                </option>
              ))}
            </select>
            <button
              aria-label="Remove chord"
              disabled={draft.length === 1}
              onClick={() => edit(draft.filter((_, j) => j !== i))}
            >
              <Trash2 />
            </button>
          </div>
        ))}
        <div className="row">
          <button
            disabled={draft.length >= 8}
            onClick={() => edit([...draft, key])}
          >
            <Plus />
            Add chord
          </button>
          <button
            className="primary"
            onClick={() => {
              save(draft);
              localStorage.setItem("sequence", JSON.stringify(draft));
              pick(draft[0], 0);
              editor.current!.close();
            }}
          >
            <Check />
            Save loop
          </button>
        </div>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
