/**
 * RÄTSEL 7 „Zu zweit“: five screens for two players, one from every generation in the
 * archive. The player walks, N3-CR0W walks along: first a way he has known by heart for
 * years, then, where he has never been, in the player's own footsteps.
 */

import { C } from '../../art/palette';
import { at, isDone, isPlate, lost, openGates, search, STAGES, startOf, step, width, type Duo, type Go, type Stage } from '../../game/puzzles/k3/zuzweit';
import { arrowHead, bevel, dither, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type Legend, type PixelPanel } from '../k1/panel';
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
  'Ich lauf meinen alten Weg, den kann ich im Schlaf. Am ersten Tor war für mich immer Schluss, weil niemand auf der Platte stand. Dafür bist jetzt du da.',
  'Hier fängst du eingesperrt an. Das ist kein Fehler, das ist Bild 2. Drück WARTEN, dann lauf ich los und halte dir von außen das Tor auf.',
  'Ab hier war ich noch nie. Ich lauf dir einfach hinterher, drei Schritte hinter dir. Und wo du wartest, warte ich später auch. Ich bin da gewissenhaft.',
  'Ich habe seit einer ganzen Minute nichts über Vergänglichkeit gesagt. Das hole ich nach, sobald wir hier durch sind.',
  'Das ist das letzte Bild. Danach ist das Spiel zu Ende. Von mir aus … von mir aus kann’s losgehen.',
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
      // A wall from every generation, all of them faded: the plates and gates are the only bright things in the last picture.
      const f = [C.BR1, C.S3, C.S4, C.BR2][seed % 4];
      bevel(b, x, y, c, c, f, C.S5, C.VOID, C.VOID);
      const m = c / 2;
      if (seed % 3 === 0) frame(b, x + m - 4, y + m - 4, 8, 8, C.S6);
      else if (seed % 3 === 1) for (let k = 0; k < 6; k++) px(b, x + m - 3 + k, y + m - 3 + k, C.S6);
      else rect(b, x + m - 2, y + m - 2, 4, 4, C.S6);
    },
    ink: C.MINT,
    gate: C.SALMON,
    door: C.AMBER,
  },
];

/** Every letter has its colour, on the plate and on the gate. (The little green one only has greens, and only one letter.) */
const tint = (L: Look, ch: string): number => (L.who ? C.G0 : ({ A: C.AMBER, B: C.CYAN, C: C.SALMON }[ch.toUpperCase()] ?? C.WHITE));

/** A plate: a solid tile with its letter. With somebody on it, it is pressed down and glows. */
function plate(b: Buf, L: Look, X: number, Y: number, c: number, ch: string, down: boolean): void {
  const col = tint(L, ch);
  const light = L.who ? C.MINT : C.WHITE;
  const m = Math.floor(c / 2);
  if (down) {
    frame(b, X + 1, Y + 1, c - 2, c - 2, col);
    frame(b, X + 2, Y + 2, c - 4, c - 4, light);
    text(b, ch.toUpperCase(), X + 4, Y + 4, col);
    return;
  }
  rect(b, X + 3, Y + 3, c - 6, c - 6, L.who ? C.MINT : col);
  frame(b, X + 3, Y + 3, c - 6, c - 6, L.who ? C.G0 : C.VOID);
  rect(b, X + 4, Y + c - 3, c - 6, 1, L.who ? C.G0 : C.VOID);
  textC(b, ch.toUpperCase(), X + m, Y + m - 2, L.who ? C.G0 : C.VOID);
}

/** A gate: bars from top to bottom when it is shut, pulled up under the lintel when it is open. */
function gate(b: Buf, L: Look, X: number, Y: number, c: number, ch: string, up: boolean): void {
  const col = tint(L, ch);
  const m = Math.floor(c / 2);
  rect(b, X, Y, c, 3, L.gate);
  rect(b, X, Y, 1, c, L.gate);
  rect(b, X + c - 1, Y, 1, c, L.gate);
  for (let k = 3; k < c - 2; k += 4) rect(b, X + k, Y + 3, 2, up ? 2 : c - 3, L.gate);
  if (up) {
    text(b, ch, X + m - 1, Y + 7, L.who ? C.G0 : col);
    return;
  }
  rect(b, X, Y + c - 4, c, 2, L.gate);
  rect(b, X + m - 4, Y + m - 4, 9, 9, L.who ? C.G0 : C.VOID);
  frame(b, X + m - 4, Y + m - 4, 9, 9, L.who ? C.MINT : col);
  textC(b, ch, X + m + 1, Y + m - 2, L.who ? C.MINT : col);
}

export function zuzweitPanel(o: ZuzweitOpts): PixelPanel {
  let round = o.round;
  let gos = o.gos.slice();
  let done = false;
  let no: { t: number; go: Go; tor: boolean } | null = null;
  let moved = 0;
  let before: Duo | null = null;

  const st = () => STAGES[round];
  /**
   * Where the two stand after a list of steps, and what has been found out about that place. All of it depends
   * on the steps alone, so it is worked out once and kept under them: the panel asks for the readout, the buttons
   * and every open help again with each redraw, and the board itself is painted many times a second. That goes
   * for the answers of the searches too. A place the help has searched from is not searched from again, whether
   * the player walks on past it, steps back to it or comes the same way once more (every step used to search
   * the whole way behind it anew).
   */
  interface Stand {
    d: Duo;
    /** Certain that the two cannot both get through any more (`lost`). */
    lost?: boolean;
    /** The way the help found from here, or null if its search found none. */
    way?: Go[] | null;
    /** Whether the short search that looks for the last good place finds a way from here. */
    near?: boolean;
  }
  /** Every place of this picture the two have been to, by the steps that lead there. */
  const known = new Map<string, Stand>();
  function standAt(steps: string, d: () => Duo): Stand {
    let e = known.get(steps);
    if (!e) known.set(steps, (e = { d: d() }));
    return e;
  }
  /** The way so far: the start and then the place after every step taken. */
  let spur: Stand[] = [];
  function retrace(): void {
    known.clear();
    let steps = '';
    spur = [standAt(steps, () => startOf(st()))];
    for (const go of gos) {
      const from = spur[spur.length - 1].d;
      spur.push(standAt((steps += go), () => step(st(), from, go) as Duo));
    }
  }
  retrace();
  const stand = (k = gos.length): Stand => spur[k];
  const duo = (): Duo => stand().d;
  const isLost = (k = gos.length): boolean => (stand(k).lost ??= lost(st(), stand(k).d));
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
        if (isPlate(ch)) plate(b, L, X, Y, g.c, ch, d.me === i || d.crow === i);
        else if (ch === 'Z') {
          // The green picture has its four greens and nothing else, the door included.
          if (L.who) bevel(b, X + 3, Y + 1, g.c - 6, g.c - 1, C.G2, L.door, C.G1, C.G0);
          else bevel(b, X + 3, Y + 1, g.c - 6, g.c - 1, C.BR3, L.door, C.BR1, C.VOID);
          rect(b, X + 5, Y + 3, g.c - 10, g.c - 4, round === 0 ? C.MINT : C.WHITE);
          for (let k = 0; k < 3; k++) arrowHead(b, X + m, Y + 6 + k * 4, 0, -1, L.door, 2);
        } else if (ch >= 'A' && ch <= 'C') gate(b, L, X, Y, g.c, ch, open.has(ch));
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
    // An arrow where he steps next; two bars over his head while a gate keeps him waiting.
    const nextTo = ahead.length > 1 ? ahead[1] : undefined;
    const held = nextTo !== undefined && nextTo !== d.crow && at(s, nextTo) >= 'A' && at(s, nextTo) <= 'C' && !open.has(at(s, nextTo));
    if (d.crow !== null && nextTo !== undefined && nextTo !== d.crow && !held) {
      const [ax, ay] = mid(d.crow);
      const [bx, by] = mid(nextTo);
      arrowHead(b, (ax + bx) / 2 + Math.sign(bx - ax) * 3, (ay + by) / 2 + g.c / 2 - 4 + Math.sign(by - ay) * 3, Math.sign(bx - ax), Math.sign(by - ay), L.who ? C.G0 : C.WHITE, 4);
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
    if (held && d.crow !== null && k >= 1) {
      const [x, y] = mid(d.crow);
      const c = L.who ? C.G0 : C.WHITE;
      rect(b, x - 3 + (same ? 4 : 0), y - 13, 2, 5, c);
      rect(b, x + 1 + (same ? 4 : 0), y - 13, 2, 5, c);
    }
    text(b, 'SPIELER 1: DU', 6, 3, C.CYAN);
    const two = d.crow === null ? 'SPIELER 2: GLEICH DA' : 'SPIELER 2: N3-CR0W';
    text(b, two, W - 6 - two.length * 4, 3, C.AMBER);
    ORDER.forEach((go, i) => {
      const r = btn(i);
      const on = focus === `go.${go}`;
      // Nowhere to go: the wait button is the only one that does anything, and it shows.
      const only = go === 'w' && !done && boxedIn(d);
      const blink = only && (o.reducedMotion || Math.floor(t / 400) % 2 === 0);
      bevel(b, r.x, r.y, r.w, r.h, only ? C.BR2 : C.S3, C.S6, C.S1, on ? C.WHITE : blink ? C.AMBER : C.VOID);
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const c = done ? C.S5 : only ? C.AMBER : C.S10;
      if (go === 'w') {
        rect(b, cx - 4, r.y + 5, 3, 10, c);
        rect(b, cx + 1, r.y + 5, 3, 10, c);
        textC(b, 'WARTEN', cx, r.y + r.h - 11, c);
      } else {
        const v = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[go];
        arrowHead(b, cx + v[0] * 6, cy + v[1] * 6, v[0], v[1], c, 7);
        rect(b, cx - 2 - (v[0] > 0 ? 4 : 0) + (v[0] < 0 ? 1 : 0), cy - 2 - (v[1] > 0 ? 4 : 0) + (v[1] < 0 ? 1 : 0), 5, 5, c);
      }
    });
    if (done) {
      const y = FIELD.y + FIELD.h / 2 - 13;
      rect(b, 44, y, W - 88, 24, L.who ? C.G0 : C.VOID);
      frame(b, 45, y + 1, W - 90, 22, C.MINT);
      textC(b, round === STAGES.length - 1 ? 'ENDE' : 'BEIDE DURCH!', W / 2, y + 9, C.MINT);
    }
  }
  const btn = (i: number) => ({ x: 4 + i * 40, y: BTN_Y, w: 38, h: 31 });
  /** Walls and shut gates on all four sides: only waiting moves the game on. */
  const boxedIn = (d: Duo): boolean => (['u', 'd', 'l', 'r'] as const).every((go) => typeof step(st(), d, go) === 'string');
  /** How many steps have to go until both can still get through. */
  function tooFar(): number {
    for (let k = gos.length; k >= 0; k--) if (!isLost(k)) return gos.length - k;
    return gos.length;
  }

  const hits = (): Hit[] => ORDER.map((go, i): Hit => ({ id: `go.${go}`, ...btn(i), label: go === 'w' ? 'Warten: Du bleibst einen Schritt lang stehen, N3-CR0W geht weiter' : `Einen Schritt ${NAME[go]}`, disabled: done, onClick: () => press(go) }));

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
    spur.push(standAt(gos.join(''), () => n));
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
        retrace();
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
    if (isLost()) {
      const n = tooFar();
      const why = s.mode === 'route' && at(s, d.crow!) === 'Z' ? 'N3-CR0W steht schon in der Tür und kann dir kein Tor mehr aufhalten.' : s.mode === 'route' ? 'N3-CR0W ist schon zu weit, er kommt an den Platten nicht mehr vorbei.' : 'N3-CR0W steht vor einem Tor, und du kommst an keine passende Platte mehr heran.';
      return [[`So schafft ihr es nicht mehr beide zur Tür: ${why} Mit „Zurück, bis es wieder geht“ nimmst du ${n === 1 ? 'den letzten Schritt' : `die letzten ${n} Schritte`} zurück.`, 'err']];
    }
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
    if (!out.length && gos.length && boxedIn(d)) out.push('Du kannst gerade in keine Richtung. Drück WARTEN: Du bleibst stehen, und N3-CR0W geht einen Schritt weiter.');
    if (!out.length) out.push(gos.length ? (s.mode === 'route' ? `Er hat noch ${zahl(s.route!.length - d.done, 'einen')} ${s.route!.length - d.done === 1 ? 'Schritt' : 'Schritte'} vor sich.` : d.crow === null ? 'N3-CR0W kommt gleich hinter dir ins Bild.' : `N3-CR0W ist ${zahl(d.trail.length, 'einen')} ${d.trail.length === 1 ? 'Schritt' : 'Schritte'} hinter dir und geht genau deinen Weg.`) : `N3-CR0W: „${SAYS[round]}“`);
    return out;
  }

  function helpText(stage: number): string {
    const s = st();
    if (stage === 1)
      return s.mode === 'route'
        ? 'Er läuft die gepunktete Linie ab, bei jedem deiner Schritte ein Feld. Schau, über welche Platten er dabei kommt: Solange er auf einer steht, ist das Tor mit demselben Buchstaben für dich offen. Stell dich vorher davor und drück WARTEN, bis es aufgeht.'
        : 'Er tritt drei Schritte nach dir auf jede Platte, über die du gelaufen bist. Lauf also über eine Platte und weiter bis vor das Tor. Dort drückst du WARTEN, bis er auf der Platte ankommt. Dann ist das Tor offen.';
    if (stage === 2)
      return s.mode === 'route'
        ? 'Es geht abwechselnd: Erst hält er dir ein Tor auf, dann musst du für ihn auf einer Platte stehen bleiben, bis er durch sein Tor gegangen ist. Er wartet vor einem Tor auf dich. Auf einer Platte wartet er nicht, da musst du rechtzeitig am Tor sein.'
        : 'Hinter dem Tor braucht er dich: Stell dich dort auf eine Platte mit demselben Buchstaben und drück WARTEN, bis er durch ist. Wer schon im Tor steht, wird nie eingeklemmt und darf weitergehen.';
    return nextSteps();
  }

  /** What the third help said last, and where: the panel asks for every open help again with each redraw. */
  let hint: { at: Stand; text: string } | null = null;
  /** The way the last search found and the position it starts from. Whoever follows it needs no new search. */
  let plan: { round: number; from: string; way: Go[] } | null = null;
  const WORD: Record<Go, string> = { l: 'links', r: 'rechts', u: 'hoch', d: 'runter', w: 'warten' };

  /** The third help: worked out once per position, and never more certain than the search behind it. */
  function nextSteps(): string {
    // Asked for again only when the two have moved: a step, a step back, the next picture.
    const here = stand();
    if (hint?.at !== here) hint = { at: here, text: work(gos.join('')) };
    return hint.text;
  }
  function work(here: string): string {
    const s = st();
    const d = duo();
    if (isDone(s, d)) return 'Ihr steht beide in der Tür. Hier ist nichts mehr zu tun.';
    const n = (k: number) => (k === 1 ? 'einen Schritt' : `${k} Schritte`);
    // What is certain is said in the words of the board.
    if (isLost()) return `Von hier kommt ihr nicht mehr beide durch. Nimm ${n(tooFar())} zurück.`;
    let way: Go[] | null;
    const onPlan = plan && plan.round === round && here.startsWith(plan.from) && plan.way.join('').startsWith(here.slice(plan.from.length));
    if (plan && onPlan) way = plan.way.slice(here.length - plan.from.length);
    else {
      const e = stand();
      if (e.way === undefined) e.way = search(s, d, 20_000).way;
      way = e.way;
      plan = way ? { round, from: here, way } : null;
    }
    if (!way) {
      if (!gos.length) return 'Fangt noch einmal von vorn an.';
      // Nothing found is not the same as nothing there: the search gives up on ways that get too long. From the
      // start there always is one, so the last place it finds one from can be named without claiming more.
      let lo = 0;
      let hi = gos.length - 1;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        const e = stand(mid);
        if ((e.near ??= !!search(s, e.d, 5_000).way)) lo = mid;
        else hi = mid - 1;
      }
      return `Von hier aus findet sich kein kurzer Weg mehr zur Tür. Nimm ${n(gos.length - lo)} zurück: Von dort aus gibt es wieder einen.`;
    }
    const first = way.slice(0, 4).map((g) => WORD[g]);
    const rest = way.length - 4;
    return `Die nächsten Schritte: ${first.join(', ')}.${rest === 1 ? ' Danach ist es noch einer.' : rest > 1 ? ` Danach sind es noch ${zahl(rest)}.` : ''}`;
  }

  const back = (n: number) => {
    gos = gos.slice(0, Math.max(0, gos.length - n));
    spur.length = gos.length + 1;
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
      'Mit jedem deiner Schritte macht auch N3-CR0W einen Schritt. Mit WARTEN bleibst du stehen, und er geht allein weiter.',
      'Ein Tor ist offen, solange jemand auf einer Platte mit demselben Buchstaben steht. Wer von euch beiden das ist, ist egal.',
      st().mode === 'route' ? 'N3-CR0W läuft die gepunktete Linie ab. Vor einem geschlossenen Tor bleibt er stehen, bis es aufgeht.' : 'N3-CR0W läuft genau deinen Weg nach, drei Schritte hinter dir. Vor einem geschlossenen Tor bleibt er stehen, bis es aufgeht.',
      'Wer schon in einem Tor steht, wird nicht eingeklemmt und darf weitergehen.',
    ],
    legend: (): Legend[] => {
      const L = LOOKS[round];
      const floor = (b: Buf) => dither(b, 0, 0, 16, 16, L.floor[0], L.floor[1], L.floor[2]);
      return [
        { w: 16, h: 16, icon: (b) => (floor(b), plate(b, L, 0, 0, 16, 'a', false)), text: 'Platte: öffnet alle Tore mit ihrem Buchstaben, solange jemand daraufsteht.' },
        { w: 16, h: 16, icon: (b) => (floor(b), gate(b, L, 0, 0, 16, 'A', false)), text: 'Tor, geschlossen.' },
        { w: 16, h: 16, icon: (b) => (floor(b), gate(b, L, 0, 0, 16, 'A', true)), text: 'Dasselbe Tor, offen.' },
      ];
    },
    draw,
    hits,
    readout,
    actions: () => [
      ...(done || !isLost() ? [] : [{ id: 'retten', label: '↶ Zurück, bis es wieder geht', primary: true, onClick: () => back(tooFar()) }]),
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
  // Saved with both in the door, closed before the next picture came: the picture ends now, by itself.
  if (isDone(st(), duo())) {
    finish();
    panel.update();
  }
  return panel;
}
