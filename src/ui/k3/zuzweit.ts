/**
 * RÄTSEL 7 „Zu zweit“: five screens for two players, one from every generation in the
 * archive. The player walks, N3-CR0W walks along: first a way he has known by heart for
 * years, then, where he has never been, in the player's own footsteps.
 */

import { C } from '../../art/palette';
import { at, isDone, isPlate, openGates, replay, solve, STAGES, startOf, step, width, type Duo, type Go, type Stage } from '../../game/puzzles/k3/zuzweit';
import { arrowHead, bevel, dither, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { helpOf, zahl, type BoardOpts } from '../k2/draw';
import { CROW, HOOD, INK, sprite, type Ink } from './draw';

const W = 206;
const FIELD = { x: 5, y: 13, w: 196, h: 126 };
const BTN_Y = FIELD.y + FIELD.h + 7;
const H = BTN_Y + 33;

export interface ZuzweitOpts extends BoardOpts {
  round: number;
  /** This sitting ends before this screen. */
  until: number;
  gos: Go[];
  onChange: (round: number, gos: Go[]) => void;
  onSolved: () => void;
}

const TITLE = ['BILD 1 · DAS KLEINE GRÜNE', 'BILD 2 · DIE GRUFT', 'BILD 3 · DER AUTOMAT', 'BILD 4 · DER HAFEN', 'BILD 5 · DAS LETZTE'];
const ORDER: Go[] = ['l', 'u', 'w', 'd', 'r'];
const NAME: Record<Go, string> = { l: 'nach links', u: 'nach oben', d: 'nach unten', r: 'nach rechts', w: 'stehen bleiben' };
/** What he says when a screen starts. */
const SAYS = [
  'Ich geh meinen alten Weg. Den kann ich im Schlaf, aber nur bis zum ersten Tor.',
  'Auch den kenn ich auswendig. Ich bin hier sehr oft stehen geblieben.',
  'Ab hier war ich noch nie. Ich mach einfach alles, was du machst. Nur etwas später.',
  'Ich hab gerade gemerkt, dass ich seit einer Minute nichts über Vergänglichkeit gesagt habe.',
  'Das ist das letzte Bild. Von mir aus … von mir aus kann’s losgehen.',
];

interface Look {
  sky: [number, number];
  floor: [number, number, number];
  wall: (b: Buf, x: number, y: number, c: number, open: boolean, seed: number) => void;
  /** Tints for plate, gate and marks. */
  ink: number;
  gate: number;
  door: number;
  who?: Ink;
}

/** The handheld knows four greens, and so do the people in it. */
const GREEN: Ink = Object.fromEntries(Object.keys(INK).map((k) => [k, { k: C.G0, K: C.G0, s: C.G0, b: C.G0, B: C.G1, o: C.G1, r: C.G1, m: C.MINT, a: C.G2, W: C.MINT }[k] ?? C.G1]));

const LOOKS: Look[] = [
  {
    sky: [C.G2, C.G2],
    floor: [C.G2, C.MINT, 0.12],
    wall: (b, x, y, c) => {
      rect(b, x, y, c, c, C.G1);
      frame(b, x, y, c, c, C.G0);
      for (let i = 4; i < c - 2; i += 4) for (let j = 4; j < c - 2; j += 4) rect(b, x + i, y + j, 2, 1, C.G0);
    },
    ink: C.G0,
    gate: C.G0,
    door: C.G0,
    who: GREEN,
  },
  {
    sky: [C.VOID, C.S1],
    floor: [C.S2, C.S1, 0.35],
    wall: (b, x, y, c, open, seed) => {
      bevel(b, x, y, c, c, C.S4, C.S5, C.S3, C.VOID);
      if (open) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) rect(b, x + 2 + ((i * 7 + (j % 2) * 3 + seed) % (c - 5)), y + 3 + j * 6, 3, 1, C.S3);
      if (open && seed % 5 === 0) {
        rect(b, x + c / 2, y + 6, 1, 5, C.BR3);
        rect(b, x + c / 2 - 1, y + 3, 3, 3, C.AMBER);
        px(b, x + c / 2, y + 2, C.WHITE);
      }
    },
    ink: C.AMBER,
    gate: C.S7,
    door: C.AMBER,
  },
  {
    sky: [C.VOID, C.VOID],
    floor: [C.VOID, C.S2, 0.06],
    wall: (b, x, y, c) => {
      rect(b, x, y, c, c, C.S1);
      frame(b, x + 1, y + 1, c - 2, c - 2, C.CYAN);
      frame(b, x + 3, y + 3, c - 6, c - 6, C.S5);
    },
    ink: C.RED,
    gate: C.RED,
    door: C.AMBER,
  },
  {
    sky: [C.S3, C.S4],
    floor: [C.BR3, C.BR2, 0.3],
    wall: (b, x, y, c, _open, seed) => {
      dither(b, x, y, c, c, C.S4, C.S5, 0.3);
      for (let k = 0; k < 3; k++) rect(b, x + ((seed * 5 + k * 7) % (c - 6)) + 1, y + 3 + k * 6, 5, 1, C.S7);
      rect(b, x + ((seed * 3) % (c - 3)), y + 9, 2, 1, C.CYAN);
    },
    ink: C.PEACH,
    gate: C.OCHRE,
    door: C.AMBER,
  },
  {
    sky: [C.S1, C.BR1],
    floor: [C.S2, C.S3, 0.3],
    wall: (b, x, y, c, _open, seed) => {
      const f = [C.RED_D, C.G1, C.S5, C.OCHRE][seed % 4];
      bevel(b, x, y, c, c, f, C.PEACH, C.VOID, C.VOID);
      const m = c / 2;
      if (seed % 3 === 0) frame(b, x + m - 4, y + m - 4, 8, 8, C.WHITE);
      else if (seed % 3 === 1) for (let k = 0; k < 6; k++) px(b, x + m - 3 + k, y + m - 3 + k, C.WHITE);
      else rect(b, x + m - 2, y + m - 2, 4, 4, C.WHITE);
    },
    ink: C.MINT,
    gate: C.SALMON,
    door: C.AMBER,
  },
];

export function zuzweitPanel(o: ZuzweitOpts): PixelPanel {
  let round = o.round;
  let gos = o.gos.slice();
  let done = false;
  let no: { t: number; go: Go; tor: boolean } | null = null;
  let moved = 0;
  let before: Duo | null = null;

  const st = () => STAGES[round];
  const duo = () => replay(st(), gos)!;
  const geo = (s: Stage) => {
    const w = width(s);
    const h = s.rows.length;
    const c = Math.min(Math.floor(FIELD.w / w), Math.floor(FIELD.h / h), 25);
    return { w, h, c, x: FIELD.x + Math.floor((FIELD.w - w * c) / 2), y: FIELD.y + Math.floor((FIELD.h - h * c) / 2) };
  };

  function draw(b: Buf, t: number, focus: string | null): void {
    const s = st();
    const d = duo();
    const g = geo(s);
    const L = LOOKS[round];
    dither(b, 0, 0, W, H, C.VOID, C.S1, 0.4);
    bevel(b, FIELD.x - 4, FIELD.y - 4, FIELD.w + 8, FIELD.h + 8, C.S2, C.S5, C.VOID, C.S1);
    dither(b, FIELD.x, FIELD.y, FIELD.w, FIELD.h, L.sky[0], L.sky[1], 0.3);
    const open = openGates(s, d);
    for (let y = 0; y < g.h; y++)
      for (let x = 0; x < g.w; x++) {
        const i = y * g.w + x;
        const ch = at(s, i);
        const X = g.x + x * g.c;
        const Y = g.y + y * g.c;
        if (ch === '#') {
          L.wall(b, X, Y, g.c, y === g.h - 1 || at(s, i + g.w) !== '#', x * 7 + y * 3);
          continue;
        }
        dither(b, X, Y, g.c, g.c, L.floor[0], L.floor[1], L.floor[2]);
        const m = g.c / 2;
        if (isPlate(ch)) {
          const down = d.me === i || d.crow === i;
          frame(b, X + 2, Y + 2, g.c - 4, g.c - 4, L.ink);
          if (!down) frame(b, X + 3, Y + 3, g.c - 6, g.c - 6, L.ink);
          textC(b, ch.toUpperCase(), X + m, Y + m - 2, L.ink);
        } else if (ch === 'Z') {
          bevel(b, X + 3, Y + 1, g.c - 6, g.c - 1, C.BR3, L.door, C.BR1, C.VOID);
          rect(b, X + 5, Y + 3, g.c - 10, g.c - 4, round === 0 ? C.MINT : C.WHITE);
          for (let k = 0; k < 3; k++) arrowHead(b, X + m, Y + 6 + k * 4, 0, -1, L.door, 2);
        } else if (ch >= 'A' && ch <= 'C') {
          const up = open.has(ch);
          if (!up) {
            for (let k = 2; k < g.c - 1; k += 4) rect(b, X + k, Y, 2, g.c, L.gate);
            rect(b, X, Y + 4, g.c, 2, L.gate);
            rect(b, X, Y + g.c - 6, g.c, 2, L.gate);
          } else for (let k = 2; k < g.c - 1; k += 4) rect(b, X + k, Y, 2, 3, L.gate);
          rect(b, X + m - 4, Y + m - 4, 8, 8, up ? L.floor[0] : C.VOID);
          textC(b, ch, X + m, Y + m - 2, up ? L.ink : round === 0 ? C.MINT : C.WHITE);
          if (up) frame(b, X, Y, g.c, g.c, L.ink);
        }
      }
    const mid = (i: number): [number, number] => [g.x + (i % g.w) * g.c + g.c / 2, g.y + Math.floor(i / g.w) * g.c + g.c / 2];
    // Where he is going to walk.
    const ahead = s.mode === 'route' ? [d.crow!, ...s.route!.slice(d.done)] : d.crow === null ? d.trail : [d.crow, ...d.trail];
    for (let k = 1; k < ahead.length; k++) {
      const [ax, ay] = mid(ahead[k - 1]);
      const [bx, by] = mid(ahead[k]);
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      for (let j = 0; j < n; j += 4) rect(b, ax + ((bx - ax) * j) / n, ay + g.c / 2 - 4 + ((by - ay) * j) / n, 2, 1, L.ink);
    }
    // The two of them; whoever is lower is in front.
    const k = o.reducedMotion || !before ? 1 : Math.min(1, (performance.now() - moved) / 130);
    const between = (a: number | null | undefined, z: number): [number, number] => {
      const [zx, zy] = mid(z);
      if (a === null || a === undefined || k >= 1) return [zx, zy];
      const [ax, ay] = mid(a);
      return [ax + (zx - ax) * k, ay + (zy - ay) * k];
    };
    const same = d.crow === d.me;
    const people: Array<() => void> = [];
    if (d.crow !== null) {
      const [x, y] = between(before?.crow, d.crow);
      people.push(() => sprite(b, CROW, Math.round(x - 4 + (same ? 4 : 0)), Math.round(y - 6), { ink: L.who ?? { ...INK, K: C.S5, k: C.VOID, s: C.S7 } }));
    }
    {
      const [x, y] = between(before?.me, d.me);
      const shake = no && performance.now() - no.t < 220 && !o.reducedMotion ? Math.round(Math.sin(performance.now() / 18) * 2) : 0;
      people.push(() => sprite(b, HOOD, Math.round(x - 4 - (same ? 4 : 0)) + shake, Math.round(y - 6), { ink: L.who ?? INK }));
    }
    if (d.crow !== null && Math.floor(d.crow / g.w) > Math.floor(d.me / g.w)) people.reverse();
    people.forEach((f) => f());
    text(b, 'SPIELER 1: DU', 6, 3, C.CYAN);
    const two = d.crow === null ? 'SPIELER 2: GLEICH DA' : 'SPIELER 2: N3-CR0W';
    text(b, two, W - 6 - two.length * 4, 3, C.AMBER);
    ORDER.forEach((go, i) => {
      const r = btn(i);
      const on = focus === `go.${go}`;
      bevel(b, r.x, r.y, r.w, r.h, C.S3, C.S6, C.S1, on ? C.WHITE : C.VOID);
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const c = done ? C.S5 : C.S10;
      if (go === 'w') {
        rect(b, cx - 5, cy - 6, 4, 12, c);
        rect(b, cx + 1, cy - 6, 4, 12, c);
      } else {
        const v = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[go];
        arrowHead(b, cx + v[0] * 6, cy + v[1] * 6, v[0], v[1], c, 7);
        rect(b, cx - 2 - (v[0] > 0 ? 4 : 0) + (v[0] < 0 ? 1 : 0), cy - 2 - (v[1] > 0 ? 4 : 0) + (v[1] < 0 ? 1 : 0), 5, 5, c);
      }
    });
    if (done) {
      const y = FIELD.y + FIELD.h / 2 - 13;
      rect(b, 44, y, W - 88, 24, C.VOID);
      frame(b, 45, y + 1, W - 90, 22, C.MINT);
      textC(b, round === STAGES.length - 1 ? 'ENDE' : 'BEIDE DURCH!', W / 2, y + 9, C.MINT);
    }
    void t;
  }
  const btn = (i: number) => ({ x: 4 + i * 40, y: BTN_Y, w: 38, h: 31 });

  const hits = (): Hit[] => ORDER.map((go, i): Hit => ({ id: `go.${go}`, ...btn(i), label: go === 'w' ? 'Einen Schritt lang stehen bleiben' : `Einen Schritt ${NAME[go]}`, disabled: done, onClick: () => press(go) }));

  function press(go: Go): void {
    if (done) return;
    const d = duo();
    const n = step(st(), d, go);
    if (typeof n === 'string') {
      no = { t: performance.now(), go, tor: n === 'tor' };
      o.sfx('bump', { volume: 0.4 });
      panel.update();
      return;
    }
    no = null;
    before = d;
    moved = performance.now();
    gos.push(go);
    o.sfx('blip', { volume: 0.3, rate: go === 'w' ? 0.6 : 1 });
    const was = openGates(st(), d);
    const now = openGates(st(), n);
    if ([...now].some((x) => !was.has(x))) o.sfx('tink', { volume: 0.45 });
    o.onChange(round, gos);
    if (isDone(st(), n)) finish();
    panel.update();
  }

  function finish(): void {
    done = true;
    o.sfx('win8', { volume: 0.8 });
    window.setTimeout(
      () => {
        if (round + 1 >= Math.min(o.until, STAGES.length)) {
          if (round + 1 < STAGES.length) o.onChange(round + 1, []);
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        gos = [];
        before = null;
        done = false;
        o.onChange(round, []);
        panel.update();
      },
      o.reducedMotion ? 900 : 1500,
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [[round === STAGES.length - 1 ? 'Ihr steht beide in der Tür. Der Bildschirm zeigt etwas, das er noch nie gezeigt hat.' : 'Beide durch! Der Automat macht ein Geräusch, das er sehr lange nicht machen durfte.', 'ok']];
    const s = st();
    const d = duo();
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (no?.tor) {
      const c = d.me + { u: -width(s), d: width(s), l: -1, r: 1, w: 0 }[no.go];
      const L = at(s, c);
      out.push([`Tor ${L} ist zu. Es ist nur offen, solange jemand auf einer Platte ${L} steht.`, 'err']);
    } else if (no) out.push(['Da ist eine Wand.', 'err']);
    // Say why he is not moving.
    const to = s.mode === 'route' ? s.route![d.done] : d.trail[0];
    if (d.crow !== null && to !== undefined) {
      const ch = at(s, to);
      if (ch >= 'A' && ch <= 'C' && !openGates(s, d).has(ch)) out.push(`N3-CR0W wartet vor Tor ${ch}. Dafür muss jemand auf eine Platte ${ch}.`);
    }
    if (d.crow !== null && at(s, d.crow) === 'Z' && at(s, d.me) !== 'Z') out.push('N3-CR0W steht schon in der Tür. Jetzt fehlst nur noch du.');
    if (!out.length) out.push(gos.length ? (s.mode === 'route' ? `Er hat noch ${zahl(s.route!.length - d.done, 'einen')} ${s.route!.length - d.done === 1 ? 'Schritt' : 'Schritte'} vor sich.` : d.crow === null ? 'N3-CR0W kommt gleich hinter dir ins Bild.' : `N3-CR0W ist ${zahl(d.trail.length, 'einen')} ${d.trail.length === 1 ? 'Schritt' : 'Schritte'} hinter dir und geht genau deinen Weg.`) : `N3-CR0W: „${SAYS[round]}“`);
    return out;
  }

  function helpText(stage: number): string {
    const s = st();
    if (stage === 1)
      return s.mode === 'route'
        ? 'Er geht die gepunktete Linie, bei jedem deiner Schritte ein Feld. Überleg zuerst, über welche Platten er dabei läuft: Genau in dem Moment kannst du durch das passende Tor.'
        : 'Er tritt mit etwas Abstand auf jede Platte, auf der du warst. Lauf also über eine Platte und dann weiter zum Tor. Wenn er auf der Platte ankommt, ist das Tor für dich offen.';
    if (stage === 2)
      return s.mode === 'route'
        ? 'Stehen bleiben zählt auch als Schritt. Manchmal musst du ihm eine Platte so lange freihalten, bis er durch ist, und manchmal wartet er für dich.'
        : 'Im Tor selbst geht niemand verloren: Wer drinsteht, darf immer weiter. Und wenn er zu früh oder zu spät ankommt, geh einen Umweg oder bleib kurz stehen, dann verschiebt sich alles.';
    const way = solve(s, duo(), 150_000);
    if (!way) {
      for (let k = gos.length - 1; k >= 0; k--) if (solve(s, replay(s, gos.slice(0, k))!, 40_000)) return `Von hier kommt ihr nicht mehr beide durch. Nimm ${gos.length - k === 1 ? 'einen Schritt' : `${gos.length - k} Schritte`} zurück.`;
      return 'Fangt noch einmal von vorn an.';
    }
    const first = way.slice(0, 4).map((g) => ({ l: 'links', r: 'rechts', u: 'hoch', d: 'runter', w: 'warten' })[g]);
    return `Die nächsten Schritte: ${first.join(', ')}.${way.length > 4 ? ` Danach sind es noch ${way.length - 4}.` : ''}`;
  }

  const back = (n: number) => {
    gos = gos.slice(0, Math.max(0, gos.length - n));
    before = null;
    no = null;
    o.sfx('click');
    o.onChange(round, gos);
    panel.update();
  };

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'zuzweit',
    tag: '◤ ZU ZWEIT',
    title: () => TITLE[round],
    aria: 'Zu zweit: gemeinsam mit N3-CR0W durch fünf Bilder',
    w: W,
    h: H,
    goal: () => 'Bringt euch beide in die helle Tür. Einer allein schafft es nicht.',
    steps: () => [
      'Jeder deiner Schritte ist ein Schritt für das ganze Spiel. Auch Stehenbleiben zählt.',
      'Ein Tor ist nur offen, solange jemand auf einer Platte mit demselben Buchstaben steht. Es ist egal, wer von euch beiden.',
      st().mode === 'route' ? 'N3-CR0W geht die gepunktete Linie, ein Feld pro Schritt. Vor einem geschlossenen Tor wartet er.' : 'N3-CR0W geht genau deinen Weg, nur drei Schritte später. Vor einem geschlossenen Tor wartet er.',
      'Wer schon im Tor steht, darf immer weitergehen. Es klemmt niemanden ein.',
    ],
    draw,
    hits,
    readout,
    actions: () => [
      { id: 'undo', label: '↶ Rückgängig', key: 'U', disabled: !gos.length || done, onClick: () => back(1) },
      { id: 'reset', label: 'Von vorn', disabled: !gos.length || done, onClick: () => back(gos.length) },
    ],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion,
    finishing: () => done,
    onArrow: (d) => press(({ up: 'u', down: 'd', left: 'l', right: 'r' } as const)[d]),
  });
  panel.el.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const d = ({ KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r', Period: 'w' } as const)[e.code as 'KeyW'];
    if (d) press(d);
  });
  void startOf;
  return panel;
}
