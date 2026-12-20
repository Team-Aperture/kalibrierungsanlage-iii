/**
 * PUZZLE "Die letzte Reihe": the real dispatch rail above, two transparent rehearsal
 * trays below – one for each head's reply. The opening is played on the real rail;
 * each tray then holds one possible future. A tray is proven when the player's next
 * pick leaves a split that the partner can no longer spoil; the rest of the birds
 * then shuffle out by themselves (the forced tail, equivalent branches merged).
 */

import { penguinLarge, penguinSmall, type Belly } from '../../art/actors/penguins';
import { C } from '../../art/palette';
import { counterexample, emblemOf, endSlot, forcedTail, guaranteed, proofComplete, startPos, take, trayPos, trayStatus, winningEnds, type End, type Pos, type ReiheProgress, type Tail, type TrayStatus } from '../../game/puzzles/letzteReihe';
import { dither, frame, line, px, rect, stamp, text, type Buf, type Hit, pixelPanel, type PixelPanel } from './panel';

const W = 232;
const H = 120;
const RAIL_Y = 4;
const RAIL_X = (i: number) => 21 + i * 32;
const TRAY_Y = 56;
const TRAY_W = 112;
const TRAY_H = 62;
const TRAY_X: Record<End, number> = { L: 2, R: 118 };

export const EMBLEM_NAME: Record<Belly, string> = { A: 'Glocke', B: 'Tasse', C: 'Feder' };
const ICON: Record<Belly, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '..#..'],
  B: ['#####', '#...##', '#...#.', '.###..', '.....'],
  C: ['....#', '...##', '..##.', '.##..', '#....'],
};

function icon(b: Buf, e: Belly, x: number, y: number, c: number): void {
  ICON[e].forEach((row, j) => [...row].forEach((ch, i) => ch === '#' && px(b, x + i, y + j, c)));
}

export interface ReiheOpts {
  progress: ReiheProgress;
  help: number;
  reducedMotion: boolean;
  sfx: (n: 'click' | 'deny' | 'beep' | 'solved' | 'chirpL' | 'chirpR') => void;
  onChange: (p: ReiheProgress) => void;
  onHelp: (stage: number) => void;
  onSolved: () => void;
  onClose: () => void;
}

const SIDE: Record<End, { name: string; col: number; colD: number }> = {
  L: { name: 'LINKS (RING)', col: C.AMBER, colD: C.BR1 },
  R: { name: 'RECHTS (KERBE)', col: C.CYAN, colD: C.G1 },
};

function hands(b: Buf, p: Pos, x: number, y: number, bad: Set<number>): void {
  text(b, 'DU', x, y, C.S9);
  p.mine.forEach((s, i) => icon(b, emblemOf(s), x + 12 + i * 8, y, bad.has(s) ? C.RED : C.WHITE));
  text(b, 'GUN', x + 46, y, C.S9);
  p.theirs.forEach((s, i) => icon(b, emblemOf(s), x + 62 + i * 8, y, bad.has(s) ? C.RED : C.S10));
}

/** Slots in a hand that make it impossible (a doubled emblem). */
function doubled(p: Pos): Set<number> {
  const out = new Set<number>();
  for (const hand of [p.mine, p.theirs]) {
    for (const e of ['A', 'B', 'C'] as Belly[]) {
      const s = hand.filter((x) => emblemOf(x) === e);
      if (s.length > 1) s.forEach((x) => out.add(x));
    }
  }
  return out;
}

/** Plays out the merged forced tail along its first branch (all branches are equivalent). */
function playTail(p: Pos, tail: Tail[]): Pos {
  let cur = p;
  let t = tail;
  while (t.length) {
    const n = t[0];
    cur = take(cur, n.reply);
    if (n.answer) cur = take(cur, n.answer);
    t = n.next;
  }
  return cur;
}

export function reihePanel(o: ReiheOpts): PixelPanel {
  let pr: ReiheProgress = { ...o.progress };
  let help = o.help;
  let solved = proofComplete(pr);

  const status = (r: End): TrayStatus => (pr.opening ? trayStatus(pr.opening, r, r === 'L' ? pr.trayL : pr.trayR) : 'waiting');
  const second = (r: End) => (r === 'L' ? pr.trayL : pr.trayR);

  function drawRail(b: Buf, focus: string | null): void {
    rect(b, 4, RAIL_Y + 36, W - 8, 3, C.S5);
    rect(b, 4, RAIL_Y + 39, W - 8, 1, C.S2);
    text(b, 'SCHIENE', 4, RAIL_Y + 42, C.S7);
    const opened = pr.opening ? endSlot(startPos(), pr.opening) : -1;
    for (let i = 0; i < 6; i++) {
      const p = penguinLarge(emblemOf(i), 0);
      const lift = i === opened ? -3 : 0;
      if (i === opened) {
        dither(b, RAIL_X(i) - 2, RAIL_Y + lift - 1, 32, 38, C.VOID, C.MINT, 0.12);
        frame(b, RAIL_X(i) - 2, RAIL_Y + lift - 1, 32, 38, C.MINT);
      }
      stamp(b, p.data, RAIL_X(i), RAIL_Y + 2 + lift, p.w, p.h);
      if (focus === `rail.${i === 0 ? 'L' : 'R'}` && (i === 0 || i === 5)) frame(b, RAIL_X(i) - 3, RAIL_Y, 34, 38, C.AMBER);
    }
    if (opened >= 0) text(b, 'DEIN ERSTER', RAIL_X(opened) - 6 + (opened === 5 ? -10 : 0), RAIL_Y + 42, C.MINT);
  }

  function drawTray(b: Buf, r: End, focus: string | null): void {
    const x0 = TRAY_X[r];
    const side = SIDE[r];
    dither(b, x0, TRAY_Y, TRAY_W, TRAY_H, C.S2, C.S3, 0.25);
    frame(b, x0, TRAY_Y, TRAY_W, TRAY_H, side.colD);
    rect(b, x0, TRAY_Y, TRAY_W, 8, side.colD);
    text(b, side.name, x0 + 3, TRAY_Y + 2, side.col);
    if (!pr.opening) {
      text(b, 'WARTET AUF', x0 + 30, TRAY_Y + 24, C.S6);
      text(b, 'DEINEN ERSTEN', x0 + 24, TRAY_Y + 32, C.S6);
      return;
    }
    const st = status(r);
    const base = trayPos(pr.opening, r);
    const sec = second(r);
    let shown = base;
    let bad = new Set<number>();
    let note = '';
    let noteC: number = C.S8;
    if (st === 'lost') {
      const ce = counterexample(base);
      shown = ce.final;
      bad = doubled(shown);
      note = 'VERDORBEN';
      noteC = C.RED;
    } else if (st === 'refuted' && sec) {
      const ce = counterexample(take(base, sec));
      shown = ce.final;
      bad = doubled(shown);
      note = 'GEGENBEISPIEL';
      noteC = C.RED;
    } else if (st === 'proven' && sec) {
      const after = take(base, sec);
      shown = playTail(after, forcedTail(after));
      note = 'BEWIESEN';
      noteC = C.MINT;
    }
    // The partner's reply, marked in the side colour.
    const reply = endSlot(take(startPos(), pr.opening), r);
    text(b, 'NIMMT', x0 + 64, TRAY_Y + 11, side.col);
    icon(b, emblemOf(reply), x0 + 88, TRAY_Y + 11, side.col);
    // Remaining birds on the tray (before the player's second pick).
    const row = base.row;
    const bx = (j: number) => x0 + 8 + j * 16;
    row.forEach((slot, j) => {
      const taken = st !== 'waiting' && sec && ((sec === 'L' && j === 0) || (sec === 'R' && j === row.length - 1));
      const p = penguinSmall(emblemOf(slot), 0, 4, 'se');
      if (taken) frame(b, bx(j) - 2, TRAY_Y + 18, 14, 17, C.WHITE);
      stamp(b, p.data, bx(j), TRAY_Y + 20, p.w, p.h);
      const end: End | null = j === 0 ? 'L' : j === row.length - 1 ? 'R' : null;
      if (end && focus === `tray.${r}.${end}`) frame(b, bx(j) - 3, TRAY_Y + 17, 16, 19, C.AMBER);
    });
    if (st !== 'lost') line(b, x0 + 6, TRAY_Y + 35, x0 + 6 + row.length * 16, TRAY_Y + 35, C.S5, 2);
    hands(b, shown, x0 + 4, TRAY_Y + 42, bad);
    if (note) text(b, note, x0 + 4, TRAY_Y + 52, noteC);
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.15);
    drawRail(b, focus);
    drawTray(b, 'L', focus);
    drawTray(b, 'R', focus);
  }

  function hits(): Hit[] {
    const out: Hit[] = [];
    for (const e of ['L', 'R'] as End[]) {
      const i = e === 'L' ? 0 : 5;
      out.push({
        id: `rail.${e}`,
        x: RAIL_X(i) - 2,
        y: RAIL_Y,
        w: 32,
        h: 40,
        label: `Auf der echten Schiene zuerst ${e === 'L' ? 'links' : 'rechts'} nehmen: ${EMBLEM_NAME[emblemOf(i)]}${pr.opening === e ? ' (gewählt)' : ''}`,
        pressed: pr.opening === e,
        disabled: solved,
        onClick: () => setOpening(e),
      });
    }
    if (pr.opening) {
      for (const r of ['L', 'R'] as End[]) {
        if (status(r) === 'lost') continue;
        const row = trayPos(pr.opening, r).row;
        for (const e of ['L', 'R'] as End[]) {
          const j = e === 'L' ? 0 : row.length - 1;
          out.push({
            id: `tray.${r}.${e}`,
            x: TRAY_X[r] + 6 + j * 16,
            y: TRAY_Y + 16,
            w: 16,
            h: 22,
            label: `Schale ${r === 'L' ? 'links' : 'rechts'}: als Nächstes ${e === 'L' ? 'links' : 'rechts'} nehmen, ${EMBLEM_NAME[emblemOf(row[j])]}${second(r) === e ? ' (gewählt)' : ''}`,
            pressed: second(r) === e,
            disabled: solved,
            onClick: () => setSecond(r, e),
          });
        }
      }
    }
    return out;
  }

  function changed(): void {
    o.onChange({ ...pr });
    if (proofComplete(pr) && !solved) {
      solved = true;
      o.sfx('solved');
      panel.update();
      window.setTimeout(() => o.onSolved(), o.reducedMotion ? 400 : 1400);
      return;
    }
    panel.update();
  }

  function setOpening(e: End): void {
    if (pr.opening === e) return;
    pr = { opening: e, trayL: null, trayR: null };
    o.sfx('click');
    changed();
  }

  function setSecond(r: End, e: End): void {
    if (!pr.opening) return;
    if (r === 'L') pr.trayL = e;
    else pr.trayR = e;
    const st = status(r);
    o.sfx(st === 'proven' ? (r === 'L' ? 'chirpL' : 'chirpR') : st === 'refuted' ? 'deny' : 'click');
    changed();
  }

  function describe(steps: { by: 'P' | 'Q'; slot: number }[]): string {
    return steps.map((s) => `${s.by === 'P' ? 'du' : 'GUN'}: ${EMBLEM_NAME[emblemOf(s.slot)]}`).join(' · ');
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (!pr.opening) return ['Wähle deinen ersten Vogel auf der echten Schiene: ganz links oder ganz rechts.'];
    if (solved) return [['Beide Schalen halten. Der Plan übersteht jede Antwort.', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    for (const r of ['L', 'R'] as End[]) {
      const st = status(r);
      const who = r === 'L' ? 'Links' : 'Rechts';
      const base = trayPos(pr.opening, r);
      if (st === 'lost') out.push([`${who} kann die Teilung schon verderben: ${describe(counterexample(base).steps)}. Fang anders an.`, 'err']);
      else if (st === 'waiting') out.push(`${who}: Was nimmst du als Nächstes?`);
      else if (st === 'refuted') out.push([`${who} findet ein Gegenbeispiel: ${describe(counterexample(take(base, second(r)!)).steps)}.`, 'err']);
      else out.push([`${who}: hält. Der Rest ergibt sich von selbst.`, 'ok']);
    }
    return out;
  }

  function actions() {
    return [
      {
        id: 'restart',
        label: 'Anders anfangen',
        disabled: !pr.opening || solved,
        onClick: () => {
          pr = { opening: null, trayL: null, trayR: null };
          o.sfx('click');
          changed();
        },
      },
    ];
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Ihr nehmt abwechselnd einen Vogel von einem der beiden Enden, du zuerst. Am Ende soll jede Seite eine Glocke, eine Tasse und eine Feder haben, egal was die andere Seite nimmt. Ein einziges gutes Spiel beweist nichts.';
    if (stage === 2) return 'Ein Plan ist erst gut, wenn er beide Antworten übersteht. Achte auf die Vögel, die eine Seite schon doppelt hätte: Wer zwei gleiche Zeichen hält, kann nicht mehr alle drei bekommen.';
    if (!pr.opening || !guaranteed(take(startPos(), pr.opening))) return 'Nimm auf der echten Schiene zuerst die Glocke ganz links.';
    for (const r of ['L', 'R'] as End[]) {
      const st = status(r);
      if (st === 'proven') continue;
      const w = winningEnds(trayPos(pr.opening, r));
      if (w.length) return `In der Schale ${r === 'L' ? 'links' : 'rechts'}: nimm als Nächstes ${w[0] === 'L' ? 'links' : 'rechts'}. Die zwei Tassen sehen gleich aus, aber nur eine lässt die Teilung offen.`;
    }
    return 'Beide Schalen halten.';
  }

  const panel = pixelPanel({
    id: 'reihe',
    tag: '◤ DIE LETZTE REIHE',
    title: 'HAUSPOST',
    aria: 'Die letzte Reihe: ein Plan, der jede Antwort übersteht',
    w: W,
    h: H,
    rules: ['Du fängst an. Jeder nimmt abwechselnd einen Vogel von einem Ende.', 'Ziel: Jede Seite hat am Ende Glocke, Tasse und Feder, was auch immer GUN1-BANDE wählt.', 'Probiere jede Antwort in ihrer eigenen Schale.'],
    draw,
    hits,
    readout,
    actions,
    help: {
      stage: () => help,
      text: helpText,
      reveal: () => {
        help++;
        o.onHelp(help);
        o.sfx('beep');
      },
    },
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
  });
  return panel;
}
