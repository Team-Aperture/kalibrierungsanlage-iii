/**
 * RÄTSEL 6 „Lastenbühne nach oben“: everybody wants up, the platform carries two and one of
 * them has to crank. Everyone keeps to their own column, so one sees at a glance who is
 * where; a trip that would end badly is not made but explained.
 */

import { C } from '../../art/palette';
import { apply, below, breaks, CRANKS, HABITS, isDone, replay, ROUNDS, SEATS, solve, START, type Break, type Place, type Trip, type Who } from '../../game/puzzles/k2/buehne';
import { arrowHead, bevel, dither, frame, line, pixelPanel, px, rect, textC, type Buf, type Hit, type Legend, type PixelPanel } from '../k1/panel';
import { ease, face, helpOf, zahl, type BoardOpts } from './draw';

const W = 206;
const H = 176;
const COL = 29;
const TILE = 26;
const UP_Y = 4;
const FLOOR_UP = 40;
const LOW_Y = H - 44;
const FLOOR_LOW = H - 8;
const DECK_UP = FLOOR_UP + 5;
const DECK_LOW = LOW_Y - 40;
const RIDE_MS = 800;

export interface BuehneOpts extends BoardOpts {
  round: number;
  trips: Trip[];
  onChange: (round: number, trips: Trip[]) => void;
  /** After the rehearsal on paper: resolves when the real thing may begin. */
  onSolved: () => void;
}

export const WER: Record<Who, string> = { du: 'du', vtgm: 'V-TGM', r3mi: 'R-3MI', h1: 'H1', hatzz: 'HATZZ', zottl: 'Z0TTL-77', gun: 'GUN1-BANDE' };
const SHORT: Record<Who, string> = { du: 'DU', vtgm: 'V-TGM', r3mi: 'R-3MI', h1: 'H1', hatzz: 'HATZZ', zottl: 'Z0TTL', gun: 'GUN1' };
const MOOD: Partial<Record<Who, string>> = { h1: 'neutral', hatzz: 'froh', gun: 'beide' };
const und = (t: readonly Who[]): string => t.map((w) => WER[w]).join(' und ');
const cap = (s: string): string => s[0].toUpperCase() + s.slice(1);

const WHY: Record<string, (where: string) => string> = {
  hatzz: (w) => `HATZZ wäre ${w} ohne H1 und ohne dich. Da gibt es einen roten Knopf, und HATZZ hat ihn schon gesehen.`,
  glanz: (w) => `GUN1-BANDE und H1 wären ${w} zusammen, und du bist nicht dabei. Die zwei Köpfe sammeln alles, was glänzt. H1 glänzt.`,
  ja: (w) => `R-3MI und HATZZ wären ${w} zusammen, und V-TGM ist nicht dabei. HATZZ hat eine Idee, und R-3MI hat schon Ja gesagt.`,
  deko: (w) => `Z0TTL-77 und GUN1-BANDE wären ${w} zusammen, und V-TGM ist nicht dabei. Danach wäre alles voller Glitzer, auch die Kurbel.`,
};
const PLACE: Record<Place, string> = { unten: 'unten', oben: 'oben', buehne: 'auf der Bühne' };

/** A word about every trip; keyed by who rides, taken in turn. */
const REMARK: Record<string, string[]> = {
  gun: ['GUN1-BANDE winkt beim Fahren. Beide, aber in verschiedene Richtungen.', 'Der linke Kopf findet, es geht zu langsam. Der rechte findet, es geht genau richtig. Es ist dieselbe Bühne.'],
  hatzz: ['HATZZ fragt, ob man auch mal selbst kurbeln darf. Schlüssel haben aber keine Hände.', 'HATZZ zählt laut die Stockwerke mit. Es gibt nur eins.'],
  h1: ['H1 hat unterwegs eine lose Schraube gefunden und eingesteckt.', 'H1 guckt nach unten, dann nach oben, dann noch mal nach unten. Alles in Ordnung.'],
  r3mi: ['R-3MI hält sich mit beiden Händen fest. Ihm geht es sehr gut, sagt er, sehr gut, wirklich.', 'R-3MI steigt aus, dreht sich um und strahlt. Schon wieder ausgestiegen!'],
  zottl: ['Z0TTL-77 malt im Vorbeifahren ein kleines Herz an den Schacht.', 'Z0TTL-77 fragt, ob das Grau so bleiben soll.'],
  vtgm: ['V-TGM kurbelt allein und sagt nichts. Es klingt trotzdem zufrieden.', 'V-TGM hat die Kurbel geölt. Vorher hat niemand gemerkt, dass sie quietscht.'],
  du: ['Du fährst allein. Kurz ist es ganz still, nur die Kurbel tickt.', 'Du fährst allein. Von irgendwo ruft jemand: „Nicht vergessen, wieder zurückzukommen!“'],
};

export function buehnePanel(o: BuehneOpts): PixelPanel {
  let round = o.round;
  let trips: Trip[] = o.trips.map((t) => t.slice());
  let deck: Who[] = [];
  let problem: Break | null = null;
  let anim: { t: Trip; up: boolean; t0: number } | null = null;
  let done = false;

  const r = () => ROUNDS[round];
  const state = () => replay(r(), trips) ?? START;
  const colX = (w: Who) => Math.round((W - r().cast.length * COL) / 2) + r().cast.indexOf(w) * COL + 1;

  function person(b: Buf, w: Who, x: number, y: number, o2: { mood?: string; ring?: number; name?: boolean } = {}): void {
    rect(b, x, y, TILE, TILE, C.S2);
    face(b, w, o2.mood ?? MOOD[w] ?? 'neutral', x, y, TILE);
    frame(b, x - 1, y - 1, TILE + 2, TILE + 2, o2.ring ?? C.S5);
    if (o2.name !== false) textC(b, SHORT[w], x + 14, y + TILE + 2, o2.ring ?? C.S9);
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    const now = performance.now();
    const d = state();
    // Night above, the hall below, the shaft between them.
    dither(b, 0, 0, W, FLOOR_UP, C.S1, C.S2, 0.35);
    for (let i = 0; i < 26; i++) px(b, (i * 53) % W, (i * 29) % (FLOOR_UP - 6), C.S6);
    rect(b, 0, FLOOR_UP, W, 3, C.S7);
    rect(b, 0, FLOOR_UP + 3, W, 1, C.S4);
    dither(b, 0, FLOOR_UP + 4, W, H - FLOOR_UP - 4, C.S1, C.S2, 0.2);
    rect(b, W / 2 - 38, FLOOR_UP + 4, 76, LOW_Y - FLOOR_UP - 8, C.VOID);
    for (let y = FLOOR_UP + 6; y < LOW_Y - 6; y += 7) {
      rect(b, W / 2 - 38, y, 3, 4, C.S4);
      rect(b, W / 2 + 35, y, 3, 4, C.S4);
    }
    dither(b, 0, LOW_Y - 4, W, FLOOR_LOW - LOW_Y + 4, C.BR0, C.S2, 0.7);
    rect(b, 0, FLOOR_LOW, W, 2, C.BR3);
    rect(b, 0, FLOOR_LOW + 2, W, 6, C.BR1);
    textC(b, 'DACH', 14, FLOOR_UP + 10, C.S7);
    arrowHead(b, 28, FLOOR_UP + 9, 0, -1, C.S7, 4);
    textC(b, 'LICHTHOF', 20, LOW_Y - 12, C.S7);
    // Empty places keep their name, so the columns stay readable.
    const riding = anim ? anim.t : deck;
    for (const w of r().cast) {
      const up = d.up.includes(w);
      const y = up ? UP_Y : LOW_Y;
      const other = up ? LOW_Y : UP_Y;
      for (let i = 0; i < 5; i++) px(b, colX(w) + 5 + i * 4, other + TILE - 2, C.S4);
      if (riding.includes(w)) continue;
      const bad = problem?.rule === 'habit' && ((problem.place === 'unten' && !up) || (problem.place === 'oben' && up)) && (problem.habit.a === w || problem.habit.b === w);
      const can = up === d.top && !done;
      person(b, w, colX(w), y, { ring: bad ? C.RED : focus === `p.${w}` ? C.WHITE : can ? C.S8 : C.S5, mood: bad ? grin(w) : undefined });
    }
    // The platform.
    const k = anim ? ease(Math.min(1, (now - anim.t0) / RIDE_MS)) : 1;
    const from = anim ? (anim.up ? DECK_LOW : DECK_UP) : 0;
    const to = anim ? (anim.up ? DECK_UP : DECK_LOW) : d.top ? DECK_UP : DECK_LOW;
    const y = Math.round(anim ? from + (to - from) * k : to);
    line(b, W / 2 - 30, FLOOR_UP + 4, W / 2 - 30, y + 30, C.S6);
    line(b, W / 2 + 30, FLOOR_UP + 4, W / 2 + 30, y + 30, C.S6);
    bevel(b, W / 2 - 34, y + 29, 68, 7, C.BR3, C.OCHRE, C.BR1, C.VOID);
    for (let i = 0; i < 9; i++) rect(b, W / 2 - 32 + i * 8, y + 34, 4, 1, C.AMBER);
    for (let s = 0; s < SEATS; s++) {
      const x = W / 2 - 28 + s * 30;
      const w = riding[s];
      const bad = problem?.rule === 'habit' && problem.place === 'buehne' && w && (problem.habit.a === w || problem.habit.b === w);
      if (w) person(b, w, x, y + 2, { name: false, ring: bad ? C.RED : C.CYAN, mood: bad ? grin(w) : undefined });
      else for (let i = 0; i < TILE; i += 4) for (const yy of [y + 2, y + 2 + TILE]) rect(b, x + i, yy, 2, 1, C.S6);
    }
    // The crank turns while somebody rides.
    const a = anim ? (now - anim.t0) / 90 : 0.6;
    const cx = W / 2 + 47;
    const cy = y + 28;
    line(b, cx - 10, cy + 4, cx, cy, C.S7);
    line(b, cx, cy, cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, C.S9);
    rect(b, cx + Math.cos(a) * 7 - 1, cy + Math.sin(a) * 7 - 1, 3, 3, C.RED);
    if (done) frame(b, 1, 1, W - 2, FLOOR_UP - 1, C.MINT);
  }

  /** Whoever is about to break a habit already looks like it. */
  const grin = (w: Who): string => (w === 'zottl' ? 'grin' : w === 'gun' ? 'beide_froh' : w === 'r3mi' ? 'happy' : w === 'h1' ? 'erstaunt' : 'froh');

  function hits(): Hit[] {
    const d = state();
    return r().cast.map((w) => {
      const s = deck.indexOf(w);
      const up = d.up.includes(w);
      const y = s >= 0 ? (d.top ? DECK_UP : DECK_LOW) + 1 : up ? UP_Y - 1 : LOW_Y - 1;
      const x = s >= 0 ? W / 2 - 30 + s * 30 : colX(w) - 1;
      return {
        id: `p.${w}`,
        x,
        y,
        w: COL,
        h: s >= 0 ? COL : 35,
        label: `${cap(WER[w])}: ${s >= 0 ? 'steht auf der Bühne' : up ? 'oben auf dem Dach' : 'unten im Lichthof'}${CRANKS.includes(w) ? ', kann kurbeln' : ''}`,
        pressed: s >= 0,
        disabled: done || !!anim,
        onClick: () => tap(w),
      };
    });
  }

  function tap(w: Who): void {
    if (done || anim) return;
    problem = null;
    const d = state();
    if (deck.includes(w)) deck = deck.filter((x) => x !== w);
    else if (d.up.includes(w) !== d.top) {
      o.sfx('deny', { volume: 0.3 });
      wrongSide = w;
      panel.update();
      return;
    } else deck = deck.length < SEATS ? [...deck, w] : [deck[1], w];
    wrongSide = null;
    o.sfx('step', { volume: 0.7 });
    panel.update();
  }
  let wrongSide: Who | null = null;

  function ride(): void {
    if (done || anim) return;
    const d = state();
    const b = breaks(r(), d, deck);
    wrongSide = null;
    if (b) {
      problem = b;
      o.sfx('deny', { volume: 0.4 });
      panel.update();
      return;
    }
    const t = r().cast.filter((w) => deck.includes(w));
    trips = [...trips, t];
    deck = [];
    problem = null;
    anim = o.reducedMotion ? null : { t, up: !d.top, t0: performance.now() };
    o.sfx('ratchet', { volume: 0.5 });
    if (!o.reducedMotion) {
      window.setTimeout(() => o.sfx('ratchet', { volume: 0.4 }), 260);
      // The buttons wait for this timer, not for a frame that may come too late.
      window.setTimeout(() => {
        anim = null;
        o.sfx('clank', { volume: 0.4 });
        panel.update();
      }, RIDE_MS);
    }
    o.onChange(round, trips);
    if (isDone(r(), apply(r(), d, t))) finish();
    panel.update();
  }

  function finish(): void {
    done = true;
    const wait = o.reducedMotion ? 0 : RIDE_MS;
    window.setTimeout(() => o.sfx('solved', { volume: 0.7 }), wait);
    window.setTimeout(
      () => {
        if (round === ROUNDS.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        trips = [];
        done = false;
        o.onChange(round, []);
        panel.update();
      },
      wait + (o.reducedMotion ? 500 : 1500),
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const d = state();
    const n = trips.length;
    if (done) return [[round === 0 ? `Alle fünf sind oben, nach ${n} Fahrten. Und nichts ist kaputt.` : `Alle sieben sind oben, nach ${n} Fahrten!`, 'ok']];
    if (problem?.rule === 'habit') return [[`Das geht nicht gut: ${WHY[problem.habit.id](PLACE[problem.place])}`, 'err'], 'Es ist noch nichts passiert. Nimm jemand anderen mit.'];
    if (problem?.rule === 'crank') return [['So fährt nichts: Kurbeln könnt nur ihr zwei, du und V-TGM. Einer von euch muss mit auf die Bühne.', 'err']];
    if (wrongSide) return [[`${cap(WER[wrongSide])} ${wrongSide === 'du' ? 'bist' : 'ist'} gerade ${d.top ? 'unten, aber die Bühne steht oben' : 'oben, aber die Bühne steht unten'}.`, 'err']];
    const out: string[] = [];
    if (n && !deck.length && !anim) out.push(remark(trips[n - 1], n));
    if (!deck.length) out.push(`Die Bühne steht ${d.top ? 'oben' : 'unten'}. Wer fährt ${d.top ? 'wieder hinunter' : 'hinauf'}?`);
    else out.push(`Auf der Bühne: ${und(deck)}. ${deck.some((w) => CRANKS.includes(w)) ? `Kurbeln ${deck.includes('du') ? 'kannst du' : 'kann V-TGM'}.` : 'Es fehlt noch jemand zum Kurbeln: du oder V-TGM.'}`);
    const left = below(r(), d).length;
    out.push(n ? `Fahrten bisher: ${n}. Oben ${count(d.up.length)}, unten ${count(left)}.` : 'Noch stehen alle unten.');
    return out;
  }

  const count = (n: number): string => (n === 0 ? 'ist niemand' : n === 1 ? 'ist einer' : `sind ${zahl(n)}`);

  function remark(t: Trip, n: number): string {
    const guest = t.find((w) => !CRANKS.includes(w)) ?? (t.length === 2 ? null : t[0]);
    if (!guest) return n % 2 ? 'Ihr kurbelt zu zweit, du und V-TGM. Es geht doppelt so schnell und viermal so ordentlich.' : 'Du kurbelst links herum, V-TGM rechts herum. Ihr einigt euch auf halber Strecke.';
    const lines = REMARK[guest];
    return lines[trips.filter((x) => x.includes(guest)).length % lines.length];
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Zurückfahren gehört dazu, die Bühne kommt ja nicht von allein wieder herunter. Und manchmal muss jemand noch einmal mit nach unten, der schon oben war. Das sieht nach Umweg aus, ist aber keiner.';
    if (stage === 2)
      return round === 0
        ? 'Am wichtigsten seid ihr beide, du und H1: Auf HATZZ könnt nur ihr zwei aufpassen, und nur du kannst GUN1-BANDE von H1 ablenken. V-TGM ist hier zum Kurbeln da.'
        : 'Schau, wer nie zusammen allein bleiben darf: GUN1-BANDE nicht mit H1 und nicht mit Z0TTL-77, und HATZZ nicht mit R-3MI. H1 und HATZZ dagegen vertragen sich immer, und Z0TTL-77 mit R-3MI auch. So ein Paar kannst du ruhig stehen lassen.';
    const way = solve(r(), state());
    if (!way) return 'Nimm eine Fahrt zurück.';
    if (!way.length) return 'Alle sind oben!';
    return `Von hier geht es in ${way.length} ${way.length === 1 ? 'Fahrt' : 'Fahrten'}. Als Nächstes ${state().top ? 'hinunter' : 'hinauf'}: ${und(way[0])}.`;
  }

  const legend = (): Legend[] =>
    HABITS.filter((x) => r().habits.includes(x.id)).map((x) => ({
      w: x.b ? 54 : 27,
      h: 27,
      icon: (b: Buf) => {
        face(b, x.a, MOOD[x.a] ?? 'neutral', 0, 0, TILE);
        if (x.b) face(b, x.b, MOOD[x.b] ?? 'neutral', 28, 0, TILE);
      },
      text: {
        hatzz: 'HATZZ drückt alles, was rot ist. Nur nicht, wenn H1 oder du dabei bist.',
        glanz: 'GUN1-BANDE sammelt Glänzendes, und H1 glänzt. Nur du kannst es den beiden ausreden.',
        ja: 'HATZZ hat Ideen, und R-3MI sagt zu allem Ja. Das geht nur gut, wenn V-TGM dabei ist.',
        deko: 'Z0TTL-77 und GUN1-BANDE dekorieren alles, was stillhält. Nur nicht, wenn V-TGM dabei ist.',
      }[x.id],
    }));

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'buehne',
    tag: '◤ LASTENBÜHNE',
    title: () => (round === 0 ? 'TROCKENÜBUNG AUF PAPIER' : 'ALLE WOLLEN MIT'),
    aria: 'Lastenbühne: alle nach oben bringen, ohne dass etwas schiefgeht',
    w: W,
    h: H,
    goal: () => (round === 0 ? 'Bring zur Übung erst einmal fünf nach oben aufs Dach.' : 'Bring alle sieben nach oben aufs Dach.'),
    steps: () => ['Tipp an, wer auf die Bühne soll, und drück dann auf „Kurbeln“.', 'Es passen höchstens zwei darauf, und einer davon muss kurbeln: du oder V-TGM.', 'Unten stehen die Eigenheiten der anderen. Sie gelten überall: unten, oben und auf der Bühne.'],
    legend,
    draw,
    hits,
    readout,
    actions: () => [
      { id: 'ride', label: state().top ? 'Kurbeln ▼' : 'Kurbeln ▲', key: 'K', primary: true, group: 'board', disabled: done || !!anim || !deck.length, onClick: ride },
      {
        id: 'undo',
        label: '↶ Fahrt zurück',
        key: 'U',
        disabled: done || !!anim || !trips.length,
        onClick: () => {
          trips = trips.slice(0, -1);
          deck = [];
          problem = null;
          o.sfx('click');
          o.onChange(round, trips);
          panel.update();
        },
      },
      {
        id: 'reset',
        label: 'Von vorn',
        disabled: done || !!anim || !trips.length,
        onClick: () => {
          trips = [];
          deck = [];
          problem = null;
          o.sfx('click');
          o.onChange(round, trips);
          panel.update();
        },
      },
    ],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => anim !== null,
    finishing: () => done,
  });
  // The last ride is saved at once, the arrival only a moment later. Whoever reloads in between
  // finds everybody upstairs: the board goes on from there, and nobody has to ride down again.
  if (isDone(r(), state())) {
    finish();
    panel.update();
  }
  return panel;
}
