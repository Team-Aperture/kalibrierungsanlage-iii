/**
 * RÄTSEL 3 „Springinsfeld“ as an arcade screen: put the parts down, press start, watch. The
 * way he took last time stays on the screen as a dotted line, with the place where he began
 * to go round in circles.
 */

import { C } from '../../art/palette';
import { coins, empty, height, LEVELS, places, remaining, run, solutions, width, type Part, type Run, type Runner, type Setup } from '../../game/puzzles/k3/spring';
import { bevel, dither, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { bigC, helpOf, zahl, type BoardOpts } from '../k2/draw';
import { sprite, spriteC, type Ink } from './draw';

const W = 206;
const FIELD = { x: 7, y: 14, w: 192, h: 128 };
const TRAY = FIELD.y + FIELD.h + 7;
const H = TRAY + 33;
const TICK = 95;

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
  feder: { name: 'Trampolin', a: 'ein Trampolin', what: 'wirft ihn drei Felder hoch; ganz oben macht er noch einen Schritt nach vorn' },
  schild: { name: 'Umkehrschild', a: 'ein Umkehrschild', what: 'da dreht er um' },
  brett: { name: 'Brett', a: 'ein Brett', what: 'darauf kann er laufen, darunter stößt er sich den Kopf' },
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
  let live: { r: Run; t0: number } | null = null;
  let last: Run | null = null;
  let done = false;
  let note: [string, 'ok' | 'err'] | null = null;
  let shown = 0;
  let timer = 0;

  const lev = () => LEVELS[round];
  const geo = () => {
    const w = width(lev());
    const h = height(lev());
    const c = Math.min(Math.floor(FIELD.w / w), Math.floor(FIELD.h / h), 22);
    return { w, h, c, x: FIELD.x + Math.floor((FIELD.w - w * c) / 2), y: FIELD.y + Math.floor((FIELD.h - h * c) / 2) };
  };

  function draw(b: Buf, t: number, focus: string | null): void {
    const l = lev();
    const g = geo();
    dither(b, 0, 0, W, H, C.VOID, C.S1, 0.3);
    bevel(b, FIELD.x - 4, FIELD.y - 4, FIELD.w + 8, FIELD.h + 8, C.S2, C.S5, C.VOID, C.S1);
    rect(b, FIELD.x, FIELD.y, FIELD.w, FIELD.h, C.VOID);
    // Sky in bands, as many as fit into the memory.
    for (let y = 0; y < g.h * g.c; y++) for (let x = 0; x < g.w * g.c; x++) px(b, g.x + x, g.y + y, y < g.h * g.c * 0.4 ? C.S3 : (x + y) % 2 && y < g.h * g.c * 0.55 ? C.S3 : C.S4);
    for (const [cx, cy] of [[0.2, 0.16], [0.62, 0.3], [0.86, 0.12]]) {
      const x = g.x + Math.floor(g.w * g.c * cx);
      const y = g.y + Math.floor(g.h * g.c * cy);
      rect(b, x, y, 12, 3, C.S6);
      rect(b, x + 3, y - 2, 6, 2, C.S6);
    }
    const shownRun = live?.r ?? last;
    const upTo = live ? shown : (last?.steps.length ?? 0) - 1;
    const now = live ? live.r.steps[shown] : null;
    const got = shownRun && live ? shownRun.steps[upTo].coins : 0;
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
          } else if (!live) {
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
    // The way he went.
    if (shownRun) {
      const from = Math.max(0, live ? upTo - 26 : 0);
      for (let k = from; k <= upTo; k++) {
        const s = shownRun.steps[k];
        px(b, g.x + s.x * g.c + g.c / 2, g.y + s.y * g.c + g.c / 2, C.WHITE);
        px(b, g.x + s.x * g.c + g.c / 2 - 1, g.y + s.y * g.c + g.c / 2, C.WHITE);
      }
    }
    const start = l.rows.join('').indexOf('S');
    const him: Runner = now ?? { x: start % g.w, y: Math.floor(start / g.w), dir: 1, up: 0, coins: 0 };
    let hx = him.x;
    let hy = him.y;
    if (live && !o.reducedMotion && shown > 0) {
      const prev = live.r.steps[shown - 1];
      const k = Math.min(1, (performance.now() - live.t0 - shown * TICK) / TICK);
      if (Math.abs(prev.x - him.x) < 2 && Math.abs(prev.y - him.y) < 2) {
        hx = prev.x + (him.x - prev.x) * k;
        hy = prev.y + (him.y - prev.y) * k;
      }
    }
    const air = !!live && shown > 0 && live.r.steps[shown - 1].y !== him.y;
    sprite(b, air ? AIR : JUMP[live ? shown % 2 : 0], Math.round(g.x + hx * g.c + (g.c - 10) / 2), Math.round(g.y + (hy + 1) * g.c - 10), { flip: him.dir < 0 });
    text(b, `MÜNZEN ${bits(got)}/${money.length}`, 7, 3, C.AMBER);
    const tag = live ? 'ES LÄUFT' : done ? 'ZIEL!' : 'EINBAUEN';
    if (live || o.reducedMotion || Math.floor(t / 500) % 2) text(b, tag, W - 7 - tag.length * 4, 3, live ? C.MINT : C.CYAN);
    // The tray.
    KINDS.forEach((k, i) => {
      const r = slot(i);
      const n = remaining(l, setup).filter((p) => p === k).length;
      const total = l.parts.filter((p) => p === k).length;
      if (!total) return;
      const on = hand === k && n > 0 && !live;
      bevel(b, r.x, r.y, r.w, r.h, on ? C.S4 : C.S2, on ? C.S7 : C.S4, C.S1, focus === `t.${k}` ? C.WHITE : on ? C.AMBER : C.VOID);
      spriteC(b, ICON[k], r.x + 13, r.y + 14, n ? {} : { all: C.S5 });
      text(b, `×${n}`, r.x + 24, r.y + 11, n ? C.WHITE : C.S6);
    });
    const r = startBtn;
    bevel(b, r.x, r.y, r.w, r.h, live ? C.S3 : C.RED_D, live ? C.S5 : C.RED, C.BR1, focus === 'start' ? C.WHITE : C.VOID);
    textC(b, live ? 'STOPP' : 'START', r.x + r.w / 2, r.y + 11, C.WHITE);
    if (done) {
      rect(b, 40, FIELD.y + 46, W - 80, 30, C.VOID);
      frame(b, 41, FIELD.y + 47, W - 82, 28, C.AMBER);
      bigC(b, 'ZIEL!', W / 2, FIELD.y + 54, C.AMBER);
    }
  }
  const bits = (n: number): number => [...n.toString(2)].filter((c) => c === '1').length;

  const kinds = () => KINDS.filter((k) => lev().parts.includes(k));
  const slot = (i: number) => ({ x: 6 + i * 46, y: TRAY, w: 43, h: 29 });
  const startBtn = { x: 146, y: TRAY, w: 54, h: 29 };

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
          disabled: done || !!live,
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
                disabled: done || !!live,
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
      { id: 'start', ...startBtn, label: live ? 'Anhalten' : 'Start: loslaufen lassen', disabled: done, onClick: () => (live ? stop() : go()) },
    ];
  };

  function put(i: number): void {
    if (live || done) return;
    note = null;
    last = null;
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
    }
    o.onChange(round, setup, runs);
    panel.update();
  }

  function go(): void {
    if (live || done) return;
    note = null;
    last = null;
    runs++;
    o.onChange(round, setup, runs);
    live = { r: run(lev(), setup), t0: performance.now() };
    shown = 0;
    o.sfx('coin', { volume: 0.5 });
    panel.update();
    timer = window.setInterval(tick, TICK / 2);
  }

  function tick(): void {
    if (!live) return;
    const k = Math.min(live.r.steps.length - 1, Math.floor((performance.now() - live.t0) / TICK));
    while (shown < k) {
      shown++;
      const a = live.r.steps[shown - 1];
      const s = live.r.steps[shown];
      if (s.coins !== a.coins) o.sfx('coin', { volume: 0.5 });
      else if (s.up === 2 && a.up === 0) o.sfx('jump', { volume: 0.6 });
      else if (s.dir !== a.dir) o.sfx('bump', { volume: 0.3 });
    }
    if (shown >= live.r.steps.length - 1) over();
    else panel.redraw();
  }

  function over(): void {
    window.clearInterval(timer);
    const r = live!.r;
    live = null;
    last = r;
    if (r.end === 'flagge') {
      finish();
      return;
    }
    const l = lev();
    const got = bits(r.steps[r.steps.length - 1].coins);
    const all = coins(l).length;
    const wasThere = r.steps.some((s) => l.rows[s.y][s.x] === 'F');
    note =
      got === all
        ? ['Er hat alle Münzen und läuft jetzt für immer im Kreis. Glücklich, aber nicht ins Ziel.', 'err']
        : [`Er läuft jetzt im Kreis. ${zahl(got, 'eine')[0].toUpperCase() + zahl(got, 'eine').slice(1)} von ${zahl(all)} Münzen ${got === 1 ? 'hat' : 'haben'} geklappt.${wasThere ? ' An der Flagge war er auch schon, aber die zählt erst mit allen Münzen.' : ''}`, 'err'];
    o.sfx('bump', { volume: 0.6 });
    panel.update();
  }

  function stop(): void {
    window.clearInterval(timer);
    if (live) last = { steps: live.r.steps.slice(0, shown + 1), end: 'kreis' };
    live = null;
    panel.update();
  }

  function finish(): void {
    done = true;
    o.sfx('win8', { volume: 0.8 });
    panel.update();
    window.setTimeout(
      () => {
        if (round === LEVELS.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        setup = empty(lev());
        hand = lev().parts[0];
        last = null;
        note = null;
        done = false;
        o.onChange(round, setup, runs);
        panel.update();
      },
      o.reducedMotion ? 900 : 1600,
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [['Alle Münzen, und die Flagge weht. Der Automat spielt eine kleine Melodie, die er vermutlich lange geübt hat.', 'ok']];
    if (live) return ['Er läuft! Schau zu, wo er abbiegt.'];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (note) out.push(note);
    const left = remaining(lev(), setup);
    if (left.length) out.push(`${hand ? `In der Hand: ${PART[hand].a}.` : ''} Noch ${zahl(left.length, 'ein')} ${left.length === 1 ? 'Teil' : 'Teile'} einzubauen, aber starten darfst du jederzeit.`);
    else out.push(note ? 'Tipp auf ein Teil, um es woanders hinzusetzen.' : 'Alles eingebaut. Drück START!');
    return out;
  }

  function helpText(stage: number): string {
    const l = lev();
    if (stage === 1) return 'Lass ihn ruhig erst einmal ohne Teile laufen: Die Punkte zeigen dir, wohin er von allein kommt. Such dann eine Münze, die er so nie erreicht, und überleg, von wo aus er dorthin fallen oder springen könnte.';
    if (stage === 2) return round === 0 ? 'Der Bildschirm hat keinen Rand: Wer rechts hinausläuft, kommt links wieder herein, und wer unten herausfällt, kommt oben wieder an. Das ist kein Fehler, das ist ein Weg!' : `Hier brauchst du wirklich alle ${zahl(l.parts.length)} Teile. Denk daran, dass er links hinaus und rechts wieder herein kann, und unten hinaus und oben wieder herein.`;
    const want = solutions(l, 1)[0];
    const wrong = setup.findIndex((p, i) => p && p !== want[i]);
    const cell = (i: number) => {
      const c = places(l)[i];
      return `Spalte ${(c % width(l)) + 1} von links, Zeile ${Math.floor(c / width(l)) + 1} von oben`;
    };
    if (wrong >= 0) return `Das Teil in ${cell(wrong)} steht dort nicht richtig. Nimm es wieder heraus.`;
    const next = want.findIndex((p, i) => p && !setup[i]);
    return next < 0 ? 'Alles steht richtig. Drück START!' : `${PART[want[next]!].a[0].toUpperCase() + PART[want[next]!].a.slice(1)} gehört in ${cell(next)}.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'spring',
    tag: '◤ SPRINGINSFELD',
    title: () => TITLE[round],
    aria: 'Springinsfeld: Teile einbauen und den Läufer loslassen',
    w: W,
    h: H,
    goal: () => 'Bau die Teile so ein, dass er alle Münzen einsammelt und danach zur Flagge kommt.',
    steps: () => [
      'Springinsfeld läuft von allein geradeaus. An einer Wand dreht er um, ohne Boden fällt er.',
      'Tipp unten auf ein Teil und dann auf einen gestrichelten Platz. Noch ein Tipp holt es zurück.',
      'Der Bildschirm hat keinen Rand: Rechts hinaus heißt links herein, unten hinaus heißt oben herein.',
      'Drück START und schau zu, so oft du willst.',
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
        disabled: done || !!live || setup.every((p) => !p),
        onClick: () => {
          setup = empty(lev());
          hand = lev().parts[0];
          last = null;
          note = null;
          o.sfx('click');
          o.onChange(round, setup, runs);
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
    animated: () => !o.reducedMotion || !!live,
    finishing: () => done,
  });
  return panel;
}
export type { Ink };
