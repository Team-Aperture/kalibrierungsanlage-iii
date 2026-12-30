/**
 * Kapitel 4: every puzzle is counted out by code that shares nothing with the game's own
 * rules or solvers, so a mistake cannot hide behind the same mistake.
 */

import { describe, expect, it } from 'vitest';
import * as V from '../../src/game/puzzles/k4/versteck';
import * as T from '../../src/game/puzzles/k4/stichprobe';
import * as Z from '../../src/game/puzzles/k4/zollstock';
import * as P from '../../src/game/puzzles/k4/standpunkt';
import * as W from '../../src/game/puzzles/k4/zweiseiten';
import * as R from '../../src/game/puzzles/k4/raster';
import * as L from '../../src/game/puzzles/k4/leine';
import * as G from '../../src/game/puzzles/k4/girlande';
import { FLUESTERN, NAMEN } from '../../src/ui/k4/versteck';

const orders = <T>(xs: readonly T[]): T[][] => (xs.length < 2 ? [[...xs]] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));

describe('Rätsel 1: Links ist rechts', () => {
  /** Walks the row as the speaker does: from their own place to their own left or right. */
  function holds(r: V.Reihe, row: V.Wer[], h: V.Hinweis): boolean {
    const me = row.indexOf(h.von);
    const own = (side: V.Seite): V.Wer[] => {
      const toLeft = row.slice(0, me).reverse();
      const toRight = row.slice(me + 1);
      // Nose at the flat = facing the player: their left hand points to the player's right.
      return r.lehnt[h.von] === 'nase' ? (side === 'links' ? toRight : toLeft) : side === 'links' ? toLeft : toRight;
    };
    switch (h.art) {
      case 'rand':
        return own(h.seite).length === 0;
      case 'anzahl':
        return own(h.seite).length === h.n;
      case 'neben':
        return own(h.seite)[0] === h.wen;
      case 'seite':
        return own(h.seite).includes(h.wen);
      case 'abstand':
        return row.slice(Math.min(me, row.indexOf(h.wen)) + 1, Math.max(me, row.indexOf(h.wen))).length === h.n;
      case 'zwischen':
        return h.wen.every((w) => row[me - 1] === w || row[me + 1] === w);
    }
  }

  it('has exactly one row that fits, and nobody whispers in vain', () => {
    for (const r of V.REIHEN) {
      const fits = (hs: readonly V.Hinweis[]) => orders(r.wer).filter((row) => hs.every((h) => holds(r, row, h)));
      const only = fits(r.hinweise);
      expect(only, r.id).toHaveLength(1);
      expect(V.loesungen(r), r.id).toEqual(only);
      expect(V.geloest(r, only[0]), r.id).toBe(true);
      const spare = r.hinweise.filter((h) => fits(r.hinweise.filter((x) => x !== h)).length === 1);
      expect(spare.length, r.id).toBeLessThanOrEqual(r.id === 'probe' ? 0 : 1);
      // Everybody speaks with their own mouth, and nobody talks about themselves.
      for (const h of r.hinweise) {
        expect(r.wer).toContain(h.von);
        expect(r.lehnt[h.von]).toBeDefined();
        if ('wen' in h) expect([h.wen].flat()).not.toContain(h.von);
      }
    }
    expect(V.REIHEN[1].hinweise.map((h) => h.von).sort()).toEqual([...V.REIHEN[1].wer].sort());
  });

  it('every whisper says its own clue in so many words, and the joke after it never names the other side', () => {
    const zahl = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs'];
    V.REIHEN.forEach((r, round) => {
      for (const h of r.hinweise) {
        const satz = FLUESTERN[round][h.von];
        expect(satz, `${r.id}: ${h.von}`).toBeDefined();
        // V-TGM whispers in English first; the clue has to be readable in the German that follows.
        const de = satz!.includes('” ') ? satz!.slice(satz!.indexOf('” ') + 2) : satz!;
        const klein = de.toLowerCase();
        if ('seite' in h) {
          expect(klein, satz).toContain(h.seite);
          expect(klein, satz).not.toContain(h.seite === 'links' ? 'rechts' : 'links');
        } else {
          expect(klein, satz).not.toMatch(/links|rechts/);
        }
        if ('wen' in h && typeof h.wen === 'string') expect(de, satz).toContain(NAMEN[h.wen]);
        if (h.art === 'neben') expect(klein, satz).toContain('direkt');
        if (h.art === 'seite') expect(klein, satz).toContain('irgendwo');
        if (h.art === 'rand') expect(klein, satz).toContain('niemand');
        if (h.art === 'anzahl' || h.art === 'abstand') expect(klein, satz).toContain(`genau ${zahl[h.n]}`);
        if (h.art === 'abstand') expect(klein, satz).toContain('zwischen');
        // Short enough for the list under the board.
        expect(satz!.length, satz).toBeLessThanOrEqual(120);
      }
    });
    // Whoever has no clue to give says something that cannot be taken for one.
    for (const [w, satz] of Object.entries(FLUESTERN[0])) if (!V.REIHEN[0].hinweise.some((h) => h.von === w)) expect(satz!.toLowerCase()).not.toMatch(/links|rechts|neben|zwischen|direkt/);
  });

  it('cannot be solved by taking everybody’s left for your own', () => {
    const r = V.REIHEN[1];
    const naive = { ...r, lehnt: Object.fromEntries(r.wer.map((w) => [w, 'ruecken' as const])) };
    expect(orders(r.wer).some((row) => r.hinweise.every((h) => holds(naive, row, h)))).toBe(false);
  });

  it('says nothing about people who have no place yet, and swaps instead of doubling', () => {
    const r = V.REIHEN[1];
    let p = V.leer(r);
    expect(r.hinweise.every((h) => V.stimmt(r, p, h) === null)).toBe(true);
    p = V.stelle(p, 'gun', 2);
    p = V.stelle(p, 'hatzz', 5);
    p = V.stelle(p, 'gun', 5);
    expect(p[5]).toBe('gun');
    expect(p[2]).toBe('hatzz');
    expect(V.gueltig(r, p)).toBe(true);
    expect(V.gueltig(r, ['gun', 'gun', null, null, null, null, null])).toBe(false);
    expect(V.gueltig(r, ['gun'])).toBe(false);
  });
});

describe('Rätsel 2: Stichprobe', () => {
  it('asks for exactly those signs whose hidden side could break a rule', () => {
    for (const p of T.PRUEFUNGEN) {
      const need = p.schilder.flatMap((s, i) => {
        // Imagine every hidden side there could be and see whether anybody would complain.
        const worlds = s.sicht === 'vorn' ? T.RUECKEN.map((h) => [s.farbe, h] as const) : T.FARBEN.map((f) => [f, s.hinten] as const);
        const bad = worlds.some(([f, h]) =>
          p.regeln.some((r) => {
            if (r.art === 'jedes') return f === r.farbe && h !== r.hinten;
            return h === r.hinten && f !== r.farbe;
          }),
        );
        return bad ? [i] : [];
      });
      expect(T.noetig(p), p.id).toEqual(need);
      expect(T.richtig(p, need), p.id).toBe(true);
      // One right answer among all the ways to choose, and never „all“ or „none“.
      let right = 0;
      for (let m = 0; m < 1 << p.schilder.length; m++) if (T.richtig(p, p.schilder.flatMap((_, i) => (m & (1 << i) ? [i] : [])))) right++;
      expect(right, p.id).toBe(1);
      expect(need.length).toBeGreaterThan(1);
      expect(need.length).toBeLessThan(p.schilder.length);
    }
  });

  it('keeps its own rules once everything is turned round', () => {
    for (const p of T.PRUEFUNGEN) for (const s of p.schilder) for (const r of p.regeln) expect(T.erlaubt(r, s.farbe, s.hinten), `${p.id} ${s.vorn}`).toBe(true);
  });

  it('only accepts choices that exist', () => {
    const p = T.PRUEFUNGEN[0];
    expect(T.gueltigeWahl(p, [1, 2])).toBe(true);
    expect(T.gueltigeWahl(p, [1, 1])).toBe(false);
    expect(T.gueltigeWahl(p, [9])).toBe(false);
    expect(T.befund(p, [])).toEqual({ fehlt: 2, zuviel: 0 });
    expect(T.befund(p, [0, 1, 2, 3])).toEqual({ fehlt: 0, zuviel: 2 });
  });
});

describe('Rätsel 3: Der Zollstock', () => {
  /** Lays the ruler down link by link; the case may start anywhere. */
  function widest(links: readonly number[], bends: readonly boolean[]): number {
    const ends = [0];
    let sign = 1;
    links.forEach((l, i) => {
      if (i && bends[i - 1]) sign *= -1;
      ends.push(ends[i] + sign * l);
    });
    return Math.max(...ends) - Math.min(...ends);
  }

  it('fits in exactly one way, never by folding everything', () => {
    for (const s of Z.STOECKE) {
      const n = s.glieder.length - 1;
      const all = Array.from({ length: 1 << n }, (_, m) => Array.from({ length: n }, (__, i) => !!(m & (1 << i))));
      const ok = all.filter((f) => widest(s.glieder, f) <= s.etui);
      expect(ok, s.id).toHaveLength(1);
      expect(Z.falten(s), s.id).toEqual(ok);
      expect(Z.passt(s, all[all.length - 1]), s.id).toBe(false);
      expect(widest(s.glieder, Z.anfang(s)), s.id).toBeGreaterThan(s.etui);
      expect(Z.breite(s, ok[0]).w).toBe(widest(s.glieder, ok[0]));
      expect(Math.max(...s.glieder)).toBeLessThanOrEqual(s.etui);
      // There is something to do in every round.
      expect(ok[0].filter((x, i) => x !== s.start[i]).length, s.id).toBeGreaterThanOrEqual(s.id === 'probe' ? 1 : 3);
    }
  });
});

describe('Rätsel 4: Standpunkt', () => {
  /** Angle of view and distance, worked out with the reflected room next door. */
  const seen = (o: P.Punkt, p: P.Punkt, mirrored = false) => {
    const y = mirrored ? -1 - p.y : p.y;
    return { a: Math.atan2(p.x - o.x, o.y - y), d: Math.hypot(p.x - o.x, o.y - y) };
  };

  it('has exactly one tile from which each photo could have been taken', () => {
    for (const r of P.RAEUME) {
      const spots: P.Punkt[] = [];
      for (let x = 0; x < r.w; x++)
        for (let y = 0; y < r.h; y++) {
          if (r.dinge.some((d) => d.x === x && d.y === y)) continue;
          const same = r.deckung.every((d) => {
            const f = seen({ x, y }, P.ding(r, d.vorn));
            const b = seen({ x, y }, P.ding(r, d.hinten), d.spiegel);
            return Math.abs(f.a - b.a) < 1e-9 && f.d < b.d;
          });
          if (same) spots.push({ x, y });
        }
      expect(spots, r.id).toEqual([r.ort]);
      expect(P.orte(r), r.id).toEqual([r.ort]);
    }
  });

  it('shows no third coincidence on the photo, and nothing close to one', () => {
    for (const r of P.RAEUME) {
      const looks = r.dinge.map((d) => ({ id: d.id, a: seen(r.ort, d, d.nurSpiegel).a }));
      for (const u of looks)
        for (const v of looks) {
          if (u === v) continue;
          const pair = r.deckung.some((k) => (k.vorn === u.id && k.hinten === v.id) || (k.vorn === v.id && k.hinten === u.id));
          if (pair) expect(Math.abs(u.a - v.a)).toBeLessThan(1e-9);
          else expect(Math.abs(u.a - v.a), `${r.id}: ${u.id} ${v.id}`).toBeGreaterThan(0.17);
        }
      // Everything is in the picture; what is only in the mirror would not be without it.
      for (const l of looks) expect(Math.abs(l.a), `${r.id}: ${l.id}`).toBeLessThan(0.95);
      for (const d of r.dinge) if (d.nurSpiegel) expect(Math.abs(seen(r.ort, d).a)).toBeGreaterThan(1.2);
    }
  });

  it('lets two strings cross where the photographer stood, the second one by way of the mirror', () => {
    for (const r of P.RAEUME) {
      for (const d of r.deckung) {
        const s: P.Schnur = d.spiegel ? { a: d.vorn, b: d.hinten, spiegel: true } : { a: d.vorn, b: d.hinten };
        expect(P.gueltigeSchnur(r, s)).toBe(true);
        expect(P.liegtAuf(r, s, r.ort), r.id).toBe(true);
      }
    }
    // Going straight to the coat stand misses the place: the mirror has to be used.
    const straight: P.Schnur = { a: 'noten', b: 'staender' };
    expect(P.liegtAuf(P.BUEHNE, straight, P.BUEHNE.ort)).toBe(false);
    for (let x = 0; x < P.BUEHNE.w; x++) for (let y = 0; y < P.BUEHNE.h; y++) expect(P.liegtAuf(P.BUEHNE, straight, { x, y }) && P.liegtAuf(P.BUEHNE, { a: 'eimer', b: 'turm' }, { x, y })).toBe(false);
  });

  it('bounces off the mirror at equal angles', () => {
    const w = P.schnurWeg(P.BUEHNE, { a: 'noten', b: 'staender', spiegel: true })!;
    expect(w).toHaveLength(3);
    const slope = (a: P.Punkt, b: P.Punkt) => Math.abs((a.x - b.x) / (a.y - b.y));
    expect(slope(w[0], w[1])).toBeCloseTo(slope(w[2], w[1]), 9);
    expect(w[1].y).toBe(-0.5);
    // A string that would miss the glass is refused.
    expect(P.schnurWeg(P.BUEHNE, { a: 'turm', b: 'kurbeln', spiegel: true })).toBeNull();
    expect(P.gueltigeSchnuere(P.BUEHNE, [{ a: 'turm', b: 'turm' }])).toBe(false);
  });
});

describe('Rätsel 5: Zwei Seiten', () => {
  /** All the ways to hang the boards that leave the front alone, as different backs. */
  function backs(w: W.Tafelwand): string[] {
    const front = w.vorn.join('');
    const back = w.vorn.map((_, i) => [...w.hinten[i]].reverse().join('')).join('');
    const groups = new Map<string, number[]>();
    [...front].forEach((c, i) => groups.set(c, [...(groups.get(c) ?? []), i]));
    let out: string[][] = [[...back]];
    for (const at of groups.values()) {
      if (at.length < 2) continue;
      const seen = new Set<string>();
      const ways = orders(at.map((i) => back[i])).filter((o) => !seen.has(o.join('|')) && seen.add(o.join('|')));
      out = out.flatMap((b) => ways.map((o) => b.map((c, i) => (at.includes(i) ? o[at.indexOf(i)] : c))));
    }
    const lens = w.vorn.map((r) => r.length);
    return out.map((b) => {
      let k = 0;
      return lens.map((n) => b.slice(k, (k += n)).reverse().join('')).join('/');
    });
  }

  it('has rows of equal length on both sides', () => {
    for (const w of W.WAENDE) expect(w.vorn.map((r) => r.length), w.id).toEqual(w.hinten.map((r) => r.length));
  });

  it('starts with a proper front and a jumbled back, and can be put right', () => {
    for (const w of W.WAENDE) {
      const start = W.anfang(w);
      expect(W.gueltigerHang(w, start)).toBe(true);
      expect(W.vornRichtig(w, start), w.id).toBe(true);
      expect(W.fertig(w, start), w.id).toBe(false);
      let h = start;
      for (const [a, b] of [...w.tausch].reverse()) h = W.tausche(h, a, b);
      expect(W.fertig(w, h), w.id).toBe(true);
      expect(W.liest(w, h).hinten).toEqual([...w.hinten]);
    }
  });

  it('offers many readable fronts and only one readable back', () => {
    const words = new Set(['HALLO', 'DU', 'FEHLST', 'MIR', 'NOCH', 'EINE', 'RUNDE', 'MIT', 'DIR', '?']);
    for (const w of W.WAENDE) {
      const all = backs(w);
      expect(new Set(all).size).toBe(all.length);
      expect(all.length, w.id).toBeGreaterThanOrEqual({ probe: 2, taste: 8, wand: 96 }[w.id]!);
      const readable = all.filter((b) => b.split(/[ /]/).every((x) => words.has(x)));
      expect(readable, w.id).toEqual([w.hinten.join('/')]);
      // In the beginning every pair hangs the wrong way round.
      const start = W.liest(w, W.anfang(w)).hinten.join('/');
      expect(all).toContain(start);
      expect(W.hintenRichtig(w, W.anfang(w))).toBeLessThanOrEqual(W.plaetze(w) - w.tausch.length * 2 + 1);
    }
  });

  it('breaks the front as soon as two different letters change places', () => {
    const w = W.WAENDE[2];
    const h = W.tausche(W.anfang(w), 0, 1);
    expect(W.vornRichtig(w, h)).toBe(false);
    expect(W.liest(w, h).vorn[0]).toBe('AKMMER 04');
  });
});

describe('Rätsel 6: Probestrahl', () => {
  /** The beam once more, written down from the rules of the old page and from nothing else. */
  function shoot(g: R.Raster, mirrors: Map<string, string>, side: string, i: number): string {
    let r = side === 'O' ? -1 : side === 'U' ? g.h : i;
    let c = side === 'L' ? -1 : side === 'R' ? g.w : i;
    let d = side === 'L' ? 'right' : side === 'R' ? 'left' : side === 'O' ? 'down' : 'up';
    const move: Record<string, [number, number]> = { right: [0, 1], left: [0, -1], up: [-1, 0], down: [1, 0] };
    const slash: Record<string, string> = { right: 'up', left: 'down', up: 'right', down: 'left' };
    const backslash: Record<string, string> = { right: 'down', left: 'up', up: 'left', down: 'right' };
    for (let n = 0; n < 200; n++) {
      r += move[d][0];
      c += move[d][1];
      if (r < 0) return `O${c}`;
      if (r >= g.h) return `U${c}`;
      if (c >= g.w) return `R${r}`;
      if (c < 0) return `L${r}`;
      if (g.kern && g.kern.r === r && g.kern.c === c) return 'kern';
      if (g.waende.some((w) => w.r === r && w.c === c)) return 'wand';
      const m = mirrors.get(`${r},${c}`);
      if (m) d = (m === '/' ? slash : backslash)[d];
    }
    return 'loop';
  }
  const name = (e: R.Ergebnis): string => (e.art === 'raus' ? `${e.rand.seite}${e.rand.i}` : e.art);
  const hidden = (g: R.Raster) => new Map(g.spiegel.map((m) => [`${m.r},${m.c}`, m.art as string]));
  const cells = (g: R.Raster): Array<[number, number]> => {
    const out: Array<[number, number]> = [];
    for (let r = 0; r < g.h; r++)
      for (let c = 0; c < g.w; c++) {
        const taken = g.waende.some((w) => w.r === r && w.c === c) || (g.kern?.r === r && g.kern?.c === c) || (g.start?.r === r && g.start?.c === c) || (g.ausgaenge ?? []).some((a) => a.r === r && a.c === c);
        if (!taken) out.push([r, c]);
      }
    return out;
  };
  const sides = (g: R.Raster): Array<[string, number]> => [
    ...Array.from({ length: g.h }, (_, i): [string, number] => ['L', i]),
    ...Array.from({ length: g.w }, (_, i): [string, number] => ['O', i]),
    ...Array.from({ length: g.h }, (_, i): [string, number] => ['R', i]),
    ...Array.from({ length: g.w }, (_, i): [string, number] => ['U', i]),
  ];

  it('sends the beam the way the old page did', () => {
    const g: R.Raster = { id: 't', name: 't', w: 4, h: 3, spiegel: [], waende: [{ r: 2, c: 2 }], kern: { r: 0, c: 3 } };
    const plan = (m: Record<string, string>) => {
      const p = [...R.leer(g)];
      for (const [k, v] of Object.entries(m)) p[Number(k[0]) * g.w + Number(k[1])] = v;
      return p.join('');
    };
    // „/“: to the right becomes up, to the left becomes down, up becomes right, down becomes left.
    expect(name(R.strahl(g, plan({ '11': '/' }), { seite: 'L', i: 1 }).ergebnis)).toBe('O1');
    expect(name(R.strahl(g, plan({ '11': '/' }), { seite: 'R', i: 1 }).ergebnis)).toBe('U1');
    expect(name(R.strahl(g, plan({ '11': '/' }), { seite: 'U', i: 1 }).ergebnis)).toBe('R1');
    expect(name(R.strahl(g, plan({ '11': '/' }), { seite: 'O', i: 1 }).ergebnis)).toBe('L1');
    // „\“ the other way round.
    expect(name(R.strahl(g, plan({ '11': '\\' }), { seite: 'L', i: 1 }).ergebnis)).toBe('U1');
    expect(name(R.strahl(g, plan({ '11': '\\' }), { seite: 'R', i: 1 }).ergebnis)).toBe('O1');
    expect(name(R.strahl(g, plan({ '11': '\\' }), { seite: 'U', i: 1 }).ergebnis)).toBe('L1');
    expect(name(R.strahl(g, plan({ '11': '\\' }), { seite: 'O', i: 1 }).ergebnis)).toBe('R1');
    // Straight through, into the wall, into the receiver.
    expect(name(R.strahl(g, R.leer(g), { seite: 'L', i: 1 }).ergebnis)).toBe('R1');
    expect(name(R.strahl(g, R.leer(g), { seite: 'L', i: 2 }).ergebnis)).toBe('wand');
    expect(R.strahl(g, R.leer(g), { seite: 'L', i: 2 }).weg).toEqual([{ r: 2, c: 0 }, { r: 2, c: 1 }]);
    expect(name(R.strahl(g, R.leer(g), { seite: 'L', i: 0 }).ergebnis)).toBe('kern');
    expect(R.strahl(g, R.leer(g), { seite: 'L', i: 0 }).weg.at(-1)).toEqual({ r: 0, c: 3 });
    // And everything agrees with the beam written down a second time.
    for (const q of R.RASTER) for (const [s, i] of sides(q)) expect(name(R.probe(q, { seite: s as R.Seite, i })), `${q.id} ${s}${i}`).toBe(shoot(q, hidden(q), s, i));
    for (const q of R.RASTER) expect(R.raender(q).map((v) => `${v.seite}${v.i}`)).toEqual(sides(q).map(([s, i]) => `${s}${i}`));
  });

  it('hides its mirrors so that the beams give them away, and only them', () => {
    for (const g of R.RASTER) {
      const free = cells(g);
      const all = sides(g);
      const want = all.map(([s, i]) => shoot(g, hidden(g), s, i));
      const k = g.spiegel.length;
      // Every way of putting as many mirrors into the wall, and every way of turning them.
      const found: string[] = [];
      const pick: number[] = [];
      const go = (from: number): void => {
        if (pick.length === k) {
          for (let m = 0; m < 1 << k; m++) {
            const map = new Map(pick.map((q, j) => [`${free[q][0]},${free[q][1]}`, m & (1 << j) ? '/' : '\\']));
            if (all.every(([s, i], n) => shoot(g, map, s, i) === want[n])) found.push([...map].sort().join(' '));
          }
          return;
        }
        for (let q = from; q < free.length; q++) {
          pick.push(q);
          go(q + 1);
          pick.pop();
        }
      };
      go(0);
      expect(found, g.id).toEqual([[...hidden(g)].sort().join(' ')]);
      // No mirror sits where none could, and every one of them is touched by some beam.
      for (const m of g.spiegel) expect(R.frei(g, m.r, m.c), `${g.id} ${m.r}/${m.c}`).toBe(true);
      for (const m of g.spiegel) expect(R.raender(g).some((v) => R.strahl(g, R.wahr(g), v).weg.some((z) => z.r === m.r && z.c === m.c)), g.id).toBe(true);
    }
  }, 60000);

  it('cannot be explained with fewer mirrors, and a wrong plan is always found out', () => {
    for (const g of R.RASTER) {
      const truth = R.wahr(g);
      expect(R.geloest(g, truth)).toBe(true);
      expect(R.gegenprobe(g, truth)).toBeNull();
      expect(R.anzahl(truth)).toBe(g.spiegel.length);
      // Take any one mirror away, or turn it: some beam tells.
      for (const m of g.spiegel) {
        const i = m.r * g.w + m.c;
        for (const other of ['.', m.art === '/' ? '\\' : '/']) {
          const plan = truth.slice(0, i) + other + truth.slice(i + 1);
          const v = R.gegenprobe(g, plan);
          expect(v, `${g.id} ${m.r}/${m.c} ${other}`).not.toBeNull();
          expect(R.erklaert(g, plan, v!)).toBe(false);
        }
      }
      expect(R.gegenprobe(g, R.leer(g))).not.toBeNull();
    }
  });

  it('is Kammer 04 at the end: today the beam leaves where no file knows a way, tonight it arrives', () => {
    const g = R.RASTER[R.RASTER.length - 1];
    expect([g.w, g.h, g.start, g.kern]).toEqual([6, 5, { r: 2, c: 0 }, { r: 3, c: 0 }]);
    expect(g.ausgaenge).toEqual([{ r: 0, c: 5 }, { r: 2, c: 5 }, { r: 4, c: 5 }]);
    const start: R.Rand = { seite: 'L', i: 2 };
    expect(name(R.probe(g, start))).toBe('L0');
    // The same four places as on the photo, two of them turned the wrong way.
    expect(R.SOLL.map((m) => `${m.r}${m.c}`).sort()).toEqual(g.spiegel.map((m) => `${m.r}${m.c}`).sort());
    expect(R.SOLL.filter((m) => g.spiegel.find((q) => q.r === m.r && q.c === m.c)!.art !== m.art)).toHaveLength(2);
    const soll = [...R.leer(g)];
    for (const m of R.SOLL) soll[m.r * g.w + m.c] = m.art;
    const lauf = R.strahl(g, soll.join(''), start);
    expect(lauf.ergebnis).toEqual({ art: 'kern' });
    expect(lauf.weg.map((z) => `${z.r}${z.c}`).join(' ')).toBe('20 21 11 01 02 03 04 14 24 34 33 32 31 30');
    expect(shoot(g, new Map(R.SOLL.map((m) => [`${m.r},${m.c}`, m.art as string])), 'L', 2)).toBe('kern');
  });

  it('keeps marks and beams that are possible, and nothing else', () => {
    const g = R.RASTER[2];
    let plan = R.leer(g);
    plan = R.weiter(g, plan, 0, 1);
    expect(plan[1]).toBe('/');
    plan = R.weiter(g, plan, 0, 1);
    expect(plan[1]).toBe('\\');
    plan = R.weiter(g, plan, 0, 1);
    expect(plan).toBe(R.leer(g));
    // Walls, the receiver, the start and the exits take no mirror.
    for (const z of [...g.waende, g.kern!, g.start!, ...g.ausgaenge!]) expect(R.weiter(g, plan, z.r, z.c)).toBe(plan);
    expect(R.gueltigerPlan(g, R.wahr(g))).toBe(true);
    expect(R.gueltigerPlan(g, R.wahr(g).slice(1))).toBe(false);
    expect(R.gueltigerPlan(g, 'x'.repeat(30))).toBe(false);
    const aufWand = [...R.leer(g)];
    aufWand[g.waende[0].r * g.w + g.waende[0].c] = '/';
    expect(R.gueltigerPlan(g, aufWand.join(''))).toBe(false);
    expect(R.gueltigeProben(g, [0, 5, 21])).toBe(true);
    expect(R.gueltigeProben(g, [0, 0])).toBe(false);
    expect(R.gueltigeProben(g, [22])).toBe(false);
    expect(R.gueltigeProben(g, 'nein')).toBe(false);
    expect(R.randNr(g, { seite: 'O', i: 0 })).toBe(5);
  });
});

describe('Rätsel 7: Die Leine', () => {
  it('can be hung in one order only, and its two ends show the same picture', () => {
    for (const l of L.LEINEN) {
      const shows = new Map(l.abzuege.map((a) => [a.id, a.bild]));
      const good = orders(l.abzuege.map((a) => a.id)).filter((o) => o.every((id, i) => i === 0 || L.DAVOR[shows.get(id)!] === shows.get(o[i - 1])));
      expect(new Set(good.map((o) => o.map((id) => shows.get(id)).join(' '))).size, l.id).toBe(1);
      for (const o of good) expect(L.haengt(l, o)).toBe(true);
      expect(L.ring(l, good[0])).toBe(l.id === 'alle');
      expect(L.haengt(l, l.abzuege.map((a) => a.id)), l.id).toBe(false);
    }
    // The line of seven begins and ends with Kammer 04.
    const l = L.LEINEN[1];
    const two = l.abzuege.filter((a) => a.bild === 'kammer');
    expect(two).toHaveLength(2);
    expect(new Set(l.abzuege.map((a) => a.bild)).size).toBe(6);
  });

  it('goes once round through all six pictures', () => {
    let b: L.Bild = 'kammer';
    const way: L.Bild[] = [];
    do {
      way.push(b);
      b = L.DAVOR[b];
    } while (b !== 'kammer' && way.length < 9);
    expect([...way].sort()).toEqual([...L.BILDER].sort());
  });

  it('swaps prints instead of losing them', () => {
    const l = L.LEINEN[1];
    let k = L.haenge(L.leer(l), 'd1', 0);
    k = L.haenge(k, 'k1', 1);
    k = L.haenge(k, 'd1', 1);
    expect(k.slice(0, 2)).toEqual(['k1', 'd1']);
    expect(L.gueltigeKlammern(l, k)).toBe(true);
    expect(L.gueltigeKlammern(l, ['d1', 'd1', null, null, null, null, null])).toBe(false);
  });
});

describe('Freiwillig: Die Girlande', () => {
  it('uses words that can be read from both sides, with all their letters on offer', () => {
    const backs = { TOR: 'ROT', REGAL: 'LAGER', NEBEL: 'LEBEN', GRAS: 'SARG', LIES: 'SEIL', STETS: 'STETS' } as Record<string, string>;
    expect(G.WIMPEL.map((w) => w.wort)).toEqual(Object.keys(backs));
    for (const w of G.WIMPEL) {
      expect([...w.wort].reverse().join('')).toBe(backs[w.wort]);
      const left = [...w.vorrat];
      for (const c of w.wort) {
        expect(left, w.wort).toContain(c);
        left.splice(left.indexOf(c), 1);
      }
      expect(w.vorrat).not.toBe(w.wort);
      expect(w.vorrat).not.toBe(backs[w.wort]);
      expect(G.passtWort(w, w.wort)).toBe(true);
      expect(G.seitenverkehrt(w, backs[w.wort])).toBe(w.wort !== 'STETS');
    }
  });
});
