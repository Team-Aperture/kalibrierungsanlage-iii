/**
 * The form with its three boxes, and the little arm in the wall that stamps it. The picture stands
 * above the conversation for as long as that lasts; nothing in it can be clicked. Every stamp
 * goes a little differently, and with reduced motion only the result is shown.
 */

import { C, PALETTE_U32 } from '../../art/palette';
import { STEMPEL, type StempelId } from '../../game/k0/story';
import { ADVANCE, textWidth } from '../../art/font';
import { frame, line, px, rect, text, textC, type Buf } from '../k1/panel';
import { h } from '../dom';
import { ausblenden, HANDRUECKEN, handOben, handUnten } from './hand';

const W = 172;
const H = 112;
/** The form, its rows, and where a stamp sits in them. Above it there is room for the arm. */
const P = { x: 45, y: 16, w: 104, h: 92 };
const ROW = { y: 18, h: 19 };
const FELD = { x: 85, w: 58, h: 17 };
const NAME: Record<StempelId, string> = { strom: 'STROM', beschwerden: 'BESCHWERDEN', ausgang: 'AUSGANG' };
/** Nobody is perfect, and this arm has only just started. */
const SCHIEF: Record<StempelId, number> = { strom: -6, beschwerden: 1, ausgang: -2 };

/** Where on the form a stamp belongs … */
const kasten = (id: StempelId) => ({ x: FELD.x + FELD.w / 2, y: P.y + ROW.y + STEMPEL.indexOf(id) * ROW.h + 7 });
/** … and where it ends up: the very first one lands on the back of the player's hand. */
const feld = (id: StempelId) => (id === 'strom' ? HANDRUECKEN : kasten(id));
const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 3;

export interface StempelBild {
  el: HTMLElement;
  /** The stamp has come down. */
  hit: Promise<void>;
  /** The arm folds away again. */
  away: () => void;
  stop: () => void;
}

export function stempelBild(o: { id: StempelId; schon: readonly StempelId[]; reducedMotion: boolean; stage: HTMLElement; onHit: () => void }): StempelBild {
  const cv = h('canvas', { width: String(W), height: String(H) });
  const el = h('div', { class: 'stempel-bild', 'aria-hidden': 'true' }, cv);
  const g = cv.getContext('2d')!;
  const img = g.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);
  const b: Buf = { w: W, h: H, d: new Uint8Array(W * H) };

  // As large as fits above the conversation, in whole pixels.
  const fit = (): void => {
    const st = o.stage.getBoundingClientRect();
    const upright = document.getElementById('app')?.classList.contains('portrait');
    const free = st.height - (upright ? 56 : 176);
    const k = Math.max(1, Math.min(4, Math.floor(Math.min((st.width - 16) / W, free / H))));
    cv.style.width = `${W * k}px`;
    cv.style.height = `${H * k}px`;
    el.style.top = `${Math.round((upright ? 48 : 12) + Math.max(0, free - H * k) / 2)}px`;
  };
  fit();
  window.addEventListener('resize', fit);

  /** What was on the form before, wherever it is. */
  const schon = o.schon.filter((x) => x !== o.id);
  const box = kasten(o.id);
  const ziel = feld(o.id);
  /** Nervous the first time, very careful the second, and an expert the third. */
  const T = { in: 520, zielen: o.id === 'strom' ? 1250 : 240, ab: { strom: 260, beschwerden: 900, ausgang: 110 }[o.id], auf: 260, weg: 420 };
  /** How far above the form it takes aim. */
  const HOCH = o.id === 'strom' ? 8 : 22;
  const HIT = T.in + T.zielen + T.ab;
  const t0 = performance.now();
  let struck = false;
  let leaving = 0;
  let raf = 0;
  let resolve!: () => void;
  const hit = new Promise<void>((r) => (resolve = r));
  const strike = (): void => {
    if (struck) return;
    struck = true;
    o.onHit();
    resolve();
  };

  /** Where the stamp hangs: at `x`, and `up` above `y`. */
  function arm(now: number): { x: number; y: number; up: number } | null {
    const t = now - t0;
    const home = W + 26;
    if (leaving) {
      const k = (now - leaving) / T.weg;
      return k >= 1 ? null : { x: ziel.x + (home - ziel.x) * k * k, y: ziel.y, up: 22 };
    }
    if (t < T.in + T.zielen) {
      // It takes aim, always at the form. The first time its nerves get the better of it.
      const angst = o.id === 'strom' ? clamp((t - T.in) / 500) * 3 : 0;
      return { x: home + (box.x - home) * ease(t / T.in) + Math.round(Math.sin(t / 42) * angst), y: box.y, up: HOCH + Math.round(Math.sin(t / 61) * angst * 0.6) };
    }
    if (t < HIT) {
      // Down it goes, and the first time it slips on the way.
      const k = (t - T.in - T.zielen) / T.ab;
      return { x: box.x + (ziel.x - box.x) * k, y: box.y + (ziel.y - box.y) * k, up: HOCH * (1 - k * k) + (o.id === 'strom' ? 12 * Math.sin(k * Math.PI) : 0) };
    }
    const s = t - HIT;
    if (s < 130) return { x: ziel.x, y: ziel.y, up: 0 };
    // Two more, into thin air, simply because it was so much fun.
    if (o.id === 'beschwerden' && s > 420 && s < 1140) {
      const k = Math.floor((s - 420) / 360);
      const q = ((s - 420) % 360) / 360;
      return { x: ziel.x + (k ? 30 : -26), y: ziel.y, up: 22 - 14 * Math.sin(q * Math.PI) };
    }
    return { x: ziel.x, y: ziel.y, up: 22 * ease((s - 130) / T.auf) };
  }

  /** The first one is on the player's hand and stays there. */
  const daneben = () => schon.includes('strom') || (o.id === 'strom' && struck);
  /** For the last one the hand is quick enough to get out of the way, and comes back afterwards. */
  const zucken = (t: number) => (o.id === 'ausgang' && !o.reducedMotion ? -Math.round(27 * clamp((t - T.in) / 160) * (1 - clamp((t - HIT - 700) / 220))) : 0);

  function draw(now: number): void {
    b.d.fill(255);
    const dx = zucken(now - t0);
    handUnten(b, dx);
    paper();
    for (const id of schon) if (id !== 'strom') abdruck(id);
    if (struck && o.id !== 'strom') abdruck(o.id);
    handOben(b, dx, P);
    if (daneben()) abdruck('strom', dx);
    ausblenden(b);
    const a = o.reducedMotion ? null : arm(now);
    if (a) stempelArm(Math.round(a.x), Math.round(a.y - 6 - a.up));
    for (let i = 0; i < out.length; i++) out[i] = b.d[i] === 255 ? 0 : PALETTE_U32[b.d[i]];
    g.putImageData(img, 0, 0);
  }

  function paper(): void {
    const { x, y, w, h: hh } = P;
    rect(b, x + 2, y + 2, w, hh, C.VOID);
    rect(b, x, y, w, hh, C.WHITE);
    rect(b, x + w - 1, y, 1, hh, C.S9);
    rect(b, x, y + hh - 1, w, 1, C.S9);
    // The torn edge at the top: it comes from a printer.
    for (let i = 0; i < w; i += 4) rect(b, x + i, y, 2, 1, 255);
    text(b, 'LAUFZETTEL', x + 5, y + 4, C.S3);
    text(b, 'KA-III', x + w - 30, y + 4, C.S8);
    line(b, x + 4, y + 13, x + w - 5, y + 13, C.S7);
    STEMPEL.forEach((id, i) => {
      const ry = y + ROW.y + i * ROW.h;
      text(b, `${i + 1}`, x + 5, ry + 5, C.S6);
      rect(b, x + 12, ry + 6, 24, 1, C.S9);
      rect(b, x + 12, ry + 10, 16, 1, C.S9);
      // An empty box, dotted.
      for (let k = 0; k < FELD.w; k += 3) {
        rect(b, FELD.x + k, ry - 1, 1, 1, C.S9);
        rect(b, FELD.x + k, ry - 2 + FELD.h, 1, 1, C.S9);
      }
      for (let k = 0; k < FELD.h - 1; k += 3) {
        rect(b, FELD.x, ry - 1 + k, 1, 1, C.S9);
        rect(b, FELD.x + FELD.w - 1, ry - 1 + k, 1, 1, C.S9);
      }
      if (id === 'strom' && daneben()) textC(b, 'SIEHE HAND', FELD.x + FELD.w / 2, ry + 5, C.S7);
    });
    // The signature comes last, at the desk.
    rect(b, FELD.x, y + 81, FELD.w, 1, C.S7);
    textC(b, 'UNTERSCHRIFT', FELD.x + FELD.w / 2, y + 84, C.S8);
  }

  /** A stamp: a crooked frame with the name in it. */
  function abdruck(id: StempelId, dx = 0): void {
    const { x, y } = feld(id);
    const name = NAME[id];
    const w = textWidth(name) + 8;
    const c = id === 'strom' ? C.G1 : C.G2;
    const x0 = Math.round(x + dx - w / 2);
    const tilt = (i: number) => Math.round((SCHIEF[id] * (i - w / 2)) / w);
    const tmp: Buf = { w, h: 11, d: new Uint8Array(w * 11).fill(255) };
    frame(tmp, 0, 0, w, 11, c);
    for (let j = 0; j < 11; j++)
      for (let i = 0; i < w; i++) {
        // A little ink is always missing, but only in the frame: the word has to stay a word.
        if (tmp.d[j * w + i] !== 255 && (i * 5 + j * 11) % 17 !== 0) px(b, x0 + i, Math.round(y) - 5 + j + tilt(i), c);
      }
    [...name].forEach((ch, k) => text(b, ch, x0 + 4 + k * ADVANCE, Math.round(y) - 2 + tilt(4 + k * ADVANCE + 1), c));
  }

  /** A telescope from the wall, a joint, and the stamp with its much too large handle. */
  function stempelArm(x: number, y: number): void {
    const top = y - 24;
    for (let i = x; i < W; i += 1) {
      const seg = Math.floor((W - i) / 26);
      const d = Math.max(1, 3 - seg);
      rect(b, i, top - d, 1, 1, C.S9);
      rect(b, i, top - d + 1, 1, d * 2 - 1, C.S7);
      rect(b, i, top + d, 1, 1, C.S4);
    }
    rect(b, x - 3, top - 4, 7, 9, C.S3);
    rect(b, x - 2, top - 3, 5, 7, C.S8);
    px(b, x, top, C.VOID);
    rect(b, x - 1, top + 4, 3, 7, C.S6);
    // Handle, neck, plate.
    rect(b, x - 5, top + 9, 11, 7, C.VOID);
    rect(b, x - 4, top + 10, 9, 5, C.RED_D);
    rect(b, x - 3, top + 10, 5, 1, C.SALMON);
    rect(b, x - 2, top + 15, 5, 5, C.BR3);
    rect(b, x - 13, top + 19, 27, 7, C.VOID);
    rect(b, x - 12, top + 20, 25, 3, C.BR4);
    rect(b, x - 12, top + 20, 25, 1, C.OCHRE);
    rect(b, x - 12, top + 23, 25, 2, C.G1);
  }

  const tick = (): void => {
    const now = performance.now();
    if (now - t0 >= HIT) strike();
    draw(now);
    const idle = struck && now - t0 > HIT + 1300 && (!leaving || now - leaving > T.weg);
    raf = idle ? 0 : requestAnimationFrame(tick);
  };
  if (o.reducedMotion) {
    strike();
    draw(t0);
  } else tick();

  return {
    el,
    hit,
    away: () => {
      if (o.reducedMotion || leaving) return;
      leaving = performance.now();
      if (!raf) raf = requestAnimationFrame(tick);
    },
    stop: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', fit);
      el.remove();
    },
  };
}
