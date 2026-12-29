export type Point = { x: number; y: number; z: number };
// Bits from index to pinky. The thumb is free.
export const signs: Record<string, number> = {
  G: 1,
  C: 3,
  D: 7,
  E: 15,
  Am: 9,
  Em: 8,
  A: 12,
  B: 2,
  F: 6,
  Bm: 4,
  Cm: 5,
  Dm: 10,
  Fm: 11,
  Gm: 13,
};
export const names = ["Index", "Middle", "Ring", "Pinky"];
export function decode(p: Point[]) {
  if (
    p.length !== 21 ||
    p.some((q) => q.x < 0.01 || q.x > 0.99 || q.y < 0.01 || q.y > 0.99)
  )
    return "";
  let mask = 0;
  for (let i = 0; i < 4; i++) {
    const [a, b, , d] = p.slice(5 + i * 4, 9 + i * 4);
    const dist = (q: Point, r: Point) => Math.hypot(q.x - r.x, q.y - r.y);
    const gain = (dist(d, p[0]) - dist(b, p[0])) / dist(a, b);
    if (gain > 0.36 && d.y < b.y) mask |= 1 << i;
    else if (!(gain < 0.12)) return "";
  }
  return Object.keys(signs).find((k) => signs[k] === mask) || "";
}
export class Player {
  candidate = "";
  since = 0;
  last = -Infinity;
  side = 0;
  armed = 0;
  hit = -Infinity;
  frame(key: string, y: number | undefined, t: number) {
    if (t - this.last > 250) {
      this.side = 0;
      this.candidate = "";
    }
    this.last = t;
    if (this.candidate !== key) {
      this.candidate = key;
      this.since = t;
      this.side = 0;
    }
    const chord = t - this.since >= 180 ? key : "";
    let dir = "";
    if (y === undefined || !chord) this.side = 0;
    else {
      const side = y < 0.55 ? -1 : y > 0.65 ? 1 : 0;
      if (side) {
        if (this.side === -side && t - this.armed < 340 && t - this.hit > 105) {
          dir = side === 1 ? "↓" : "↑";
          this.hit = t;
        }
        this.side = side;
        this.armed = t;
      }
    }
    return { chord, dir };
  }
}
