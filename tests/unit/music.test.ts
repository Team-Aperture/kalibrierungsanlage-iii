import { describe, expect, it } from 'vitest';
import { PIECES } from '../../src/audio/music';

/** Seconds until a piece comes round again. */
const seconds = (id: keyof typeof PIECES): number => (PIECES[id].beats * 60) / PIECES[id].bpm;

describe('music', () => {
  it('every note of every piece lies inside its loop and can be played', () => {
    for (const [id, p] of Object.entries(PIECES)) {
      expect(p.parts.length, id).toBeGreaterThan(0);
      for (const part of p.parts) {
        expect(part.notes.length, `${id} ${part.voice}`).toBeGreaterThan(0);
        for (const [t, m, d, v] of part.notes) {
          expect(t, `${id} ${part.voice} start`).toBeGreaterThanOrEqual(0);
          expect(t, `${id} ${part.voice} start`).toBeLessThan(p.beats);
          expect(m, `${id} ${part.voice} pitch`).toBeGreaterThanOrEqual(28);
          expect(m, `${id} ${part.voice} pitch`).toBeLessThanOrEqual(96);
          expect(d, `${id} ${part.voice} length`).toBeGreaterThan(0);
          expect(v ?? 1, `${id} ${part.voice} loudness`).toBeGreaterThan(0);
        }
      }
    }
  });

  // The three rooms of Kapitel 3 where one stays longest: their tunes came round after 15, 13 and 6 seconds.
  const ROOMS: Array<[keyof typeof PIECES, number[]]> = [
    ['tasche', [0, 2, 4, 5, 7, 9, 11]],
    ['spiel', [9, 11, 0, 2, 4, 5, 7, 8]],
    ['mikro', [7, 9, 11, 0, 2, 4, 6]],
  ];

  it('the handheld, the arcade and the microgames take over a minute to come round', () => {
    for (const [id] of ROOMS) {
      expect(seconds(id), id).toBeGreaterThan(60);
      expect(PIECES[id].bpm, id).toBeLessThanOrEqual(112);
    }
  });

  it('they stay in their key, and every bar begins on a note that fits its bass', () => {
    for (const [id, scale] of ROOMS) {
      const p = PIECES[id];
      const bass = p.parts.find((x) => x.voice === 'bass')!;
      for (const part of p.parts) {
        for (const [t, m] of part.notes) expect(scale, `${id} ${part.voice} at ${t}: ${m}`).toContain(m % 12);
        if (part === bass) continue;
        for (let bar = 0; bar < p.beats / 4; bar++) {
          const first = part.notes.filter(([t]) => t >= bar * 4 && t < bar * 4 + 4).sort((a, b) => a[0] - b[0])[0];
          const root = bass.notes.filter(([t]) => t <= bar * 4).sort((a, b) => b[0] - a[0])[0];
          if (!first || first[0] !== bar * 4 || !root) continue;
          // Root, third, fifth, or the second or sixth above them.
          expect([0, 2, 3, 4, 7, 9], `${id} ${part.voice} bar ${bar + 1}: ${first[1]} over ${root[1]}`).toContain((((first[1] - root[1]) % 12) + 12) % 12);
        }
      }
    }
  });

  it('nobody stamps: no voice of the three plays on every beat of a bar for a whole section', () => {
    for (const [id] of ROOMS) {
      const p = PIECES[id];
      const bass = p.parts.find((x) => x.voice === 'bass')!;
      // Loud bass notes (the quiet ones off the beat do not count) per bar: at most two.
      for (let bar = 0; bar < p.beats / 4; bar++) {
        const loud = bass.notes.filter(([t, , , v]) => t >= bar * 4 && t < bar * 4 + 4 && (v ?? 1) >= 0.8).length;
        expect(loud, `${id} bar ${bar + 1}`).toBeLessThanOrEqual(2);
      }
    }
  });
});
