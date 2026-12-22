import { describe, expect, it } from 'vitest';
import { defaultFile, defaultSave, LEGACY_SAVE_KEY, loadSave, normalize, SAVE_KEY, validateFile, validateSave, writeSave } from '../../src/state/save';
import { GameState } from '../../src/state/gameState';
import { chapterUnlocked } from '../../src/game/chapters';
import type { SaveFile } from '../../src/state/types';

const fileOf = (d: ReturnType<typeof defaultSave>): SaveFile => ({ v: 2, current: d.chapter, slots: { [d.chapter]: d }, savedAt: 0 });

class MemStorage implements Storage {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  clear() {
    this.m.clear();
  }
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
}

describe('save data', () => {
  it('round-trips through storage', () => {
    const st = new MemStorage();
    const d = defaultSave();
    d.flags['fuse.taken'] = true;
    d.inventory = ['sicherung'];
    d.player = { x: 100, y: 40, facing: 'SW' };
    d.puzzles.energiepfad.rot = [1, 2, 2, 0, 0, 0, 1, 0, 3];
    expect(writeSave(fileOf(d), st)).toBe(true);
    const r = loadSave(st);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const s0 = r.file.slots[0]!;
      expect(s0.player).toEqual({ x: 100, y: 40, facing: 'SW' });
      expect(s0.inventory).toEqual(['sicherung']);
      expect(s0.puzzles.energiepfad.rot).toEqual([1, 2, 2, 0, 0, 0, 1, 0, 3]);
    }
  });

  it('reports missing, corrupt and incompatible saves without throwing', () => {
    const st = new MemStorage();
    expect(loadSave(st)).toEqual({ ok: false, reason: 'missing' });
    st.setItem(SAVE_KEY, '{not json');
    expect(loadSave(st)).toEqual({ ok: false, reason: 'corrupt' });
    st.setItem(SAVE_KEY, JSON.stringify({ v: 99 }));
    expect(loadSave(st)).toEqual({ ok: false, reason: 'incompatible' });
    st.setItem(SAVE_KEY, JSON.stringify({ v: 2, current: 0, slots: { 0: { v: 1, room: 'mars' } } }));
    expect(loadSave(st)).toEqual({ ok: false, reason: 'corrupt' });
    expect(loadSave(null)).toEqual({ ok: false, reason: 'missing' });
    // Legacy saves are judged the same way.
    const legacy = new MemStorage();
    legacy.setItem(LEGACY_SAVE_KEY, JSON.stringify({ v: 1, room: 'mars' }));
    expect(loadSave(legacy)).toEqual({ ok: false, reason: 'corrupt' });
  });

  it('cleans unknown items, bad flags and invalid puzzle data', () => {
    const raw = { ...defaultSave(), inventory: ['sicherung', 'sicherung', 'laser'], flags: { a: true, b: 'yes' } } as Record<string, unknown>;
    raw.puzzles = { energiepfad: { rot: [9, 9], solved: 'no', hints: 7, moves: -3 } };
    const d = validateSave(raw)!;
    expect(d.inventory).toEqual(['sicherung']); // de-duplicated, unknown item removed
    expect(d.flags.a).toBe(true);
    expect(d.flags.b).toBeUndefined();
    // Carrying the fuse implies it was taken from the shelf (no duplication).
    expect(d.flags['fuse.taken']).toBe(true);
    expect(d.puzzles.energiepfad.rot).toEqual(defaultSave().puzzles.energiepfad.rot);
    expect(d.puzzles.energiepfad.hints).toBe(3);
    expect(d.puzzles.energiepfad.moves).toBe(0);
  });

  it('a solved panel always means an open door (no inconsistent world)', () => {
    const d = defaultSave();
    d.puzzles.energiepfad.solved = true;
    d.doors.schleuse01 = 'POWERED'; // e.g. saved mid power-up sequence
    const n = normalize(d);
    expect(n.doors.schleuse01).toBe('OPEN');
    expect(n.flags['fuse.inserted']).toBe(true);
  });

  it('never strands the player beyond a closed door', () => {
    const d = defaultSave();
    d.room = 'schleuse';
    const n = normalize(d);
    expect(n.room).toBe('wartungszelle');
  });

  it('keeps carried items consistent with flags', () => {
    const d = defaultSave();
    d.flags['fuse.taken'] = true;
    expect(normalize(d).inventory).toContain('sicherung');
    d.flags['fuse.inserted'] = true;
    expect(normalize(d).inventory).not.toContain('sicherung');
    const e = defaultSave();
    e.flags['crank.used'] = true;
    const ne = normalize(e);
    expect(ne.doors.schott02).toBe('OPEN');
    expect(ne.inventory).not.toContain('kurbel');
  });
});

/** A chapter-0 save exactly as the released game wrote it (v1, before chapters). */
function legacySave(mut: (d: Record<string, unknown>) => void = () => undefined): string {
  const d: Record<string, unknown> = {
    v: 1,
    room: 'schleuse',
    player: { x: 210, y: 30, facing: 'E' },
    inventory: [],
    flags: { 'intro.done': true, 'fuse.taken': true, 'fuse.inserted': true, 'crank.taken': true, 'crank.used': true, 'locker.open': true, 'signal.received': true },
    doors: { schleuse01: 'OPEN', schott02: 'OPEN', schleuse02: 'LOCKED' },
    puzzles: { energiepfad: { rot: [0, 0, 0, 0, 0, 0, 0, 0, 0], solved: true, hints: 1, moves: 17 } },
    seen: ['t01', 'locker'],
    playTime: 1312.5,
    chapterComplete: true,
    savedAt: 1765000000000,
  };
  mut(d);
  return JSON.stringify(d);
}

describe('save file v2 and migration', () => {
  it('migrates a completed v1 save into slot 0 and keeps the original untouched', () => {
    const st = new MemStorage();
    const original = legacySave();
    st.setItem(LEGACY_SAVE_KEY, original);
    const r = loadSave(st);
    expect(r.ok && r.migrated).toBe(true);
    if (!r.ok) return;
    const s0 = r.file.slots[0]!;
    expect(s0.chapterComplete).toBe(true);
    expect(s0.playTime).toBeCloseTo(1312.5);
    expect(s0.hintsUsed).toBe(1);
    expect(r.file.slots[1]).toBeUndefined();
    expect(st.getItem(LEGACY_SAVE_KEY)).toBe(original);
    expect(st.getItem(SAVE_KEY)).not.toBeNull();
  });

  it('migration is idempotent: a second load reads v2 and changes nothing', () => {
    const st = new MemStorage();
    st.setItem(LEGACY_SAVE_KEY, legacySave());
    const a = loadSave(st);
    const written = st.getItem(SAVE_KEY);
    const b = loadSave(st);
    expect(b.ok && !b.migrated).toBe(true);
    expect(st.getItem(SAVE_KEY)).toBe(written);
    if (a.ok && b.ok) expect(b.file.slots[0]).toEqual(a.file.slots[0]);
  });

  it('migrates a mid-prologue v1 save as a chapter-0 game in progress', () => {
    const st = new MemStorage();
    st.setItem(
      LEGACY_SAVE_KEY,
      legacySave((d) => {
        d.room = 'wartungszelle';
        d.flags = { 'intro.done': true, 'fuse.taken': true };
        d.doors = { schleuse01: 'LOCKED', schott02: 'LOCKED', schleuse02: 'LOCKED' };
        d.inventory = ['sicherung'];
        d.puzzles = { energiepfad: { rot: [1, 2, 2, 0, 0, 0, 1, 0, 3], solved: false, hints: 0, moves: 3 } };
        d.chapterComplete = false;
      }),
    );
    const r = loadSave(st);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const s0 = r.file.slots[0]!;
    expect(s0.chapterComplete).toBe(false);
    expect(s0.room).toBe('wartungszelle');
    expect(s0.inventory).toEqual(['sicherung']);
    expect(s0.puzzles.energiepfad.rot).toEqual([1, 2, 2, 0, 0, 0, 1, 0, 3]);
    expect(r.file.current).toBe(0);
  });

  it('a v2 file wins over a leftover v1 save', () => {
    const st = new MemStorage();
    st.setItem(LEGACY_SAVE_KEY, legacySave());
    const f = defaultFile();
    f.slots[0]!.flags['fuse.taken'] = true;
    writeSave(f, st);
    const r = loadSave(st);
    expect(r.ok && !r.migrated).toBe(true);
    if (r.ok) expect(r.file.slots[0]!.chapterComplete).toBe(false);
  });

  it('chapter slots are independent: replaying chapter 0 keeps chapter 1', () => {
    const g = new GameState();
    const one = defaultSave(1);
    one.k1.doppel.solved = true;
    g.reset(one);
    expect(g.chapter).toBe(1);
    g.useChapter(0, true);
    expect(g.chapter).toBe(0);
    expect(g.slot(1)!.k1.doppel.solved).toBe(true);
    g.useChapter(1);
    expect(g.k1.doppel.solved).toBe(true);
  });

  it('chapter 1 starts on the walkway with the prologue already done', () => {
    const d = defaultSave(1);
    expect(d.chapter).toBe(1);
    expect(d.room).toBe('schleuse');
    expect(d.doors.schleuse01).toBe('OPEN');
    expect(d.doors.schott02).toBe('OPEN');
    expect(d.doors.schleuse02).toBe('LOCKED');
    expect(d.puzzles.energiepfad.solved).toBe(true);
  });

  it('never puts a chapter-1 player beyond Schleuse 0-2 while it is shut', () => {
    const d = defaultSave(1);
    d.room = 'musterhalle';
    expect(normalize(d).room).toBe('schleuse');
    const e = defaultSave(1);
    e.room = 'musterhalle';
    e.flags['k1.door.opened'] = true;
    expect(normalize(e).room).toBe('musterhalle');
    expect(normalize(e).doors.schleuse02).toBe('OPEN');
  });

  it('rejects broken chapter-1 puzzle data instead of trusting it', () => {
    const raw = JSON.parse(JSON.stringify(fileOf(defaultSave(1)))) as Record<string, any>;
    const k = raw.slots[1].k1;
    k.sperr = { h: [99, 99], d: [1, 1], docked: false, help: 9, moves: -2 };
    k.bench = { slots: [1, 1, 1, 1, 1, 1], fair: true, rehearsals: 2, plate: 'Hacked', help: 1 };
    k.hint = { target: 2, r: 3, v: 4, sent: true };
    k.live = { target: 5, done: true };
    k.reihe = { opening: 'R', trayL: 'L', trayR: 'L', solved: true, help: 0 };
    const f = validateFile(raw)!;
    const k1 = f.slots[1]!.k1;
    expect(k1.sperr.h).toEqual([1, 2]);
    expect(k1.sperr.help).toBe(3);
    expect(k1.sperr.moves).toBe(0);
    expect(k1.bench.slots).toEqual([0, 0, 0, 0, 0, 0]);
    expect(k1.bench.fair).toBe(false);
    expect(k1.bench.plate).toBeNull();
    // No fair build, no hint and no live test.
    expect(k1.hint.sent).toBe(false);
    expect(k1.live.done).toBe(false);
    expect(f.slots[0]!.chapterComplete).toBe(true);
  });
});

describe('the slot of Kapitel 2', () => {
  /** As the released game writes it after two chapters: no slot 2, and no `k2` anywhere. */
  const released = (): string => {
    const slot = (ch: 0 | 1): Record<string, unknown> => {
      const d = defaultSave(ch) as unknown as Record<string, unknown>;
      delete d.k2;
      return { ...d, chapterComplete: true, playTime: 1234 };
    };
    return JSON.stringify({ v: 2, current: 1, slots: { 0: slot(0), 1: slot(1) }, savedAt: 1 });
  };
  const roundTrip = (d: ReturnType<typeof defaultSave>) => {
    const st = new MemStorage();
    writeSave(fileOf(d), st);
    const r = loadSave(st);
    if (!r.ok) throw new Error(r.reason);
    return r.file.slots[2]!;
  };

  it('a save from the released game keeps its two chapters and unlocks the third', () => {
    const st = new MemStorage();
    st.setItem(SAVE_KEY, released());
    const r = loadSave(st);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.file.slots[0]!.chapterComplete).toBe(true);
    expect(r.file.slots[1]!.chapterComplete).toBe(true);
    expect(r.file.slots[1]!.playTime).toBe(1234);
    expect(r.file.slots[2]).toBeUndefined();
    expect(r.file.current).toBe(1);
    expect(chapterUnlocked(r.file, 2)).toBe(true);
    const half = JSON.parse(released());
    half.slots[1].chapterComplete = false;
    expect(chapterUnlocked(validateFile(half)!, 2)).toBe(false);
  });

  it('starts at the lift with everything still to do', () => {
    const d = defaultSave(2);
    expect(d.room).toBe('werkstatt');
    expect(d.inventory).toEqual([]);
    expect(d.k2.platte).toEqual({ round: 0, jumps: [], solved: false, help: 0 });
    expect(d.k2.maengel).toEqual([]);
  });

  it('every board comes back exactly as it was left', () => {
    const d = defaultSave(2);
    d.room = 'lichthof';
    d.k2.platte.solved = true;
    d.k2.gleich = { round: 1, steps: ['right', 'down'], solved: false, help: 2 };
    d.k2.fach = { round: 1, picks: [8], solved: false, help: 1, tries: 4 };
    d.k2.leuchter = { round: 1, hang: [3, -1, 6, -1, -1, 2, -1], solved: false, help: 0 };
    d.k2.schloss = { round: 1, pins: Array(16).fill(0).map((_, i) => (i === 5 ? 3 : 0)), notes: Array(16).fill(0).map((_, i) => (i === 2 ? 0b1010 : 0)), solved: false, help: 0 };
    d.k2.maengel = ['kalender', 'uhr'];
    d.k2.log = { entry: 2, trade: 'tannenzapfen' };
    const back = roundTrip(d);
    expect(back.room).toBe('lichthof');
    for (const id of ['gleich', 'fach', 'leuchter', 'schloss', 'maengel', 'log'] as const) expect(back.k2[id], id).toEqual(d.k2[id]);
  });

  it('what is in the bag follows from the puzzles', () => {
    const d = defaultSave(2);
    d.k2.platte.solved = true;
    d.k2.gleich.solved = true;
    expect(normalize(d).inventory).toEqual(['siegel']);
    d.k2.fach.solved = true;
    expect(normalize(d).inventory).toEqual(['siegel', 'linsen']);
    d.flags['k2.linsen.drin'] = true;
    d.k2.abdruck.solved = true;
    expect(normalize(d).inventory).toEqual(['rohling']);
    // Nothing from the other chapters finds its way in here.
    d.inventory.push('kurbel');
    expect(normalize(d).inventory).toEqual(['rohling']);
  });

  it('nobody is anywhere they could not have got to', () => {
    const d = defaultSave(2);
    d.room = 'fundbuero';
    expect(normalize(d).room).toBe('werkstatt');
    const e = defaultSave(2);
    e.room = 'dach';
    e.k2.platte.solved = true;
    expect(normalize(e).room).toBe('lichthof');
    e.room = 'dach';
    e.k2.buehne.solved = true;
    expect(normalize(e).room).toBe('dach');
  });

  it('a later puzzle is never solved without the earlier ones', () => {
    const raw = JSON.parse(JSON.stringify(defaultSave(2)));
    raw.k2.buehne.solved = true;
    const k = validateSave(raw, 2)!.k2;
    for (const id of ['platte', 'gleich', 'fach', 'leuchter', 'schloss', 'buehne'] as const) expect(k[id].solved, id).toBe(true);
    expect(k.abdruck.solved).toBe(false);
  });

  it('broken boards are replaced instead of trusted', () => {
    const raw = JSON.parse(JSON.stringify(defaultSave(2)));
    raw.k2 = {
      platte: { round: 99, jumps: [[0, 1]], solved: 'yes', help: -4 },
      gleich: { round: 1, steps: ['fly'], help: 9 },
      fach: { round: 1, picks: [8, 8, 77, 12, 3], tries: 'many' },
      leuchter: { round: 1, hang: [0, 0, 0], help: 1 },
      schloss: { round: 0, pins: [9], notes: 'x' },
      buehne: { round: 1, trips: [['zottl', 'gun']] },
      abdruck: { round: 'zwei', wrong: -1 },
      maengel: ['uhr', 'uhr', 'dampf'],
      hebel: 'vielleicht',
      log: { entry: 17, trade: 'gold' },
    };
    const k = validateSave(raw, 2)!.k2;
    expect(k.platte).toEqual({ round: 2, jumps: [], solved: false, help: 0 });
    expect(k.gleich).toEqual({ round: 1, steps: [], solved: false, help: 3 });
    expect(k.fach.picks).toEqual([8, 12]);
    expect(k.fach.tries).toBe(0);
    expect(k.leuchter.hang).toEqual(Array(7).fill(-1));
    expect(k.schloss.pins).toEqual(Array(9).fill(0));
    expect(k.buehne.trips).toEqual([]);
    expect(k.abdruck.round).toBe(0);
    expect(k.maengel).toEqual(['uhr']);
    expect(k.hebel).toBeNull();
    expect(k.log).toEqual({ entry: null, trade: null });
  });

  it('replaying an earlier chapter keeps Kapitel 2 where it is', () => {
    const g = new GameState();
    const two = defaultSave(2);
    two.k2.platte.solved = true;
    two.k2.gleich.solved = true;
    g.reset(two);
    g.useChapter(1, true);
    expect(g.chapter).toBe(1);
    g.useChapter(2);
    expect(g.k2.gleich.solved).toBe(true);
  });
});

describe('the slot of Kapitel 3', () => {
  /** As the released game writes it after three chapters: no slot 3, and no `k3` anywhere. */
  const released = (): string => {
    const slot = (ch: 0 | 1 | 2): Record<string, unknown> => {
      const d = defaultSave(ch) as unknown as Record<string, unknown>;
      delete d.k3;
      return { ...d, chapterComplete: true, playTime: 1234 };
    };
    return JSON.stringify({ v: 2, current: 2, slots: { 0: slot(0), 1: slot(1), 2: slot(2) }, savedAt: 1 });
  };
  const roundTrip = (d: ReturnType<typeof defaultSave>) => {
    const st = new MemStorage();
    writeSave(fileOf(d), st);
    const r = loadSave(st);
    if (!r.ok) throw new Error(r.reason);
    return r.file.slots[3]!;
  };

  it('a save from the released game keeps its three chapters and unlocks the fourth', () => {
    const st = new MemStorage();
    st.setItem(SAVE_KEY, released());
    const r = loadSave(st);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    for (const ch of [0, 1, 2] as const) expect(r.file.slots[ch]!.playTime, `${ch}`).toBe(1234);
    expect(r.file.slots[3]).toBeUndefined();
    expect(chapterUnlocked(r.file, 3)).toBe(true);
    const half = JSON.parse(released());
    half.slots[2].chapterComplete = false;
    expect(chapterUnlocked(validateFile(half)!, 3)).toBe(false);
  });

  it('starts in front of the door with everything still to do', () => {
    const d = defaultSave(3);
    expect(d.room).toBe('fluegelc');
    expect(d.inventory).toEqual([]);
    expect(d.k3.kontrast).toEqual({ round: 0, acts: [], solved: false, help: 0 });
    expect(d.k3.eier).toEqual([]);
    expect(d.k3.gabe).toBeNull();
  });

  it('every board comes back exactly as it was left', () => {
    const d = defaultSave(3);
    d.k3.kontrast.solved = true;
    d.k3.gruft = { round: 1, fights: [[0, 1], [2, 0]], solved: true, help: 2 };
    d.k3.spring = { round: 1, setup: [null, 'feder', null, null, 'schild', null, null], solved: false, help: 1, runs: 7 };
    d.k3.verben = { round: 1, moves: [['oeffne', 'kiste'], ['nimm', 'laterne']], solved: false, help: 0 };
    d.k3.dunkel = { solved: true, visits: 3 };
    d.k3.eier = ['flur', 'gruft'];
    d.k3.gabe = 'zwieback';
    d.flags['k3.zwei'] = true;
    d.room = 'kulisse';
    const back = roundTrip(d);
    expect(back.room).toBe('kulisse');
    for (const id of ['gruft', 'spring', 'verben', 'dunkel', 'eier', 'gabe'] as const) expect(back.k3[id], id).toEqual(d.k3[id]);
    expect(back.k3.kontrast.solved).toBe(true);
  });

  it('the last boards come back too', () => {
    const d = defaultSave(3);
    for (const id of ['kontrast', 'gruft', 'spring', 'verben', 'mikro'] as const) d.k3[id].solved = true;
    d.k3.passwort = { round: 1, entry: [3, null, 0, null], solved: true, help: 0, tries: 2 };
    d.k3.zuzweit = { round: 0, gos: ['l', 'w'], solved: false, help: 1 };
    const back = roundTrip(d);
    expect(back.k3.passwort).toEqual(d.k3.passwort);
    expect(back.k3.zuzweit).toEqual(d.k3.zuzweit);
  });

  it('the tokens are in the bag until they are in the cabinet', () => {
    const d = defaultSave(3);
    d.k3.kontrast.solved = true;
    expect(normalize(d).inventory).toEqual(['marken']);
    d.inventory.push('siegel');
    expect(normalize(d).inventory).toEqual(['marken']);
    d.flags['k3.tuch'] = true;
    expect(normalize(d).inventory).toEqual([]);
  });

  it('nobody is anywhere they could not have got to', () => {
    const d = defaultSave(3);
    d.room = 'mikro';
    expect(normalize(d).room).toBe('fluegelc');
    d.k3.kontrast.solved = true;
    d.room = 'spielhalle';
    expect(normalize(d).room).toBe('archiv');
    d.k3.gruft.solved = true;
    d.flags['k3.zwei'] = true;
    d.room = 'spielhalle';
    expect(normalize(d).room).toBe('spielhalle');
    d.room = 'dach';
    expect(normalize(d).room).toBe('archiv');
  });

  it('a later puzzle is never solved without the earlier ones', () => {
    const raw = JSON.parse(JSON.stringify(defaultSave(3)));
    raw.k3.zuzweit.solved = true;
    const d = validateSave(raw, 3)!;
    for (const id of ['kontrast', 'gruft', 'spring', 'verben', 'mikro', 'passwort', 'zuzweit'] as const) expect(d.k3[id].solved, id).toBe(true);
    expect(d.k3.dunkel.solved).toBe(false);
    for (const f of ['k3.da', 'k3.tuer', 'k3.zwei', 'k3.vier', 'k3.tuch']) expect(d.flags[f], f).toBe(true);
  });

  it('broken boards are replaced instead of trusted', () => {
    const raw = JSON.parse(JSON.stringify(defaultSave(3)));
    raw.k3 = {
      kontrast: { round: 7, acts: ['x'], solved: 'ja', help: -1 },
      gruft: { round: 1, fights: [[5, 1]], help: 12 },
      spring: { round: 0, setup: ['feder', 'feder', 'feder'], runs: -3 },
      verben: { round: 1, moves: [['rede', 'faehrmann']] },
      mikro: { round: 1, game: 400, wrong: 'oft' },
      passwort: { round: 0, entry: [9, 9, 9], tries: null },
      zuzweit: { round: 'a', gos: 'uuuu' },
      dunkel: 'an',
      eier: ['gruft', 'gruft', 'osterhase'],
      gabe: 'gold',
    };
    const k = validateSave(raw, 3)!.k3;
    expect(k.kontrast).toEqual({ round: 2, acts: [], solved: false, help: 0 });
    expect(k.gruft).toEqual({ round: 1, fights: [], solved: false, help: 3 });
    expect(k.spring.setup.every((p) => p === null)).toBe(true);
    expect(k.spring.runs).toBe(0);
    expect(k.verben.moves).toEqual([]);
    expect(k.mikro).toEqual({ round: 1, game: 6, solved: false, help: 0, wrong: 0 });
    expect(k.passwort.entry).toEqual([null, null, null]);
    expect(k.zuzweit.gos).toEqual([]);
    expect(k.dunkel).toEqual({ solved: false, visits: 0 });
    expect(k.eier).toEqual(['gruft']);
    expect(k.gabe).toBeNull();
  });

  it('replaying an earlier chapter keeps Kapitel 3 where it is', () => {
    const g = new GameState();
    const three = defaultSave(3);
    three.k3.kontrast.solved = true;
    g.reset(three);
    g.useChapter(2, true);
    expect(g.chapter).toBe(2);
    g.useChapter(3);
    expect(g.k3.kontrast.solved).toBe(true);
  });
});
