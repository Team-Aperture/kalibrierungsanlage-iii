/**
 * PUZZLE "Die letzte Reihe": six wind-up birds on the dispatch rail, played as two
 * short rounds. The player picks a first bird; in round one GUN1-BANDE answers from the
 * left, in round two from the right. After the player's second pick the rest of the
 * round plays itself, bird by bird, into two baskets with a place for each emblem, so
 * a doubled cup is something you see. The plan holds when both rounds come out even.
 */

import { penguinLarge, type Belly } from '../../art/actors/penguins';
import { C } from '../../art/palette';
import { counterexample, emblemOf, EMBLEMS, endSlot, forcedTail, guaranteed, proofComplete, startPos, take, trayPos, trayStatus, winningEnds, type End, type Pos, type ReiheProgress } from '../../game/puzzles/letzteReihe';
import { drawLamp } from './doppelblick';
import { arrowHead, bevel, check, cross, dither, frame, line, px, rect, stamp, text, textC, type Buf, type Hit, pixelPanel, type PixelPanel } from './panel';

const W = 206;
const H = 146;
const BIRD_X = (i: number) => 9 + i * 32;
const BIRD_Y = 20;
const PLATE_Y = 56;
const BASKET_Y = 80;
const BASKET_W = 97;
const BASKET_H = 62;
const BASKET_X = { P: 4, Q: 105 };
/** Time per bird while a round plays itself. */
const STEP_MS = 850;
const FLY_MS = 420;

export const EMBLEM_NAME: Record<Belly, string> = { A: 'Glocke', B: 'Tasse', C: 'Feder' };
const PLURAL: Record<Belly, string> = { A: 'Glocken', B: 'Tassen', C: 'Federn' };
/** Emblems large enough to look like the things they are. */
const ICON_L: Record<Belly, string[]> = {
  A: ['.......##.......', '......#..#......', '.....######.....', '....#++#####....', '...#++#######...', '...#+########...', '...#+########...', '...#+########...', '..#+##########..', '..#+##########..', '.#++###########.', '################', '......####......', '.......##.......'],
  B: ['....+...+.......', '...+...+........', '....+...+.......', '................', '.###########....', '.#++########....', '.#+#########.##.', '.#+##########..#', '.#+#########...#', '.#+#########..#.', '.############.#.', '..#########.##..', '...#######......', '.#############..'],
  C: ['............###.', '..........##+##.', '........##++###.', '.......#+++###..', '......#++#+###..', '.....#++#++##...', '....#++#++###...', '....#+#++###....', '...#+#+#####....', '...##++###......', '...#++##........', '..#+##..........', '.##.............', '.#..............'],
};
/** Emblem colours follow the birds' belly plates; the shape alone is enough to tell them apart. */
const ICON_C: Record<Belly, number> = { A: C.AMBER, B: C.CYAN, C: C.SALMON };

/** 16 × 14 emblem with a highlight. */
export function emblemLarge(b: Buf, e: Belly, x: number, y: number, c = ICON_C[e], hi: number = C.WHITE): void {
  ICON_L[e].forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && px(b, x + i, y + j, ch === '+' ? hi : c)));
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

interface Step {
  by: 'P' | 'Q';
  end: End;
}

const HEAD: Record<End, string> = { L: 'LINKS', R: 'RECHTS' };
const FROM: Record<End, string> = { L: 'links', R: 'rechts' };

/** The rest of a round once the plan holds: every branch ends alike, so show the first. */
function goodTail(p: Pos): Step[] {
  const out: Step[] = [];
  let tail = forcedTail(p);
  while (tail.length) {
    const n = tail[0];
    out.push({ by: 'Q', end: n.reply });
    if (n.answer) out.push({ by: 'P', end: n.answer });
    tail = n.next;
  }
  return out;
}

export function reihePanel(o: ReiheOpts): PixelPanel {
  let pr: ReiheProgress = { ...o.progress };
  let help = o.help;
  let solved = proofComplete(pr);
  const second = (r: End) => (r === 'L' ? pr.trayL : pr.trayR);
  const proven = (r: End) => !!pr.opening && trayStatus(pr.opening, r, second(r)) === 'proven';
  /** The round on the table: GUN1-BANDE answers from this end. */
  let round: End = proven('L') ? 'R' : 'L';
  /** How many birds of the current script have been taken; the last one may still be flying. */
  let shown = 0;
  let since = 0;
  /** A bird is on its way: the round is only over once the last one has landed. */
  let moving = false;
  let timer = 0;
  /** The beat after the last bird, before the win is handed over. */
  let book = 0;

  /** All moves of the current round as far as they are decided. */
  function script(): Step[] {
    if (!pr.opening) return [];
    const s: Step[] = [
      { by: 'P', end: pr.opening },
      { by: 'Q', end: round },
    ];
    const sec = second(round);
    if (!sec) return s;
    const after = take(trayPos(pr.opening, round), sec);
    s.push({ by: 'P', end: sec });
    s.push(...(guaranteed(after) ? goodTail(after) : counterexample(after).steps.map((x) => ({ by: x.by, end: x.end }))));
    return s;
  }

  const posAt = (n: number): Pos => script().slice(0, n).reduce((p, s) => take(p, s.end), startPos());
  const playing = () => shown < script().length;
  const ended = () => !!pr.opening && !!second(round) && !playing() && !moving;
  const myTurn = () => !solved && (!pr.opening || (!second(round) && !playing()));

  /** Reveals the remaining moves one after the other (all at once with reduced motion). */
  function run(): void {
    window.clearTimeout(timer);
    // Closed (or the world left) while a round was playing itself.
    if (!panel.el.isConnected) return;
    if (!playing()) return done();
    if (o.reducedMotion) {
      shown = script().length;
      return done();
    }
    const step = script()[shown];
    shown++;
    moving = true;
    since = performance.now();
    o.sfx(step.by === 'P' ? 'click' : round === 'L' ? 'chirpL' : 'chirpR');
    panel.update();
    timer = window.setTimeout(run, STEP_MS);
  }

  function done(): void {
    moving = false;
    if (ended()) {
      if (proven('L') && proven('R')) {
        solved = true;
        o.sfx('solved');
        book = window.setTimeout(() => o.onSolved(), o.reducedMotion ? 900 : 1900);
      } else o.sfx(proven(round) ? 'beep' : 'deny');
    }
    panel.update();
  }

  function drawBasket(b: Buf, who: 'P' | 'Q', p: Pos): void {
    const x = BASKET_X[who];
    const hand = who === 'P' ? p.mine : p.theirs;
    const full = p.row.length === 0;
    const good = full && EMBLEMS.every((e) => hand.some((s) => emblemOf(s) === e));
    const bad = EMBLEMS.some((e) => hand.filter((s) => emblemOf(s) === e).length > 1);
    dither(b, x, BASKET_Y, BASKET_W, BASKET_H, C.BR0, C.BR1, 0.4);
    frame(b, x, BASKET_Y, BASKET_W, BASKET_H, good ? C.MINT : bad ? C.RED : C.BR3);
    text(b, who === 'P' ? 'DEIN KORB' : 'KORB GUN1-BANDE', x + 4, BASKET_Y + 4, C.WHITE);
    if (good) check(b, x + BASKET_W - 11, BASKET_Y + 3);
    if (bad) cross(b, x + BASKET_W - 11, BASKET_Y + 3);
    EMBLEMS.forEach((e, i) => {
      const n = hand.filter((s) => emblemOf(s) === e).length;
      const sx = x + 4 + i * 30;
      const sy = BASKET_Y + 14;
      if (n) bevel(b, sx, sy, 28, 30, n > 1 ? C.RED_D : C.S4, n > 1 ? C.RED : C.S6, C.S2, C.VOID);
      else {
        rect(b, sx, sy, 28, 30, C.S1);
        for (const [x0, y0, x1, y1] of [[sx, sy, sx + 27, sy], [sx, sy + 29, sx + 27, sy + 29], [sx, sy, sx, sy + 29], [sx + 27, sy, sx + 27, sy + 29]]) line(b, x0, y0, x1, y1, full ? C.RED : C.S6, 2);
      }
      if (n) emblemLarge(b, e, sx + 6, sy + 8, ICON_C[e], n > 1 ? C.PEACH : C.WHITE);
      else emblemLarge(b, e, sx + 6, sy + 8, C.S4, C.S4);
      if (n > 1) {
        rect(b, sx + 17, sy + 19, 11, 11, C.RED);
        text(b, `${n}X`, sx + 19, sy + 22, C.WHITE);
      }
      if (!n && full) cross(b, sx + 11, sy + 12, C.RED);
      textC(b, EMBLEM_NAME[e], sx + 14, sy + 35, n > 1 ? C.SALMON : n ? C.WHITE : C.S8);
    });
  }

  function draw(b: Buf, t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.15);
    const now = performance.now();
    const p = posAt(shown);
    const steps = script();
    const turn = myTurn();
    // Round header: whose head answers, and which round is already safe.
    const eye = round === 'L' ? 'left' : 'right';
    if (pr.opening) {
      drawLamp(b, eye, 9, 8, 0);
      text(b, `RUNDE ${round === 'L' ? 1 : 2}: ${HEAD[round]} ANTWORTET VON ${HEAD[round]}`, 18, 6, round === 'L' ? C.AMBER : C.CYAN);
    } else text(b, 'DEIN ERSTER VOGEL', 6, 6, C.WHITE);
    for (const [i, r] of (['L', 'R'] as End[]).entries()) {
      const x = W - 28 + i * 14;
      frame(b, x, 2, 12, 12, proven(r) && (solved || r !== round || ended()) ? C.MINT : C.S5);
      if (proven(r) && (solved || r !== round || ended())) check(b, x + 2, 5);
      else text(b, `${i + 1}`, x + 5, 6, C.S8);
    }
    // Rail with an emblem plate under every bird.
    rect(b, 6, PLATE_Y - 1, W - 12, 2, C.S7);
    rect(b, 6, PLATE_Y + 1, W - 12, 17, C.S3);
    rect(b, 6, PLATE_Y + 18, W - 12, 1, C.VOID);
    const taker = new Map<number, 'P' | 'Q'>();
    steps.slice(0, shown).reduce((q, s) => {
      taker.set(endSlot(q, s.end), s.by);
      return take(q, s.end);
    }, startPos());
    for (let i = 0; i < 6; i++) {
      const x = BIRD_X(i);
      const by = taker.get(i);
      if (by) {
        line(b, x + 2, BIRD_Y + 33, x + 25, BIRD_Y + 33, C.S5, 2);
        textC(b, by === 'P' ? 'DU' : 'GUN', x + 14, BIRD_Y + 18, by === 'P' ? C.S9 : round === 'L' ? C.OCHRE : C.G2);
        emblemLarge(b, emblemOf(i), x + 6, PLATE_Y + 3, C.S5, C.S5);
        continue;
      }
      const bird = penguinLarge(emblemOf(i), 0);
      stamp(b, bird.data, x, BIRD_Y + 1, bird.w, bird.h);
      emblemLarge(b, emblemOf(i), x + 6, PLATE_Y + 3);
      const end = p.row[0] === i ? 'L' : p.row[p.row.length - 1] === i ? 'R' : null;
      if (turn && end) {
        const f = focus === hitId(end);
        const bob = o.reducedMotion ? 0 : Math.floor(t / 350) % 2;
        arrowHead(b, x + 14, BIRD_Y - 1 + bob, 0, 1, C.AMBER, 4);
        frame(b, x - 1, BIRD_Y + 1, 30, 54, f ? C.WHITE : C.AMBER);
        if (f) frame(b, x - 2, BIRD_Y, 32, 56, C.WHITE);
      }
    }
    // Baskets show a bird once it has landed.
    const flying = shown > 0 && !o.reducedMotion && now - since < FLY_MS;
    const landed = posAt(flying ? shown - 1 : shown);
    drawBasket(b, 'P', landed);
    drawBasket(b, 'Q', landed);
    if (flying) {
      const s = steps[shown - 1];
      const slot = endSlot(posAt(shown - 1), s.end);
      const k = (now - since) / FLY_MS;
      const x0 = BIRD_X(slot);
      const x1 = BASKET_X[s.by] + 36;
      const bird = penguinLarge(emblemOf(slot), 0, { waddle: k * 8 });
      stamp(b, bird.data, Math.round(x0 + (x1 - x0) * k), Math.round(BIRD_Y + (BASKET_Y - 4 - BIRD_Y) * k - Math.sin(k * Math.PI) * 12), bird.w, bird.h);
    }
    if (solved) frame(b, 0, 0, W, H, C.MINT);
  }

  const hitId = (e: End) => (pr.opening ? `tray.${round}.${e}` : `rail.${e}`);

  function hits(): Hit[] {
    if (!myTurn()) return [];
    const p = posAt(shown);
    return (['L', 'R'] as End[]).map((e) => {
      const i = endSlot(p, e);
      return {
        id: hitId(e),
        x: BIRD_X(i) - 2,
        y: BIRD_Y - 4,
        w: 32,
        h: 60,
        label: `Vogel ganz ${FROM[e]} nehmen: ${EMBLEM_NAME[emblemOf(i)]}`,
        onClick: () => pick(e),
      };
    });
  }

  function pick(e: End): void {
    if (!myTurn()) return;
    if (!pr.opening) {
      pr = { opening: e, trayL: null, trayR: null };
      round = 'L';
      shown = 0;
    } else if (round === 'L') pr.trayL = e;
    else pr.trayR = e;
    o.onChange({ ...pr });
    run();
  }

  /** What went wrong, in the words of the baskets. */
  function flaw(): string {
    const p = posAt(shown);
    const say = (hand: number[], who: string) => {
      const two = EMBLEMS.find((e) => hand.filter((s) => emblemOf(s) === e).length > 1);
      const none = EMBLEMS.find((e) => !hand.some((s) => emblemOf(s) === e));
      return two && none ? `${who} zwei ${PLURAL[two]} und keine ${EMBLEM_NAME[none]}.` : null;
    };
    return say(p.mine, 'Du hast') ?? say(p.theirs, 'GUN1-BANDE hat') ?? '';
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (solved) return [['Beide Runden gehen auf. Jede Seite hat Glocke, Tasse und Feder, egal von wo GUN1-BANDE nimmt.', 'ok']];
    if (!pr.opening) return ['Du bist dran. Nimm den Vogel ganz links oder ganz rechts.'];
    const n = round === 'L' ? 1 : 2;
    const reply = endSlot(take(startPos(), pr.opening), round);
    if (ended()) {
      if (proven(round)) return [[`Runde ${n} geht auf! Jede Seite hat Glocke, Tasse und Feder.`, 'ok'], round === 'L' ? 'Hält dein Plan auch, wenn RECHTS antwortet?' : 'Jetzt noch Runde 1.'];
      const lost = trayStatus(pr.opening, round, null) === 'lost';
      return [[`Runde ${n} geht nicht auf. ${flaw()}`, 'err'], lost ? 'Das lag schon am ersten Vogel: Danach war nichts mehr zu retten. Fang mit dem anderen Ende an.' : 'Dein erster Vogel war in Ordnung. Nimm beim zweiten Mal das andere Ende.'];
    }
    if (second(round)) return ['Der Rest der Runde …'];
    if (playing()) return ['GUN1-BANDE überlegt …'];
    const p = posAt(shown);
    return [
      `${HEAD[round]} nimmt von ${FROM[round]}: ${EMBLEM_NAME[emblemOf(reply)]}.`,
      `Jetzt du: links (${EMBLEM_NAME[emblemOf(endSlot(p, 'L'))]}) oder rechts (${EMBLEM_NAME[emblemOf(endSlot(p, 'R'))]})?`,
    ];
  }

  function actions() {
    const fail = ended() && !proven(round) && !solved;
    const lost = !!pr.opening && trayStatus(pr.opening, round, null) === 'lost';
    const other: End = round === 'L' ? 'R' : 'L';
    const list = [];
    if (ended() && proven(round) && !solved)
      list.push({
        id: 'next',
        label: `Runde ${other === 'L' ? 1 : 2}`,
        primary: true,
        onClick: () => {
          round = other;
          shown = 0;
          run();
        },
      });
    if (fail && !lost)
      list.push({
        id: 'retry',
        label: 'Runde nochmal',
        primary: true,
        onClick: () => {
          if (round === 'L') pr.trayL = null;
          else pr.trayR = null;
          shown = 0;
          o.onChange({ ...pr });
          run();
        },
      });
    list.push({
      id: 'restart',
      label: 'Anderer erster Vogel',
      primary: fail && lost,
      disabled: !pr.opening || solved,
      onClick: () => {
        window.clearTimeout(timer);
        pr = { opening: null, trayL: null, trayR: null };
        round = 'L';
        shown = 0;
        moving = false;
        o.sfx('click');
        o.onChange({ ...pr });
        panel.update();
      },
    });
    return list;
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Zähl nicht nur mit, was dir fehlt, sondern auch, was GUN1-BANDE noch braucht. Sobald eine Seite ein Zeichen zum zweiten Mal bekommt, geht die Runde nicht mehr auf.';
    if (stage === 2) return 'Schau dir vor deinem Zug an, welcher Vogel dahinter zum Vorschein kommt. Den kann GUN1-BANDE als Nächstes nehmen. Links liegt die einzige Glocke, die sofort zu haben ist.';
    if (!pr.opening) return 'Nimm zuerst den Vogel ganz links, die Glocke.';
    if (!guaranteed(take(startPos(), pr.opening))) return 'Mit diesem ersten Vogel geht es nicht in beiden Runden. Wähl „Anderer erster Vogel“ und nimm die Glocke ganz links.';
    const w = winningEnds(trayPos(pr.opening, round));
    if (proven(round) || !w.length) return 'Diese Runde geht auf. Spiel noch die andere.';
    const i = endSlot(trayPos(pr.opening, round), w[0]);
    return `Runde ${round === 'L' ? 1 : 2}: Nimm als zweiten Vogel den ganz ${FROM[w[0]]}, die ${EMBLEM_NAME[emblemOf(i)]}.`;
  }

  const panel = pixelPanel({
    id: 'reihe',
    tag: '◤ DIE LETZTE REIHE',
    title: 'HAUSPOST',
    aria: 'Die letzte Reihe: sechs Vögel gerecht aufteilen',
    w: W,
    h: H,
    goal: () => 'Teilt die sechs Vögel gerecht auf: Jeder Korb braucht eine Glocke, eine Tasse und eine Feder.',
    steps: () => [
      'Ihr nehmt abwechselnd einen Vogel, immer nur ganz links oder ganz rechts. Du fängst an.',
      'Nach deinem zweiten Vogel spielt sich die Runde von selbst zu Ende.',
      'Es gibt zwei Runden mit demselben ersten Vogel: einmal antwortet LINKS, einmal RECHTS. Beide müssen aufgehen.',
    ],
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
    onClose: () => {
      window.clearTimeout(timer);
      o.onClose();
    },
    // From the pick that decides it the board cannot be left: the rest of the round only plays itself.
    finishing: () => solved || proofComplete(pr),
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion && !solved,
  });
  // Reopened mid-round: show the board as it was left, without replaying it.
  shown = script().length;
  // Opened on a proof that is already complete (the game was closed while the last round played): book it.
  if (solved) window.setTimeout(() => panel.el.isConnected && o.onSolved(), o.reducedMotion ? 900 : 1900);
  // Torn down from outside (leaving to the main menu closes every window at once): no round goes on playing,
  // and no win is handed to a world that is gone.
  const destroy = panel.destroy;
  panel.destroy = () => {
    window.clearTimeout(timer);
    window.clearTimeout(book);
    destroy();
  };
  panel.update();
  return panel;
}
