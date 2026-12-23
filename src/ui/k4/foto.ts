/**
 * A photo from the inspector's satchel. Two prints glued back to back: the front is what
 * everybody knows, the back is what only one person has seen. A time of day is pencilled on
 * the white border. The window can only be left after the photo has been turned over once.
 */

import { altesPapier, FH, FW } from '../../art/fotos';
import { button, h, onGoKey, READ_MS } from '../dom';
import type { Modal } from '../ui';

export interface FotoBlatt {
  vorn: HTMLCanvasElement;
  hinten?: HTMLCanvasElement;
  /** Pencilled on the border. */
  rand: string;
  /** What can be seen, for screen readers. */
  altVorn: string;
  altHinten?: string;
  /** Worn from years in a satchel. */
  alt?: boolean;
}

export interface FotoOpts extends FotoBlatt {
  reducedMotion: boolean;
  /** It has been turned over before (looking at it again). */
  bekannt?: boolean;
  onTurn: () => void;
  onClose: () => void;
}

const RAND = 7;

function seite(bild: HTMLCanvasElement, cls: string, alt: string, abgegriffen: boolean): HTMLElement {
  const c = document.createElement('canvas');
  c.width = FW;
  c.height = FH;
  const g = c.getContext('2d')!;
  g.drawImage(bild, 0, 0);
  if (abgegriffen) g.drawImage(altesPapier(0), 0, 0);
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', alt);
  return h('div', { class: `seite ${cls}` }, c);
}

export function fotoAnsicht(o: FotoOpts): Modal {
  // Whole dots of the screen, whatever its pixel ratio: nothing in a pixel picture may blur.
  const dpr = window.devicePixelRatio || 1;
  const platz = Math.min((window.innerWidth - 56) / (FW + RAND * 2), (window.innerHeight - 178) / (FH + RAND * 3), 4);
  const k = Math.max(1, Math.floor(Math.max(1, platz) * dpr) / dpr);
  const vorn = seite(o.vorn, 'vorn', o.altVorn, !!o.alt);
  const hinten = o.hinten ? seite(o.hinten, 'hinten', o.altHinten ?? '', !!o.alt) : null;
  const rand = h('div', { class: 'rand', text: o.rand });
  const blatt = h('div', { class: `foto4${o.alt ? ' alt' : ''}` }, vorn, hinten, rand);
  blatt.style.setProperty('--fw', `${FW * k}px`);
  blatt.style.setProperty('--fh', `${FH * k}px`);
  blatt.style.setProperty('--fr', `${Math.round(RAND * k)}px`);
  const weiter = button('Weiter', () => o.onClose(), { key: 'Esc' });
  let gedreht = false;
  let seitdem = performance.now();
  const zeigen = (): void => {
    blatt.classList.toggle('gedreht', gedreht);
    vorn.toggleAttribute('aria-hidden', gedreht);
    hinten?.toggleAttribute('aria-hidden', !gedreht);
    if (gedreht) weiter.hidden = false;
  };
  const drehen = (): void => {
    if (!hinten) return;
    gedreht = !gedreht;
    seitdem = performance.now();
    o.onTurn();
    if (o.reducedMotion) return zeigen();
    blatt.classList.add('kante');
    window.setTimeout(() => {
      zeigen();
      blatt.classList.remove('kante');
    }, 170);
  };
  const umdrehen = hinten ? button('Umdrehen', drehen, { cls: 'mint', key: 'U' }) : null;
  weiter.hidden = !!hinten && !o.bekannt;
  zeigen();
  const el = h(
    'div',
    { class: 'overlay', id: 'k4-foto' },
    h('div', { class: 'panel foto4-panel', role: 'dialog', 'aria-label': `Foto: ${o.rand}`, tabindex: '-1', 'data-autofocus': '' }, h('div', { class: 'foto4-raum' }, blatt), h('div', { class: 'button-row' }, umdrehen, weiter)),
  );
  blatt.addEventListener('click', drehen);
  el.addEventListener('keydown', (e) => {
    if (e.code !== 'KeyU' || e.repeat) return;
    e.preventDefault();
    drehen();
  });
  // The usual key goes on: first to the back, then to the conversation.
  onGoKey(el, () => {
    if (performance.now() - seitdem < READ_MS) return;
    if (weiter.hidden) drehen();
    else o.onClose();
  });
  return { el, closable: () => !weiter.hidden };
}
