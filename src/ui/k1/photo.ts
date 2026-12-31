/**
 * The little pixel photograph from Lacknische 77, redrawn from game data every time
 * (no image is ever stored): the cube in its photo pose, GUN1-BANDE in the hugging
 * pose and Z0TTL-77 peeking in at the same angle as the smile.
 */

import { actorFrames, type ActorKind } from '../../art/actors';
import { C, PALETTE_U32 } from '../../art/palette';
import { replay, solve, START } from '../../game/puzzles/wuerfel';
import { button, h, onGoKey, READ_MS } from '../dom';
import type { Modal } from '../ui';
import { drawCube } from './wuerfel';
import { dither, rect, text, type Buf } from './panel';

const PW = 96;
const PH = 72;

function stampFrame(b: Buf, kind: ActorKind, anim: string, x: number, y: number, which: 'last' | 'first' = 'last'): void {
  const a = actorFrames(kind);
  const an = a.anims[anim] ?? Object.values(a.anims)[0];
  const f = a.frames[which === 'last' ? an.frames[an.frames.length - 1] : an.frames[0]];
  for (let j = 0; j < a.h; j++)
    for (let i = 0; i < a.w; i++) {
      const c = f[j * a.w + i];
      const X = x - a.ax + i;
      const Y = y - a.ay + j;
      if (c !== 255 && X >= 0 && Y >= 0 && X < b.w && Y < b.h) b.d[Y * b.w + X] = c;
    }
}

/** Renders the photograph into a palette buffer. */
export function renderPhoto(): Buf {
  const b: Buf = { w: PW, h: PH, d: new Uint8Array(PW * PH) };
  // Paper sweep, floor line, a soft vignette.
  dither(b, 0, 0, PW, PH, C.S8, C.S9, 0.45);
  rect(b, 0, 52, PW, PH - 52, C.S7);
  dither(b, 0, 52, PW, 4, C.S7, C.S8, 0.5);
  rect(b, 34, 48, 28, 6, C.BR1);
  drawCube(b, replay(solve(START)), 37, 27, 18);
  stampFrame(b, 'gun', 'photo', 20, 58);
  stampFrame(b, 'zottl', 'peek', 72, 56);
  // Border and caption strip like an old staff photo.
  for (let x = 0; x < PW; x++) {
    b.d[x] = C.WHITE;
    b.d[(PH - 1) * PW + x] = C.WHITE;
  }
  for (let y = 0; y < PH; y++) {
    b.d[y * PW] = C.WHITE;
    b.d[y * PW + PW - 1] = C.WHITE;
  }
  rect(b, 1, PH - 9, PW - 2, 8, C.WHITE);
  text(b, 'LACKNISCHE 77', 4, PH - 7, C.S3);
  return b;
}

export function photoCanvas(scale = 4): HTMLCanvasElement {
  const b = renderPhoto();
  const cv = document.createElement('canvas');
  cv.width = PW;
  cv.height = PH;
  const g = cv.getContext('2d')!;
  const img = g.createImageData(PW, PH);
  const u32 = new Uint32Array(img.data.buffer);
  for (let i = 0; i < b.d.length; i++) u32[i] = PALETTE_U32[b.d[i]];
  g.putImageData(img, 0, 0);
  cv.style.width = `${PW * scale}px`;
  cv.style.height = `${PH * scale}px`;
  cv.style.imageRendering = 'pixelated';
  return cv;
}

/** A small modal showing the photograph (keyboard and touch closable). */
export function photoModal(caption: string, onClose: () => void): Modal {
  /** The largest picture the window's width allows … */
  const widest = () => Math.max(2, Math.min(5, Math.floor(Math.min(window.innerWidth - 60, 520) / PW)));
  // … and, for the first frame, a guess at what its height allows (caption and button need about 190 px).
  const cv = photoCanvas(Math.max(2, Math.min(widest(), Math.floor((window.innerHeight - 190) / PH))));
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', 'Foto: der Würfel mit Lächeln vorn und Herz oben, GUN1-BANDE umarmt sich selbst, Z0TTL-77 lugt daneben ins Bild.');
  const panel = h('div', { class: 'panel photo', role: 'dialog', 'aria-label': 'Foto aus der Lacknische', tabindex: '-1', 'data-autofocus': '' }, h('div', { class: 'photo-wrap' }, cv), h('p', { class: 'photo-caption', text: caption }), h('div', { class: 'button-row' }, button('Schließen', onClose, { key: 'Esc' })));
  const el = h('div', { class: 'overlay', id: 'k1-photo' }, panel);
  // On a phone held sideways the width would allow a picture that pushes caption and button below the fold,
  // and nothing says that the window scrolls. So the picture shrinks until all of the window is in view.
  const fit = (): void => {
    if (!el.isConnected) return window.removeEventListener('resize', fit);
    for (let scale = widest(); scale >= 2; scale--) {
      cv.style.width = `${PW * scale}px`;
      cv.style.height = `${PH * scale}px`;
      if (panel.scrollHeight <= panel.clientHeight + 1) break;
    }
  };
  requestAnimationFrame(fit);
  window.addEventListener('resize', fit);
  // It comes up in the middle of a conversation: whoever is just pressing on still gets to see it.
  const from = performance.now() + READ_MS;
  const go = (): void => {
    if (performance.now() >= from) onClose();
  };
  onGoKey(el, go);
  // A finger on the picture carries on like a key does (the button may be the only other way out).
  panel.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('button')) go();
  });
  return { el, closable: true };
}
