/**
 * RÄTSEL 1 „Die Ruheplatte“: screws on a clamp. A screw jumps over its neighbour into the
 * empty hole behind it, the one it jumped over drops into H1's little dish. The clamp opens
 * when the last screw sits in the marked hole.
 */

import { C } from '../../art/palette';
import { count, has, isOpen, isStuck, jumps, over, PLATES, replay, solve, type Jump } from '../../game/puzzles/k2/schrauben';
import { bevel, dither, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { disc, ease, helpOf, ring, zahl, type BoardOpts } from './draw';

const W = 206;
const H = 160;
const CELL = 30;
const TOP = 7;
const DISH_Y = TOP + CELL * 4 + 8;
const JUMP_MS = 260;

export interface SchraubenOpts extends BoardOpts {
  /** The clamps to open in one go. */
  rounds: number[];
  round: number;
  jumps: Array<[number, number]>;
  onChange: (round: number, jumps: Array<[number, number]>) => void;
  onSolved: () => void;
}

const TITLE = ['DECKEL · ZUM ÜBEN', 'SCHELLE VON H1', 'SCHELLE VON HATZZ'];
const GOAL = [
  'Schraub zum Üben den Deckel ab: Es darf nur eine Schraube übrig bleiben, und zwar im markierten Loch.',
  'Befreie H1: Von acht Schrauben darf nur eine übrig bleiben, und zwar im markierten Loch.',
  'Befreie HATZZ: Von zwölf Schrauben darf nur eine übrig bleiben, und zwar im markierten Loch.',
];

export function screw(b: Buf, cx: number, cy: number, seed: number, brass: boolean, awake: boolean): void {
  const lo = brass ? C.BR3 : C.S5;
  const mid = brass ? (awake ? C.OCHRE : C.BR4) : awake ? C.S8 : C.S7;
  const hi = brass ? (awake ? C.AMBER : C.OCHRE) : awake ? C.S10 : C.S8;
  disc(b, cx, cy, 10, C.VOID);
  disc(b, cx, cy, 9, (x, y, d) => (d > 7.6 ? (x + y < -3 ? hi : lo) : x + y < -5 ? hi : x + y > 6 ? lo : mid));
  // The slot stands differently on every screw: nobody ever turned them all the same way.
  const a = ((seed * 47) % 180) * (Math.PI / 180);
  for (let k = -6; k <= 6; k++) {
    const x = cx + Math.cos(a) * k;
    const y = cy + Math.sin(a) * k;
    px(b, x, y, C.S1);
    px(b, x + (Math.abs(Math.sin(a)) > 0.7 ? 1 : 0), y + (Math.abs(Math.sin(a)) > 0.7 ? 0 : 1), C.S1);
  }
}

export function schraubenPanel(o: SchraubenOpts): PixelPanel {
  let round = o.round;
  let log: Jump[] = o.jumps.map((j) => [j[0], j[1]]);
  let sel: number | null = null;
  /** The game itself selected `sel` (after a jump), the player has not touched it yet. */
  let kept = false;
  let done = false;
  let anim: { j: Jump; t0: number } | null = null;
  const dead = PLATES.map(() => new Set<number>());

  const plate = () => PLATES[round];
  const pegs = () => replay(plate(), log) ?? plate().start;
  const left = () => Math.round((W - plate().w * CELL) / 2);
  const at = (i: number) => ({ x: left() + (i % plate().w) * CELL + CELL / 2, y: TOP + Math.floor(i / plate().w) * CELL + CELL / 2 });
  const place = (i: number) => `Reihe ${Math.floor(i / plate().w) + 1}, Platz ${(i % plate().w) + 1}`;
  const targets = (i: number) => jumps(plate(), pegs()).filter((j) => j[0] === i);
  const dirOf = (j: Jump) => (Math.abs(j[1] - j[0]) === 2 ? (j[1] > j[0] ? 'rechts' : 'links') : j[1] > j[0] ? 'unten' : 'oben');
  const brass = () => round === 1;

  function draw(b: Buf, t: number, focus: string | null): void {
    const p = plate();
    const now = performance.now();
    if (anim && now - anim.t0 > JUMP_MS) anim = null;
    const m = pegs();
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.2);
    // The clamp: enamelled sheet with rounded corners and red cheeks.
    const x0 = left() - 5;
    const w = p.w * CELL + 10;
    const h = p.h * CELL + 8;
    rect(b, x0 + 1, TOP - 2, w, h + 1, C.VOID);
    bevel(b, x0, TOP - 4, w, h, C.S9, C.WHITE, C.S6, C.VOID);
    dither(b, x0 + 2, TOP + h - 22, w - 4, 15, C.S9, C.S8, 0.45);
    for (const x of [x0 - 5, x0 + w]) {
      rect(b, x, TOP + 24, 5, h - 56, C.RED_D);
      rect(b, x, TOP + 24, 5, 2, C.RED);
    }
    for (let i = 0; i < p.w * p.h; i++) {
      if (!has(p.holes, i)) continue;
      const c = at(i);
      disc(b, c.x, c.y, 8, C.S1);
      ring(b, c.x, c.y, 8, C.S5);
      ring(b, c.x + 0.4, c.y + 0.6, 6, C.S3);
      if (i === p.goal) {
        ring(b, c.x, c.y, 12, C.RED, 2);
        if (!has(m, i)) textC(b, 'ZIEL', c.x + 1, c.y - 2, C.SALMON);
      }
    }
    const can = new Set(jumps(p, m).map((j) => j[0]));
    const moving = anim;
    for (let i = 0; i < p.w * p.h; i++) {
      if (!has(m, i) || (moving && moving.j[1] === i)) continue;
      const c = at(i);
      const up = sel === i ? 2 : 0;
      if (up) disc(b, c.x + 1, c.y + 3, 10, C.S4);
      screw(b, c.x, c.y - up, i + round * 7, brass(), can.has(i));
      if (sel === i) ring(b, c.x, c.y - up, 12, C.CYAN, 2);
    }
    if (sel !== null && !moving)
      for (const j of targets(sel)) {
        const a = at(j[0]);
        const c = at(j[1]);
        const dx = Math.sign(c.x - a.x);
        const dy = Math.sign(c.y - a.y);
        line(b, a.x + dx * 12, a.y + dy * 12, c.x - dx * 11, c.y - dy * 11, C.CYAN, 2);
        ring(b, c.x, c.y, 8 + (o.reducedMotion ? 0 : Math.round(Math.sin(t / 170))), C.CYAN, 2);
        disc(b, c.x, c.y, 2, C.CYAN);
      }
    if (moving) {
      const k = ease((now - moving.t0) / JUMP_MS);
      const a = at(moving.j[0]);
      const c = at(moving.j[1]);
      const o2 = at(over(moving.j));
      // The one it jumped over: down into the dish.
      const q = k * k;
      screw(b, o2.x + (20 - o2.x) * q * 0.4, o2.y + (DISH_Y + 8 - o2.y) * q, over(moving.j) + round * 7, brass(), false);
      screw(b, a.x + (c.x - a.x) * k, a.y + (c.y - a.y) * k - Math.sin(k * Math.PI) * 12, moving.j[0] + round * 7, brass(), true);
    }
    // H1 collects them.
    bevel(b, 4, DISH_Y, W - 8, 21, C.S3, C.S5, C.S2, C.VOID);
    const out = count(p.start) - count(m) - (moving ? 1 : 0);
    for (let i = 0; i < out; i++) {
      const x = 14 + i * 13;
      disc(b, x, DISH_Y + 11, 5, C.VOID);
      disc(b, x, DISH_Y + 10, 5, brass() ? C.BR4 : C.S7);
      line(b, x - 3, DISH_Y + 10 + ((i * 3) % 5) - 2, x + 3, DISH_Y + 10 - ((i * 3) % 5) + 2, C.S1);
    }
    const n = count(m);
    text(b, `NOCH ${n}`, W - 12 - (n > 9 ? 27 : 23), DISH_Y + 8, n === 1 ? C.MINT : C.WHITE);
    if (focus?.startsWith('c.')) {
      const c = at(+focus.slice(2));
      ring(b, c.x, c.y, 14, C.WHITE);
    }
    if (done) for (let i = 0; i < 3; i++) ring(b, at(p.goal).x, at(p.goal).y, 15 + i * 4, C.MINT);
  }

  function hits(): Hit[] {
    const p = plate();
    const m = pegs();
    const out: Hit[] = [];
    for (let i = 0; i < p.w * p.h; i++) {
      if (!has(p.holes, i)) continue;
      const c = at(i);
      const goal = i === p.goal ? ', markiertes Loch' : '';
      const target = sel !== null && targets(sel).some((j) => j[1] === i);
      out.push({
        id: `c.${i}`,
        x: c.x - CELL / 2,
        y: c.y - CELL / 2,
        w: CELL,
        h: CELL,
        label: `${place(i)}${goal}: ${has(m, i) ? `Schraube${targets(i).length ? ', kann springen' : ''}` : target ? 'leeres Loch, hierhin springen' : 'leeres Loch'}`,
        pressed: sel === i,
        disabled: done,
        onClick: () => tap(i),
      });
    }
    return out;
  }

  function tap(i: number): void {
    if (done) return;
    if (sel !== null) {
      const j = targets(sel).find((x) => x[1] === i);
      if (j) {
        jump(j);
        return;
      }
    }
    if (!has(pegs(), i)) sel = null;
    // "Tap a screw, then the hole" has to work for the screw that has just jumped as well.
    else sel = sel === i && !kept ? null : i;
    kept = false;
    o.sfx('click', { volume: 0.6 });
    panel.update();
  }

  function jump(j: Jump): void {
    log = [...log, j];
    sel = null;
    anim = o.reducedMotion ? null : { j, t0: performance.now() };
    o.sfx('ratchet', { volume: 0.5 });
    window.setTimeout(() => o.sfx('tink', { volume: 0.5, rate: 0.9 + (log.length % 5) * 0.08 }), o.reducedMotion ? 0 : JUMP_MS);
    o.onChange(
      round,
      log.map((x) => [x[0], x[1]]),
    );
    // Keep going with the same screw when it can jump again.
    if (targets(j[1]).length && !isOpen(plate(), pegs())) sel = j[1];
    kept = sel !== null;
    if (isOpen(plate(), pegs())) finish();
    panel.update();
  }

  function finish(): void {
    done = true;
    sel = null;
    window.setTimeout(
      () => {
        o.sfx('solved', { volume: 0.7 });
        panel.redraw();
      },
      o.reducedMotion ? 0 : JUMP_MS,
    );
    window.setTimeout(
      () => {
        const next = o.rounds[o.rounds.indexOf(round) + 1];
        if (next === undefined) {
          o.onSolved();
          return;
        }
        round = next;
        help.fresh();
        log = [];
        done = false;
        o.onChange(round, []);
        panel.update();
      },
      o.reducedMotion ? 500 : 1300,
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const m = pegs();
    const n = count(m);
    if (done) return [[round === 0 ? 'Der Deckel ist ab. Genau so geht es auch bei den Schellen.' : 'Die letzte Schraube sitzt im markierten Loch. Die Schelle springt auf!', 'ok']];
    if (n === 1) return [['Nur noch eine Schraube, aber sie steckt im falschen Loch. Nimm ein paar Sprünge zurück.', 'err']];
    if (isStuck(plate(), m)) return [[`Hier kann keine Schraube mehr springen, und es sind noch ${zahl(n)} da. Nimm ein paar Sprünge zurück.`, 'err']];
    const out: string[] = [`Noch ${zahl(n)} Schrauben. ${zahl(n - 1)[0].toUpperCase()}${zahl(n - 1).slice(1)} davon ${n === 2 ? 'muss' : 'müssen'} noch raus.`];
    if (sel === null) out.push('Such dir eine helle Schraube aus. Die hellen können gerade springen.');
    else {
      const ds = targets(sel).map(dirOf);
      out.push(ds.length ? `Diese Schraube kann nach ${ds.join(' oder nach ')} springen. Tipp auf das blaue Loch.` : 'Diese Schraube kann gerade nicht springen: Sie braucht eine Nachbarin und gleich dahinter ein leeres Loch.');
    }
    return out;
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Eine Schraube, die ganz allein steht, kommt nie wieder zu den anderen. Lass also keine zurück, sondern arbeite dich von außen nach innen vor.';
    if (stage === 2) return 'Denk vom Ende her: Der letzte Sprung muss im markierten Loch landen. Dafür braucht es kurz vorher eine Schraube direkt neben dem Loch und eine zweite gleich dahinter, in einer Linie.';
    const p = plate();
    if (isOpen(p, pegs())) return 'Fertig!';
    for (let k = log.length; k >= 0; k--) {
      const m = replay(p, log.slice(0, k));
      const way = m === null ? null : solve(p, m, dead[round]);
      if (!way) continue;
      const [a] = way;
      const say = `die Schraube von ${place(a[0])} nach ${dirOf(a)}`;
      if (k === log.length) return `Von hier geht es auf. Als Nächstes springt ${say}.`;
      const back = log.length - k;
      return `So geht es leider nicht mehr auf. Nimm ${back === 1 ? 'einen Sprung' : `${zahl(back)} Sprünge`} zurück, danach springt ${say}.`;
    }
    return 'Fang noch einmal von vorn an.';
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'schrauben',
    tag: '◤ RUHEPLATTE',
    title: () => TITLE[round],
    aria: 'Ruheplatte: Schrauben überspringen, bis nur noch eine übrig ist',
    w: W,
    h: H,
    goal: () => GOAL[round],
    steps: () => ['Tipp auf eine Schraube und dann auf das Loch, in das sie springen soll.', 'Eine Schraube springt über ihre Nachbarin in das leere Loch gleich dahinter: nach links, rechts, oben oder unten.', 'Die übersprungene Schraube fällt heraus. Am Ende bleibt eine einzige, im roten Loch.'],
    legend: () => [
      { icon: (b) => screw(b, 10, 10, 3, brass(), true), w: 21, h: 21, text: 'Kann gerade springen.' },
      { icon: (b) => (disc(b, 10, 10, 6, C.S1), ring(b, 10, 10, 10, C.RED, 2)), w: 21, h: 21, text: 'Hier muss die letzte Schraube landen.' },
    ],
    draw,
    hits,
    readout,
    actions: () => [
      {
        id: 'undo',
        label: '↶ Rückgängig',
        key: 'U',
        disabled: !log.length || done,
        onClick: () => {
          log = log.slice(0, -1);
          sel = null;
          anim = null;
          o.sfx('click');
          o.onChange(
            round,
            log.map((x) => [x[0], x[1]]),
          );
          panel.update();
        },
      },
      {
        id: 'reset',
        label: 'Von vorn',
        disabled: !log.length || done,
        onClick: () => {
          log = [];
          sel = null;
          anim = null;
          o.sfx('click');
          o.onChange(round, []);
          panel.update();
        },
      },
    ],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => anim !== null || (sel !== null && !o.reducedMotion),
    finishing: () => done,
  });
  // The last jump is saved at once, the open clamp only a moment later. Whoever reloads in between
  // comes back to a clamp that is open already: it goes on from there, without asking for the jump again.
  if (isOpen(plate(), pegs())) {
    finish();
    panel.update();
  }
  return panel;
}

