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
import * as S from '../../src/game/puzzles/k4/schatten';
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

describe('Rätsel 6: Schattenriss', () => {
  /** Paints a shadow cell by cell from the sheet's point of view. */
  function dark(s: S.Szene, gs: readonly S.Griff[]): string[] {
    return Array.from({ length: s.h }, (_, y) =>
      Array.from({ length: s.w }, (__, x) =>
        gs.some((g) => {
          const f = s.formen.find((q) => q.id === g.form)!;
          const i = Math.floor((x - g.x) / g.k);
          const j = Math.floor((y - g.y) / g.k);
          return f.zeilen[j]?.[i] === '#';
        })
          ? '#'
          : '.',
      ).join(''),
    );
  }

  it('has pictures that are made of the things on the shelf, all of them needed', () => {
    for (const s of S.SZENEN) {
      const want = dark(s, s.loesung);
      const mine = S.ziel(s);
      expect(want.join('').split('').map((c) => (c === '#' ? 1 : 0)), s.id).toEqual([...mine]);
      expect(S.gueltigeGriffe(s, s.loesung), s.id).toBe(true);
      expect(S.fertigBild(s, s.loesung), s.id).toBe(true);
      expect(S.fertigBild(s, []), s.id).toBe(false);
      for (const g of s.loesung) expect(dark(s, s.loesung.filter((x) => x !== g)), `${s.id} ${g.form}`).not.toEqual(want);
      for (const f of s.formen) {
        expect(new Set(f.zeilen.map((z) => z.length)).size, f.id).toBe(1);
        expect(f.zeilen.every((z) => /^[#.]+$/.test(z))).toBe(true);
      }
    }
  });

  it('cannot be made without any one of them, and only at these sizes', () => {
    for (const s of S.SZENEN) {
      const want = dark(s, s.loesung).join('');
      const need = [...want].flatMap((c, i) => (c === '#' ? [i] : []));
      // Every shadow that stays inside the picture.
      const inside = s.formen.flatMap((f) =>
        [1, 2, 3].flatMap((k) =>
          Array.from({ length: s.h }, (_, y) => Array.from({ length: s.w }, (__, x) => ({ form: f.id, k, x, y })))
            .flat()
            .filter((g) => S.aufDemTuch(s, g) && dark(s, [g]).every((r, y) => [...r].every((c, x) => c === '.' || want[y * s.w + x] === '#'))),
        ),
      );
      const cells = new Map(inside.map((g) => [g, new Set(dark(s, [g]).join('').split('').flatMap((c, i) => (c === '#' ? [i] : [])))]));
      const sets = new Set<string>();
      const go = (left: number[], used: string[], sizes: string[]): void => {
        if (!left.length) {
          sets.add(sizes.slice().sort().join(' '));
          return;
        }
        let best: { c: number; by: S.Griff[] } | null = null;
        for (const c of left) {
          const by = inside.filter((g) => !used.includes(g.form) && cells.get(g)!.has(c));
          if (!best || by.length < best.by.length) best = { c, by };
          if (by.length < 2) break;
        }
        for (const g of best!.by) go(left.filter((c) => !cells.get(g)!.has(c)), [...used, g.form], [...sizes, `${g.form}${g.k}`]);
      };
      go(need, [], []);
      // Whatever else is hidden in the shadow, these things at these distances are always there.
      for (const line of sets) for (const g of s.loesung) expect(line.split(' '), s.id).toContain(`${g.form}${g.k}`);
      expect(sets.size, s.id).toBeGreaterThan(0);
    }
  }, 30000);

  it('is mirrored for the audience and keeps shadows on the sheet', () => {
    const s = S.SZENEN[0];
    const back = S.ziel(s);
    const front = S.vonVorn(s, back);
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) expect(front[y * s.w + x]).toBe(back[y * s.w + (s.w - 1 - x)]);
    expect(S.klemme(s, { form: 'trichter', k: 2, x: 15, y: 9 })).toEqual({ form: 'trichter', k: 2, x: 12, y: 2 });
    expect(S.gueltigeGriffe(s, [{ form: 'trichter', k: 3, x: 10, y: 0 }])).toBe(false);
    expect(S.gueltigeGriffe(s, [{ form: 'knopf', k: 1, x: 0, y: 0 }, { form: 'knopf', k: 1, x: 3, y: 0 }])).toBe(false);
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
