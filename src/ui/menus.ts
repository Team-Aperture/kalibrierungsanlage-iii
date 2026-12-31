/** Main menu, pause menu, settings, confirmation and info panels. */

import { PALETTE_HEX } from '../art/palette';
import type { ChapterId, Settings } from '../state/types';
import { crispScale, emblemMark } from './brand';
import { bannerMark } from './brandBanner';
import { button, h } from './dom';
import type { Modal } from './ui';
import { VERSION } from '../version';

export interface MainMenuOpts {
  hasSave: boolean;
  saveInfo?: string;
  /** "KAPITEL 1 — NACH DIR" for the chapter "Fortsetzen" resumes. */
  chapterLine?: string;
  /** Says something else than „Fortsetzen“ on the first button: the current chapter is finished, and this leads on. */
  continueLabel?: string;
  /** A sentence that explains why the title screen is there (another window has played on). */
  notice?: string;
  /** The browser keeps nothing: the usual promise under the buttons would be wrong. */
  unsaved?: boolean;
  /** Chapter 0 finished (the stored signal shows up in the system texts). */
  signal?: boolean;
  /** Offer the chapter select. */
  chapters?: boolean;
  onContinue: () => void;
  onNew: () => void;
  onChapters?: () => void;
  onSettings: () => void;
  onAbout: () => void;
}

/** Idle remarks of the facility, shown one at a time on large screens. */
const IDLE_LINES = [
  'Letzte Kalibrierung: nicht dokumentiert.',
  'Netz B meldet: keine Spannung.',
  'Wartungszelle 03: Bewegung registriert. Vermutlich ein Messfehler.',
  'Kanal 0 ist still. Meistens.',
  'Testprotokoll wartet auf Eingabe.',
  'Umgebungstemperatur unter Sollwert. Seit längerem.',
  'Lüfter W-01 dreht sich. Stromaufnahme: null.',
  'Seit 0 Tagen kein Zwischenfall. Der Zähler selbst gilt als Zwischenfall.',
  'Beschwerden bitte nur auf dem dafür vorgesehenen Formular. Lob ebenfalls.',
  'Bitte bewahren Sie Ruhe. Sie wird im weiteren Verlauf noch benötigt.',
  'Diese Anzeige dient der Beruhigung. Bitte fühlen Sie sich beruhigt.',
  'Hinweis: Hinweise erscheinen hier in unregelmäßigen Abständen. Dies war einer.',
];

function bracket(label: string, onClick: () => void, opts: { id?: string; primary?: boolean } = {}): HTMLButtonElement {
  return button(label, onClick, { cls: `ka-btn ${opts.primary ? 'primary' : ''}`, id: opts.id });
}

/**
 * Title screen in the manner of the KA-II menu, rebuilt in pixel art: system bar,
 * the KA-III banner between two warning lights with a passing scan bar, bracket
 * buttons, an idle remark and the Team_Aperture studio mark.
 */
export function mainMenu(o: MainMenuOpts): Modal {
  const status = h('span', { class: 'sys-status blink', text: 'OFFLINE' });
  const sys = h(
    'header',
    { class: 'sys-bar' },
    h('span', { class: 'sys-left' }, 'KA-III SYSTEM // STATUS: ', status),
    h('span', { class: 'sys-right' }, 'KANAL 0: ', h('span', { class: o.signal ? 'amber' : 'dim', text: o.signal ? 'SIGNAL GESPEICHERT' : 'KEIN SIGNAL' })),
  );

  const banner = bannerMark({ cls: 'hero-banner', sized: true });
  const logoWrap = h('div', { class: 'hero-logo-wrap' }, h('span', { class: 'hero-light l', 'aria-hidden': 'true' }), banner, h('span', { class: 'hero-light r', 'aria-hidden': 'true' }), h('span', { class: 'hero-scanbar', 'aria-hidden': 'true' }));
  const hero = h(
    'section',
    { class: 'hero' },
    h('h1', { class: 'sr-only', text: `Die Kalibrierungsanlage III – Die Übergabe. ${o.chapterLine ?? 'KAPITEL 0 — NULLSIGNAL'}` }),
    logoWrap,
    h('div', { class: 'subtitle', text: o.chapterLine ?? 'KAPITEL 0 — NULLSIGNAL' }),
    o.saveInfo ? h('div', { class: 'meta', text: o.saveInfo }) : null,
  );

  const buttons = h('nav', { class: 'title-menu', 'aria-label': 'Hauptmenü' });
  if (o.hasSave) {
    const b = bracket(o.continueLabel ?? 'Fortsetzen', o.onContinue, { primary: true, id: 'btn-continue' });
    b.dataset.autofocus = '';
    buttons.append(b);
  }
  const nb = bracket('Neues Spiel', o.onNew, { primary: !o.hasSave, id: 'btn-new' });
  if (!o.hasSave) nb.dataset.autofocus = '';
  buttons.append(nb);
  if (o.chapters && o.onChapters) buttons.append(bracket('Kapitel', o.onChapters, { id: 'btn-chapters' }));
  buttons.append(bracket('Einstellungen', o.onSettings, { id: 'btn-settings' }), bracket('Über das Spiel', o.onAbout, { id: 'btn-about' }));

  const idleText = h('span', { class: 'idle-text' });
  const idle = h('aside', { class: 'idle-comment', 'aria-hidden': 'true' }, h('span', { class: 'idle-who', text: 'SYSTEM' }), idleText);

  const studio = h(
    'footer',
    { class: 'studio' },
    emblemMark('simple', { cls: 'studio-emblem', label: 'Team_Aperture' }),
    h('div', { class: 'studio-text' }, h('div', { class: 'studio-name', text: 'TEAM_APERTURE' }), h('div', { class: 'studio-ver', text: `ALPHA ${VERSION}` })),
  );

  const main = h(
    'main',
    { class: 'title-main', role: 'dialog', 'aria-label': 'Hauptmenü' },
    hero,
    buttons,
    ...(o.notice ? [h('div', { class: 'title-notice', role: 'status', text: o.notice })] : []),
    h('div', { class: 'foot', text: o.unsaved ? 'Dieser Browser speichert gerade nichts: Spielstand und Einstellungen gehen beim Schließen verloren.' : 'Spielstand und Einstellungen bleiben in diesem Browser gespeichert.' }),
  );
  const el = h('div', { class: 'overlay title-screen', id: 'main-menu' }, sys, main, idle, studio);

  // Banner scale: as large as fits, snapped to whole device pixels.
  const fit = () => {
    if (!el.isConnected) return;
    const cv = banner.querySelector('canvas');
    if (!cv) return;
    const portrait = window.innerHeight > window.innerWidth;
    const maxW = Math.min(window.innerWidth - 40, 1160) / cv.width;
    const maxH = (window.innerHeight * (portrait ? 0.3 : 0.44)) / cv.height;
    const s = crispScale(Math.min(maxW, maxH, 4));
    cv.style.width = `${cv.width * s}px`;
    cv.style.height = `${cv.height * s}px`;
    // The scan bar sweeps with a transform; it needs the wrap width as a length.
    logoWrap.style.setProperty('--scan-w', `${logoWrap.offsetWidth}px`);
  };
  fit();
  requestAnimationFrame(fit);
  window.addEventListener('resize', fit);

  // System status comes up, then the facility starts muttering.
  const timers: number[] = [];
  const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => (el.isConnected ? fn() : cleanup()), ms));
  const cleanup = () => {
    for (const t of timers) clearTimeout(t);
    window.removeEventListener('resize', fit);
  };
  later(900, () => {
    status.textContent = 'STANDBY';
    status.className = 'sys-status standby blink';
  });
  const pool = o.signal ? [...IDLE_LINES, 'Kanal 0: Signal gespeichert. Quelle nicht zuordenbar.'] : IDLE_LINES;
  let order: string[] = [];
  const showIdle = () => {
    if (!order.length) order = [...pool].sort(() => Math.random() - 0.5);
    idleText.textContent = order.pop()!;
    idle.classList.add('visible');
    later(7000, () => {
      idle.classList.remove('visible');
      later(15000 + Math.random() * 10000, showIdle);
    });
  };
  later(9000, showIdle);
  const cleanupWatch = window.setInterval(() => {
    if (!el.isConnected) {
      cleanup();
      clearInterval(cleanupWatch);
    }
  }, 2000);

  return { el, closable: false };
}

export interface PauseOpts {
  onResume: () => void;
  onInventory: () => void;
  onSettings: () => void;
  onMenu: () => void;
  room: string;
  goal: string | null;
}

export function pauseMenu(o: PauseOpts): Modal {
  const resume = button('Fortsetzen', o.onResume, { cls: 'mint', key: 'Esc' });
  resume.dataset.autofocus = '';
  const panel = h(
    'div',
    { class: 'panel', role: 'dialog', 'aria-label': 'Pause' },
    h('div', { class: 'label-row' }, emblemMark('badge', { scale: 2, cls: 'label-badge', animate: false }), h('span', { class: 'accent', text: 'PAUSE' }), h('span', { text: o.room })),
    o.goal ? h('div', { class: 'goal' }, h('b', { text: 'ALS NÄCHSTES' }), h('span', { text: o.goal })) : null,
    h('div', { class: 'button-col' }, resume, button('Inventar', o.onInventory), button('Einstellungen', o.onSettings), button('Speichern & Hauptmenü', o.onMenu)),
    h('div', { class: 'section' }, h('div', { class: 'title', text: 'STEUERUNG' }), h('p', { text: 'Gehen: WASD / Pfeiltasten, Klicken oder Tippen · Benutzen: E, Klick, Tippen · Untersuchen: Q, Rechtsklick, lange drücken · Inventar: I · Objekte hervorheben: Tab' })),
  );
  return { el: h('div', { class: 'overlay', id: 'pause-menu' }, panel), closable: true };
}

export interface SettingsOpts {
  settings: Settings;
  onChange: (s: Settings) => void;
  onClose: () => void;
  onDeleteSave?: () => void;
  fullscreen: { supported: boolean; active: () => boolean; toggle: () => void };
}

export function settingsPanel(o: SettingsOpts): Modal {
  const s = { ...o.settings };
  const commit = () => o.onChange({ ...s });
  const rows: HTMLElement[] = [];
  const slider = (label: string, key: 'crt' | 'volume', fmt: (v: number) => string) => {
    const val = h('span', { class: 'value', text: fmt(s[key]) });
    const input = h('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(s[key] * 100), 'aria-label': label }) as HTMLInputElement;
    input.addEventListener('input', () => {
      s[key] = Number(input.value) / 100;
      val.textContent = fmt(s[key]);
      commit();
    });
    rows.push(h('label', { class: 'setting' }, h('span', { text: label }), input, val));
  };
  const toggle = (label: string, key: 'flicker' | 'reducedMotion' | 'muted' | 'joystick' | 'lite' | 'goals', on = 'AN', off = 'AUS') => {
    const b = h('button', { class: 'btn toggle', type: 'button', 'aria-pressed': String(s[key]), 'aria-label': label, text: s[key] ? on : off });
    b.addEventListener('click', () => {
      s[key] = !s[key];
      b.setAttribute('aria-pressed', String(s[key]));
      b.textContent = s[key] ? on : off;
      commit();
    });
    rows.push(h('div', { class: 'setting' }, h('span', { text: label }), b));
  };
  slider('CRT-Intensität', 'crt', (v) => `${Math.round(v * 100)} %`);
  toggle('Bildschirmflackern', 'flicker');
  toggle('Bewegung reduzieren', 'reducedMotion');
  slider('Lautstärke', 'volume', (v) => `${Math.round(v * 100)} %`);
  toggle('Ton stumm', 'muted');
  toggle('Aktuelles Ziel anzeigen', 'goals');
  toggle('Virtueller Joystick', 'joystick');
  toggle('Leistungsmodus', 'lite');
  {
    const speeds = [
      { v: 30, t: 'LANGSAM' },
      { v: 55, t: 'NORMAL' },
      { v: 110, t: 'SCHNELL' },
      { v: 0, t: 'SOFORT' },
    ];
    let idx = Math.max(0, speeds.findIndex((x) => x.v === s.textSpeed));
    const b = h('button', { class: 'btn toggle', type: 'button', 'aria-label': `Textgeschwindigkeit: ${speeds[idx].t}`, text: speeds[idx].t });
    b.addEventListener('click', () => {
      idx = (idx + 1) % speeds.length;
      s.textSpeed = speeds[idx].v;
      b.textContent = speeds[idx].t;
      b.setAttribute('aria-label', `Textgeschwindigkeit: ${speeds[idx].t}`);
      commit();
    });
    rows.push(h('div', { class: 'setting' }, h('span', { text: 'Textgeschwindigkeit' }), b));
  }
  if (o.fullscreen.supported) {
    const b = h('button', { class: 'btn toggle', type: 'button', 'aria-label': 'Vollbild', 'aria-pressed': String(o.fullscreen.active()), text: o.fullscreen.active() ? 'AN' : 'AUS' });
    b.addEventListener('click', () => {
      o.fullscreen.toggle();
      setTimeout(() => {
        b.textContent = o.fullscreen.active() ? 'AN' : 'AUS';
        b.setAttribute('aria-pressed', String(o.fullscreen.active()));
      }, 300);
    });
    rows.push(h('div', { class: 'setting' }, h('span', { text: 'Vollbild' }), b));
  }
  // Start at the top: Enter changes nothing on a slider, and Tab goes on from there.
  rows[0].querySelector('input')!.dataset.autofocus = '';
  const close = button('Zurück', o.onClose, { cls: 'mint', key: 'Esc' });
  const actions = h('div', { class: 'button-row' }, close);
  if (o.onDeleteSave) actions.append(button('Spielstand löschen', o.onDeleteSave));
  const panel = h('div', { class: 'panel', role: 'dialog', 'aria-label': 'Einstellungen' }, h('h2', { text: 'EINSTELLUNGEN' }), ...rows, actions);
  return { el: h('div', { class: 'overlay', id: 'settings' }, panel), closable: true, onClose: undefined };
}

export function confirmPanel(title: string, text: string, yes: string, onYes: () => void, onNo: () => void): Modal {
  const no = button('Abbrechen', onNo);
  no.dataset.autofocus = '';
  const panel = h('div', { class: 'panel', role: 'alertdialog', 'aria-label': title }, h('h2', { text: title }), h('div', { class: 'section' }, h('p', { text })), h('div', { class: 'button-row' }, button(yes, onYes, { cls: 'mint' }), no));
  return { el: h('div', { class: 'overlay' }, panel), closable: true };
}

export function aboutPanel(onClose: () => void): Modal {
  const close = button('Zurück', onClose, { cls: 'mint' });
  close.dataset.autofocus = '';
  const strip = h('div', { class: 'palette-strip', 'aria-hidden': 'true' });
  for (const c of PALETTE_HEX) strip.append(h('span', { style: `background:${c}` }));
  const panel = h(
    'div',
    { class: 'panel about', role: 'dialog', 'aria-label': 'Über das Spiel' },
    h('div', { class: 'about-head' }, emblemMark('simple', { cls: 'about-emblem' }), h('div', {}, h('h2', { text: 'DIE ÜBERGABE' }), h('div', { class: 'about-studio', text: 'TEAM_APERTURE · DER DRITTE TEIL' }), h('div', { class: 'about-studio about-version', text: `ALPHA ${VERSION}` }))),
    h('div', { class: 'section' }, h('div', { class: 'title', text: 'KAPITEL 0 · NULLSIGNAL' }), h('p', { text: 'Ein altes Küchenradio, der letzte Bus und eine Anlage, die dich nicht hereinlassen kann. Laut Akte bist du nämlich nie gegangen.' })),
    h('div', { class: 'section' }, h('div', { class: 'title', text: 'KAPITEL 1 · NACH DIR' }), h('p', { text: 'Hinter Schleuse 0-2 liegt die Werkstatt, in der früher Tests gebaut wurden. Zwei alte Bekannte, drei neue – und ein Knopf, der auf einmal auf der anderen Seite klingelt.' })),
    h('div', { class: 'section' }, h('div', { class: 'title', text: 'KAPITEL 2 · VIER AUGEN' }), h('p', { text: 'Zwei Schlüssel, die festklemmen, ein Aufzug, der nie anhält, und ganz oben etwas, das schon lange darauf wartet, dass es jemand findet.' })),
    h('div', { class: 'section' }, h('div', { class: 'title', text: 'KAPITEL 3 · NOCH EINE RUNDE' }), h('p', { text: 'Ein Archiv für Spiele, fünf Räume für fünf Generationen und ein Totenbeschwörer in Teilzeit, der kein einziges davon zu Ende gespielt hat.' })),
    h('div', { class: 'section' }, h('div', { class: 'title', text: 'KAPITEL 4 · BITTE WENDEN' }), h('p', { text: 'Morgen soll die Anlage öffnen, also steht über Nacht ein Foyer aus Sperrholz. Dann meldet sich ein Prüfer an, und der sieht sich immer zuerst die Rückseite an.' })),
    h('div', { class: 'section' }, h('div', { class: 'title', text: 'DARSTELLUNG' }), h('p', { text: 'Alles im Bild ist Code: eine feste Palette aus 28 Farben, Bayer-8×8-Dithering, gebackenes Licht. Isometrische Projektion 2:1, Tiefensortierung nach Bodenfläche, ganzzahlige Pixelskalierung. Auch das Emblem und das Logo werden aus diesen 28 Farben gebaut.' }), strip),
    h('div', { class: 'section' }, h('div', { class: 'title', text: 'TEAM_APERTURE' }), h('p', { text: 'Ein kleiner roter und ein großer grüner Roboter, die sich abklatschen. Ton synthetisch erzeugt · Schriften: Share Tech Mono, Space Mono, VT323 (SIL OFL).' })),
    h('div', { class: 'button-row' }, close),
  );
  return { el: h('div', { class: 'overlay' }, panel), closable: true };
}

export interface ChapterRow {
  id: ChapterId;
  label: string;
  /** The chapter opens with a film that can be watched on its own. */
  film?: boolean;
  name: string;
  unlocked: boolean;
  started: boolean;
  complete: boolean;
  playTime: number;
}

/** Chapter select: continue or replay one chapter; later chapters keep their progress. */
export function chapterPanel(o: { chapters: ChapterRow[]; onPlay: (id: ChapterId) => void; onReplay: (id: ChapterId) => void; onFilm: (id: ChapterId) => void; onClose: () => void }): Modal {
  // The chapter to go on with is preselected.
  const next = o.chapters.find((c) => c.unlocked && !c.complete);
  const rows = o.chapters.map((c) => {
    const status = !c.unlocked
      ? 'GESPERRT · erst das Kapitel davor abschließen'
      : c.complete
        ? `ABGESCHLOSSEN · ${Math.floor(c.playTime / 60)} MIN`
        : c.started
          ? `BEGONNEN · ${Math.floor(c.playTime / 60)} MIN`
          : 'NOCH NICHT BEGONNEN';
    const actions = h('div', { class: 'button-row' });
    if (c.unlocked) {
      const play = button(c.started && !c.complete ? 'Fortsetzen' : c.complete ? 'Ansehen' : 'Starten', () => o.onPlay(c.id), { cls: 'mint', id: `btn-chapter-${c.id}` });
      if (c === next) play.dataset.autofocus = '';
      actions.append(play);
      if (c.started) actions.append(button('Von vorn', () => o.onReplay(c.id), { id: `btn-chapter-${c.id}-replay` }));
      if (c.film) actions.append(button('Vorspann ansehen', () => o.onFilm(c.id), { id: c.id === 0 ? 'btn-film' : `btn-film-${c.id}` }));
    }
    return h(
      'div',
      { class: `section chapter-row ${c.unlocked ? '' : 'locked'}` },
      h('div', { class: 'title', text: `${c.label} — ${c.name}` }),
      h('p', { text: status }),
      actions,
    );
  });
  const close = button('Zurück', o.onClose, { key: 'Esc' });
  if (!next) close.dataset.autofocus = '';
  const panel = h('div', { class: 'panel', role: 'dialog', 'aria-label': 'Kapitel' }, h('h2', { text: 'KAPITEL' }), ...rows, h('div', { class: 'button-row' }, close));
  // On a small window the list opens at the chapter one is in, not at Kapitel 0.
  window.setTimeout(() => panel.querySelector('[data-autofocus]')?.scrollIntoView({ block: 'center' }), 0);
  return { el: h('div', { class: 'overlay', id: 'chapters' }, panel), closable: true };
}
