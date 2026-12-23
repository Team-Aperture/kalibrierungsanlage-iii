/**
 * The form with its six boxes, and the little arm in the wall that stamps it. The picture stands
 * above the conversation for as long as that lasts; nothing in it can be clicked. Every stamp
 * goes a little differently, and with reduced motion only the result is shown.
 */

import { C, PALETTE_U32 } from '../../art/palette';
import { STEMPEL, type StempelId } from '../../game/k0/story';
import { ADVANCE, textWidth } from '../../art/font';
import { frame, line, px, rect, text, textC, type Buf } from '../k1/panel';
import { h } from '../dom';

const W = 172;
const H = 112;
/** The form, its rows, and where a stamp sits in them. */
const P = { x: 45, y: 5, w: 104, h: 103 };
const ROW = { y: 20, h: 13 };
const FELD = { x: 85, w: 58 };
const NAME: Record<StempelId, string> = { lager: 'LAGER', strom: 'STROM', beschwerden: 'BESCHWERDEN', rueckgabe: 'RÜCKGABE', spind: 'SPIND', ausgang: 'AUSGANG' };
/** Nobody is perfect, and this arm has only just started. */
const SCHIEF: Record<StempelId, number> = { lager: -2, strom: 1, beschwerden: 0, rueckgabe: 1, spind: 3, ausgang: 0 };
/** The one that missed: the back of the player's hand. */
const HAND = { x: 32, y: 78 };

const feld = (id: StempelId) => (id === 'spind' ? { x: HAND.x + 14, y: HAND.y + 9 } : { x: FELD.x + FELD.w / 2, y: P.y + ROW.y + STEMPEL.indexOf(id) * ROW.h + 5 });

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
  const ziel = feld(o.id);
  /** Careful once, quick otherwise. */
  const T = { in: 520, zielen: o.id === 'lager' ? 700 : 260, ab: o.id === 'beschwerden' ? 900 : 110, auf: 260, weg: 420 };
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

  /** Where the stamp hangs: `x` from the wall on the right, `up` above whatever it wants to hit. */
  function arm(now: number): { x: number; up: number } | null {
    const t = now - t0;
    const home = W + 26;
    const ease = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
    if (leaving) {
      const k = (now - leaving) / T.weg;
      return k >= 1 ? null : { x: ziel.x + (home - ziel.x) * k * k, up: 22 };
    }
    let x = home + (ziel.x - home) * ease(t / T.in);
    if (t < T.in) return { x, up: 22 };
    if (t < T.in + T.zielen) {
      // It takes aim. The first time it is terribly nervous.
      if (o.id === 'lager') x += Math.round(Math.sin(t / 45) * 3);
      return { x, up: 22 };
    }
    if (t < HIT) return { x, up: 22 * (1 - (t - T.in - T.zielen) / T.ab) };
    const s = t - HIT;
    if (s < 130) return { x: ziel.x, up: 0 };
    const up = 22 * ease((s - 130) / T.auf);
    // Two more, into thin air, simply because it was so much fun.
    if (o.id === 'strom' && s > 420 && s < 1140) {
      const k = Math.floor((s - 420) / 360);
      const q = ((s - 420) % 360) / 360;
      return { x: ziel.x + (k ? 30 : -26), up: 22 - 14 * Math.sin(q * Math.PI) };
    }
    return { x: ziel.x, up };
  }

  /** Number five has gone to the player's hand and stays there. */
  const daneben = () => schon.includes('spind') || (o.id === 'spind' && struck);

  function draw(now: number): void {
    b.d.fill(255);
    paper();
    for (const id of schon) if (id !== 'spind') abdruck(id);
    if (struck && o.id !== 'spind') abdruck(o.id);
    // For the last one the hand is quick enough to get out of the way.
    const t = now - t0;
    const flink = o.id === 'ausgang' && !o.reducedMotion && !leaving && t > T.in && t < HIT + 700;
    const dx = flink ? -Math.round(18 * Math.min(1, (t - T.in) / 160)) : 0;
    hand(dx);
    if (daneben()) abdruck('spind', dx);
    const a = o.reducedMotion ? null : arm(now);
    if (a) stempelArm(Math.round(a.x), Math.round(ziel.y - 6 - a.up));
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
    text(b, 'LAUFZETTEL', x + 5, y + 5, C.S3);
    text(b, 'KA-III', x + w - 30, y + 5, C.S8);
    line(b, x + 4, y + 15, x + w - 5, y + 15, C.S7);
    STEMPEL.forEach((id, i) => {
      const ry = y + ROW.y + i * ROW.h;
      text(b, `${i + 1}`, x + 5, ry + 2, C.S6);
      rect(b, x + 14, ry + 5, 22, 1, C.S9);
      // An empty box, dotted.
      for (let k = 0; k < FELD.w; k += 3) {
        rect(b, FELD.x + k, ry - 1, 1, 1, C.S9);
        rect(b, FELD.x + k, ry + 10, 1, 1, C.S9);
      }
      for (let k = 0; k < 12; k += 3) {
        rect(b, FELD.x, ry - 1 + k, 1, 1, C.S9);
        rect(b, FELD.x + FELD.w - 1, ry - 1 + k, 1, 1, C.S9);
      }
      if (id === 'spind' && daneben()) textC(b, 'SIEHE HAND', FELD.x + FELD.w / 2, ry + 2, C.S7);
    });
  }

  /** A stamp: a crooked frame with the name in it. */
  function abdruck(id: StempelId, dx = 0): void {
    const { x, y } = feld(id);
    const name = NAME[id];
    const w = textWidth(name) + 8;
    const c = id === 'spind' ? C.G1 : C.G2;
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

  /** The player's left hand, holding on to the form from the lower corner. */
  function hand(dx: number): void {
    const x = HAND.x + dx;
    const y = HAND.y;
    const skin = C.OCHRE;
    const dark = C.BR4;
    const edge = C.BR1;
    // Sleeve and cuff.
    for (let j = 0; j < 18; j++)
      for (let i = 0; i < 32; i++) {
        // The arm belongs to somebody who is not in the picture, so it fades out.
        if (i < 14 && (i * 7 + j * 5) % 14 > i) continue;
        px(b, x - 26 + i - Math.floor(j / 3), y + 14 + j, j < 2 ? C.BR4 : C.BR3);
      }
    for (let j = 0; j < 20; j++) rect(b, x - Math.floor(j / 3), y + 13 + j, 4, 1, C.BR2);
    // Back of the hand.
    rect(b, x - 5, y - 1, 38, 22, edge);
    rect(b, x - 4, y, 36, 20, skin);
    rect(b, x - 4, y + 17, 36, 3, dark);
    for (const [cx, cy] of [[x - 5, y - 1], [x + 32, y - 1], [x - 5, y + 20], [x + 32, y + 20]]) px(b, cx, cy, 255);
    // Four fingers behind the paper only show their knuckles, the thumb lies on top.
    for (let k = 0; k < 3; k++) rect(b, x + 3 + k * 9, y - 1, 1, 4, dark);
    rect(b, x + 26, y - 9, 11, 12, edge);
    rect(b, x + 27, y - 8, 9, 14, skin);
    rect(b, x + 28, y - 8, 6, 4, C.PEACH);
    rect(b, x + 34, y - 6, 2, 11, dark);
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
    const idle = struck && (leaving ? now - leaving > T.weg : now - t0 > HIT + 1300);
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
