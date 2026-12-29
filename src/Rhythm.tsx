import { useEffect, useState, useRef } from "react";
import {
  ArrowDown,
  ArrowUp,
  Play,
  Square,
  Minus,
  Plus,
  Volume2,
  VolumeX,
  AudioLines,
} from "lucide-react";
const patterns = {
  "Island strum": "D-DU-UDU",
  "Four down": "D-D-D-D-",
  "Folk strum": "D-DUD-DU",
  Alternating: "DUDUDUDU",
};
export function Rhythm() {
  const [tempo, bpm] = useState(90),
    [beat, tick] = useState(-1),
    [running, start] = useState(false),
    [sound, mute] = useState(true);
  const [pattern, choose] = useState("Island strum" as keyof typeof patterns);
  const ctx = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!running) {
      tick(-1);
      return;
    }
    let i = 0;
    const play = () => {
      tick(i);
      const a = ctx.current;
      if (a && sound && i % 2 === 0) {
        const o = a.createOscillator(),
          g = a.createGain();
        o.frequency.value = i ? 850 : 1200;
        g.gain.setValueAtTime(0.16, a.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.045);
        o.connect(g).connect(a.destination);
        o.start();
        o.stop(a.currentTime + 0.05);
      }
      i = (i + 1) % 8;
    };
    play();
    const id = setInterval(play, 30000 / tempo);
    return () => clearInterval(id);
  }, [tempo, running, sound]);
  return (
    <section className="panel rhythm">
      <div>
        <h2>
          <AudioLines /> Rhythm guide
        </h2>
        <select
          aria-label="Strumming pattern"
          value={pattern}
          onChange={(e) => choose(e.target.value as keyof typeof patterns)}
        >
          {Object.keys(patterns).map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>
      <div className="beats">
        {[...patterns[pattern]].map((p, i) => (
          <div key={i} className={beat === i ? "now" : ""}>
            <small>{i % 2 ? "&" : 1 + i / 2}</small>
            <div aria-label={p === "-" ? "Rest" : p === "D" ? "Down" : "Up"}>
              {p === "-" ? "–" : p === "D" ? <ArrowDown /> : <ArrowUp />}
            </div>
          </div>
        ))}
      </div>
      <div className="tempo">
        <div className="row">
          <button
            aria-label="Slower"
            onClick={() => bpm(Math.max(40, tempo - 5))}
          >
            <Minus />
          </button>
          <strong>
            {tempo} <small>BPM</small>
          </strong>
          <button
            aria-label="Faster"
            onClick={() => bpm(Math.min(200, tempo + 5))}
          >
            <Plus />
          </button>
        </div>
        <div className="row">
          <button
            aria-label="Metronome sound"
            aria-pressed={sound}
            onClick={() => mute(!sound)}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="primary"
            onClick={() => {
              if (!running) {
                ctx.current ??= new AudioContext();
                void ctx.current.resume();
              }
              start(!running);
            }}
          >
            {running ? <Square /> : <Play />}
            {running ? "Stop" : "Start"} guide
          </button>
        </div>
      </div>
    </section>
  );
}
