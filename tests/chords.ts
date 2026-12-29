import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, shape, roots } from "../src/chords";
for (const root of roots)
  for (const suffix of ["", "m"]) {
    const key = root + suffix;
    test(key + " contains exactly its triad in every shape", () => {
      const tonic = [9, 11, 0, 2, 4, 5, 7][roots.indexOf(root)];
      const expected = new Set(
        [0, suffix ? 3 : 4, 7].map((n) => (n + tonic) % 12),
      );
      assert.ok(catalog[key].length);
      catalog[key].forEach((_, index) => {
        const notes = shape(key, index);
        assert.equal(notes.length, 6);
        const pitches = new Set<number>();
        for (const { fret, finger, i } of notes) {
          assert.ok(fret >= -1 && fret <= 5);
          assert.ok(finger >= 0 && finger <= 4);
          assert.equal(fret > 0, finger > 0);
          if (fret >= 0) pitches.add(([4, 9, 2, 7, 11, 4][i] + fret) % 12);
        }
        assert.deepEqual(pitches, expected);
      });
    });
  }
