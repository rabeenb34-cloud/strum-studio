import test from "node:test";
import assert from "node:assert/strict";
import { Player, decode, signs } from "../src/engine";
test("14 unique poses and a closed fist", () => {
  for (const [key, mask] of Object.entries({ ...signs, "": 0 })) {
    const hand = Array.from({ length: 21 }, () => ({ x: 0.3, y: 0.85, z: 0 }));
    for (let i = 0; i < 4; i++) {
      hand[5 + i * 4].y = 0.65;
      hand[6 + i * 4].y = 0.5;
      hand[8 + i * 4].y = mask & (1 << i) ? 0.28 : 0.6;
    }
    assert.equal(decode(hand), key);
  }
});
test("hold, debounce, up, switch, tracking gap and exit", () => {
  const p = new Player();
  const events = [
    "G",
    "G",
    "G",
    "G",
    "G",
    "G",
    "C",
    "C",
    "C",
    "C",
    "C",
    "C",
    "C",
    "C",
  ].map(
    (k, i) =>
      p.frame(
        k,
        [
          0.4,
          0.7,
          0.4,
          0.7,
          0.71,
          0.4,
          0.7,
          0.4,
          0.7,
          0.4,
          0.7,
          undefined,
          0.45,
          0.7,
        ][i],
        100 * i + (i >= 10 ? 400 : 0),
      ).dir,
  );
  assert.deepEqual(events, [
    "",
    "",
    "",
    "↓",
    "",
    "↑",
    "",
    "",
    "",
    "↑",
    "",
    "",
    "",
    "↓",
  ]);
});
