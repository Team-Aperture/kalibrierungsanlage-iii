/**
 * RÄTSEL 3 „Schließfächer“: H1 and HATZZ open one locker each, the keys inside open the
 * rest. The board shows what lies in every locker; „Aufschließen“ plays the chain door by
 * door, so a wrong choice shows exactly where it stops.
 */

import { C } from '../../art/palette';
import { allOpen, chain, missing, needs, solutions, suppliers, WALLS, type Locker, type Opening } from '../../game/puzzles/k2/faecher';
import { bevel, check, dither, frame, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { big, helpOf, KEY_W, ring, smallKey, type BoardOpts } from './draw';

const W = 206;
const H = 158;
const TOP = 5;
const ROW_H = 42;
const STEP_MS = 420;

export interface FaecherOpts extends BoardOpts {
  round: number;
  picks: number[];
  onChange: (round: number, picks: number[]) => void;
  onTry: () => void;
  onSolved: () => void;
}

const TITLE = ['ÜBUNGSSCHRANK', 'DIE GROSSE WAND'];
const list = (n: Array<number | string>): string => (n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} und ${n[n.length - 1]}`);

export function faecherPanel(o: FaecherOpts): PixelPanel {
  let round = o.round;
  let picks = o.picks.slice();
  /** The chain being shown, and how many doors of it are open so far. */
  let run: { order: Opening[]; shown: number } | null = null;
  let info: number | null = null;
  let done = false;
  let timer = 0;

  const wall = () => WALLS[round];
  const cell = (no: number) => {
    const w = wall();
    const cw = w.cols === 4 ? 50 : 60;
    const x0 = Math.round((W - cw * w.cols) / 2);
    const i = no - 1;
    const rows = Math.ceil(w.lockers.length / w.cols);
    const y0 = TOP + Math.round(((3 - rows) * ROW_H) / 2);
    return { x: x0 + (i % w.cols) * cw, y: y0 + Math.floor(i / w.cols) * ROW_H, w: cw - 2, h: ROW_H - 2 };
  };
  const opened = () => new Set((run ? run.order.slice(0, run.shown) : []).map((x) => x.no));
  /**
   * Nothing may be chosen or closed right now: doors are still opening, or the last door of the whole
   * wall has just opened and the board is about to say so. (Without the second half the win could be
   * tapped away, or left with Esc, in the beat between the last door and „Alle Fächer sind offen!“.)
   */
  const busy = (): boolean => !!run && (run.shown < run.order.length || run.order.length === wall().lockers.length);

  /** A small paper tag: number, and for a double lock which half. */
  function tag(b: Buf, t: string, x: number, y: number, hot: boolean): void {
    const s = t.toUpperCase();
    const w = s.length * 4 + 5;
    rect(b, x, y, w, 9, hot ? C.WHITE : C.PEACH);
    px(b, x, y, C.S1);
    px(b, x, y + 8, C.S1);
    px(b, x + 1, y + 4, C.BR1);
    text(b, s, x + 4, y + 2, C.BR0);
  }

  function locker(b: Buf, l: Locker, open: boolean, focus: boolean): void {
    const r = cell(l.no);
    const who = picks.indexOf(l.no);
    rect(b, r.x, r.y, r.w, r.h, C.VOID);
    if (open) {
      // Door swung aside, empty shelf behind it.
      dither(b, r.x + 1, r.y + 1, r.w - 2, r.h - 2, C.S2, C.S3, 0.3);
      bevel(b, r.x + 1, r.y + 1, 7, r.h - 2, C.G1, C.G2, C.G0, C.VOID);
      check(b, r.x + r.w - 11, r.y + r.h - 11);
      big(b, String(l.no), r.x + 12, r.y + 4, C.S7);
      let x = r.x + 12;
      for (const k of l.keys) {
        text(b, k.toUpperCase(), x, r.y + 20, C.S7);
        x += k.length * 4 + 5;
      }
    } else {
      bevel(b, r.x + 1, r.y + 1, r.w - 2, r.h - 2, C.G1, C.G2, C.G0, C.VOID);
      big(b, String(l.no), r.x + 5, r.y + 5, C.WHITE);
      // One keyhole or two, each with its letter.
      const locks = who >= 0 ? [] : needs(l);
      locks.forEach((n, i) => {
        const x = r.x + r.w - 8 - (locks.length - 1 - i) * 11;
        const y = r.y + 7;
        ring(b, x, y, 4, C.OCHRE);
        rect(b, x - 1, y - 2, 2, 5, C.VOID);
        if (l.double) text(b, n.slice(-1).toUpperCase(), x - 1, y + 6, C.PEACH);
      });
      // Window with the tags of the keys inside.
      rect(b, r.x + 4, r.y + 23, r.w - 8, 13, C.S1);
      frame(b, r.x + 3, r.y + 22, r.w - 6, 15, C.S6);
      const w = l.keys.reduce((a, k) => a + k.length * 4 + 6, -1);
      let x = r.x + Math.round((r.w - w) / 2);
      for (const k of l.keys) {
        tag(b, k, x, r.y + 25, info !== null && parseInt(k, 10) === info);
        x += k.length * 4 + 6;
      }
    }
    if (who >= 0) {
      const col = who === 0 ? C.AMBER : C.MINT;
      frame(b, r.x, r.y, r.w, r.h, col);
      frame(b, r.x + 1, r.y + 1, r.w - 2, r.h - 2, col);
      // Opened by hand: the key itself hangs where the keyholes were.
      if (!open) smallKey(b, who === 0 ? 'h1' : 'hatzz', r.x + r.w - KEY_W - 5, r.y + 6);
    }
    if (focus) frame(b, r.x - 1, r.y - 1, r.w + 2, r.h + 2, C.WHITE);
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.2);
    const op = opened();
    for (const l of wall().lockers) locker(b, l, op.has(l.no), focus === `l.${l.no}`);
    // Where the newest door got its key from.
    if (run && run.shown && run.shown <= run.order.length) {
      const last = run.order[run.shown - 1];
      const to = cell(last.no);
      for (const by of last.by) {
        const from = cell(by);
        line(b, from.x + from.w / 2, from.y + from.h / 2, to.x + to.w / 2, to.y + to.h / 2, C.AMBER, 2);
      }
      frame(b, to.x, to.y, to.w, to.h, C.WHITE);
    }
    // Who opens what.
    const y = H - 24;
    for (let i = 0; i < wall().picks; i++) {
      const x = wall().picks === 1 ? 58 : 6 + i * 100;
      const who = i === 0 ? 'h1' : 'hatzz';
      bevel(b, x, y, 92, 20, C.S3, C.S5, C.S2, C.VOID);
      smallKey(b, who, x + 6, y + 4);
      text(b, i === 0 ? 'H1' : 'HATZZ', x + 6 + KEY_W + 5, y + 8, i === 0 ? C.AMBER : C.MINT);
      const p = picks[i];
      if (p === undefined) textC(b, 'WARTET', x + 70, y + 8, C.S7);
      else {
        text(b, 'FACH', x + 54, y + 8, C.S8);
        big(b, String(p), x + 74, y + 5, C.WHITE);
      }
    }
    if (done) for (const l of wall().lockers) frame(b, cell(l.no).x, cell(l.no).y, cell(l.no).w, cell(l.no).h, C.MINT);
  }

  function hits(): Hit[] {
    return wall().lockers.map((l) => {
      const r = cell(l.no);
      return {
        id: `l.${l.no}`,
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        label: `Fach ${l.no}${l.double ? ', zwei Schlösser' : ''}, darin Schlüssel für ${list(l.keys)}`,
        pressed: picks.includes(l.no),
        disabled: done || busy(),
        onClick: () => pick(l.no),
      };
    });
  }

  function pick(no: number): void {
    if (done || busy()) return;
    if (run) close();
    info = no;
    if (picks.includes(no)) picks = picks.filter((p) => p !== no);
    else if (picks.length < wall().picks) picks = [...picks, no];
    else picks = [...picks.slice(0, -1), no];
    o.sfx('tink', { volume: 0.4 });
    o.onChange(round, picks);
    panel.update();
  }

  function close(): void {
    window.clearTimeout(timer);
    run = null;
  }

  function open(): void {
    if (picks.length < wall().picks || done) return;
    o.onTry();
    const order = chain(wall(), picks);
    run = { order, shown: o.reducedMotion ? order.length : 0 };
    info = null;
    if (o.reducedMotion) {
      o.sfx('clank', { volume: 0.4 });
      settle();
      return;
    }
    const step = () => {
      if (!run) return;
      run.shown++;
      o.sfx('clank', { volume: 0.35, rate: 0.9 + run.shown * 0.05 });
      panel.update();
      if (run.shown < run.order.length) timer = window.setTimeout(step, STEP_MS);
      else timer = window.setTimeout(settle, STEP_MS);
    };
    step();
  }

  function settle(): void {
    if (!allOpen(wall(), picks)) {
      o.sfx('deny', { volume: 0.5 });
      panel.update();
      return;
    }
    done = true;
    o.sfx('solved', { volume: 0.7 });
    panel.update();
    timer = window.setTimeout(
      () => {
        if (round === WALLS.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        picks = [];
        run = null;
        done = false;
        o.onChange(round, []);
        panel.update();
      },
      o.reducedMotion ? 500 : 1500,
    );
  }

  function about(no: number): string {
    const l = wall().lockers.find((x) => x.no === no)!;
    const from = suppliers(wall(), no);
    const need = l.double ? `Fach ${no} hat zwei Schlösser und braucht beide Hälften (${list(needs(l).map((t) => t.toUpperCase()))}).` : `Fach ${no} hat ein Schloss.`;
    return `${need} ${l.double ? 'Die Schlüssel liegen' : from.length > 1 ? 'Je ein Schlüssel liegt' : 'Ein Schlüssel liegt'} in Fach ${list(from)}.`;
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [['Alle Fächer sind offen!', 'ok']];
    if (run) {
      const n = run.shown;
      const last = run.order[n - 1];
      // While doors open, and for the last door of a wall that is all open: who opened what.
      if (busy() || !last) {
        const two = !!last && last.by.length > 1;
        return [last && last.by.length ? `${two ? 'Die Schlüssel' : 'Der Schlüssel'} aus Fach ${list(last.by)} ${two ? 'öffnen' : 'öffnet'} Fach ${last.no}.` : `Fach ${last?.no ?? picks[0]} wird von Hand aufgeschlossen.`];
      }
      const shut = wall()
        .lockers.map((l) => l.no)
        .filter((no) => !run!.order.some((x) => x.no === no));
      return [
        [`Hier geht es nicht weiter. ${shut.length === 1 ? 'Fach' : 'Die Fächer'} ${list(shut)} ${shut.length === 1 ? 'bleibt' : 'bleiben'} zu.`, 'err'],
        ...shut.slice(0, 3).map((no) => {
          const tags = missing(wall(), picks, no).map((t) => t.toUpperCase());
          return `Für Fach ${no} ${tags.length > 1 ? 'fehlen' : 'fehlt'} ${list(tags)}.`;
        }),
        'Tipp auf ein anderes Fach, dann gehen alle wieder zu, und ihr versucht es noch einmal.',
      ];
    }
    const out: string[] = [];
    if (info !== null) out.push(about(info));
    const rest = wall().picks - picks.length;
    if (rest === 0) out.push('Jetzt auf „Aufschließen“ drücken. Dann seht ihr, wie weit es geht.');
    else if (wall().picks === 1) out.push('Such das eine Fach aus, das H1 aufschließen soll.');
    else out.push(rest === 2 ? 'Such zwei Fächer aus: eins für H1 und eins für HATZZ.' : `Jetzt noch ein Fach für ${picks.length === 0 ? 'H1' : 'HATZZ'}.`);
    return out;
  }

  function helpText(stage: number): string {
    const w = wall();
    if (stage === 1) return 'Geh rückwärts: Such dir ein Fach aus und schau nach, wo sein Schlüssel liegt. Und dann, wo der Schlüssel zu diesem Fach liegt. So kommst du irgendwann an den Anfang.';
    if (stage === 2)
      return round === 0
        ? 'Das Fach mit den zwei Schlössern braucht beide Hälften. Beide müssen also irgendwann freikommen, und zwar von demselben Anfang aus.'
        : 'Zwei Fächer sperren sich gegenseitig ein: Im einen liegt, was das andere braucht, und umgekehrt. Aus so einem Kreis kommt man nur heraus, wenn einer von euch eins davon selbst aufschließt.';
    const sol = solutions(w)[0];
    const ok = picks.filter((p) => sol.includes(p));
    if (w.picks === 1) return `Schließ Fach ${sol[0]} auf.`;
    const rest = sol.filter((s) => !picks.includes(s));
    if (ok.length === 2) return 'Diese beiden sind richtig. Jetzt aufschließen!';
    if (ok.length === 0) return `Fang mit Fach ${sol[0]} an. Dann fehlt nur noch eins.`;
    const wrong = picks.find((p) => !sol.includes(p));
    if (wrong === undefined) return `Fach ${ok[0]} ist richtig. Dazu gehört Fach ${rest[0]}.`;
    // A tap on a third locker replaces the newer of the two choices. If the newer one is the right one,
    // the hint has to free the other place first: otherwise it sends the player back and forth for ever.
    return picks[picks.length - 1] === wrong
      ? `Fach ${ok[0]} ist richtig, Fach ${wrong} nicht. Dazu gehört Fach ${rest[0]}.`
      : `Fach ${ok[0]} ist richtig, Fach ${wrong} nicht. Tipp zuerst noch einmal auf Fach ${wrong}: Dann ist es nicht mehr ausgewählt, und es fehlt nur noch Fach ${rest[0]}.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'faecher',
    tag: '◤ SCHLIESSFÄCHER',
    title: () => TITLE[round],
    aria: 'Schließfächer: auswählen, welche Fächer von Hand aufgeschlossen werden',
    w: W,
    h: H,
    goal: () => (wall().picks === 1 ? 'Such das eine Fach, mit dem am Ende alle Fächer aufgehen.' : 'Such die zwei Fächer, mit denen am Ende alle zwölf aufgehen: eins für H1, eins für HATZZ.'),
    steps: () => [
      'Die Zahl auf der Tür ist das Fach. Die Zettel im Fenster sagen, zu welchen Fächern die Schlüssel darin gehören.',
      wall().picks === 1 ? 'H1 kann ein beliebiges Fach aufschließen, aber nur ein einziges.' : 'H1 und HATZZ können je ein beliebiges Fach aufschließen, aber nur ein einziges.',
      'Alle Schlüssel, die dabei herauskommen, öffnen die nächsten Fächer. Und so weiter.',
      'Türen mit zwei Schlössern brauchen beide Schlüssel, A und B.',
    ],
    draw,
    hits,
    readout,
    actions: () => [
      { id: 'open', label: 'Aufschließen', key: 'A', primary: true, disabled: done || !!run || picks.length < wall().picks, onClick: open },
      {
        id: 'reset',
        label: run ? 'Alle wieder zu' : 'Auswahl löschen',
        key: 'U',
        disabled: done || (!run && !picks.length) || busy(),
        onClick: () => {
          if (run) close();
          else {
            picks = [];
            info = null;
            o.onChange(round, picks);
          }
          o.sfx('click');
          panel.update();
        },
      },
    ],
    help,
    onClose: () => {
      window.clearTimeout(timer);
      o.onClose();
    },
    reducedMotion: o.reducedMotion,
    finishing: () => done || busy(),
    onFocus: (id) => {
      if (run || done) return;
      const no = id?.startsWith('l.') ? +id.slice(2) : null;
      if (no === null || no === info) return;
      info = no;
      panel.update();
    },
  });
  // However the window goes away (its own button, Esc, the main menu): no door opens and nothing is
  // booked as solved afterwards.
  const destroy = panel.destroy;
  panel.destroy = () => {
    window.clearTimeout(timer);
    destroy();
  };
  return panel;
}

