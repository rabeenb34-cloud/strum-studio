export const strings = ["Low E", "A", "D", "G", "B", "High e"];
export const fingers = ["", "Index", "Middle", "Ring", "Pinky"];
export const roots = "ABCDEFG".split("");
export const catalog: Record<string, string[]> = {
  A: ["x02220 001230", "x02220 002130"],
  B: ["x24442 012341"],
  C: ["x32010 032010"],
  D: ["xx0232 000132"],
  E: ["022100 023100"],
  F: ["133211 134211", "xx3211 003211"],
  G: ["320003 210003", "320033 210034", "320003 320004"],
  Am: ["x02210 002310"],
  Bm: ["x24432 013421"],
  Cm: ["x35543 013421"],
  Dm: ["xx0231 000231"],
  Em: ["022000 023000", "022000 012000"],
  Fm: ["133111 134111"],
  Gm: ["355333 134111"],
};
export function shape(key: string, variant = 0) {
  const [notes, ids] = catalog[key][variant].split(" ");
  return [...notes].map((n, i) => ({
    fret: n === "x" ? -1 : Number(n),
    finger: Number(ids[i]),
    string: strings[i],
    i,
  }));
}
export type Shape = ReturnType<typeof shape>;
export const title = (key: string) =>
  key[0] + (key.endsWith("m") ? " Minor" : " Major");
