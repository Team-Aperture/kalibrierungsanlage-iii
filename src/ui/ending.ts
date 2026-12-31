/** Chapter completion screen (any chapter). */

import { crispScale, emblemMark } from './brand';
import { bannerMark } from './brandBanner';
import { button, h } from './dom';
import type { Modal } from './ui';

export interface EndingOpts {
  /** "KAPITEL 0" */
  label: string;
  /** "NULLSIGNAL" */
  name: string;
  playTime: number;
  /** Stats shown after the play time, e.g. "HINWEISE 1/3". */
  stats: string[];
  /** Optional keepsake shown under the banner (chapter 1: the first given hint). */
  record?: HTMLElement;
  reducedMotion: boolean;
  next?: { label: string; onNext: () => void };
  stay?: { label: string; onStay: () => void };
  onReplay: () => void;
  onMenu: () => void;
}

export function fmtTime(s: number): string {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')} MIN`;
}

export function endingPanel(o: EndingOpts): Modal {
  const l1 = h('div', { class: 'line1', text: `${o.label} ABGESCHLOSSEN` });
  const l2 = h('div', { class: 'line2' }, bannerMark({ cls: 'ending-banner', sized: true, label: 'Die Kalibrierungsanlage III – Die Übergabe' }), h('span', { class: 'sr-only', text: 'DIE KALIBRIERUNGSANLAGE III' }));
  const credit = h('div', { class: 'credit' }, emblemMark('simple', { cls: 'ending-emblem', boot: 4700 * (o.reducedMotion ? 0.25 : 1) }), h('span', { text: 'TEAM_APERTURE' }));
  const stats = h('div', { class: 'stats', text: [o.name, `SPIELZEIT ${fmtTime(o.playTime)}`, ...o.stats].join(' · ') });
  const buttons: HTMLButtonElement[] = [];
  if (o.next) buttons.push(button(o.next.label, o.next.onNext, { cls: 'mint', id: 'btn-next' }));
  if (o.stay) buttons.push(button(o.stay.label, o.stay.onStay, { cls: o.next ? '' : 'mint', id: 'btn-stay' }));
  const replay = button(`${o.label.charAt(0)}${o.label.slice(1).toLowerCase()} erneut spielen`, o.onReplay, { cls: buttons.length ? '' : 'mint', id: 'btn-replay' });
  buttons.push(replay, button('Hauptmenü', o.onMenu, { id: 'btn-menu' }));
  const row = h('div', { class: 'button-row' }, ...buttons);
  const parts: HTMLElement[] = [l1, l2];
  if (o.record) parts.push(o.record);
  parts.push(stats, credit, row);
  const wrap = h('div', { class: 'ending', role: 'dialog', 'aria-label': `${o.label} abgeschlossen` }, ...parts);
  const el = h('div', { class: 'overlay opaque', id: 'ending' }, wrap);
  // The banner as on the title screen: as large as fits, in whole device pixels per art pixel. At most twice its
  // size, 92 % of the width and a third of the height (a quarter on a short screen, where the buttons need the room).
  let shown = false;
  const fitBanner = (): void => {
    shown ||= el.isConnected;
    if (shown && !el.isConnected) return window.removeEventListener('resize', fitBanner);
    const cv = l2.querySelector('canvas');
    if (!cv) return;
    const s = crispScale(Math.min(2, (window.innerWidth * 0.92) / cv.width, (window.innerHeight * (window.innerHeight <= 520 ? 0.255 : 0.34)) / cv.height));
    cv.style.width = `${cv.width * s}px`;
    cv.style.height = `${cv.height * s}px`;
  };
  fitBanner();
  window.addEventListener('resize', fitBanner);
  const d = o.reducedMotion ? 0.25 : 1;
  setTimeout(() => l1.classList.add('show'), 300 * d);
  setTimeout(() => l2.classList.add('show'), 2600 * d);
  if (o.record) setTimeout(() => o.record!.classList.add('show'), 3600 * d);
  setTimeout(() => stats.classList.add('show'), 4200 * d);
  setTimeout(() => credit.classList.add('show'), 4500 * d);
  setTimeout(() => {
    row.classList.add('show');
    // With the scroll: on a small window the buttons come into sight with the focus.
    buttons[0].focus();
  }, 4800 * d);
  return { el, closable: false };
}
