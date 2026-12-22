/**
 * DUNKELPROTOKOLL, the spin-off nobody dared to release: a dark maze in first person, seen
 * by lightning. Everything moves only when the player does. What hunts them has a red eye, a
 * clipboard and a perfectly reasonable request.
 */

import { C } from '../../art/palette';
import { act, AHEAD, ALL_PAGES, distances, lightning, MAZE, PAGE_AT, SIZE, startOf, wall, type Act, type Dark } from '../../game/puzzles/k3/dunkel';
import { arrowHead, bevel, dither, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { disc, helpOf, ring, zahl, type BoardOpts } from '../k2/draw';
import { bayer } from '../../art/dither';

const W = 206;
const VIEW = { x: 4, y: 12, w: 146, h: 104 };
const MAP = { x: 155, y: 22, c: 5 };
const BTN_Y = VIEW.y + VIEW.h + 7;
const H = BTN_Y + 31;

export interface DunkelOpts extends BoardOpts {
  visits: number;
  /** Lightning may flash the whole picture. */
  flicker: boolean;
  /** V-TGM watches; called when something happens for the first time. */
  comment: (what: 'start' | 'auge' | 'blatt' | 'besuch' | 'alle') => string | null;
  onChange: (visits: number) => void;
  onSolved: () => void;
}

const ORDER: Act[] = ['links', 'vor', 'warten', 'rechts'];
const NAME: Record<Act, string> = { vor: 'Einen Schritt vorwärts', links: 'Nach links umdrehen', rechts: 'Nach rechts umdrehen', warten: 'Einen Schritt lang warten' };
const FACING = ['NORDEN', 'OSTEN', 'SÜDEN', 'WESTEN'];
/** Dark to light, for a corridor in a thunderstorm. */
const RAMP = [C.VOID, C.S1, C.S2, C.S3, C.S4, C.S5, C.S6, C.S7, C.S8, C.S9];

export function dunkelPanel(o: DunkelOpts): PixelPanel {
  let d: Dark = { ...startOf(), visits: o.visits };
  let done = false;
  let note: [string, 'ok' | 'err'] | null = null;
  let comment = o.comment('start');
  let flash = o.reducedMotion || !o.flicker ? 0 : performance.now();
  let sawEye = false;

  /** How far the unit is along the way we are looking, or 0. */
  function eyeAt(): number {
    const [dx, dy] = AHEAD[d.dir];
    for (let k = 1; k < 9; k++) {
      const x = d.x + dx * k;
      const y = d.y + dy * k;
      if (wall(x, y)) return 0;
      if (x === d.vx && y === d.vy) return k;
    }
    return 0;
  }

  function view(b: Buf, t: number): void {
    const { x: X, y: Y, w: vw, h: vh } = VIEW;
    const bright = lightning(d);
    const since = performance.now() - flash;
    const boost = bright && flash && since < 260 ? 2.4 * (1 - since / 260) : 0;
    const [fx, fy] = AHEAD[d.dir];
    const rx = -fy;
    const ry = fx;
    const ex = d.x + 0.5 - fx * 0.38;
    const ey = d.y + 0.5 - fy * 0.38;
    const far = bright ? 9 : 2.1;
    const shade = (dist: number, side: number) => Math.max(0, Math.min(9, (bright ? 7.2 : 3.6) * (1 - dist / far) + boost - side * 1.1));
    const put = (x: number, y: number, v: number) => {
      const lo = Math.floor(v);
      px(b, X + x, Y + y, RAMP[Math.max(0, Math.min(9, lo + (bayer(x, y) < v - lo ? 1 : 0)))]);
    };
    for (let i = 0; i < vw; i++) {
      const s = ((i + 0.5) / vw) * 2 - 1;
      const dx = fx + rx * s * 0.78;
      const dy = fy + ry * s * 0.78;
      // March through the grid cell by cell.
      let mx = Math.floor(ex);
      let my = Math.floor(ey);
      const sx = Math.sign(dx) || 1;
      const sy = Math.sign(dy) || 1;
      const ddx = Math.abs(1 / (dx || 1e-9));
      const ddy = Math.abs(1 / (dy || 1e-9));
      let tx = (sx > 0 ? mx + 1 - ex : ex - mx) * ddx;
      let ty = (sy > 0 ? my + 1 - ey : ey - my) * ddy;
      let side = 0;
      let dist = 0;
      for (let k = 0; k < 24; k++) {
        if (tx < ty) {
          dist = tx;
          tx += ddx;
          mx += sx;
          side = 0;
        } else {
          dist = ty;
          ty += ddy;
          my += sy;
          side = 1;
        }
        if (wall(mx, my)) break;
      }
      const u = (((side ? ex + dx * dist : ey + dy * dist) % 1) + 1) % 1;
      const hh = Math.min(vh * 1.4, (vh * 0.86) / Math.max(0.12, dist));
      const top = Math.round(vh / 2 - hh / 2);
      const bot = Math.round(vh / 2 + hh / 2);
      const v = shade(dist, side);
      for (let y = 0; y < vh; y++) {
        if (y < top || y > bot) {
          // Floor and ceiling by distance; the ceiling is pipes, the floor is wet.
          const row = Math.abs(y - vh / 2) / (vh * 0.43);
          const dd = 1 / Math.max(0.02, row);
          put(i, y, shade(dd, 0) * (y < vh / 2 ? 0.35 : 0.6));
        } else {
          const w = (y - top) / Math.max(1, bot - top);
          const seam = (u < 0.03 || u > 0.97 || Math.abs(w - 0.5) < 0.012 || w > 0.93) && hh > 24 ? 1.6 : 0;
          put(i, y, v - seam);
        }
      }
    }
    // Pages and the unit stand in the corridor straight ahead.
    const [ax, ay] = AHEAD[d.dir];
    const things: Array<{ k: number; page: boolean }> = [];
    for (let k = 1; k < 9; k++) {
      const x = d.x + ax * k;
      const y = d.y + ay * k;
      if (wall(x, y)) break;
      PAGE_AT.forEach(([px0, py0], i) => !(d.pages & (1 << i)) && px0 === x && py0 === y && things.push({ k, page: true }));
      if (d.vx === x && d.vy === y) things.push({ k, page: false });
    }
    for (const th of things.reverse()) {
      const dist = th.k + 0.38;
      const size = (vh * 0.86) / dist;
      const cx = X + vw / 2;
      const floor = Y + vh / 2 + size / 2;
      if (th.page) {
        if (!bright && th.k > 1) continue;
        const w = Math.max(3, size * 0.2);
        const y = floor - size * 0.3;
        rect(b, cx - w / 2, y - w * 0.65, w, w * 1.3, C.WHITE);
        for (let k = 1; k < 4 && w > 6; k++) rect(b, cx - w / 2 + 2, y - w * 0.65 + k * w * 0.3, w - 4, 1, C.S6);
        continue;
      }
      unit(b, cx, floor, size, bright || th.k === 1, t);
    }
    frame(b, X - 1, Y - 1, vw + 2, vh + 2, C.S5);
    // Rain on the lens.
    if (!o.reducedMotion) for (let i = 0; i < 9; i++) px(b, X + ((i * 53 + Math.floor(t / 90) * 7) % vw), Y + ((i * 37 + Math.floor(t / 30)) % vh), C.S5);
  }

  /** A maintenance unit with one red eye. Seen up close it is holding a biro. */
  function unit(b: Buf, cx: number, floor: number, size: number, lit: boolean, t: number): void {
    const h = size * 0.74;
    const w = size * 0.3;
    const y = floor - h;
    if (lit) {
      for (let j = 0; j < h; j++) {
        const k = j / h;
        const r = k < 0.3 ? w * 0.42 : k < 0.36 ? w * 0.16 : w * (0.34 + k * 0.22);
        rect(b, cx - r, y + j, r * 2, 1, k < 0.3 ? C.S3 : C.S2);
        px(b, cx - r, y + j, C.S6);
      }
      // The clipboard, held out in the friendliest way.
      const q = Math.max(3, size * 0.16);
      rect(b, cx + w * 0.42, y + h * 0.48, q, q * 1.3, C.OCHRE);
      rect(b, cx + w * 0.42 + 1, y + h * 0.48 + 2, Math.max(1, q - 2), Math.max(1, q * 1.3 - 3), C.WHITE);
      if (size > 40) for (let k = 0; k < 5; k++) px(b, cx + w * 0.42 + q + k * 0.5, y + h * 0.48 - 2 + k, C.CYAN);
    }
    const r = Math.max(1, size * 0.05);
    const pulse = o.reducedMotion ? 0 : Math.sin(t / 300);
    ring(b, cx, y + h * 0.15, r + 2 + pulse, C.RED_D);
    disc(b, cx, y + h * 0.15, r, C.RED);
    px(b, cx, y + h * 0.15, C.PEACH);
  }

  function map(b: Buf): void {
    const { x, y, c } = MAP;
    text(b, 'KARTE', x, y - 9, C.S7);
    rect(b, x - 1, y - 1, SIZE * c + 2, SIZE * c + 2, C.VOID);
    frame(b, x - 1, y - 1, SIZE * c + 2, SIZE * c + 2, C.S4);
    for (let j = 0; j < SIZE; j++)
      for (let i = 0; i < SIZE; i++) {
        if (!d.seen.has(j * SIZE + i)) continue;
        rect(b, x + i * c, y + j * c, c, c, C.S4);
        for (const [dx, dy] of AHEAD) if (MAZE[j + dy]?.[i + dx] === '#') rect(b, x + (i + dx) * c, y + (j + dy) * c, c, c, C.S2);
      }
    PAGE_AT.forEach(([px0, py0], k) => {
      if (d.pages & (1 << k)) return;
      if (d.seen.has(py0 * SIZE + px0)) rect(b, x + px0 * c + 1, y + py0 * c + 1, 3, 3, C.WHITE);
    });
    if (eyeAt() && (lightning(d) || eyeAt() === 1)) rect(b, x + d.vx * c + 1, y + d.vy * c + 1, 3, 3, C.RED);
    const mx = x + d.x * c + 2;
    const my = y + d.y * c + 2;
    rect(b, mx - 1, my - 1, 3, 3, C.CYAN);
    px(b, mx + AHEAD[d.dir][0] * 2, my + AHEAD[d.dir][1] * 2, C.WHITE);
    text(b, 'BLÄTTER', x, y + SIZE * c + 6, C.S7);
    for (let k = 0; k < 3; k++) {
      const got = !!(d.pages & (1 << k));
      rect(b, x + k * 14, y + SIZE * c + 14, 10, 13, got ? C.WHITE : C.S1);
      frame(b, x + k * 14, y + SIZE * c + 14, 10, 13, got ? C.S9 : C.S4);
      if (got) for (let j = 0; j < 3; j++) rect(b, x + k * 14 + 2, y + SIZE * c + 17 + j * 3, 6, 1, C.S6);
    }
    const left = (4 - (d.steps % 4)) % 4;
    text(b, 'BLITZ', x, y + SIZE * c + 32, C.S7);
    for (let k = 0; k < 4; k++) rect(b, x + 24 + k * 5, y + SIZE * c + 32, 3, 5, k < 4 - left ? C.AMBER : C.S2);
  }

  function draw(b: Buf, t: number, focus: string | null): void {
    rect(b, 0, 0, W, H, C.VOID);
    text(b, 'DUNKELPROTOKOLL', 5, 3, C.RED);
    text(b, `BLICK NACH ${FACING[d.dir]}`, 74, 3, C.S7);
    view(b, t);
    map(b);
    ORDER.forEach((a, i) => {
      const r = btn(i);
      bevel(b, r.x, r.y, r.w, r.h, C.S2, C.S4, C.VOID, focus === `a.${a}` ? C.WHITE : C.RED_D);
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2 - 3;
      const c = done ? C.S4 : C.S9;
      if (a === 'vor') {
        arrowHead(b, cx, cy - 5, 0, -1, c, 6);
        rect(b, cx - 1, cy + 1, 3, 5, c);
      } else if (a === 'warten') {
        rect(b, cx - 4, cy - 4, 3, 9, c);
        rect(b, cx + 2, cy - 4, 3, 9, c);
      } else {
        const s = a === 'links' ? -1 : 1;
        rect(b, cx - (s > 0 ? 6 : -1), cy - 3, 6, 2, c);
        rect(b, cx - s * 6 - (s > 0 ? 0 : 1), cy - 3, 2, 8, c);
        arrowHead(b, cx + s * 6, cy - 2, s, 0, c, 5);
      }
      textC(b, { vor: 'VOR', warten: 'WARTEN', links: 'DREHEN', rechts: 'DREHEN' }[a], cx, r.y + r.h - 9, C.S7);
    });
    if (done) {
      const y = VIEW.y + 34;
      bevel(b, 16, y, 122, 40, C.WHITE, C.WHITE, C.S8, C.VOID);
      textC(b, 'FORMULAR 7-B', 77, y + 6, C.S3);
      textC(b, 'DREIFACH, VOLLSTÄNDIG', 77, y + 14, C.S5);
      for (let k = 0; k < 40; k++) px(b, 54 + k, y + 30 + Math.round(Math.sin(k * 0.7) * 3 * (1 - k / 60)), C.CYAN);
      rect(b, 46, y + 34, 60, 1, C.S7);
    }
  }
  const btn = (i: number) => ({ x: 4 + i * 50, y: BTN_Y, w: 48, h: 29 });

  const hits = (): Hit[] => ORDER.map((a, i): Hit => ({ id: `a.${a}`, ...btn(i), label: NAME[a], disabled: done, onClick: () => press(a) }));

  function press(a: Act): void {
    if (done) return;
    const was = lightning(d);
    const r = act(d, a);
    d = r.d;
    note = null;
    comment = null;
    if (a === 'vor' || a === 'warten') {
      if (r.what !== 'wand') o.sfx('step', { volume: 0.5 });
      if (lightning(d) && !was) {
        o.sfx('thunder', { volume: 0.6 });
        if (!o.reducedMotion && o.flicker) flash = performance.now();
      }
    }
    if (r.what === 'wand') {
      note = ['Eine Wand. Kalt, nass und ziemlich endgültig.', 'err'];
      o.sfx('bump', { volume: 0.4 });
    } else if (r.what === 'blatt') {
      const n = [1, 2, 4].filter((k) => d.pages & k).length;
      note = [`Blatt ${n} von 3! ${['Oben steht „Formular 7-B, Original“.', 'Darauf steht „Durchschlag für die Akten“.', 'Darauf steht „Durchschlag für den Durchschlag“. Jetzt ist es vollständig.'][n - 1]}`, 'ok'];
      comment = o.comment(n === 3 ? 'alle' : 'blatt');
      o.sfx('paper', { volume: 0.7 });
    } else if (r.what === 'unvollstaendig') {
      note = [`Es steht direkt vor dir. Das rote Auge kommt näher. „DAS FORMULAR IST UNVOLLSTÄNDIG“, sagt es und geht wieder. ${d.visits > 1 ? 'Es klingt langsam etwas traurig.' : 'Die Tür macht es leise zu.'}`, 'err'];
      comment = o.comment('besuch');
      o.sfx('organ', { volume: 0.5 });
      o.onChange(d.visits);
    } else if (r.what === 'unterschrieben') {
      done = true;
      o.sfx('solved', { volume: 0.8 });
      window.setTimeout(() => o.onSolved(), o.reducedMotion ? 1600 : 2600);
    }
    if (!sawEye && eyeAt() && (lightning(d) || eyeAt() === 1)) {
      sawEye = true;
      comment = comment ?? o.comment('auge');
    }
    panel.update();
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [['Es unterschreibt. Dreimal. Dann sagt es: „DANKE. ENDLICH.“ Und irgendwo hört es auf zu regnen.', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (note) out.push(note);
    if (comment) out.push(comment);
    const e = eyeAt();
    if (!note && e && (lightning(d) || e === 1)) out.push([`Da vorn leuchtet ein rotes Auge, ${e === 1 ? 'genau vor dir' : `${zahl(e)} Schritte entfernt`}.`, 'err']);
    const n = [1, 2, 4].filter((k) => d.pages & k).length;
    if (!out.length) out.push(d.pages === ALL_PAGES ? 'Du hast alle drei Blätter. Jetzt musst du nicht mehr weglaufen. Bleib stehen und lass es kommen!' : n ? `Noch ${zahl(3 - n, 'ein')} ${n === 2 ? 'Blatt' : 'Blätter'}. Irgendwo tropft es.` : 'Es ist dunkel, und es regnet. In diesem Gang liegen drei Blätter Papier.');
    return out;
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Bei jedem vierten Schritt blitzt es, und du siehst den ganzen Gang. Drehen kostet keinen Schritt. Du kannst dich also bei jedem Blitz in Ruhe einmal im Kreis umsehen!';
    if (stage === 2) return 'Die drei Blätter liegen in drei verschiedenen Ecken: oben rechts, unten rechts und unten links. Und was dich da verfolgt, will nur ein vollständiges Formular. Weh tut es nicht.';
    if (d.pages === ALL_PAGES) return 'Du hast alles. Warte einfach, bis es bei dir ist.';
    const left = PAGE_AT.filter((_, k) => !(d.pages & (1 << k)));
    const far = left.map((p) => ({ p, f: distances(p[0], p[1]) })).sort((a, b) => a.f[d.y * SIZE + d.x] - b.f[d.y * SIZE + d.x])[0];
    const dir = AHEAD.findIndex(([dx, dy]) => !wall(d.x + dx, d.y + dy) && far.f[(d.y + dy) * SIZE + d.x + dx] < far.f[d.y * SIZE + d.x]);
    return `Zum nächsten Blatt sind es ${far.f[d.y * SIZE + d.x]} Schritte. Geh jetzt nach ${FACING[dir][0] + FACING[dir].slice(1).toLowerCase()}.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'dunkel',
    tag: '◤ AUSSER BETRIEB',
    title: 'DUNKELPROTOKOLL',
    aria: 'Dunkelprotokoll: ein dunkler Irrgang aus der Ich-Perspektive',
    w: W,
    h: H,
    goal: () => 'Finde die drei Blätter in dem dunklen Gang. Und dann finde heraus, was das rote Auge eigentlich von dir will.',
    steps: () => [
      'Geh vorwärts oder dreh dich um. Nichts bewegt sich, solange du keinen Schritt machst.',
      'Bei jedem vierten Schritt blitzt es. Dann siehst du den ganzen Gang, sonst nur das nächste Feld.',
      'Was du gesehen hast, zeichnet die Karte rechts mit.',
      'Du kannst hier nicht verlieren. Es fühlt sich nur so an.',
    ],
    draw,
    hits,
    readout,
    actions: () => [],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion,
    finishing: () => done,
    onArrow: (k) => press(({ up: 'vor', down: 'warten', left: 'links', right: 'rechts' } as const)[k]),
  });
  panel.el.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const a = ({ KeyW: 'vor', KeyS: 'warten', KeyA: 'links', KeyD: 'rechts' } as const)[e.code as 'KeyW'];
    if (a) press(a);
  });
  void dither;
  return panel;
}
