/**
 * RÄTSEL 3 „Nie zwei, nie keiner“: on top the shaft with its discs and the gate, below every
 * click of one turn: who lifts when, and whether that is exactly one.
 */

import { C } from '../../art/palette';
import { clicks, flip, isSolved, lifts, SHAFTS, solutions, turn, type Disc, type Seat } from '../../game/puzzles/k0/welle';
import { bevel, frame, glyph, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { disc, helpOf, type BoardOpts } from '../k2/draw';
import { boardTimers, FARBE, zeichen, type Farbe, type Zeichen } from './draw';

const W = 206;
const H = 162;
const X0 = 30;
/** Every disc has a colour, a sign, a short name on the board and a name in a sentence. */
const SCHEIBE: Record<Disc['id'], { farbe: Farbe; zeichen: Zeichen; kurz: string; die: string }> = {
  motorA: { farbe: 'gelb', zeichen: 'a', kurz: 'GELB', die: 'gelbe' },
  motorB: { farbe: 'blau', zeichen: 'b', kurz: 'BLAU', die: 'blaue' },
  hand: { farbe: 'gruen', zeichen: 'hand', kurz: 'GRÜN', die: 'grüne' },
};
const TITLE = ['ÜBUNGSWELLE', 'WELLE G-1'];
const STEP = 190;

export interface WelleOpts extends BoardOpts {
  round: number;
  seats: Seat[];
  onChange: (round: number, seats: Seat[]) => void;
  onSolved: () => void;
}

export function wellePanel(o: WelleOpts): PixelPanel {
  let round = o.round;
  let seats = o.seats.map((x) => ({ ...x }));
  let sel = 1;
  let done = false;
  /** The trial turn of the crank: when it began, and where it gets stuck (−1 = nowhere). */
  let run: { at: number; stop: number } | null = null;
  let told: [string, 'ok' | 'err'] | null = null;
  /** The turn of the crank and the beat after it: their timers stop with the board (see boardTimers). */
  const uhr = boardTimers();

  const s = () => SHAFTS[round];
  const cw = () => Math.floor(146 / s().n);
  const who = (d: number) => SCHEIBE[s().discs[d].id];
  const Die = (d: number) => `${who(d).die[0].toUpperCase()}${who(d).die.slice(1)} Scheibe`;
  const rowY = (d: number) => (round === 0 ? 54 + d * 34 : 47 + d * 30);
  const sumY = () => (round === 0 ? 126 : 138);
  const at = (): number => {
    if (done) return s().n - 1;
    if (!run) return -1;
    const k = Math.floor((performance.now() - run.at) / STEP);
    return Math.min(k, run.stop < 0 ? s().n - 1 : run.stop);
  };

  function draw(b: Buf, _t: number, focus: string | null): void {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px(b, x, y, (x * 3 + y) % 19 === 0 ? C.S3 : C.S2);
    const now = at();
    machine(b, now);
    const per = clicks(s(), seats);
    for (let d = 0; d < s().discs.length; d++) row(b, d, now);
    // The verdict under every click.
    const y = sumY();
    text(b, 'GITTER', 3, y + 3, C.S9);
    for (let c = 0; c < s().n; c++) {
      const x = X0 + c * cw();
      const k = per[c].length;
      rect(b, x, y, cw() - 1, 11, C.VOID);
      rect(b, x + 1, y + 1, cw() - 3, 9, k === 1 ? C.G1 : k > 1 ? C.RED_D : C.S1);
      const mx = x + Math.floor((cw() - 1) / 2);
      if (k === 1) glyph(b, ['....#', '...##', '#.##.', '###..', '.#...'], mx - 2, y + 3, C.MINT);
      else if (k > 1) glyph(b, ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], mx - 2, y + 3, C.WHITE);
      else glyph(b, ['..#..', '..#..', '#.#.#', '.###.', '..#..'], mx - 2, y + 3, C.AMBER);
      textC(b, String(c + 1), mx + 1, y + 13, c === now ? C.WHITE : c % 2 ? C.S7 : C.S10);
      if (c === now) frame(b, x - 1, rowY(0) + 6, cw() + 1, y + 13 - rowY(0) - 6, C.WHITE);
    }
    if (focus?.startsWith('r.')) {
      const f = hits().find((q) => q.id === focus);
      if (f) frame(b, f.x, f.y, f.w, f.h, C.WHITE);
    }
  }

  /** One disc, unrolled: a block wherever it lifts. */
  function row(b: Buf, d: number, now: number): void {
    const y = rowY(d);
    const w = who(d);
    const c = FARBE[w.farbe];
    const fixed = !!s().discs[d].fixed;
    const on = d === sel && !done && !run;
    if (on) rect(b, 0, y - 2, W, 25, C.S3);
    zeichen(b, w.zeichen, 3, y + 10, c.hell);
    text(b, w.kurz, 3, y, c.hell);
    if (fixed) text(b, 'FESTGEROSTET', X0, y, C.BR4);
    else text(b, `${seats[d].flip ? 'UMGEDREHT · ' : ''}DREHBAR`, X0, y, on ? C.WHITE : C.S8);
    rect(b, X0 - 1, y + 7, s().n * cw() + 1, 14, C.VOID);
    const mine = lifts(s(), d, seats[d]);
    for (let k = 0; k < s().n; k++) {
      const x = X0 + k * cw();
      const up = mine.includes(k);
      rect(b, x, y + 8, cw() - 1, 12, C.S1);
      if (!up) {
        rect(b, x, y + 18, cw() - 1, 2, c.dunkel);
        continue;
      }
      rect(b, x, y + 8, cw() - 1, 12, c.mitte);
      rect(b, x, y + 8, cw() - 1, 2, k === now ? C.WHITE : c.hell);
      rect(b, x + 1, y + 10, cw() - 3, 8, c.hell);
    }
    if (fixed) for (const q of [6, s().n * cw() - 9]) rect(b, X0 + q, y + 13, 3, 3, C.BR2);
    // Arrows to turn it.
    if (!fixed) for (const dir of [-1, 1] as const) arrow(b, dir < 0 ? 19 : X0 + s().n * cw() + 2, y + 8, dir, on);
  }

  function arrow(b: Buf, x: number, y: number, dir: 1 | -1, on: boolean): void {
    bevel(b, x, y, 9, 12, on ? C.S5 : C.S3, C.S7, C.S1, C.VOID);
    for (let k = 0; k < 4; k++) for (let q = -k; q <= k; q++) px(b, dir > 0 ? x + 6 - k : x + 2 + k, y + 6 + q, on ? C.WHITE : C.S9);
  }

  /** The discs themselves, turned to the click that is due, and the gate they lift. */
  function machine(b: Buf, now: number): void {
    bevel(b, 2, 1, W - 4, 43, C.S3, C.S5, C.S1, C.VOID);
    const n = s().n;
    const pos = Math.max(0, now);
    rect(b, 8, 25, 140, 3, C.S7);
    rect(b, 8, 25, 140, 1, C.S9);
    s().discs.forEach((_d, d) => {
      const cx = round === 0 ? 46 + d * 50 : 30 + d * 44;
      const c = FARBE[who(d).farbe];
      const up = lifts(s(), d, seats[d]);
      // Bumps stand out from the rim; the one that is due is on top, under the roller.
      disc(b, cx, 26, 15, (x, y, r) => {
        const k = Math.round(((Math.atan2(x, -y) / (Math.PI * 2) + 1) % 1) * n) % n;
        const bump = up.includes((pos + k) % n);
        if (r > 15) return bump ? C.VOID : 255;
        if (r > 11.4) return bump ? c.hell : 255;
        if (r > 10.4) return bump ? c.mitte : C.VOID;
        return r < 3.2 ? C.S1 : r > 9 ? c.mitte : c.dunkel;
      });
      rect(b, cx - 1, 25, 3, 3, C.S9);
      if (s().discs[d].fixed) for (const [x, y] of [[-5, -3], [4, 4], [-3, 5], [6, -4]]) px(b, cx + x, 26 + y, C.BR3);
      const lift = up.includes(pos % n);
      const ry = lift ? 7 : 11;
      rect(b, cx - 2, 3, 5, ry - 3, C.S8);
      rect(b, cx - 3, ry, 7, 3, run || done ? (lift ? C.WHITE : C.S7) : C.S9);
    });
    // The gate.
    const h = done ? 26 : run ? Math.round((Math.max(0, now) / n) * 26) : 0;
    const gx = 160;
    rect(b, gx - 2, 3, 38, 39, C.VOID);
    rect(b, gx, 5, 34, 35, C.S1);
    if (h > 0) rect(b, gx, 40 - h, 34, h, C.BR1);
    for (let k = 0; k < 6; k++) rect(b, gx + 2 + k * 6, 5, 2, 35 - h, C.S8);
    for (const y of [12, 24, 34]) if (y < 40 - h) rect(b, gx, y, 34, 2, C.S7);
    rect(b, gx, 39 - h, 34, 1, C.AMBER);
  }

  function hits(): Hit[] {
    if (done || run) return [];
    return s().discs.flatMap((d, i) => {
      if (d.fixed) return [];
      const y = rowY(i);
      const up = lifts(s(), i, seats[i]).map((c) => c + 1).join(', ');
      const w = 27;
      return ([-1, 1] as const).map((dir) => ({
        id: `r.${i}.${dir < 0 ? 'l' : 'r'}`,
        x: dir < 0 ? 0 : W - w,
        y: y - 2,
        w,
        h: 25,
        label: `${Die(i)}: ${dir < 0 ? 'einen Klick nach links' : 'einen Klick nach rechts'} drehen. Hebt bei Klick ${up}.`,
        onClick: () => rotate(i, dir),
      }));
    });
  }

  function change(next: Seat[]): void {
    seats = next;
    told = null;
    o.onChange(round, seats.map((x) => ({ ...x })));
    panel.update();
  }

  function rotate(d: number, by: 1 | -1): void {
    if (done || run) return;
    sel = d;
    o.sfx('ratchet', { volume: 0.4 });
    change(turn(s(), seats, d, by));
  }

  function flipOver(d: number): void {
    if (done || run) return;
    sel = d;
    o.sfx('clank', { volume: 0.45 });
    change(flip(s(), seats, d));
  }

  const farben = (k: number[]): string => k.map((d) => who(d).kurz[0] + who(d).kurz.slice(1).toLowerCase()).join(' und ');
  const fault = (c: number, k: number[]): string => (k.length ? `Bei Klick ${c + 1} heben ${farben(k)} gleichzeitig. Das klemmt.` : `Bei Klick ${c + 1} hebt keine Scheibe. Das Gitter rutscht wieder herunter.`);

  function crank(): void {
    if (done || run) return;
    const per = clicks(s(), seats);
    const stop = per.findIndex((k) => k.length !== 1);
    told = null;
    if (o.reducedMotion) {
      ended(stop, per);
      return;
    }
    run = { at: performance.now(), stop };
    const last = stop < 0 ? s().n - 1 : stop;
    for (let k = 0; k <= last; k++) uhr.later(() => run && o.sfx(k === stop ? 'clank' : 'ratchet', { volume: k === stop ? 0.7 : 0.45, rate: 0.9 + k * 0.02 }), k * STEP);
    uhr.later(() => ended(stop, per), (last + 1) * STEP + (stop < 0 ? 100 : 500));
    panel.update();
  }

  function ended(stop: number, per: number[][]): void {
    run = null;
    if (stop >= 0) {
      told = [fault(stop, per[stop]), 'err'];
      panel.update();
      return;
    }
    done = true;
    o.sfx('gate', { volume: 0.5 });
    uhr.later(() => o.sfx('solved', { volume: 0.7 }), o.reducedMotion ? 0 : 350);
    uhr.later(
      () => {
        if (round === SHAFTS.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        seats = s().start.map((x) => ({ ...x }));
        sel = 1;
        done = false;
        told = null;
        o.onChange(round, seats.map((x) => ({ ...x })));
        panel.update();
      },
      o.reducedMotion ? 900 : 1900,
    );
    panel.update();
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const per = clicks(s(), seats);
    if (done) return [[round === 0 ? 'Eine Runde ohne Klemmen und ohne Rutschen. So muss es klingen.' : 'Sechzehn Klicks, und jedes Mal hebt genau eine Scheibe.', 'ok']];
    if (run) return ['Du kurbelst.'];
    const good = per.filter((k) => k.length === 1).length;
    if (good === s().n) return [['Bei jedem Klick hebt genau eine Scheibe. Jetzt kurbeln!', 'ok']];
    const two = per.flatMap((k, c) => (k.length > 1 ? [c + 1] : []));
    const none = per.flatMap((k, c) => (k.length ? [] : [c + 1]));
    const out: Array<string | [string, 'ok' | 'err']> = [`${good} von ${s().n} Klicks ${good === 1 ? 'stimmt' : 'stimmen'}.`];
    if (two.length) out.push([`Hier heben zwei oder mehr: Klick ${two.join(', ')}.`, 'err']);
    if (none.length) out.push([`Hier hebt keine: Klick ${none.join(', ')}.`, 'err']);
    if (told) out.push(told);
    return out;
  }

  function helpText(stage: number): string {
    const free = clicks(s(), [seats[0]]).flatMap((k, c) => (k.length ? [] : [c + 1])).slice(0, s().n);
    if (stage === 1) return `Die gelbe Scheibe ist festgerostet und hebt immer an denselben Stellen. Übrig bleiben die Klicks ${free.filter((c) => !lifts(s(), 0, seats[0]).includes(c - 1)).join(', ')}. Genau dort ${round === 0 ? 'muss Blau heben' : 'müssen Blau und Grün heben, und zwar nie beide zugleich'}.`;
    if (stage === 2)
      return round === 0
        ? 'Achte auf Paare: Gelb lässt zweimal zwei Klicks hintereinander frei. Und Blau hat zwei Paare nebeneinander. Dreh, bis sie in den Lücken sitzen.'
        : // Grün fits into the gaps of Gelb in three seats, and only one of them leaves room for Blau: the hint has to tell them apart.
          'Grün hebt nur viermal und macht dann eine lange Pause. Probier zuerst Grün, bis alle vier in den Lücken von Gelb sitzen. Blau hebt nie zweimal hintereinander: Gelb und Grün dürfen zusammen also nirgends zwei Klicks nebeneinander frei lassen. Wenn eine Scheibe partout nicht passt, sitzt sie falsch herum: Dreh sie um.';
    const goal = solutions(s())[0];
    const d = seats.findIndex((x, i) => x.turn !== goal[i].turn || x.flip !== goal[i].flip);
    if (d < 0) return 'Alles sitzt richtig. Jetzt kurbeln.';
    if (seats[d].flip !== goal[d].flip) return `Dreh die ${who(d).die} Scheibe um.`;
    const right = (((goal[d].turn - seats[d].turn) % s().n) + s().n) % s().n;
    const [k, dir] = right <= s().n / 2 ? [right, 'rechts'] : [s().n - right, 'links'];
    return `Dreh die ${who(d).die} Scheibe noch ${k} ${k === 1 ? 'Klick' : 'Klicks'} nach ${dir}.`;
  }

  const movable = () => s().discs.flatMap((d, i) => (d.fixed ? [] : [i]));
  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'welle',
    tag: '◤ GITTER',
    title: () => TITLE[round],
    aria: 'Kurbelwelle: Scheiben so drehen, dass bei jedem Klick genau eine hebt',
    w: W,
    h: H,
    goal: () => (round === 0 ? 'Übung: Dreh die blaue Scheibe so, dass bei jedem Klick genau eine Scheibe hebt.' : 'Dreh und wende die Scheiben so, dass bei jedem der 16 Klicks genau eine hebt.'),
    steps: () => [
      'Eine Umdrehung der Kurbel hat ' + s().n + ' Klicks. Ein Block in einer Zeile heißt: Bei diesem Klick hebt die Scheibe das Gitter an.',
      'Heben zwei zugleich, klemmt es. Hebt keine, rutscht das Gitter wieder herunter.',
      'Mit ◀ und ▶ drehst du eine Scheibe weiter. Was rechts hinausläuft, kommt links wieder herein.',
      ...(s().canFlip ? ['„Umdrehen“ steckt die Scheibe andersherum auf. Dann läuft ihr Muster rückwärts.'] : []),
    ],
    legend: () => [
      { icon: (b) => mark(b, 1), w: 11, h: 11, text: 'Genau eine hebt.' },
      { icon: (b) => mark(b, 2), w: 11, h: 11, text: 'Zwei heben: klemmt.' },
      { icon: (b) => mark(b, 0), w: 11, h: 11, text: 'Keine hebt: rutscht.' },
    ],
    draw,
    hits,
    readout,
    actions: () => [
      ...(s().canFlip ? movable().map((d) => ({ id: `flip.${d}`, label: `${who(d).kurz} umdrehen`, group: 'board' as const, disabled: done || !!run, onClick: () => flipOver(d) })) : []),
      { id: 'crank', label: 'Kurbeln', group: 'board' as const, primary: isSolved(s(), seats), disabled: done || !!run, onClick: crank },
    ],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !!run,
    finishing: () => done || !!run,
    keys: 'words',
    onArrow: (dir) => {
      if (done || run) return;
      const m = movable();
      if (dir === 'up' || dir === 'down') {
        sel = m[(m.indexOf(sel) + (dir === 'down' ? 1 : m.length - 1)) % m.length];
        o.sfx('click', { volume: 0.4 });
        panel.update();
      } else rotate(sel, dir === 'left' ? -1 : 1);
    },
  });
  uhr.bind(panel);
  return panel;
}

function mark(b: Buf, k: number): void {
  rect(b, 0, 0, 11, 11, C.VOID);
  rect(b, 1, 1, 9, 9, k === 1 ? C.G1 : k > 1 ? C.RED_D : C.S1);
  if (k === 1) glyph(b, ['....#', '...##', '#.##.', '###..', '.#...'], 3, 3, C.MINT);
  else if (k > 1) glyph(b, ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], 3, 3, C.WHITE);
  else glyph(b, ['..#..', '..#..', '#.#.#', '.###.', '..#..'], 3, 3, C.AMBER);
}
