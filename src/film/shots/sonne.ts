/**
 * The sun reaches the roof. The bench stands with its back to it, so everybody watches what the
 * light does: first the tops of the mountains, then the trees, then the roof, and in the end it
 * arrives at their own backs. Only one thing stays dark, and that is nineteen letters long.
 *
 * The picture exists twice, before and after, together with a map that says when the light gets to
 * each pixel. While the sun rises there is nothing to do but compare.
 */

import { glyphBits } from '../../art/font';
import { C, PALETTE_U32, RAMP } from '../../art/palette';
import { drawActor, drawPlayer } from '../cast';
import type { Draw, Now, Size } from '../film';
import { bayer, fbm, hash2, layer, Pix, quantize, ridge, veilRect, type Ramp } from '../raster';
import { clamp01, fill, type G } from '../scenery';

const WORT = 'KALIBRIERUNGSANLAGE';
/** The sign in its own font, as a map of what keeps the light away. */
const SP = WORT.length * 4 - 1;
const SCHRIFT = (() => {
  const b = new Uint8Array(SP * 5);
  [...WORT].forEach((ch, i) => glyphBits(ch).forEach((on, k) => on && (b[Math.floor(k / 3) * SP + i * 4 + (k % 3)] = 1)));
  return b;
})();

/**
 * The sky on the other side of the sun, from the last blue hour until morning; top to horizon.
 * The pink belt sinks while the sun rises, and the blue below it is the shadow of the earth.
 */
const HIMMEL: Ramp[] = [
  [C.S1, C.S1, C.S2, C.S2, C.S3, C.S3, C.S4, C.S4, C.S5, C.S5],
  [C.S2, C.S2, C.S3, C.S4, C.S5, C.S6, C.SALMON, C.S5, C.S5, C.S4],
  [C.S3, C.S4, C.S5, C.S6, C.S7, C.SALMON, C.PEACH, C.SALMON, C.S6, C.S5],
  [C.S5, C.S6, C.S6, C.S7, C.S8, C.S9, C.PEACH, C.SALMON, C.S7, C.S6],
  [C.S6, C.S7, C.S7, C.S8, C.S9, C.S10, C.PEACH, C.PEACH, C.S8, C.S7],
  [C.S6, C.S7, C.S8, C.S8, C.S9, C.S10, C.WHITE, C.PEACH, C.S9, C.S7],
];
const WARM: Ramp = [C.S5, C.S6, C.S7, C.S8, C.PEACH, C.S9, C.PEACH];

/** When the light is where: 0 it is still night, 1 it has arrived at everybody's feet, and then it goes on to us. */
const DACH = 0.64;
const LEUTE = 0.82;
const ENDE = 1.22;

interface Plan {
  /** Far horizon, upper edge of the parapet, the floor behind it, and where the bench stands. */
  hz: number;
  bruestung: number;
  boden: number;
  bank: number;
  m: number;
}
const plan = ({ W, H, portrait, safe }: Size): Plan => {
  const hz = Math.round(portrait ? H * 0.26 : safe * 0.33);
  const bruestung = Math.round(portrait ? H * 0.52 : safe * 0.55);
  return { hz, bruestung, boden: bruestung + (portrait ? 11 : 9), bank: portrait ? Math.round(H * 0.9) : safe + 8, m: Math.round(W / 2) };
};

/** Everything that does not move: before the sun, after it, and the moment in between. */
class Bild {
  readonly nacht: Uint8Array;
  readonly tag: Uint8Array;
  readonly wann: Float32Array;
  constructor(
    readonly W: number,
    readonly H: number,
  ) {
    this.nacht = new Uint8Array(W * H).fill(C.S1);
    this.tag = new Uint8Array(W * H).fill(C.S1);
    this.wann = new Float32Array(W * H).fill(9);
  }
  set(x: number, y: number, nacht: number, tag: number, wann: number): void {
    if (x < 0 || y < 0 || x >= this.W || y >= this.H) return;
    const i = (y | 0) * this.W + (x | 0);
    this.nacht[i] = nacht;
    this.tag[i] = tag;
    this.wann[i] = wann;
  }
}

/** Height of the mountains above the horizon: folded noise, so that they get edges and faces. */
const gipfel = (x: number): number => {
  const falte = (sc: number, seed: number): number => 1 - Math.abs(ridge(x, sc, seed, 2) * 2 - 1) * 1.7;
  return Math.max(0, falte(0.017, 41) * 21 + falte(0.052, 62) * 7 + ridge(x, 0.2, 63, 2) * 3 - 4);
};

function berge(b: Bild, hz: number, unten: number): void {
  for (let x = 0; x < b.W; x++) {
    const h = gipfel(x);
    const a = Math.round(hz + 4 - h);
    for (let y = a; y < unten; y++) {
      const v = (y - a) / Math.max(12, h + 4);
      // Every face looks a little more to one side or the other. Those that look at the sun turn pink.
      const seite = clamp01(0.5 + (gipfel(x + 2 + v * 5) - gipfel(x - 2 + v * 5)) * 0.16 + (fbm(x * 0.12, y * 0.1, 42, 2) - 0.5) * 0.7);
      const tag = v < 1.05 && seite > 0.42 + v * 0.16 ? (bayer(x, y) < seite * 1.15 - 0.15 - v * 0.35 ? C.PEACH : C.SALMON) : quantize(0.7 - v * 0.1 - (1 - seite) * 0.1, RAMP.steel, x, y);
      b.set(x, y, quantize(0.52 + (seite - 0.5) * 0.22 - v * 0.05, RAMP.steelDark, x, y), tag, 0.01 + clamp01(v) * 0.11 + bayer(x, y) * 0.012);
    }
    const n = Math.round(hz + 6 - ridge(x + 90, 0.016, 43, 3) * 14);
    for (let y = n; y < unten; y++) {
      const v = (y - n) / 14;
      b.set(x, y, quantize((y === n ? 0.42 : 0.34) - v * 0.05, RAMP.steelDark, x, y), quantize(0.62 - v * 0.2 + (fbm(x * 0.2, y * 0.3, 64, 2) - 0.5) * 0.3, [C.G0, C.G1, C.S6, C.G2, C.S7], x, y), 0.1 + clamp01(v) * 0.08 + bayer(x, y) * 0.012);
    }
  }
}

/** One tree. Its tip gets the sun a little before the rest of it. */
function tanne(b: Bild, x: number, y: number, h: number, k: number, seed: number): void {
  const w = h * 0.46;
  const dunkel = [C.S3, C.S2, C.S2, C.S1][Math.min(3, Math.floor(k * 3 + hash2(seed, 1, 44)))];
  const hell = (hash2(seed, 2, 44) - 0.5) * 0.2;
  for (let j = 0; j < h; j++) {
    const v = j / h;
    const stufe = (v * 5) % 1;
    const hw = Math.max(0.5, w * 0.5 * v * (0.68 + 0.32 * stufe)) + (hash2(j, seed, 45) - 0.5);
    for (let dx = -Math.ceil(hw); dx <= hw; dx++) {
      const s = dx / Math.max(1, hw);
      // The sun is behind us: what we see of the trees is their good side.
      let l = 0.74 + hell - stufe * 0.2 - Math.max(0, s) * 0.4 - v * 0.34 + (hash2(x + dx, j, 46) - 0.5) * 0.14;
      if (v < 0.2) l += 0.16;
      const tag = quantize(l, k < 0.16 ? [C.G1, C.S6, C.G2, C.S7] : k < 0.4 ? [C.G0, C.G1, C.G1, C.G2, C.S7, C.MINT] : [C.VOID, C.G0, C.G1, C.G1, C.G2, C.G2, C.MINT], x + dx, y + j);
      b.set(x + dx, y - h + j, j < 2 && k > 0.35 ? C.S3 : dunkel, tag, 0.17 + k * 0.4 + v * 0.055 + bayer(x + dx, y + j) * 0.016);
    }
  }
}

function wald(b: Bild, y0: number, y1: number): void {
  let y = y0;
  let nebel = false;
  for (let reihe = 0; y < y1 + 8; reihe++) {
    const k = clamp01((y - y0) / (y1 - y0));
    const h = 5 + k * 9 + k * k * 17;
    const abstand = h * 0.42;
    for (let i = -1; i < b.W / abstand + 1; i++) {
      const x = Math.round((i + (reihe % 2) * 0.5 + (hash2(i, reihe, 47) - 0.5) * 0.7) * abstand);
      const boden = y + (ridge(x, 0.013, 48, 2) - 0.5) * (8 + k * 16);
      tanne(b, x, Math.round(boden), Math.round(h * (0.74 + hash2(i, reihe, 49) * 0.5)), k, reihe * 97 + i);
    }
    // Mist lies in the valley, and it is the first thing down there that turns light.
    if (!nebel && k > 0.2) {
      nebel = true;
      for (let my = Math.round(y0 + 1); my < y + 1; my++)
        for (let x = 0; x < b.W; x++) {
          const v = (my - y0) / (y - y0);
          const q = fbm(x * 0.008 + my * 0.02, my * 0.17, 50, 3) - 0.47 - Math.abs(v - 0.62) * 0.24;
          if (q > 0 && (q > 0.045 || bayer(x, my) < q * 22)) b.set(x, my, q > 0.07 ? C.S6 : C.S5, q > 0.09 ? C.WHITE : q > 0.045 ? C.PEACH : C.S9, 0.15 + v * 0.07 + bayer(x, my) * 0.02);
        }
    }
    y += h * 0.34 + 0.6;
  }
}

/** The far edge of the roof with the water tank on it. */
function kante(b: Bild, p: Plan, portrait: boolean): void {
  const { bruestung, boden, m } = p;
  const tx = m + Math.round(b.W * (portrait ? 0.35 : 0.33));
  const fuss = boden + 5;
  const oben = fuss - 47;
  const an = (y: number): number => DACH - 0.1 + ((y - oben) / 52) * 0.13;
  const box = (x: number, y: number, w: number, h: number, nacht: (v: number) => number, tag: (v: number) => number) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.set(x + i, y + j, nacht(i / w), tag(i / w), an(y + j) + bayer(x + i, y + j) * 0.012);
  };
  const rund = (v: number): number => Math.sin(Math.PI * (0.12 + v * 0.7));
  const mauer = () => {
    for (let y = bruestung; y < boden; y++)
      for (let x = 0; x < b.W; x++) {
        const kappe = y < bruestung + 3;
        const fuge = (y - bruestung) % 3 === 0 || (x + ((y - bruestung) % 6 < 3 ? 0 : 4)) % 8 === 0;
        b.set(
          x,
          y,
          kappe ? (y === bruestung ? C.S6 : C.S4) : fuge ? C.VOID : bayer(x, y) < 0.4 ? C.BR1 : C.BR0,
          kappe ? (y === bruestung ? C.WHITE : bayer(x, y) < 0.5 ? C.PEACH : C.S10) : fuge ? C.BR1 : quantize(0.62 + (hash2(Math.floor(x / 8), y, 51) - 0.5) * 0.3, [C.BR2, C.BR3, C.BR4, C.OCHRE], x, y),
          DACH + (y - bruestung) * 0.003 + bayer(x, y) * 0.02,
        );
      }
  };
  mauer();
  for (const dx of [-13, -4, 5, 12]) box(tx + dx, fuss - 13, 2, 13, () => C.VOID, () => C.BR2);
  box(tx - 17, fuss - 39, 35, 27, (v) => quantize(rund(v) * 0.42, [C.VOID, C.BR0, C.BR1, C.BR2], Math.round(v * 35), 1), (v) => (Math.floor(v * 35) % 5 === 0 ? C.BR2 : quantize(rund(v) * 0.86, [C.BR2, C.BR3, C.BR4, C.OCHRE, C.AMBER], Math.round(v * 35), 1)));
  for (const dy of [36, 27, 17]) box(tx - 18, fuss - dy, 37, 2, () => C.S1, (v) => (v < 0.6 ? C.S6 : C.S4));
  for (let j = 0; j < 8; j++) box(tx - 1 - j * 2.4, fuss - 47 + j, 3 + j * 4.8, 1, () => (j === 0 ? C.S4 : C.S2), (v) => (v < 0.55 ? (j < 2 ? C.WHITE : C.S9) : C.S7));
}

/** The roof in perspective: what the light leaves on it depends on the letters, so shade and sun are kept apart. */
function dach(b: Bild, p: Plan, schatten: Uint8Array, frei: number): void {
  const { hz, boden, bank, m } = p;
  for (let y = boden; y < b.H; y++) {
    const nah = (y - hz) / (bank - hz);
    const tief = 1 / nah;
    for (let x = 0; x < b.W; x++) {
      const u = (x - m) / nah;
      const naht = Math.abs((((u + 5000) % 58) + 58) % 58) < 0.8 / nah || Math.abs(((tief * 6.2) % 1) - 0.5) < 0.012 * tief;
      const reif = fbm(u * 0.022, tief * 6.4, 52, 3) - 0.56 - (y < frei ? 0.09 : 0);
      const korn = (fbm(u * 0.05, tief * 14, 53, 2) - 0.5) * 0.14 + (hash2(x, y, 54) - 0.5) * 0.04;
      const i = y * b.W + x;
      const w = DACH + 0.03 + (y < bank ? ((y - boden) / (bank - boden)) * 0.32 : 0.32 + ((y - bank) / 40) * 0.17) + bayer(x, y) * 0.016;
      const weiss = reif > 0 && bayer(x, y) < reif * 16;
      b.set(x, y, weiss ? (reif > 0.05 ? C.S6 : C.S5) : quantize(0.32 + korn - (naht ? 0.13 : 0), RAMP.steelDark, x, y), weiss ? (reif > 0.045 && bayer(x + 1, y + 2) < 0.6 ? C.WHITE : C.S10) : naht ? C.S6 : quantize(0.56 + korn * 1.3 + ((y - boden) / (b.H - boden)) * 0.06, WARM, x, y), w);
      schatten[i] = weiss ? C.S5 : quantize(0.42 + korn - (naht ? 0.14 : 0), [C.S2, C.S3, C.S4], x, y);
    }
  }
}

/** The bench, from behind. `vorn` is what those who sit on it lean against. */
function bank(p: Pix, m: number, y: number, vorn: boolean, hell: boolean): void {
  const holz = hell ? [C.BR3, C.BR4, C.OCHRE, C.AMBER] : [C.VOID, C.BR0, C.BR1, C.BR2];
  const latte = (top: number, h: number, seed: number) => p.each(m - 48, y - top, 96, h, (x, py) => (py === y - top ? holz[3] : py === y - top + h - 1 ? holz[0] : quantize(0.5 + (fbm(x * 0.05, py * 0.7, seed, 2) - 0.5) * 0.6, holz, x, py)));
  if (!vorn) {
    latte(15, 3, 55);
    for (const x of [m - 44, m + 40]) p.rect(x, y - 11, 4, 11, hell ? C.S4 : C.VOID);
    return;
  }
  for (const x of [m - 44, m + 40]) p.rect(x, y - 24, 4, 24, hell ? C.S3 : C.VOID).rect(x, y - 24, 1, 24, hell ? C.S6 : C.S1);
  latte(23, 3, 56);
  latte(17, 3, 57);
}

type Wer = 'brad' | 'r3mi' | 'vtgm' | 'zottl' | 'gun' | 'h1' | 'hatzz';
interface Platz {
  wer: Wer | 'du';
  x: number;
  /** On the bench. */
  sitzt?: boolean;
  nach: 'ne' | 'nw';
}

export function sonne(s: Size): Draw {
  const { W, H, portrait, safe } = s;
  const p = plan(s);
  const { hz, bruestung, boden, m } = p;
  const b = new Bild(W, H);
  const schatten = new Uint8Array(W * H);
  berge(b, hz, bruestung);
  wald(b, hz + 11, bruestung);
  kante(b, p, portrait);
  // The word on the floor. Its lower edge is where the heads of those on the bench end.
  const y1 = p.bank - (portrait ? 47 : 43);
  const s1 = Math.min(W - 14, 384) / (SP + 2);
  const hoch = Math.min(5 * s1 * 1.35, (y1 - boden) * 0.8);
  dach(b, p, schatten, y1 + 4);

  // The sky in five pictures; one dissolves into the next.
  const oben = hz + 5;
  const himmel = HIMMEL.map((ramp, i) => {
    const d = new Uint8Array(W * oben);
    for (let y = 0; y < oben; y++)
      for (let x = 0; x < W; x++) {
        const wolke = Math.max(0, fbm(x * 0.011, y * 0.07, 58, 4) - 0.5);
        const rand = hz - 24;
        const klar = y < rand ? 0.84 * Math.pow(y / rand, 1.15) : 0.84 + ((y - rand) / 24) * 0.14;
        const v = klar < 0.76 ? Math.min(0.76, klar + wolke * (i === 0 ? 0.5 : 1.5)) : klar;
        d[y * W + x] = i < 2 && wolke < 0.01 && y < oben * 0.55 && hash2(x, y, 59) < (i ? 0.0012 : 0.0034) ? (i ? C.S7 : C.S9) : quantize(v, ramp, x, y);
      }
    return d;
  });

  // Who watches. In a narrow picture they stand closer together.
  const e = portrait ? 0 : 1;
  const leute: Platz[] = [
    { wer: 'h1', x: m - 101 - 17 * e, nach: 'ne' },
    { wer: 'brad', x: m - 69 - 5 * e, nach: 'ne' },
    { wer: 'vtgm', x: m - 30, sitzt: true, nach: 'ne' },
    { wer: 'zottl', x: m - 4, sitzt: true, nach: 'ne' },
    { wer: 'gun', x: m + 25, sitzt: true, nach: 'nw' },
    { wer: 'r3mi', x: m + 59 + 3 * e, nach: 'nw' },
    { wer: 'du', x: m + 79 + 7 * e, nach: 'nw' },
    { wer: 'hatzz', x: m + 105 + 17 * e, nach: 'nw' },
  ];
  const r3mi = leute.find((q) => q.wer === 'r3mi')!.x;
  const sitz = [false, true].map((hell) => layer(W, H, (q) => bank(q, m, p.bank, false, hell)));
  const lehne = [false, true].map((hell) => layer(W, H, (q) => bank(q, m, p.bank, true, hell)));

  const flaeche = document.createElement('canvas');
  flaeche.width = W;
  flaeche.height = H;
  const fg = flaeche.getContext('2d')!;
  const img = fg.createImageData(W, H);
  const u32 = new Uint32Array(img.data.buffer);
  let stand = '';

  /** The picture while the light is at `L`; the shadow is `lang` times as long as it is going to be. */
  function male(L: number, lang: number): void {
    const key = `${Math.round(L * 400)}:${Math.round(lang * 60)}`;
    if (key === stand) return;
    stand = key;
    const { nacht, tag, wann } = b;
    // How far the sky has got. It is always a little ahead.
    const f = Math.min(HIMMEL.length - 1.001, Math.pow(L, 0.8) * (HIMMEL.length - 1));
    const a = himmel[Math.floor(f)];
    const z = himmel[Math.floor(f) + 1];
    const rest = f % 1;
    for (let i = 0; i < W * oben; i++) {
      const c = wann[i] < 9 ? licht(i, L) : (rest > bayer((i % W) + 2, Math.floor(i / W) + 5) ? z : a)[i];
      u32[i] = PALETTE_U32[c];
    }
    for (let i = W * oben; i < W * boden; i++) u32[i] = PALETTE_U32[licht(i, L)];
    const q1 = 1 / (y1 - hz);
    const q2 = 1 / (y1 - hoch * lang - hz);
    for (let y = boden; y < H; y++) {
      const reihe = ((1 / (y - hz) - q1) / (q2 - q1)) * 5;
      const gy = 4 - Math.floor(reihe);
      // Real shadows would lean much more at the edges. Nobody could read them any more.
      const k = (0.62 + (0.38 * (y1 - hz)) / (y - hz)) / s1;
      const wort = gy >= 0 && gy < 5;
      const geruest = reihe < 0 && reihe > -1.6;
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (L <= wann[i]) {
          u32[i] = PALETTE_U32[nacht[i]];
          continue;
        }
        const gx = Math.floor((x - m) * k + SP / 2);
        const dunkel = gx >= 0 && gx < SP && ((wort && SCHRIFT[gy * SP + gx] === 1) || (geruest && gx % 12 === 5 && bayer(x, y) < 0.7));
        u32[i] = PALETTE_U32[dunkel ? schatten[i] : L - wann[i] < 0.02 ? (bayer(x, y) < 0.5 ? C.AMBER : C.PEACH) : tag[i]];
      }
    }
    fg.putImageData(img, 0, 0);

    function licht(i: number, l: number): number {
      const d = l - wann[i];
      if (d <= 0) return nacht[i];
      // The edge of the light is golden, wherever it is at the moment.
      if (d < 0.02 && l < 1 && hash2(i % W, Math.floor(i / W), 60) < 0.72 - d * 20) return d < 0.009 ? C.PEACH : C.AMBER;
      return tag[i];
    }
  }

  // People, once in the dark and once in the sun. The line between the two runs straight across all of them.
  const gruppe = document.createElement('canvas');
  gruppe.width = W;
  gruppe.height = H;
  const pg = gruppe.getContext('2d')!;
  function alle(g: G, n: Now, hell: boolean): void {
    const stufe = hell ? 0 : -2;
    g.drawImage(sitz[hell ? 1 : 0], 0, 0);
    const einer = ({ wer, x, sitzt, nach }: Platz, i: number): void => {
      const y = p.bank - (sitzt ? 14 : 0);
      if (wer === 'du') return drawPlayer(g, x, y, 'N', 'idle', n.t * 2 + 1, hell ? 1.12 : 0.56);
      const schwebt = wer === 'h1' || wer === 'hatzz';
      const dreht = wer === 'r3mi' && n.beat === 4 && (n.still || (n.bt > 0.7 && n.bt < 3.4));
      const anim = dreht ? 'idle_sw' : `${wer === 'hatzz' && n.beat === 3 && !n.still && n.bt < 2.4 ? 'freude' : 'idle'}_${nach}`;
      drawActor(g, wer, anim, n.t + i * 0.37, x, y + (schwebt && !n.still ? Math.round(Math.sin(n.t * 1.9 + i) * 1.4) : 0), stufe);
    };
    leute.forEach((q, i) => q.sitzt && einer(q, i));
    g.drawImage(lehne[hell ? 1 : 0], 0, 0);
    leute.forEach((q, i) => !q.sitzt && einer(q, i));
  }

  // Whatever the sun touches gets a golden upper edge.
  const saum = document.createElement('canvas');
  saum.width = W;
  saum.height = H;
  const sg = saum.getContext('2d')!;
  function golden(g: G): void {
    sg.globalCompositeOperation = 'copy';
    sg.drawImage(gruppe, 0, 0);
    sg.globalCompositeOperation = 'destination-out';
    sg.drawImage(gruppe, 0, 1);
    sg.globalCompositeOperation = 'source-in';
    fill(sg, C.PEACH, 0, 0, W, H);
    g.drawImage(saum, 0, 0);
  }

  /** What somebody sees who has looked straight into it. */
  const nachbild = (g: G, x: number, y: number): void => {
    fill(g, C.VOID, x - 2, y - 1, 5, 3);
    fill(g, C.VOID, x - 1, y - 2, 3, 5);
    fill(g, C.AMBER, x - 1, y - 1, 3, 3);
    fill(g, C.WHITE, x, y, 1, 1);
    for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, -3], [-3, 3], [3, 3]]) fill(g, C.AMBER, x + dx, y + dy, 1, 1);
  };

  const vogel = (g: G, x: number, y: number, auf: boolean, c: number): void => {
    fill(g, c, x, y, 1, 1);
    for (const d of [-1, 1]) {
      fill(g, c, x + d, y + (auf ? -1 : 0), 1, 1);
      fill(g, c, x + d * 2, y + (auf ? -2 : 1), 1, 1);
    }
  };
  let flug = -1;

  return (g, n) => {
    // Whoever taps on does not have to wait for the sun: it catches up.
    const e = (beat: number, dur: number, delay = 0): number => (n.beat > beat + 1 ? 1 : Math.max(n.ease(beat, dur, delay), n.beat > beat ? clamp01(n.bt / 1.1) : 0));
    const L = 0.24 * e(0, 4.6, 0.7) + 0.36 * e(1, 4.4) + (ENDE - 0.6) * e(2, 6.6, 0.2);
    male(L, 1 + 0.75 * (1 - e(2, 4.4, 3)));
    // Close up twice: when it gets to them, and when one of them has to look after all.
    const zoom = n.beat === 2 ? 2 : n.beat === 4 ? 3 : 1;
    g.save();
    if (zoom > 1) {
      const breit = W / zoom;
      const von = m - 128;
      const bis = m + 134 - breit;
      const x = zoom === 3 ? r3mi - breit / 2 : bis <= von || n.still ? (von + bis) / 2 : von + (bis - von) * n.ease(2, 7.4, 0.5);
      const fuss = portrait ? H * 0.88 : safe - 8;
      g.imageSmoothingEnabled = false;
      g.scale(zoom, zoom);
      g.translate(-Math.round(x), -Math.round(p.bank - fuss / zoom));
    }
    g.drawImage(flaeche, 0, 0);

    // Somebody else is up as well.
    if (n.beat < 1) flug = -1;
    else if (flug < 0 && n.bt > 0.9) flug = n.t;
    if (!n.still && flug >= 0)
      for (let i = 0; i < 9; i++) {
        const t = n.t - flug - i * 0.13;
        if (t < 0 || t > 14) continue;
        const reihe = i % 2 ? (i + 1) / 2 : -i / 2;
        const x = W * 0.2 + t * W * 0.085 - Math.abs(reihe) * 8;
        const y = bruestung - (bruestung - hz) * 0.42 - Math.min(1, t / 5) * (hz * 0.95) + reihe * 4 + Math.sin(t * 1.4 + i) * 1.5;
        vogel(g, Math.round(x), Math.round(y), Math.floor(t * 7 + i) % 2 === 0, C.S1);
      }
    // Hoarfrost, for as long as it lasts.
    if (!n.still && L > DACH + 0.05)
      for (let i = 0; i < 34; i++) {
        const y = boden + 3 + Math.floor(hash2(i, 1, 61) * (H - boden - 6));
        const x = Math.floor(hash2(i, 2, 61) * W);
        if (b.wann[y * W + x] + 0.02 > L || Math.sin(n.t * (1.4 + hash2(i, 3, 61) * 2) + i * 2.1) < 0.86) continue;
        fill(g, C.WHITE, x, y, 1, 1);
        if (hash2(i, 4, 61) > 0.6) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) fill(g, C.PEACH, x + dx, y + dy, 1, 1);
      }

    // The light comes down on them like a very slow blanket.
    const k = clamp01((L - LEUTE) / (1 - LEUTE));
    const linie = Math.round(p.bank - 64 + 70 * k);
    pg.setTransform(1, 0, 0, 1, 0, 0);
    pg.globalCompositeOperation = 'source-over';
    pg.clearRect(0, 0, W, H);
    if (k < 1) alle(pg, n, false);
    if (k > 0) {
      pg.save();
      pg.beginPath();
      pg.rect(0, 0, W, k >= 1 ? H : linie);
      pg.clip();
      pg.clearRect(0, 0, W, H);
      alle(pg, n, true);
      golden(pg);
      pg.restore();
      if (k < 1) {
        pg.globalCompositeOperation = 'source-atop';
        fill(pg, C.PEACH, 0, linie - 2, W, 2);
        veilRect(pg, 0, linie - 6, W, 4, C.AMBER, 0.6);
        veilRect(pg, 0, linie - 12, W, 6, C.AMBER, 0.25);
        pg.globalCompositeOperation = 'source-over';
      }
    }
    // Feet need a floor.
    for (const q of leute) if (!q.sitzt) fill(g, L > 1 ? C.S4 : C.S1, q.x - 8, p.bank - 1, 17, 2);
    g.drawImage(gruppe, 0, 0);
    if (n.beat === 4 && (n.still || n.bt > 1.4)) {
      // Three small suns, wherever he looks.
      const t = n.still ? 0.4 : n.bt - 1.4;
      for (let i = 0; i < 3; i++) {
        const a = t * 2.6 + (i * Math.PI * 2) / 3;
        if (!n.still && t > 3.6 && Math.sin(n.t * 9 + i) > 0.2) continue;
        nachbild(g, r3mi + Math.round(Math.cos(a) * 13), p.bank - 31 + Math.round(Math.sin(a) * 4));
      }
    }
    g.restore();
  };
}
