/**
 * Film player: short pixel-art films (the prologue's opening, the lift ride in Kapitel 2)
 * shown in place of the game view, with captions. A film is a list of shots, a shot a
 * list of beats (one caption each). Beats move on by themselves after a comfortable
 * reading time; a tap moves on at once, Escape or the button skips the rest.
 */

import type { Ambience, AudioEngine, SfxName, Track } from '../audio/audio';
import { computeLayout, isPortraitViewport } from '../game/display';
import type { Modal } from '../ui/ui';
import { button, h } from '../ui/dom';
import { veilRect } from './raster';
import { C } from '../art/palette';

export interface Size {
  W: number;
  H: number;
  portrait: boolean;
  /** Lowest line that is not covered by the caption. */
  safe: number;
}

export interface Beat {
  /** Caption. Without one the beat only shows the picture. */
  text?: string;
  /** Name in front of the caption when somebody speaks. */
  who?: string;
  /** Extra class for the caption (e.g. a sign's lettering). */
  style?: 'sign';
  /** Time on screen in ms (default: from the reading length). */
  ms?: number;
  sfx?: SfxName | Array<[SfxName, number, { volume?: number; rate?: number }?]>;
  ambience?: Ambience;
  music?: Track;
}

/** Where the film is right now; `still` asks for a calm picture (reduced motion). */
export interface Now {
  /** Seconds since the shot began. */
  t: number;
  beat: number;
  /** Seconds since the beat began. */
  bt: number;
  still: boolean;
  /** A camera may flash. */
  blitz: boolean;
  /** 0→1 over `dur` seconds, starting `delay` seconds into beat `beat` (1 at once when still). */
  ease: (beat: number, dur: number, delay?: number) => number;
}

export type Draw = (g: CanvasRenderingContext2D, now: Now) => void;

export interface Shot {
  id: string;
  beats: Beat[];
  ambience?: Ambience;
  music?: Track;
  /** Paints the layers for this size; called again after a resize. */
  make: (s: Size) => Draw;
  /** Cut from / to black without a dissolve. */
  cutIn?: boolean;
  cutOut?: boolean;
}

export interface FilmOpts {
  title: string;
  shots: Shot[];
  audio: AudioEngine;
  reducedMotion: boolean;
  /** Whether the screen may flicker. */
  flicker?: boolean;
  /** Characters per second the captions are timed for (0 = very quick reader). */
  textSpeed: number;
  skipLabel?: string;
  open: (m: Modal) => void;
  close: (el: HTMLElement) => void;
  /** Development: start at this shot / beat and hold it. */
  at?: { shot: number; beat: number; hold?: boolean };
  /**
   * Music and room tone once the film is over. Left out, both go back to what they were when it began: a
   * film shown in the middle of a scene must not leave its room silent. A chapter's opening asks for silence
   * (the room that follows sets its own), and a scene whose film has started its music says so to keep it.
   */
  after?: { music?: Track; ambience?: Ambience };
}

const FADE_OUT = 0.55;
const FADE_IN = 0.75;
const FRAME = 1000 / 30;
/** A key or tap still meant for what was there before does not count (ms). */
const GRACE = 350;
/** That long after a caption came up a busy phone may still be handing on a tap from before (ms). */
const LATE = 900;

const smooth = (v: number): number => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

/** Keeps names like V-TGM together at the end of a line. */
function unbroken(text: string): Array<string | HTMLElement> {
  return text.split(/([A-Z0-9]+-[A-Z0-9]+)/).map((t, i) => (i % 2 ? h('span', { class: 'nb', text: t }) : t));
}

/** Comfortable reading time for a caption (ms). */
export function readingTime(text: string, textSpeed: number): number {
  return Math.max(2600, lesezeit(text.length, textSpeed));
}

/** How long so many characters take to read at the chosen „Textgeschwindigkeit“, without the floor for short lines. */
function lesezeit(zeichen: number, textSpeed: number): number {
  const perChar = textSpeed <= 0 ? 42 : textSpeed > 70 ? 48 : textSpeed < 45 ? 74 : 58;
  return 1300 + zeichen * perChar;
}

/** Plays a film; resolves with false when it was skipped. */
export function playFilm(o: FilmOpts): Promise<boolean> {
  return new Promise((resolve) => {
    const canvas = h('canvas', { class: 'film-canvas', 'aria-hidden': 'true' }) as HTMLCanvasElement;
    const g = canvas.getContext('2d')!;
    const crt = h('div', { class: 'crt-layer', 'aria-hidden': 'true' });
    const stage = h('div', { class: 'film-stage' }, canvas, crt);
    const cap = h('div', { class: 'film-cap', 'aria-live': 'polite' });
    const skip = button(o.skipLabel ?? 'Überspringen', () => finish(false), { key: 'Esc', aria: 'Film überspringen' });
    skip.classList.add('film-skip');
    const touch = window.matchMedia?.('(pointer: coarse)').matches;
    const hint = h('div', { class: 'film-hint', text: touch ? 'Tippen: weiter' : 'Enter oder Klick: weiter' });
    const el = h('div', { class: 'film', role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title, tabindex: '-1', 'data-autofocus': '' }, stage, cap, hint, skip);

    let size: Size = { W: 0, H: 0, portrait: false, safe: 0 };
    let shot = o.at?.shot ?? 0;
    let beat = o.at?.beat ?? 0;
    let t = 0;
    let bt = 0;
    /** Start time (shot clock) of every beat so far. */
    let started: number[] = [];
    let fade: 'in' | 'none' | 'out' = 'in';
    let ft = 0;
    let draw: Draw = () => undefined;
    let last = performance.now();
    /** When the caption on the screen came up, and from when on a key or tap means that one. */
    let shown = last;
    let counts = last + GRACE;
    let acc = 0;
    let raf = 0;
    let done = false;
    /** A shot has been started, so there is a picture that a new size has to paint again. */
    let begun = false;
    const timers: number[] = [];

    const layout = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const portrait = isPortraitViewport(vw, vh);
      // Upright, the caption stands under the picture: the picture leaves it room for seven lines (band, gap, 7 × 27 px).
      const l = computeLayout({ width: vw, height: portrait ? Math.max(160, Math.min(vh * 0.62, vw * 1.3, vh - 290)) : vh }, window.devicePixelRatio || 1, portrait);
      el.classList.toggle('portrait', portrait);
      el.style.setProperty('--px', `${l.cssPx}px`);
      stage.style.width = `${l.cssW}px`;
      stage.style.height = `${l.cssH}px`;
      if (l.gameW === size.W && l.gameH === size.H && portrait === size.portrait) return;
      canvas.width = l.gameW;
      canvas.height = l.gameH;
      size = { W: l.gameW, H: l.gameH, portrait, safe: portrait ? l.gameH - 6 : l.gameH - 46 };
      // Before the first shot has begun there is nothing to paint again: `startShot` paints it for this size.
      // (Every film used to paint its first picture twice and throw one of the two away.)
      if (begun) draw = o.shots[shot].make(size);
    };

    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const before = { music: o.audio.wantedMusic, ambience: o.audio.wantedAmbience };

    const startBeat = (byHand = false) => {
      const b = o.shots[shot].beats[beat];
      bt = 0;
      started[beat] = t;
      cap.replaceChildren();
      if (b.text) {
        const p = h('p', { class: b.style ?? '' }, ...(b.who ? [h('b', { text: b.who })] : []), h('span', {}, ...unbroken(b.text)));
        cap.append(p);
      }
      if (b.ambience) o.audio.ambience(b.ambience);
      if (b.music) o.audio.music(b.music);
      // The film's sounds go through a path of their own, which ends with the film.
      if (typeof b.sfx === 'string') o.audio.sfx(b.sfx, { film: true });
      else for (const [n, at, opt] of b.sfx ?? []) later(at, () => !done && o.audio.sfx(n, { ...opt, film: true }));
      shown = performance.now();
      counts = shown + (byHand ? 0 : GRACE);
    };

    const startShot = () => {
      const s = o.shots[shot];
      t = 0;
      started = [];
      for (let i = 0; i < beat; i++) started[i] = 0;
      for (const id of timers.splice(0)) window.clearTimeout(id);
      begun = true;
      draw = s.make(size);
      if (s.ambience) o.audio.ambience(s.ambience);
      if (s.music) o.audio.music(s.music);
      fade = s.cutIn ? 'none' : 'in';
      ft = 0;
      startBeat();
    };

    /**
     * The player moves on. What counts is when the finger came down: a phone that is still painting the
     * next picture hands a tap on late, and nobody skips a line that was not there yet.
     */
    const push = (at: number) => {
      if (at < counts && performance.now() - shown < LATE) return;
      next(true);
    };

    const next = (byHand = false) => {
      if (done || fade === 'out') return;
      if (beat + 1 < o.shots[shot].beats.length) {
        // Whoever taps on has left this caption: its sounds that are still to come stay away (the rungs of a
        // ladder used to go on being climbed under the next two captions).
        if (byHand) for (const id of timers.splice(0)) window.clearTimeout(id);
        beat++;
        startBeat(byHand);
        return;
      }
      fade = 'out';
      ft = 0;
      cap.replaceChildren();
      if (o.shots[shot].cutOut) nextShot();
    };

    const nextShot = () => {
      if (shot + 1 >= o.shots.length) {
        finish(true);
        return;
      }
      shot++;
      beat = 0;
      startShot();
    };

    const finish = (watched: boolean) => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      for (const id of timers) window.clearTimeout(id);
      window.removeEventListener('resize', layout);
      window.removeEventListener('keydown', onKey, true);
      o.audio.endFilm();
      o.audio.music(o.after?.music ?? before.music);
      o.audio.ambience(o.after?.ambience ?? before.ambience);
      if (el.isConnected) o.close(el);
      resolve(watched);
    };

    const frame = (ts: number) => {
      if (done) return;
      raf = requestAnimationFrame(frame);
      const d = Math.min(100, ts - last);
      last = ts;
      acc += d;
      if (acc < FRAME - 2) return;
      const dt = Math.min(0.12, acc / 1000);
      acc = 0;
      t += dt;
      bt += dt;
      ft += dt;
      const s = o.shots[shot];
      const now: Now = {
        t: o.reducedMotion ? 0 : t,
        beat,
        bt: o.reducedMotion ? 9 : bt,
        still: o.reducedMotion,
        blitz: !o.reducedMotion && o.flicker !== false,
        ease: (b, dur, delay = 0) => {
          if (beat < b || started[b] === undefined) return 0;
          if (o.reducedMotion) return 1;
          return smooth((t - started[b] - delay) / Math.max(0.001, dur));
        },
      };
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.fillStyle = '#07080d';
      g.fillRect(0, 0, size.W, size.H);
      draw(g, now);
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (fade === 'in') {
        const k = ft / (o.reducedMotion ? 0.25 : FADE_IN);
        veilRect(g, 0, 0, size.W, size.H, C.VOID, 1 - k);
        if (k >= 1) fade = 'none';
      } else if (fade === 'out') {
        const k = ft / (o.reducedMotion ? 0.25 : FADE_OUT);
        veilRect(g, 0, 0, size.W, size.H, C.VOID, k);
        if (k >= 1) nextShot();
        return;
      }
      const b = s.beats[beat];
      const lang = b.text ? ((b.who ?? '') + b.text).length : 0;
      // A beat with its own time keeps it as a minimum; „Textgeschwindigkeit“ may only ever add to it.
      const hold = b.ms !== undefined ? Math.max(b.ms, lang ? lesezeit(lang, o.textSpeed) : 0) : lang ? readingTime((b.who ?? '') + b.text!, o.textSpeed) : 2000;
      if (!o.at?.hold && bt * 1000 >= hold) next();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter' || e.code === 'ArrowRight' || e.code === 'KeyE') {
        if ((document.activeElement as HTMLElement | null) === skip && (e.code === 'Enter' || e.code === 'Space')) return;
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) push(e.timeStamp);
      }
    };
    el.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('button')) return;
      push(e.timeStamp);
    });
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', layout);

    o.open({ el, closable: true, onClose: () => finish(false) });
    layout();
    startShot();
    raf = requestAnimationFrame((ts) => {
      last = ts;
      frame(ts);
    });
  });
}
