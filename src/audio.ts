import { shape } from "./chords";
let ctx: AudioContext, previous: GainNode | undefined;
const buffers = new Map<number, AudioBuffer>();
export function enable() {
  ctx ??= new AudioContext({ latencyHint: "interactive" });
  void ctx.resume();
}
function pluck(midi: number) {
  if (buffers.has(midi)) return buffers.get(midi)!;
  const rate = ctx.sampleRate,
    b = ctx.createBuffer(1, rate * 2, rate),
    a = b.getChannelData(0);
  const n = Math.round(rate / (440 * 2 ** ((midi - 69) / 12)) - 0.5);
  for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
  for (let i = n; i < a.length; i++)
    a[i] = 0.497 * (a[i - n] + (i === n ? a[n - 1] : a[i - n - 1]));
  buffers.set(midi, b);
  return b;
}
export function strum(key: string, dir: string) {
  const t = ctx.currentTime;
  previous?.gain.setTargetAtTime(0, t, 0.022);
  previous = ctx.createGain();
  previous.gain.value = 0.34;
  previous.connect(ctx.destination);
  const notes = shape(key).filter((n) => n.fret >= 0);
  if (dir === "↑") notes.reverse();
  notes.forEach(({ i, fret }, j) => {
    const s = ctx.createBufferSource();
    s.buffer = pluck([40, 45, 50, 55, 59, 64][i] + fret);
    s.connect(previous!);
    s.start(t + j * (dir === "↓" ? 0.014 : 0.01));
  });
}
