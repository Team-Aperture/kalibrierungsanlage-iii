/**
 * RÄTSEL 3 „Springinsfeld“ as an arcade screen. He cannot stand still, so he never does: he
 * runs all the time, and the moment a part is put down or taken out he starts again from the
 * left with the world as it now is. A dotted track shows the whole way he is going to take
 * (white), and where it turns into a circle (yellow). Nobody has to press start and wait to
 * find out what a part does.
 */

import { C } from '../../art/palette';
import { coins, empty, height, LEVELS, places, remaining, run, solutions, width, type Part, type Run, type Runner, type Setup } from '../../game/puzzles/k3/spring';
import { arrowHead, bevel, dither, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { bigC, helpOf, zahl, type BoardOpts } from '../k2/draw';
import { sprite, spriteC, type Ink } from './draw';

const W = 206;
const FIELD = { x: 7, y: 14, w: 192, h: 128 };
const TRAY = FIELD.y + FIELD.h + 7;
const H = TRAY + 33;
/** Milliseconds for one cell. Slow enough to follow, fast enough for somebody who cannot stand still. */
const TICK = 115;
/** He blinks at the start for a moment whenever the world has changed. */
const POOF = 320;

export interface SpringOpts extends BoardOpts {
  round: number;
  setup: Setup;
  runs: number;
  onChange: (round: number, setup: Setup, runs: number) => void;
  onSolved: () => void;
}

const TITLE = ['DEMO', 'WELT 1', 'WELT 2 · DIE LETZTE'];
const KINDS: Part[] = ['feder', 'schild', 'brett'];
const PART: Record<Part, { name: string; a: string; what: string }> = {
  feder: { name: 'Trampolin', a: 'ein Trampolin', what: 'wirft ihn drei Felder hoch, und ganz oben macht er einen Schritt nach vorn. Es braucht Boden unter sich' },
  schild: { name: 'Umkehrschild', a: 'ein Umkehrschild', what: 'Wer auf dem Boden daran vorbeiläuft, dreht um. In der Luft wirkt es nicht' },
  brett: { name: 'Brett', a: 'ein Brett', what: 'Boden, wo vorher keiner war. Von unten stößt er sich daran den Kopf' },
};

const JUMP: string[][] = [
  ['..RRRR....', '.RRRRRR...', '..kppkp...', '..ppppp...', '...ppp....', '..RRRR.p..', '.pRccRRp..', '...cccc...', '..cc.cc...', '..bb..bb..'],
  ['..RRRR....', '.RRRRRR...', '..kppkp...', '..ppppp...', '...ppp....', '..RRRRp...', '..RccRp...', '...ccc....', '...cc.....', '...bbb....'],
];
const AIR = ['p.RRRR..p.', '.RRRRRRp..', '..kppkp...', '..ppppp...', '...ppp....', '.RRRRRR...', '...ccRR...', '..ccccc...', '.bb..cc...', '......bb..'];
const COIN = ['..aaa..', '.aWaaa.', 'aWaaaoa', 'aaaaaoa', 'aaaaaoa', '.aaaoa.', '..ooo..'];
const FLAG = ['.w........', '.wRRR.....', '.wRRRRR...', '.wRRRRRRR.', '.wRRRRR...', '.wRRR.....', '.w........', '.w........', '.w........', '.w........', '.w........', 'www.......'];
const FEDER = ['RRRRRRRRRRRR', '.wwwwwwwwww.', '..S......S..', '...S....S...', '....S..S....', '...S....S...', '..S......S..', 'KKKKKKKKKKKK'];
const SCHILD = ['..aaaaaaaa..', '.aakaaaaaaa.', '.akkaaaaaaa.', '.kkkkkkkkka.', '.akkaaaaaka.', '.aakaaaaaka.', '..aaaaaaaa..', '.....BB.....', '.....BB.....', '.....BB.....', '.....BB.....'];
const BRETT = ['oooooooooooo', 'BBBBBBBBBBBB', 'bBBbBBbBBbBB', 'BBBBBBBBBBBB'];
const ICON: Record<Part, string[]> = { feder: FEDER, schild: SCHILD, brett: BRETT };

export function springPanel(o: SpringOpts): PixelPanel {
  let round = o.round;
  let setup = o.setup.slice();
  let runs = o.runs;
  let hand: Part | null = remaining(LEVELS[round], setup)[0] ?? null;
  let done = false;
  let note: [string, 'ok' | 'err'] | null = null;
  /** The whole way he takes with the parts as they are, and where it starts to repeat. */
  let plan: Run = run(LEVELS[round], setup);
  let loopFrom = 0;
  /** When this way began (clock time), and how far the sounds have got. */
  let t0 = performance.now();
  let heard = 0;
  let timer = 0;

  const lev = () => LEVELS[round];
  const geo = () => {
    const w = width(lev());
    const h = height(lev());
    const c = Math.min(Math.floor(FIELD.w / w), Math.floor(FIELD.h / h), 22);
    return { w, h, c, x: FIELD.x + Math.floor((FIELD.w - w * c) / 2), y: FIELD.y + Math.floor((FIELD.h - h * c) / 2) };
  };
  const wins = () => plan.end === 'flagge';
  const same = (a: Runner, z: Runner) => a.x === z.x && a.y === z.y && a.dir === z.dir && a.up === z.up && a.coins === z.coins;

  /** Works out the way again and sends him back to the start. */
  function replan(): void {
    plan = run(lev(), setup);
    const end = plan.steps[plan.steps.length - 1];
    loopFrom = wins() ? plan.steps.length - 1 : Math.max(0, plan.steps.findIndex((q) => same(q, end)));
    t0 = performance.now() + (o.reducedMotion ? 0 : POOF);
    heard = 0;
    // Without motion nobody runs: the track says it all, and the flag comes after a breath.
    if (wins() && o.reducedMotion && !done) window.setTimeout(finish, 700);
  }
  replan();

  /** The step with this number; after the first time round the numbers go on along the circle. */
  function stepAt(j: number): Runner {
    const n = plan.steps.length - 1;
    if (j <= n) return plan.steps[j];
    return plan.steps[loopFrom + ((j - loopFrom) % Math.max(1, n - loopFrom))];
  }

  /** Where he is: on the way from `a` to `z`, `k` of it done. `j` counts the cells since the start. */
  function where(): { a: Runner; z: Runner; k: number; j: number } {
    const n = plan.steps.length - 1;
    const f = o.reducedMotion ? 0 : Math.max(0, (performance.now() - t0) / TICK);
    const j = Math.floor(f);
    // At the flag he stays.
    if (wins() && j >= n) return { a: plan.steps[n], z: plan.steps[n], k: 1, j: n };
    return { a: stepAt(j), z: stepAt(j + 1), k: o.reducedMotion ? 0 : f - j, j };
  }

  function draw(b: Buf, t: number, focus: string | null): void {
    const l = lev();
    const g = geo();
    const fw = g.w * g.c;
    const fh = g.h * g.c;
    rect(b, FIELD.x, FIELD.y, FIELD.w, FIELD.h, C.VOID);
    // Sky in bands, as many as fit into the memory.
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) px(b, g.x + x, g.y + y, y < fh * 0.4 ? C.S3 : (x + y) % 2 && y < fh * 0.55 ? C.S3 : C.S4);
    for (const [cx, cy] of [[0.2, 0.16], [0.62, 0.3], [0.86, 0.12]]) {
      const x = g.x + Math.floor(fw * cx);
      const y = g.y + Math.floor(fh * cy);
      rect(b, x, y, 12, 3, C.S6);
      rect(b, x + 3, y - 2, 6, 2, C.S6);
    }
    const at = where();
    const got = at.a.coins;
    const money = coins(l);
    const spots = places(l);
    l.rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        const X = g.x + x * g.c;
        const Y = g.y + y * g.c;
        const i = y * g.w + x;
        if (ch === '#') {
          const top = l.rows[(y + g.h - 1) % g.h][x] !== '#';
          bevel(b, X, Y, g.c, g.c, C.BR2, C.BR3, C.BR1, C.BR1);
          for (let k = 3; k < g.c - 2; k += 5) rect(b, X + 2 + ((k * 3) % (g.c - 5)), Y + k + 2, 2, 1, C.BR1);
          if (top) {
            rect(b, X, Y, g.c, 3, C.G2);
            rect(b, X, Y, g.c, 1, C.MINT);
            for (let k = 1; k < g.c; k += 4) rect(b, X + k, Y + 3, 2, 1, C.G2);
          }
        }
        if (ch === 'o' && !(got & (1 << money.indexOf(i)))) spriteC(b, COIN, X + g.c / 2, Y + g.c / 2 + (o.reducedMotion ? 0 : Math.round(Math.sin(t / 260 + x))));
        if (ch === 'F') sprite(b, FLAG, X + Math.floor((g.c - 8) / 2), Y + g.c - 12);
        const s = spots.indexOf(i);
        if (s >= 0) {
          const p = setup[s];
          if (p) {
            if (p === 'brett') sprite(b, BRETT.map((r) => r.repeat(2).slice(0, g.c)), X, Y);
            else sprite(b, ICON[p], X + Math.floor((g.c - 12) / 2), Y + g.c - ICON[p].length);
          } else {
            const f = focus === `p.${s}`;
            for (let k = 1; k < g.c - 1; k += 1) {
              if (k % 4 > 1 && !f) continue;
              for (const [dx, dy] of [[k, 1], [k, g.c - 2], [1, k], [g.c - 2, k]]) px(b, X + dx, Y + dy, f ? C.WHITE : C.AMBER);
            }
            if (f && hand) sprite(b, ICON[hand].map((r) => r.slice(0, g.c)), X + Math.max(0, Math.floor((g.c - 12) / 2)), hand === 'brett' ? Y : Y + g.c - ICON[hand].length, { all: C.S8 });
          }
        }
      }),
    );
    track(b, g);
    // Himself. Leaving the picture on one side he comes in on the other at the same moment.
    const waiting = !o.reducedMotion && performance.now() < t0;
    const moving = !o.reducedMotion && !waiting && (at.a.x !== at.z.x || at.a.y !== at.z.y);
    // A jump of more than one cell is a step across the edge of the picture.
    const step = (a: number, z: number) => (Math.abs(z - a) > 1 ? -Math.sign(z - a) : z - a);
    const dx = moving ? step(at.a.x, at.z.x) : 0;
    const dy = moving ? step(at.a.y, at.z.y) : 0;
    const frameOf = moving && dy !== 0 ? AIR : JUMP[moving ? at.j % 2 : 0];
    const him = (cx: number, cy: number) => sprite(b, frameOf, Math.round(g.x + cx * g.c + (g.c - 10) / 2), Math.round(g.y + (cy + 1) * g.c - 10), { flip: at.z.dir < 0 });
    if (!waiting || Math.floor(t / 80) % 2) {
      him(at.a.x + dx * at.k, at.a.y + dy * at.k);
      // The other half of a step across the edge.
      if (moving && (at.a.x + dx !== at.z.x || at.a.y + dy !== at.z.y)) him(at.z.x - dx * (1 - at.k), at.z.y - dy * (1 - at.k));
    }
    // Whatever stuck out over the edge of the picture disappears behind the cabinet again.
    rect(b, FIELD.x, FIELD.y, g.x - FIELD.x, FIELD.h, C.VOID);
    rect(b, g.x + fw, FIELD.y, FIELD.x + FIELD.w - g.x - fw, FIELD.h, C.VOID);
    rect(b, FIELD.x, FIELD.y, FIELD.w, g.y - FIELD.y, C.VOID);
    rect(b, FIELD.x, g.y + fh, FIELD.w, FIELD.y + FIELD.h - g.y - fh, C.VOID);
    dither(b, 0, 0, W, FIELD.y - 4, C.VOID, C.S1, 0.3);
    dither(b, 0, FIELD.y + FIELD.h + 4, W, H - FIELD.y - FIELD.h - 4, C.VOID, C.S1, 0.3);
    dither(b, 0, 0, FIELD.x - 4, H, C.VOID, C.S1, 0.3);
    dither(b, FIELD.x + FIELD.w + 4, 0, W - FIELD.x - FIELD.w - 4, H, C.VOID, C.S1, 0.3);
    for (let k = 1; k <= 4; k++) frame(b, FIELD.x - k, FIELD.y - k, FIELD.w + k * 2, FIELD.h + k * 2, k === 4 ? C.S1 : k === 3 ? C.S5 : C.S2);
    text(b, `MÜNZEN ${bits(got)}/${money.length}`, 7, 3, C.AMBER);
    const left = remaining(l, setup).length;
    const tag = done ? 'ZIEL!' : wins() ? 'DAS KLAPPT!' : left ? 'EINBAUEN' : 'IM KREIS';
    if (done || wins() || o.reducedMotion || Math.floor(t / 500) % 2) text(b, tag, W - 7 - tag.length * 4, 3, wins() || done ? C.MINT : left ? C.CYAN : C.AMBER);
    // The tray.
    KINDS.forEach((k, i) => {
      const r = slot(i);
      const n = remaining(l, setup).filter((p) => p === k).length;
      const total = l.parts.filter((p) => p === k).length;
      if (!total) return;
      const on = hand === k && n > 0 && !wins();
      bevel(b, r.x, r.y, r.w, r.h, on ? C.S4 : C.S2, on ? C.S7 : C.S4, C.S1, focus === `t.${k}` ? C.WHITE : on ? C.AMBER : C.VOID);
      spriteC(b, ICON[k], r.x + 13, r.y + 14, n ? {} : { all: C.S5 });
      text(b, `×${n}`, r.x + 24, r.y + 11, n ? C.WHITE : C.S6);
    });
    const r = againBtn;
    bevel(b, r.x, r.y, r.w, r.h, C.S3, C.S5, C.S1, focus === 'start' ? C.WHITE : C.VOID);
    textC(b, 'NOCH', r.x + r.w / 2, r.y + 7, C.S10);
    textC(b, 'EINMAL', r.x + r.w / 2, r.y + 15, C.S10);
    if (done) {
      rect(b, 40, FIELD.y + 46, W - 80, 30, C.VOID);
      frame(b, 41, FIELD.y + 47, W - 82, 28, C.AMBER);
      bigC(b, 'ZIEL!', W / 2, FIELD.y + 54, C.AMBER);
    }
  }
  const bits = (n: number): number => [...n.toString(2)].filter((c) => c === '1').length;

  /**
   * The way he is going to take, as a dotted track: white to begin with, yellow where it only repeats,
   * green all the way if it ends at the flag. Where it leaves the picture an arrow points out, and
   * another one points in on the opposite side.
   */
  function track(b: Buf, g: ReturnType<typeof geo>): void {
    const mid = (q: Runner): [number, number] => [g.x + q.x * g.c + Math.floor(g.c / 2), g.y + q.y * g.c + Math.floor(g.c / 2)];
    const n = plan.steps.length - 1;
    for (let i = 1; i <= n; i++) {
      const a = plan.steps[i - 1];
      const z = plan.steps[i];
      if (same(a, z) || (a.x === z.x && a.y === z.y)) continue;
      const col = wins() ? C.MINT : i > loopFrom ? C.AMBER : C.WHITE;
      const [ax, ay] = mid(a);
      const [zx, zy] = mid(z);
      const wrapX = Math.abs(z.x - a.x) > 1;
      const wrapY = Math.abs(z.y - a.y) > 1;
      const sx = wrapX ? -Math.sign(z.x - a.x) : z.x - a.x;
      const sy = wrapY ? -Math.sign(z.y - a.y) : z.y - a.y;
      const dots = (x0: number, y0: number, len: number) => {
        for (let k = 0; k <= len; k += 3) px(b, x0 + sx * k, y0 + sy * k, col);
      };
      if (wrapX || wrapY) {
        // Out on this side …
        dots(ax, ay, Math.floor(g.c / 2) - 2);
        arrowHead(b, ax + sx * (Math.floor(g.c / 2) - 1), ay + sy * (Math.floor(g.c / 2) - 1), sx, sy, col, 3);
        // … and in on the other.
        dots(zx - sx * (Math.floor(g.c / 2) - 1), zy - sy * (Math.floor(g.c / 2) - 1), Math.floor(g.c / 2) - 1);
        arrowHead(b, zx - sx * 2, zy - sy * 2, sx, sy, col, 3);
      } else {
        dots(ax, ay, g.c);
        // Every third step says which way he is going.
        if (i % 3 === 0) arrowHead(b, ax + sx * Math.floor(g.c / 2 + 2), ay + sy * Math.floor(g.c / 2 + 2), sx, sy, col, 3);
      }
    }
    // Where the circle closes: a round arrow, so that even a circle of two cells cannot be overlooked.
    if (!wins()) {
      const [x, y] = mid(plan.steps[loopFrom]);
      const X = Math.min(g.x + g.w * g.c - 9, x + 2);
      const Y = Math.max(g.y + 1, y - Math.floor(g.c / 2) + 1);
      rect(b, X - 1, Y - 1, 9, 9, C.VOID);
      ['.###...', '#...#..', '#....#.', '#..#####', '#...###.', '.#...#..', '..###...'].forEach((row, j) => [...row].forEach((ch, i) => ch === '#' && px(b, X + i, Y + j, C.AMBER)));
    }
  }

  const kinds = () => KINDS.filter((k) => lev().parts.includes(k));
  const slot = (i: number) => ({ x: 6 + i * 46, y: TRAY, w: 43, h: 29 });
  const againBtn = { x: 146, y: TRAY, w: 54, h: 29 };

  const hits = (): Hit[] => {
    const g = geo();
    const l = lev();
    return [
      ...places(l).map((cell, i): Hit => {
        const p = setup[i];
        return {
          id: `p.${i}`,
          x: g.x + (cell % g.w) * g.c,
          y: g.y + Math.floor(cell / g.w) * g.c,
          w: g.c,
          h: g.c,
          label: `Platz ${i + 1}, Spalte ${(cell % g.w) + 1}, Zeile ${Math.floor(cell / g.w) + 1}: ${p ? PART[p].name : 'leer'}`,
          disabled: done || wins(),
          onClick: () => put(i),
        };
      }),
      ...KINDS.flatMap((k, i): Hit[] =>
        kinds().includes(k)
          ? [
              {
                id: `t.${k}`,
                ...slot(i),
                label: `${PART[k].name} in die Hand nehmen, noch ${remaining(l, setup).filter((p) => p === k).length}`,
                pressed: hand === k,
                disabled: done || wins(),
                onClick: () => {
                  if (!remaining(lev(), setup).includes(k)) return;
                  hand = k;
                  o.sfx('blip', { volume: 0.5 });
                  panel.update();
                },
              },
            ]
          : [],
      ),
      { id: 'start', ...againBtn, label: 'Noch einmal von vorn loslaufen lassen', disabled: done || wins(), onClick: again },
    ];
  };

  /** Sends him back to the start without changing anything: to watch the beginning once more. */
  function again(): void {
    if (done) return;
    replan();
    o.sfx('blip', { volume: 0.4 });
    panel.update();
  }

  function put(i: number): void {
    if (done || wins()) return;
    note = null;
    const p = setup[i];
    if (p) {
      setup[i] = null;
      hand = p;
      o.sfx('click', { volume: 0.4 });
    } else {
      const left = remaining(lev(), setup);
      if (!left.length) {
        note = ['Alle Teile sind schon eingebaut. Tipp auf eins davon, um es wieder in die Hand zu nehmen.', 'err'];
        panel.update();
        return;
      }
      if (!hand || !left.includes(hand)) hand = left[0];
      setup[i] = hand;
      o.sfx('tink', { volume: 0.4 });
      const rest = remaining(lev(), setup);
      if (!rest.includes(hand)) hand = rest[0] ?? null;
      // Every complete arrangement counts as one try.
      if (!rest.length) runs++;
    }
    o.onChange(round, setup, runs);
    replan();
    panel.update();
  }

  /** The sounds of his first time round; after that he goes in circles quietly. The flag ends the level. */
  function tick(): void {
    if (done || o.reducedMotion) return;
    const n = plan.steps.length - 1;
    const { j } = where();
    while (heard < Math.min(j, n)) {
      heard++;
      const a = plan.steps[heard - 1];
      const z = plan.steps[heard];
      if (z.coins !== a.coins) o.sfx('coin', { volume: 0.5 });
      else if (z.up === 2 && a.up === 0) o.sfx('jump', { volume: 0.6 });
      else if (z.dir !== a.dir) o.sfx('bump', { volume: 0.25 });
    }
    if (wins() && j >= n) finish();
  }
  timer = window.setInterval(tick, 40);

  function finish(): void {
    if (done) return;
    done = true;
    o.sfx('win8', { volume: 0.8 });
    panel.update();
    window.setTimeout(
      () => {
        if (round === LEVELS.length - 1) {
          window.clearInterval(timer);
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        setup = empty(lev());
        hand = lev().parts[0];
        note = null;
        done = false;
        o.onChange(round, setup, runs);
        replan();
        panel.update();
      },
      o.reducedMotion ? 900 : 1600,
    );
  }

  /** What the track shows, in words. */
  function outlook(): string | [string, 'ok' | 'err'] {
    const l = lev();
    if (wins()) return ['Das klappt! Er holt alle Münzen und kommt danach zur Flagge. Schau ihm zu.', 'ok'];
    const all = coins(l).length;
    const end = plan.steps[plan.steps.length - 1];
    const got = bits(end.coins);
    const circle = plan.steps.slice(loopFrom);
    const column = circle.every((q) => q.x === circle[0].x) && circle.length > 2;
    // Through the picture: somewhere in the circle he leaves it at the bottom and comes back in at the top.
    const falls = column && circle.some((q, k) => k > 0 && circle[k - 1].y === height(l) - 1 && q.y === 0);
    const wasThere = plan.steps.some((q) => l.rows[q.y][q.x] === 'F');
    const haul = got === 0 ? 'holt er keine Münze' : got === all ? (all === 1 ? 'holt er die Münze' : `holt er alle ${zahl(all)} Münzen`) : `holt er ${zahl(got, 'eine')} von ${zahl(all)} Münzen`;
    const then = falls ? 'Dann fällt er für immer durch dieselbe Spalte: unten hinaus, oben wieder herein.' : column ? 'Dann hüpft er für immer auf der Stelle. Das ist das gelbe Stück der Spur.' : 'Dann läuft er im Kreis. Das ist das gelbe Stück der Spur.';
    const flag = got === all ? ' Zur Flagge kommt er so aber nicht.' : wasThere ? ' An der Flagge kommt er vorbei, aber sie zählt erst mit allen Münzen.' : '';
    return `So, wie es jetzt gebaut ist, ${haul}. ${then}${flag}`;
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [['Alle Münzen, und die Flagge weht. Der Automat spielt eine kleine Melodie, die er vermutlich lange geübt hat.', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (note) out.push(note);
    out.push(outlook());
    if (wins()) return out;
    const left = remaining(lev(), setup);
    if (left.length) out.push(`${hand ? `In der Hand: ${PART[hand].a}. ` : ''}Noch ${zahl(left.length, 'ein')} ${left.length === 1 ? 'Teil' : 'Teile'} einzubauen.`);
    else out.push('Alles ist eingebaut. Tipp auf ein Teil, um es herauszunehmen und woanders hinzusetzen.');
    return out;
  }

  function helpText(stage: number): string {
    const l = lev();
    if (stage === 1) return 'Die gepunktete Spur zeigt, wohin er mit den Teilen läuft, die gerade eingebaut sind. Such eine Münze, an der die Spur nicht vorbeikommt, und überleg, von wo aus er dorthin fallen oder springen könnte.';
    if (stage === 2) return round === 0 ? 'Der Bildschirm hat keinen Rand: Wer rechts hinausläuft, kommt links wieder herein, und wer unten herausfällt, kommt oben wieder an. Das ist kein Fehler, das ist ein Weg!' : `Hier brauchst du wirklich alle ${zahl(l.parts.length)} Teile. Denk daran, dass er links hinaus und rechts wieder herein kann, und unten hinaus und oben wieder herein.`;
    const want = wanted();
    const wrong = setup.findIndex((p, i) => p && p !== want[i]);
    const cell = (i: number) => {
      const c = places(l)[i];
      return `Spalte ${(c % width(l)) + 1} von links, Zeile ${Math.floor(c / width(l)) + 1} von oben`;
    };
    if (wrong >= 0) return `Das Teil in ${cell(wrong)} steht dort nicht richtig. Nimm es wieder heraus.`;
    const next = want.findIndex((p, i) => p && !setup[i]);
    return next < 0 ? 'Alles steht richtig. Schau ihm zu!' : `${PART[want[next]!].a[0].toUpperCase() + PART[want[next]!].a.slice(1)} gehört in ${cell(next)}.`;
  }

  /** The one arrangement that works. Finding it means running every arrangement: once per level, not with every part that is put down. */
  let known: { round: number; setup: Setup } | null = null;
  function wanted(): Setup {
    if (known?.round !== round) known = { round, setup: solutions(lev(), 1)[0] };
    return known.setup;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'spring',
    tag: '◤ SPRINGINSFELD',
    title: () => TITLE[round],
    aria: 'Springinsfeld: Teile einbauen, während der Läufer läuft',
    w: W,
    h: H,
    goal: () => 'Bau die Teile so ein, dass er alle Münzen einsammelt und danach zur Flagge kommt.',
    steps: () => [
      'Springinsfeld kann nicht stehen bleiben. Er läuft immer geradeaus, dreht an einer Wand um und fällt, wo kein Boden ist.',
      'Der Bildschirm hat keinen Rand: Wer rechts hinausläuft, kommt links wieder herein, und wer unten hinausfällt, kommt oben wieder an.',
      'Tipp unten auf ein Teil und dann auf einen gestrichelten Platz. Noch ein Tipp holt es wieder heraus.',
      'Die gepunktete Spur zeigt sofort, wohin er mit deinen Teilen läuft. Wo sie gelb wird, dreht er sich nur noch im Kreis.',
    ],
    legend: () =>
      kinds().map((k) => ({
        icon: (b: Buf) => spriteC(b, ICON[k], 9, 8),
        w: 18,
        h: 16,
        text: `${PART[k].name}: ${PART[k].what}.`,
      })),
    draw,
    hits,
    readout,
    actions: () => [
      {
        id: 'reset',
        label: 'Alles ausbauen',
        disabled: done || wins() || setup.every((p) => !p),
        onClick: () => {
          setup = empty(lev());
          hand = lev().parts[0];
          note = null;
          o.sfx('click');
          o.onChange(round, setup, runs);
          replan();
          panel.update();
        },
      },
    ],
    help,
    onClose: () => {
      window.clearInterval(timer);
      o.onClose();
    },
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion,
    // Once the track ends at the flag he is on his way there: leaving now would skip the scene after it.
    finishing: () => done || wins(),
  });
  // However the board goes away (its own button, Esc, or the main menu closing everything): he stops running with it.
  const destroy = panel.destroy;
  panel.destroy = () => {
    window.clearInterval(timer);
    destroy();
  };
  return panel;
}
export type { Ink };
