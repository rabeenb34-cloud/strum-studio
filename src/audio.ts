import { shape } from "./chords";
let ctx: AudioContext, previous: GainNode | undefined, master: GainNode;
let volume = 0.75;
const buffers = new Map<number, AudioBuffer>();
export function setVolume(value: number) {
  volume = value;
  if (master) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.012);
}
export function enable() {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    master = ctx.createGain();
    master.gain.value = volume;
    const body = ctx.createBiquadFilter();
    body.type = "peaking";
    body.frequency.value = 180;
    body.Q.value = 0.9;
    body.gain.value = 3;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.ratio.value = 5;
    compressor.attack.value = 0.002;
    compressor.release.value = 0.14;
    body.connect(compressor).connect(master).connect(ctx.destination);
    output = body;
  }
  return ctx.resume();
}
let output: BiquadFilterNode;
export function soundReady() {
  return ctx?.state === "running";
}
function pluck(midi: number) {
  if (buffers.has(midi)) return buffers.get(midi)!;
  const rate = ctx.sampleRate,
    b = ctx.createBuffer(1, rate * 3, rate),
    a = b.getChannelData(0);
  const period = rate / (440 * 2 ** ((midi - 69) / 12)),
    n = Math.floor(period),
    fraction = period - n;
  // Seed a plucked string with a triangular displacement and a short pick transient.
  const pick = 0.19;
  for (let i = 0; i < n; i++) {
    const x = i / n;
    a[i] =
      0.62 * (2 * Math.min(x / pick, (1 - x) / (1 - pick)) - 1) +
      0.24 * (Math.random() - 0.5);
  }
  const loss = Math.exp((-4.2 * period) / (rate * 3));
  for (let i = n; i < a.length; i++) {
    const j = i - n;
    a[i] = loss * ((1 - fraction) * a[j] + fraction * a[j ? j - 1 : n - 1]);
  }
  buffers.set(midi, b);
  return b;
}
export function strum(key: string, dir: string) {
  const notes = shape(key).filter((n) => n.fret >= 0);
  if (dir === "↑") notes.reverse();
  const samples = notes.map(({ i, fret }) =>
    pluck([40, 45, 50, 55, 59, 64][i] + fret),
  );
  const t = ctx.currentTime + 0.004;
  previous?.gain.cancelScheduledValues(t);
  previous?.gain.setTargetAtTime(0, t, 0.018);
  const bus = (previous = ctx.createGain());
  bus.gain.value = dir === "↓" ? 0.26 : 0.22;
  bus.gain.setTargetAtTime(0, t + 2, 0.18);
  bus.connect(output);
  samples.forEach((buffer, j) => {
    const s = ctx.createBufferSource();
    s.buffer = buffer;
    s.connect(bus);
    s.start(t + j * (dir === "↓" ? 0.014 : 0.01));
    if (j === samples.length - 1) s.onended = () => bus.disconnect();
  });
}
