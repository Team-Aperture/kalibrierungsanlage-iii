/**
 * Through the enlarger into the tiny print, and into the tiny print in that one, six times. There
 * is no cut and no trick: every picture really hangs in the one before it, as nine by six dots.
 * After six rounds the enlarger arrives at the photo it started with.
 */

import { alt, ganz, HAENGT, MH, MW, mini, punkte } from '../../art/fotos';
import { FH, FW } from '../../art/fotos/hilfe';
import { C, PALETTE_U32 } from '../../art/palette';
import type { Bild } from '../../game/puzzles/k4/leine';
import type { Draw, Size } from '../film';
import { bayer, fbm, layer, quantize } from '../raster';
import { clamp01, fill } from '../scenery';

/** Each one hangs in the one before it, and the first one hangs in the last. */
export const RUNDE_FOTOS: Bild[] = ['kammer', 'halle', 'fundbuero', 'regie', 'haltestelle', 'sektor'];
/** How much larger a print gets when it fills the picture. */
const S = FW / MW;
/** The white border of a print, in its own dots: exactly one dot of the picture it hangs in. */
const RAND = Math.round(S);
const STUFEN = [9, 18, 36, 72, 144];

/** What lies around the very first photo: a white border and a dark table in red light. */
const TX = 128;
const TY = 128;
const TW = FW + TX * 2;
const TH = FH + TY * 2;
function tisch(): Uint8Array {
  const a = new Uint8Array(TW * TH);
  for (let y = 0; y < TH; y++)
    for (let x = 0; x < TW; x++) {
      const px = x - TX;
      const py = y - TY;
      const d = Math.max(-px, px - FW + 1, -py, py - FH + 1);
      a[y * TW + x] =
        d <= 0 ? C.VOID
        : d <= RAND ? (d === RAND ? C.S10 : C.WHITE)
        : d <= RAND + 2 ? C.VOID
        : quantize(0.44 - d * 0.0035 + (fbm(x * 0.012, y * 0.16, 451, 3) - 0.5) * 0.3, [C.VOID, C.VOID, C.BR0, C.RED_D, C.RED_D], x, y);
    }
  return a;
}

interface Station {
  bild: Bild;
  voll: Uint8Array;
  stufen: Uint8Array[];
}

export function rundherum(s: Size): Draw {
  const { W, H, portrait } = s;
  const stationen: Station[] = RUNDE_FOTOS.map((b) => {
    const voll = ganz(b).slice();
    // The oldest one has spent years in a satchel.
    if (b === 'kammer') alt().forEach((c, i) => c >= 0 && (voll[i] = c));
    return { bild: b, voll, stufen: [mini(b), ...STUFEN.slice(1).map((n) => punkte(b, n))] };
  });
  const rot = tisch();
  // At rest every dot of a photo is one or two dots of the picture, never one and a half.
  const k = !portrait && s.safe >= 188 ? 2 : 1;
  // (The photo of the Wartungssektor carries two lines of text at its lower edge: it sits high enough for the caption.)
  const oben: Record<Bild, number> = { kammer: 4, halle: 1, fundbuero: 11, regie: 9, haltestelle: 17, sektor: 27 };
  const ruhe = (b: Bild): [number, number] => [(FW - W / k) / 2, k === 2 ? oben[b] : (FH - s.safe) / 2];

  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const og = out.getContext('2d')!;
  const im = og.createImageData(W, H);
  const u = new Uint32Array(im.data.buffer);
  // For every column and every line: is it left of the photo, on it, or on the tiny print, and which dot is it?
  const col = { zone: new Uint8Array(W), a: new Int32Array(W), n0: new Int32Array(W), n1: new Int32Array(W) };
  const row = { zone: new Uint8Array(H), a: new Int32Array(H), n0: new Int32Array(H), n1: new Int32Array(H) };

  /** One picture of the way: 2.4 is a little less than half way from the third photo to the fourth. */
  function male(pos: number): { x: number; y: number; s: number } {
    const i = Math.floor(pos + 1e-6);
    const f = Math.max(0, pos - i);
    const n = stationen.length;
    const hier = stationen[i % n];
    const kind = stationen[(i + 1) % n];
    const eltern = i > 0 ? stationen[(i - 1 + n) % n] : null;
    const h = HAENGT[hier.bild];
    const hp = eltern ? HAENGT[eltern.bild] : null;
    const [ox, oy] = ruhe(hier.bild);
    const [kx, ky] = ruhe(kind.bild);
    // The one point that does not move while everything around it grows.
    const px = (h.x + (kx - ox) / S) / (1 - 1 / S);
    const py = (h.y + (ky - oy) / S) / (1 - 1 / S);
    const z = S ** f;
    const x0 = px + (ox - px) / z;
    const y0 = py + (oy - py) / z;
    const sc = k * z;
    // How finely the tiny print can be seen by now.
    const l = Math.max(0, Math.log2((FW * sc) / S / 9));
    const l0 = Math.min(5, Math.floor(l));
    const l1 = Math.min(5, l0 + 1);
    const fein = l - l0;
    const breite = (q: number) => (q >= 5 ? FW : STUFEN[q]);
    const hoch = (q: number) => (q >= 5 ? FH : Math.round((STUFEN[q] * FH) / FW));
    const feld = (q: number) => (q >= 5 ? kind.voll : kind.stufen[q]);
    const achse = (o: typeof col, len: number, start: number, voll: number, at: number, klein: number, w0: number, w1: number, dort: number, grenze: number) => {
      for (let c = 0; c < len; c++) {
        const v = start + (c + 0.5) / sc;
        if (v < 0 || v >= voll) {
          o.zone[c] = 0;
          o.a[c] = hp ? Math.max(0, Math.min(voll - 1, Math.floor(dort + v / S))) : Math.max(0, Math.min(grenze - 1, Math.floor(v) + TX));
          continue;
        }
        o.a[c] = Math.floor(v);
        const q = (v - at) / klein;
        o.zone[c] = q >= 0 && q < 1 ? 2 : 1;
        if (o.zone[c] === 2) {
          o.n0[c] = Math.floor(q * w0);
          o.n1[c] = Math.floor(q * w1);
        }
      }
    };
    achse(col, W, x0, FW, h.x, MW, breite(l0), breite(l1), hp?.x ?? 0, TW);
    achse(row, H, y0, FH, h.y, MH, hoch(l0), hoch(l1), hp?.y ?? 0, TH);
    const f0 = feld(l0);
    const f1 = feld(l1);
    const b0 = breite(l0);
    const b1 = breite(l1);
    for (let y = 0, o = 0; y < H; y++) {
      const zy = row.zone[y];
      for (let x = 0; x < W; x++, o++) {
        const zx = col.zone[x];
        let c: number;
        if (zx === 2 && zy === 2) c = bayer(x, y) < fein ? f1[row.n1[y] * b1 + col.n1[x]] : f0[row.n0[y] * b0 + col.n0[x]];
        else if (zx && zy) c = hier.voll[row.a[y] * FW + col.a[x]];
        else if (eltern && hp) {
          // Outside: what surrounds this print in the photo it hangs in.
          const xa = zx ? Math.floor(hp.x + col.a[x] / S) : col.a[x];
          const ya = zy ? Math.floor(hp.y + row.a[y] / S) : row.a[y];
          c = eltern.voll[Math.min(FH - 1, ya) * FW + Math.min(FW - 1, xa)];
        } else c = rot[(zy ? row.a[y] + TY : row.a[y]) * TW + (zx ? col.a[x] + TX : col.a[x])];
        u[o] = PALETTE_U32[c];
      }
    }
    og.putImageData(im, 0, 0);
    return { x: (h.x - x0) * sc, y: (h.y - y0) * sc, s: sc };
  }

  // The enlarger's counter. It is a very honest machine.
  const zaehler = Array.from({ length: 7 }, (_, i) => `${Math.round(S ** i).toString().replace(/\B(?=(\d{3})+$)/g, '.')}-FACH`);
  const schild = (t: string) => layer(t.length * 4 + 43, 9, (p) => p.rect(0, 0, p.w, 9, C.VOID).text('GRÖSSER', 4, 2, C.S9).text(t, 38, 2, C.AMBER));
  const schilder = zaehler.map(schild);
  const rand = layer(W, H, (p) =>
    p.each(0, 0, W, H, (x, y) => {
      const d = Math.hypot((x - W / 2) / (W * 0.6), (y - H * 0.46) / (H * 0.7));
      return d > 0.86 && bayer(x, y) < (d - 0.86) * 2.6 ? C.VOID : undefined;
    }),
  );

  let pos = -1;
  let von = 0;
  let beat = -1;
  return (g, n) => {
    const i = Math.min(n.beat, 7);
    if (i !== beat) {
      von = pos < 0 ? Math.max(0, i - 1) : pos;
      beat = i;
    }
    if (n.still) pos = Math.min(6, i);
    else if (i < 7) {
      const q = clamp01((n.bt - 0.3) / 3);
      pos = von + (i - von) * (q * q * (3 - 2 * q));
    } else pos = Math.max(von, 6) + 3 * clamp01(n.bt / 6.4) ** 2;
    const m = male(pos);
    g.drawImage(out, 0, 0);
    // Where the journey goes next.
    const ruht = Math.abs(pos - Math.min(6, i)) < 0.002;
    if (ruht && (n.still || (n.bt > 4 && Math.floor(n.bt * 2.4) % 2 === 0))) {
      const w = MW * m.s;
      const h = MH * m.s;
      const r = 3 * k;
      const x = Math.round(m.x) - r;
      const y = Math.round(m.y) - r;
      const a = Math.round(w + r * 2);
      const b = Math.round(h + r * 2);
      const q = 2 + k * 2;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
        fill(g, C.MINT, x + dx * (a - q), y + dy * (b - 1), q, 1);
        fill(g, C.MINT, x + dx * (a - 1), y + dy * (b - q), 1, q);
      }
    }
    g.drawImage(rand, 0, 0);
    // Six times larger, and larger again. And then it looks once more and starts from the beginning.
    const z = i === 6 && ruht && (n.still || n.bt > 4.6) ? 0 : i === 7 ? 0 : Math.min(6, Math.round(pos));
    // Sideways it stands at the lower right, over the table: at the lower left it lay on the last line of a photo,
    // and the upper corners belong to the key hint and the skip button.
    g.drawImage(schilder[z], portrait ? 9 : W - schilder[z].width - 9, portrait ? 7 : s.safe - 13);
  };
}
