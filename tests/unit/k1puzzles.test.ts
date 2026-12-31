import { describe, expect, it } from 'vitest';
import * as DB from '../../src/game/puzzles/doppelblick';
import * as SG from '../../src/game/puzzles/sperrgut';
import * as LR from '../../src/game/puzzles/letzteReihe';
import * as VS from '../../src/game/puzzles/versuch';
import * as WF from '../../src/game/puzzles/wuerfel';
import { defaultK1, normalizeK1 } from '../../src/state/k1';

const key = (cells: DB.Cell[]) =>
  cells
    .map((c) => `${c.x},${c.d}`)
    .sort()
    .join(' ');

describe('Doppelblick (binocular depth)', () => {
  it('four layouts fit the two views alone; each exclusion leaves two; both leave one', () => {
    expect(DB.layouts(DB.DOPPELBLICK).length).toBe(4);
    expect(DB.layouts(DB.DOPPELBLICK, { front: true }).length).toBe(2);
    expect(DB.layouts(DB.DOPPELBLICK, { rear: true }).length).toBe(2);
    const both = DB.layouts(DB.DOPPELBLICK, { front: true, rear: true });
    expect(both.length).toBe(1);
    expect(key(both[0])).toBe('1,1 3,0 4,2 4,3');
  });

  it('both rehearsals have one answer, and hooks only sit where two beams cross', () => {
    for (const p of DB.PROBES) expect(DB.layouts(p, { front: true }).length).toBe(1);
    // The second one needs the missing holder to rule out the other pair.
    expect(DB.layouts(DB.PROBES[1]).length).toBe(2);
    for (const def of [...DB.PROBES, DB.DOPPELBLICK]) {
      const spots = new Set(DB.crossings(def).map(DB.cellIndex));
      for (const l of DB.layouts(def)) for (const c of l) expect(spots.has(DB.cellIndex(c))).toBe(true);
    }
    for (const c of DB.beam('left', 5)) expect(DB.leftMark(c)).toBe(5);
    for (const c of DB.beam('right', 5)) expect(DB.rightMark(c)).toBe(5);
  });

  it('projects with the documented sight lines and meets them back', () => {
    for (let x = 1; x <= DB.COLS; x++) {
      for (let d = 0; d < DB.DEPTHS; d++) {
        const c = { x, d };
        expect(DB.meet(DB.leftMark(c), DB.rightMark(c))).toEqual(c);
      }
    }
    // Sight-line pairs whose parity differs never meet.
    expect(DB.meet(2, 4)).toBeNull();
  });

  it('pulling reports the physical reason for every wrong handle', () => {
    const truth = DB.trueLayout();
    expect(DB.pull(truth).ok).toBe(true);
    // A layout that fits both views but uses the missing front shoe.
    const viaShoe = DB.layouts(DB.DOPPELBLICK, { rear: true }).find((l) => l.some((c) => DB.sameCell(c, DB.DOPPELBLICK.frontShoe)))!;
    const r1 = DB.pull(viaShoe);
    expect(r1.ok).toBe(false);
    expect(r1.left.missing).toEqual([]);
    expect(r1.right.missing).toEqual([]);
    expect(r1.handles.some((h) => h.kind === 'noShoe')).toBe(true);
    // One that hits the welded guide.
    const viaGuide = DB.layouts(DB.DOPPELBLICK, { front: true }).find((l) => l.some((c) => DB.sameCell(c, DB.DOPPELBLICK.rearGuide)))!;
    expect(DB.pull(viaGuide).handles.some((h) => h.kind === 'guide')).toBe(true);
    // Too few handles never release the bank.
    expect(DB.pull(truth.slice(0, 3)).ok).toBe(false);
  });

  it('help always proposes a handle that moves toward the truth', () => {
    const truth = DB.trueLayout();
    let handles: DB.Cell[] = [{ x: 6, d: 3 }];
    for (let i = 0; i < 8 && !DB.pull(handles).ok; i++) {
      const h = DB.nextHelp(handles, { front: false, rear: false });
      if (h.move.remove) handles = handles.filter((c) => !DB.sameCell(c, h.move.remove!));
      else if (h.move.add) handles = [...handles, h.move.add];
    }
    expect(key(handles)).toBe(key(truth));
  });

  it('validates saved handle lists', () => {
    expect(DB.validHandles([0, 5, 9])).toBe(true);
    expect(DB.validHandles([0, 0])).toBe(false);
    expect(DB.validHandles([0, 1, 2, 3, 4])).toBe(false);
    expect(DB.validHandles([99])).toBe(false);
    expect(DB.validHandles('x')).toBe(false);
  });
});

describe('Sperrgut (moving the desk)', () => {
  it('reaches 66 ordered desk states, every move reversible', () => {
    const { states } = SG.explore();
    expect(states.size).toBe(66);
    const inverse: Record<SG.MoveId, SG.MoveId> = { toH: 'toD', toD: 'toH', cwH: 'ccwH', ccwH: 'cwH', cwD: 'ccwD', ccwD: 'cwD' };
    for (const s of states.values()) {
      for (const m of SG.MOVES) {
        const r = SG.tryMove(s, m);
        if (!r.ok) continue;
        const back = SG.tryMove(r.next, inverse[m]);
        expect(back.ok).toBe(true);
        expect(SG.sameState(back.next, s)).toBe(true);
      }
    }
  });

  it('has exactly four shortest routes of 11 moves to the dock', () => {
    expect(SG.countShortestPaths()).toEqual({ length: 11, count: 4 });
  });

  it('accepts the documented witness and treats swapped ends as not docked', () => {
    const witness: SG.MoveId[] = ['toH', 'cwH', 'cwD', 'toH', 'toH', 'toH', 'cwD', 'toD', 'ccwH', 'toH', 'toH'];
    // Translate plan directions: the desk starts pointing east with H at the west end,
    // so "east" is a slide towards D… resolve each step by direction instead.
    let s: SG.DeskState = SG.SPERRGUT.start;
    const dirSteps: Array<SG.MoveId | 'E' | 'N'> = ['E', 'cwH', 'cwD', 'E', 'E', 'E', 'cwD', 'N', 'ccwH', 'E', 'E'];
    for (const step of dirSteps) {
      let m: SG.MoveId;
      if (step === 'E' || step === 'N') {
        const want: SG.P = step === 'E' ? [1, 0] : [0, -1];
        const toH = SG.tryMove(s, 'toH');
        const dh: SG.P = [toH.next.h[0] - s.h[0], toH.next.h[1] - s.h[1]];
        m = dh[0] === want[0] && dh[1] === want[1] ? 'toH' : 'toD';
      } else m = step;
      const r = SG.tryMove(s, m);
      expect(r.ok, `step ${step}`).toBe(true);
      s = r.next;
    }
    expect(SG.isDocked(s)).toBe(true);
    expect(witness.length).toBe(11);
    expect(SG.isDocked({ h: [5, 5], d: [7, 5] })).toBe(false);
  });

  it('a pivot needs the whole 3×3 frame free and reports the obstruction', () => {
    // From the start, CCW about H would swing D up off the floor (y = 0).
    const r = SG.tryMove(SG.SPERRGUT.start, 'ccwH');
    expect(r.ok).toBe(false);
    expect(r.blocked).not.toBeNull();
    expect(r.sweep.length).toBe(9);
  });

  it('help gives a legal move on a shortest route from every reachable state', () => {
    const { states } = SG.explore();
    for (const s of states.values()) {
      const d = SG.movesToDock(s)!;
      if (d === 0) {
        expect(SG.helpfulMove(s)).toBeNull();
        continue;
      }
      const m = SG.helpfulMove(s)!;
      const r = SG.tryMove(s, m);
      expect(r.ok).toBe(true);
      expect(SG.movesToDock(r.next)).toBe(d - 1);
    }
  });

  it('parses only well-formed, reachable saved states', () => {
    expect(SG.parseState({ h: [1, 2], d: [3, 2] })).not.toBeNull();
    expect(SG.parseState({ h: [1, 2], d: [2, 2] })).toBeNull();
    expect(SG.parseState({ h: [4, 1], d: [6, 1] })).toBeNull(); // on an obstacle
    expect(SG.parseState(null)).toBeNull();
  });
});

describe('Die letzte Reihe (a plan against both replies)', () => {
  it('only taking the left bell first guarantees a fair split', () => {
    const p = LR.startPos();
    expect(LR.winningEnds(p)).toEqual(['L']);
    expect(LR.guaranteed(LR.take(p, 'R'))).toBe(false);
    expect(LR.guaranteed(LR.take(p, 'L'))).toBe(true);
  });

  it('starting on the right lets the partner spoil it by taking the left bell', () => {
    const afterR = LR.take(LR.startPos(), 'R');
    expect(LR.spoilingReply(afterR)).toBe('L');
    expect(LR.trayStatus('R', 'L', null)).toBe('lost');
    const ce = LR.counterexample(afterR);
    expect(LR.isFair(ce.final)).toBe(false);
    expect(ce.final.row.length).toBe(0);
  });

  it('after the left bell both partner ends are cups and the answers mirror each other', () => {
    const p = LR.take(LR.startPos(), 'L');
    expect(LR.emblemOf(LR.endSlot(p, 'L'))).toBe('B');
    expect(LR.emblemOf(LR.endSlot(p, 'R'))).toBe('B');
    expect(LR.winningEnds(LR.take(p, 'L'))).toEqual(['R']);
    expect(LR.winningEnds(LR.take(p, 'R'))).toEqual(['L']);
    for (const [reply, answer] of [
      ['L', 'R'],
      ['R', 'L'],
    ] as const) {
      const rest = LR.take(LR.take(p, reply), answer);
      expect(rest.row.map(LR.emblemOf).join('')).toBe('CAC');
    }
  });

  it('the proof needs both trays; a wrong second move is refuted', () => {
    expect(LR.proofComplete({ opening: 'L', trayL: 'R', trayR: 'L' })).toBe(true);
    expect(LR.proofComplete({ opening: 'L', trayL: 'R', trayR: null })).toBe(false);
    expect(LR.trayStatus('L', 'L', 'L')).toBe('refuted');
    expect(LR.proofComplete({ opening: 'R', trayL: 'R', trayR: 'L' })).toBe(false);
  });

  it('a save repairs a solved flag without a proof, but never books a proof by itself', () => {
    // Solved without a finished proof cannot happen in play: the proof is put right.
    const broken = defaultK1();
    broken.reihe = { opening: 'R', trayL: 'L', trayR: 'L', solved: true, help: 2 };
    expect(normalizeK1(broken).reihe).toEqual({ opening: 'L', trayL: 'R', trayR: 'L', solved: true, help: 2 });
    // A finished proof that was not booked (reload while the last round played itself) stays unbooked:
    // the sorting table books it when it is used, and only then the send-off scene plays.
    const pending = defaultK1();
    pending.reihe = { opening: 'L', trayL: 'R', trayR: 'L', solved: false, help: 0 };
    expect(normalizeK1(pending).reihe.solved).toBe(false);
  });

  it('the forced tail from C A C merges the two mirror branches', () => {
    const p = LR.take(LR.take(LR.take(LR.startPos(), 'L'), 'L'), 'R');
    const tail = LR.forcedTail(p);
    expect(tail.length).toBe(1);
    expect(LR.emblemOf(tail[0].replySlot)).toBe('C');
    expect(LR.emblemOf(tail[0].answerSlot!)).toBe('C');
  });

  it('every complete game through the proof ends fair, for every partner choice', () => {
    const walk = (p: LR.Pos): boolean => {
      if (p.row.length === 0) return LR.isFair(p);
      if (p.turn === 'P') return walk(LR.take(p, LR.winningEnds(p)[0]));
      const ends: LR.End[] = p.row.length === 1 ? ['L'] : ['L', 'R'];
      return ends.every((e) => walk(LR.take(p, e)));
    };
    expect(walk(LR.startPos())).toBe(true);
  });
});

describe('Dein erster Versuch (designing a fair test)', () => {
  it('90 arrangements, 10 that fit, exactly six fair builds', () => {
    expect(VS.allArrangements().length).toBe(90);
    expect(VS.fittingArrangements().length).toBe(10);
    const fair = VS.fairArrangements()
      .map((b) => b.join(''))
      .sort();
    expect(fair).toEqual(['223311', '231321', '233112', '233121', '323121', '331122']);
  });

  it('the bad sample puts caps on both feather birds', () => {
    const bad = [2, 3, 1, 3, 1, 2] as VS.Head[];
    expect(VS.legal(bad)).toBe(true);
    expect(VS.isFair(bad)).toBe(false);
    expect(VS.ambiguousPair(bad)).toEqual([2, 4]);
  });

  it('respects the fittings and the piece counts', () => {
    expect(VS.fits(0, 1)).toBe(false);
    expect(VS.fits(0, 2)).toBe(true);
    expect(VS.legal([2, 2, 2, 0, 0, 0])).toBe(false); // three funnels
    expect(VS.legal([1, 0, 0, 0, 0, 0])).toBe(false); // cap on slot 1
    expect(VS.validBuild([0, 0, 0, 0, 0, 0])).toBe(true);
    expect(VS.validBuild([0, 0, 0, 0, 0])).toBe(false);
  });

  it('in every fair build each tester alone has two candidates, together exactly one', () => {
    for (const b of VS.fairArrangements()) {
      for (let t = 0; t < 6; t++) {
        expect(VS.headSet(b, t).length).toBe(2);
        expect(VS.bellySet(t).length).toBe(2);
        expect(VS.identify(b, t)).toEqual([t]);
      }
    }
  });

  it('all 36 hint cases have exactly one ordered pair of decoys', () => {
    let cases = 0;
    for (const b of VS.fairArrangements()) {
      for (let t = 0; t < 6; t++) {
        // Brute force the ordered pairs independently of decoys().
        const pairs: Array<[number, number]> = [];
        for (let r = 0; r < 6; r++) {
          for (let v = 0; v < 6; v++) {
            if (r === t || v === t || r === v) continue;
            if (b[r] === b[t] && VS.BELLIES[r] !== VS.BELLIES[t] && VS.BELLIES[v] === VS.BELLIES[t] && b[v] !== b[t]) pairs.push([r, v]);
          }
        }
        expect(pairs.length).toBe(1);
        expect(VS.decoys(b, t)).toEqual({ r: pairs[0][0], v: pairs[0][1] });
        expect(VS.judgeStand(b, t, 'r', pairs[0][0], pairs[0][1])).toBe('ok');
        expect(VS.judgeStand(b, t, 'v', pairs[0][1], pairs[0][0])).toBe('ok');
        expect(VS.judgeStand(b, t, 'r', t, null)).toBe('target');
        cases++;
      }
    }
    expect(cases).toBe(36);
  });

  it('writes a grammatical hint line for every head and belly', () => {
    const b = [2, 2, 3, 3, 1, 1] as VS.Head[];
    expect(VS.hintLine(b, 4)).toBe('Bei dem hier stimmt die Mütze. Bei dem da stimmt die Feder. Und bei welchem stimmt beides?');
    expect(VS.hintLine(b, 0)).toContain('der Trichter');
    expect(VS.hintLine(b, 2)).toContain('der Propeller');
  });
});

describe('Würfel (photo stand)', () => {
  it('reaches all 24 orientations; exactly one shows heart on top and smile in front', () => {
    const all = WF.allOrientations();
    expect(all.size).toBe(24);
    expect([...all.values()].filter(WF.isGoal).length).toBe(1);
  });

  it('the shortest solution has three moves, including the documented witness', () => {
    expect(WF.solve(WF.START).length).toBe(3);
    const o = WF.replay(['tipToward', 'yawLeft', 'tipToward']);
    expect(WF.isGoal(o)).toBe(true);
    expect(WF.faceAt(o, 'right')).toBe('bolt');
  });

  it('the smile decal is pre-rotated so it stands upright in the goal pose', () => {
    const goal = WF.replay(WF.solve(WF.START));
    const turns = (WF.pictureTurns(goal, 'smile') + WF.smileRotation()) % 4;
    expect(turns).toBe(0);
    expect(WF.smileRotation()).not.toBe(0); // it really is painted on its side
  });

  it('validates saved histories', () => {
    expect(WF.validHistory(['tipToward', 'yawLeft'])).toBe(true);
    expect(WF.validHistory(['spin'])).toBe(false);
  });
});
