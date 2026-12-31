import { describe, expect, it } from 'vitest';
import { defaultFile, defaultSave, LEGACY_SAVE_KEY, loadSave, normalize, SAVE_KEY, validateFile, validateSave, writeSave } from '../../src/state/save';
import { GameState } from '../../src/state/gameState';
import { chapterUnlocked } from '../../src/game/chapters';
import { goalFor } from '../../src/game/goal';
import * as K0 from '../../src/game/k0/story';
import { LEINEN } from '../../src/game/puzzles/k4/leine';
import { anfang as bodenAnfang, BOEDEN, rutschen } from '../../src/game/puzzles/k4/bremsweg';
import { RAEUME } from '../../src/game/puzzles/k4/standpunkt';
import { REIHEN } from '../../src/game/puzzles/k4/versteck';
import { STOECKE } from '../../src/game/puzzles/k4/zollstock';
import { anfang as hangAnfang, WAENDE } from '../../src/game/puzzles/k4/zweiseiten';
import { ECHTE, NEBENBEI } from '../../src/state/k0';
import { atK0, k0Step } from './k0steps';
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
    d.k0.kaffee = { round: 1, on: [4, 2], solved: false, help: 1 };
    expect(writeSave(fileOf(d), st)).toBe(true);
    const r = loadSave(st);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const s0 = r.file.slots[0]!;
      expect(s0.player).toEqual({ x: 100, y: 40, facing: 'SW' });
      expect(s0.inventory).toEqual(['sicherung']);
      expect(s0.k0.kaffee).toEqual({ round: 1, on: [4, 2], solved: false, help: 1 });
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
    raw.k0 = { welle: { round: 9, seats: [{ turn: 77 }], solved: 'no', help: 7 }, kaffee: 'an', erledigt: ['wels', 'wels', 'keks'], eintrag: 12 };
    const d = validateSave(raw)!;
    expect(d.inventory).toEqual(['sicherung']); // de-duplicated, unknown item removed
    expect(d.flags.a).toBe(true);
    expect(d.flags.b).toBeUndefined();
    // Carrying the fuse implies it was taken from the shelf (no duplication).
    expect(d.flags['fuse.taken']).toBe(true);
    expect(d.k0.welle.round).toBe(1);
    expect(d.k0.welle.seats).toHaveLength(3);
    expect(d.k0.welle.solved).toBe(false);
    expect(d.k0.welle.help).toBe(3);
    expect(d.k0.kaffee).toEqual(defaultSave().k0.kaffee);
    expect(d.k0.erledigt).toEqual(['wels']);
    expect(d.k0.eintrag).toBeNull();
  });

  it('a solved panel always means an open door (no inconsistent world)', () => {
    const d = defaultSave();
    d.k0.kaffee.solved = true;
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
    // The board of pipes is gone, but the fuse does not have to be fetched again.
    expect(s0.flags['fuse.taken']).toBe(true);
    expect(s0.k0.kaffee).toEqual({ round: 0, on: [], solved: false, help: 0 });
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

  it('playing a finished chapter again keeps the next one open, and an unfinished one opens nothing', () => {
    for (const ch of [0, 1, 2, 3] as const) {
      const g = new GameState();
      const d = defaultSave(ch);
      g.reset(d);
      g.useChapter(ch, true);
      expect(chapterUnlocked(g.file, (ch + 1) as 1 | 2 | 3 | 4), `Kapitel ${ch} was never finished`).toBe(false);
      g.data.chapterComplete = true;
      g.useChapter(ch, true);
      expect(g.data.chapterComplete).toBe(false);
      // Also after closing the game: the next chapter is there, and has not been started.
      const back = validateFile(JSON.parse(JSON.stringify(g.file)))!;
      expect(back.current).toBe(ch);
      expect(chapterUnlocked(back, (ch + 1) as 1 | 2 | 3 | 4)).toBe(true);
      expect(back.slots[(ch + 1) as 1 | 2 | 3 | 4]).toMatchObject({ playTime: 0, chapterComplete: false });
      expect(back.slots[ch]!.chapterComplete).toBe(false);
    }
    // There is nothing after the last one yet.
    const g = new GameState();
    g.reset(defaultSave(4));
    g.data.chapterComplete = true;
    g.useChapter(4, true);
    expect(Object.keys(g.file.slots)).toEqual(['0', '4']);
  });

  it('chapter 1 starts on the walkway with the prologue already done', () => {
    const d = defaultSave(1);
    expect(d.chapter).toBe(1);
    expect(d.room).toBe('schleuse');
    expect(d.doors.schleuse01).toBe('OPEN');
    expect(d.doors.schott02).toBe('OPEN');
    expect(d.doors.schleuse02).toBe('LOCKED');
    expect(d.k0.kaffee.solved).toBe(true);
    expect(d.inventory).toEqual([]);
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

describe('the slot of Kapitel 0 after its revision', () => {
  type Slot = Record<string, unknown> & { flags: Record<string, boolean> };
  const FRESH = { schleuse01: 'LOCKED', schott02: 'LOCKED', schleuse02: 'LOCKED' };
  /** Kapitel 0 as the released game writes it: a board of pipes, and nothing about a Laufzettel. */
  const released = (room: string, flags: string[], inventory: string[], pipes: boolean, doors: Record<string, string> = FRESH, done = false): Slot => ({
    v: 1,
    chapter: 0,
    room,
    player: { x: 150, y: 24, facing: 'S' },
    inventory,
    flags: Object.fromEntries(['intro.done', ...flags].map((f) => [f, true])),
    doors,
    puzzles: { energiepfad: { rot: [1, 2, 2, 0, 0, 0, 1, 0, 3], solved: pipes, hints: 2, moves: 9 } },
    seen: ['terminal'],
    playTime: 600,
    chapterComplete: done,
    hintsUsed: 2,
    savedAt: 1765000000000,
  });
  const OPEN1 = { ...FRESH, schleuse01: 'OPEN' };
  const OPEN2 = { ...OPEN1, schott02: 'OPEN' };
  const STAGES: Array<[string, Slot, RegExp | null]> = [
    ['just woken up', released('wartungszelle', [], [], false), /piept ein Bildschirm/],
    ['with the fuse in the bag', released('wartungszelle', ['fuse.taken'], ['sicherung'], false), /piept ein Bildschirm/],
    ['with half of the pipes connected', released('wartungszelle', ['fuse.taken', 'fuse.inserted'], [], false), /piept ein Bildschirm/],
    ['with power, still in the cell', released('wartungszelle', ['fuse.taken', 'fuse.inserted'], [], true, OPEN1), /piept ein Bildschirm/],
    ['in the gallery', released('schleuse', ['fuse.taken', 'fuse.inserted', 'schleuse.seen'], [], true, OPEN1), /Tür gleich neben der Schleuse steht offen/],
    ['with the crank in the bag', released('schleuse', ['fuse.taken', 'fuse.inserted', 'schleuse.seen', 'locker.open', 'crank.taken'], ['kurbel'], true, OPEN1), /Kurbel in den Kasten/],
    ['behind the gate', released('schleuse', ['fuse.taken', 'fuse.inserted', 'schleuse.seen', 'locker.open', 'crank.taken', 'crank.used'], [], true, OPEN2), /lies am Pult deine Akte/],
    ['closed in the middle of the signal', released('schleuse', ['fuse.taken', 'fuse.inserted', 'schleuse.seen', 'locker.open', 'crank.taken', 'crank.used', 'signal.started', 'signal.active'], [], true, OPEN2), /lies am Pult deine Akte/],
  ];
  const load = (slot: Slot): GameState => {
    const st = new MemStorage();
    st.setItem(SAVE_KEY, JSON.stringify({ v: 2, current: 0, slots: { 0: slot }, savedAt: 1 }));
    const r = loadSave(st);
    if (!r.ok) throw new Error(r.reason);
    return new GameState(r.file);
  };

  it.each(STAGES)('an old save goes on: %s', (_name, slot, goal) => {
    const g = load(slot);
    expect(g.room).toBe(slot.room);
    expect(g.data.playTime).toBe(600);
    expect(g.data.hintsUsed).toBe(2);
    // Nothing that was already done has to be done again …
    if (slot.flags['fuse.taken']) expect(K0.hatSicherung(g)).toBe(true);
    if ((slot.puzzles as { energiepfad: { solved: boolean } }).energiepfad.solved) expect(K0.strom(g)).toBe(true);
    if (slot.flags['locker.open']) expect(K0.getauscht(g) && K0.geknickt(g)).toBe(true);
    if (slot.flags['crank.used']) expect(g.door('schott02')).toBe('OPEN');
    // … and there is always something that comes next, also once the first screen has spoken.
    if (!K0.hatLaufzettel(g) && g.room === 'schleuse') g.setFlag('k0.laufzettel');
    expect(goalFor(g)).toMatch(goal!);
    g.setFlag('k0.laufzettel');
    expect(goalFor(g)).toBeTruthy();
  });

  it('a finished one stays finished, and Kapitel 1 goes on from it', () => {
    const slot = released('schleuse', ['fuse.taken', 'fuse.inserted', 'schleuse.seen', 'locker.open', 'crank.taken', 'crank.used', 'signal.started', 'signal.done'], [], true, OPEN2, true);
    const g = load(slot);
    expect(g.data.chapterComplete).toBe(true);
    expect(chapterUnlocked(g.file, 1)).toBe(true);
    expect(g.data.inventory).toEqual([]);
    for (const b of ['kaffee', 'knick', 'welle'] as const) expect(g.k0[b].solved, b).toBe(true);
    // Nobody has signed anything in that one, so there is nothing to confirm yet.
    expect(K0.eingetragen(g)).toBe(false);
    g.useChapter(1);
    expect(K0.eingetragen(g)).toBe(false);
  });

  it('every board comes back exactly as it was left', () => {
    const g = atK0(k0Step('swap'), (d) => {
      d.k0.kaffee = { round: 1, on: [4, 2, 0, 5, 3, 1], solved: true, help: 0 };
      d.k0.welle = { round: 1, seats: [{ turn: 0, flip: false }, { turn: 5, flip: true }, { turn: 2, flip: false }], solved: false, help: 2 };
      d.k0.erledigt = ['tasse', 'wels'];
      d.flags['k0.tasse'] = true;
    });
    const st = new MemStorage();
    writeSave(g.file, st);
    const r = loadSave(st);
    if (!r.ok) throw new Error(r.reason);
    expect(r.file.slots[0]!.k0).toEqual(g.k0);
    expect(r.file.slots[0]!.inventory).toEqual(['spindschluessel']);
  });

  it('half a board survives a reload, and an impossible one starts again', () => {
    const g = atK0(k0Step('fuse is in'));
    g.k0.kaffee = { round: 1, on: [4, 2], solved: false, help: 0 };
    const st = new MemStorage();
    writeSave(g.file, st);
    const text = st.getItem(SAVE_KEY)!;
    const a = validateFile(JSON.parse(text))!;
    expect(a.slots[0]!.k0.kaffee.on).toEqual([4, 2]);
    // Everything at once is not something that can have happened.
    const raw = JSON.parse(text);
    raw.slots[0].k0.kaffee.on = [0, 1, 2, 3, 4, 5];
    raw.slots[0].k0.knick = { round: 2, a: 99, b: 3, solved: false, help: 0 };
    const b = validateFile(raw)!.slots[0]!.k0;
    expect(b.kaffee.on).toEqual([]);
    expect(b.kaffee.round).toBe(1);
    expect(b.knick.a).toBeLessThan(b.knick.b);
  });

  it('what is in the bag follows from the story', () => {
    expect(atK0(k0Step('awake')).data.inventory).toEqual([]);
    expect(atK0(k0Step('fuse')).data.inventory).toEqual(['ausweis', 'sicherung']);
    expect(atK0(k0Step('fuse is in')).data.inventory).toEqual(['ausweis']);
    const cup = atK0(k0Step('power'), (d) => void (d.flags['k0.tasse'] = true));
    expect(cup.data.inventory).toEqual(['ausweis', 'tasse']);
    K0.vermerke(cup, 'tasse');
    expect(normalize(cup.data).inventory).toEqual(['ausweis']);
    expect(atK0(k0Step('swap')).data.inventory).toEqual(['spindschluessel']);
    expect(atK0(k0Step('locker')).data.inventory).toEqual([]);
    expect(atK0(k0Step('crank')).data.inventory).toEqual(['kurbel']);
    expect(atK0(k0Step('crank is in')).data.inventory).toEqual([]);
  });

  it('what was done in Kapitel 0 is known in Kapitel 1, and can still be done there', () => {
    const g = atK0(k0Step('signal'));
    K0.vermerke(g, 'wels');
    g.useChapter(1, true);
    expect(K0.eingetragen(g)).toBe(true);
    expect(g.akte.eintrag).toBe(1);
    expect(K0.erledigt(g, 'wels')).toBe(true);
    for (const id of ECHTE) K0.vermerke(g, id);
    expect(K0.alleErledigt(g)).toBe(true);
    expect(g.slot(0)!.k0.erledigt).toEqual([...ECHTE]);
    // Starting Kapitel 0 again starts everything again.
    g.useChapter(0, true);
    expect(K0.anzahlErledigt(g)).toBe(0);
    expect(K0.eingetragen(g)).toBe(false);
  });

  it('things done in passing are remembered too, but nobody counts them', () => {
    const g = atK0(k0Step('signal'));
    K0.vermerke(g, 'radio');
    g.useChapter(1, true);
    expect(K0.getan(g, 'radio')).toBe(true);
    expect(K0.getan(g, 'kalender')).toBe(false);
    K0.vermerke(g, 'kalender');
    expect(K0.getan(g, 'kalender')).toBe(true);
    expect(K0.anzahlErledigt(g)).toBe(0);
  });
});

describe('a save from ALPHA 0.6, which had five boards and seven complaints', () => {
  const solved = { round: 1, solved: true, help: 0 };
  const boards = (n: number) => ({
    regal: { ...solved, order: [1, 2, 4, 5, 7, 8, 0, 3, 6], solved: n > 0 },
    kaffee: { ...solved, on: n > 1 ? [4, 2, 0, 5, 3, 1] : [], solved: n > 1 },
    knick: { round: 2, a: 1, b: 2, solved: n > 2, help: 0 },
    kiste: { ...solved, acts: [], solved: n > 3 },
    welle: { ...solved, seats: [], solved: n > 4 },
    erledigt: [] as string[],
    eintrag: null as number | null,
  });
  const load = (slots: Record<number, unknown>, current = 0): GameState => {
    const st = new MemStorage();
    st.setItem(SAVE_KEY, JSON.stringify({ v: 2, current, slots, savedAt: 1 }));
    const r = loadSave(st);
    if (!r.ok) throw new Error(r.reason);
    return new GameState(r.file);
  };
  const slot0 = (n: number, room: string, flags: string[], inventory: string[]) => ({
    ...(defaultSave(0) as unknown as Record<string, unknown>),
    room,
    flags: Object.fromEntries(['intro.done', 'k0.laufzettel', ...flags].map((f) => [f, true])),
    inventory,
    doors: { schleuse01: n > 1 ? 'OPEN' : 'LOCKED', schott02: n > 4 ? 'OPEN' : 'LOCKED' },
    k0: boards(n),
  });

  it.each<[string, unknown, number, RegExp, string[]]>([
    ['the shelf is tidy, the fuse still in its tin', slot0(1, 'wartungszelle', ['k0.regal'], ['ausweis']), 0, /Regal R-2/, ['ausweis']],
    ['the fuse is in the bag', slot0(1, 'wartungszelle', ['k0.regal', 'fuse.taken'], ['ausweis', 'sicherung']), 0, /Verteiler V-2/, ['ausweis', 'sicherung']],
    ['power', slot0(2, 'pausenraum', ['k0.regal', 'fuse.taken', 'fuse.inserted', 'k0.raum'], ['ausweis']), 1, /Lies die Beschwerden/, ['ausweis']],
    ['praise', slot0(3, 'pausenraum', ['k0.regal', 'fuse.taken', 'fuse.inserted', 'k0.raum', 'k0.wand', 'k0.kiste'], ['ausweis']), 2, /Tausch in der Kiste/, ['ausweis']],
    ['the key from the box', slot0(4, 'schleuse', ['k0.regal', 'fuse.taken', 'fuse.inserted', 'k0.raum', 'k0.wand', 'k0.kiste'], ['spindschluessel']), 2, /Spind auf/, ['spindschluessel']],
    ['the gate', slot0(5, 'schleuse', ['k0.regal', 'fuse.taken', 'fuse.inserted', 'k0.raum', 'k0.kiste', 'locker.open', 'crank.taken', 'crank.in', 'crank.used'], []), 3, /deine Akte/, []],
  ])('goes on: %s', (_name, slot, stamps, goal, bag) => {
    const g = load({ 0: slot });
    expect(g.room).toBe((slot as { room: string }).room);
    expect(K0.stempel(g)).toEqual(K0.STEMPEL.slice(0, stamps));
    expect(goalFor(g)).toMatch(goal);
    expect(g.data.inventory).toEqual(bag);
    expect(Object.keys(g.k0).sort()).toEqual(['eintrag', 'erledigt', 'kaffee', 'knick', 'welle']);
  });

  it('what was put right stays right, whether it still counts as a complaint or not', () => {
    const old = slot0(3, 'pausenraum', ['k0.regal', 'fuse.taken', 'fuse.inserted', 'k0.raum'], ['ausweis']);
    old.k0.erledigt = ['tasse', 'lampe', 'kalender', 'haken', 'wels'];
    const g = load({ 0: old });
    expect(g.k0.erledigt).toEqual([...ECHTE]);
    expect(K0.fotoDa(g)).toBe(true);
    expect(NEBENBEI.filter((id) => K0.getan(g, id))).toEqual(['kalender', 'haken']);
    // Played on into Kapitel 1, with a slot of its own.
    const one = { ...(defaultSave(1) as unknown as Record<string, unknown>), k0: { ...boards(5), erledigt: ['radio'] } };
    const later = load({ 0: { ...old, chapterComplete: true }, 1: one }, 1);
    expect(later.data.chapter).toBe(1);
    expect(NEBENBEI.filter((id) => K0.getan(later, id))).toEqual(['kalender', 'radio', 'haken']);
    expect(K0.getauscht(later)).toBe(true);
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

describe('the middle of a scene', () => {
  it('may already show something that the save does not know yet', () => {
    const g = new GameState();
    g.reset(defaultSave(4));
    g.preview('k4.sektor');
    expect(g.flag('k4.sektor')).toBe(true);
    expect(g.data.flags['k4.sektor']).toBeUndefined();
    // Closed in the middle: the scene is told again from its beginning.
    const later = new GameState(JSON.parse(JSON.stringify(g.file)));
    expect(later.flag('k4.sektor')).toBe(false);
    // Told to its end: now it is over for good.
    g.setFlag('k4.sektor');
    g.endPreviews();
    expect(g.flag('k4.sektor')).toBe(true);
    expect(g.data.flags['k4.sektor']).toBe(true);
    g.preview('k4.leiter');
    g.endPreviews();
    expect(g.flag('k4.leiter')).toBe(false);
  });
});

describe('the slot of Kapitel 4', () => {
  /** As the released game writes it after four chapters: no slot 4, and no `k4` anywhere. */
  const released = (): string => {
    const slot = (ch: 0 | 1 | 2 | 3): Record<string, unknown> => {
      const d = defaultSave(ch) as unknown as Record<string, unknown>;
      delete d.k4;
      return { ...d, chapterComplete: true, playTime: 1234 };
    };
    return JSON.stringify({ v: 2, current: 3, slots: { 0: slot(0), 1: slot(1), 2: slot(2), 3: slot(3) }, savedAt: 1 });
  };
  const roundTrip = (d: ReturnType<typeof defaultSave>) => {
    const st = new MemStorage();
    writeSave(fileOf(d), st);
    const r = loadSave(st);
    if (!r.ok) throw new Error(r.reason);
    return r.file.slots[4]!;
  };

  it('a save from the released game keeps its four chapters and unlocks the fifth', () => {
    const st = new MemStorage();
    st.setItem(SAVE_KEY, released());
    const r = loadSave(st);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    for (const ch of [0, 1, 2, 3] as const) expect(r.file.slots[ch]!.playTime, `${ch}`).toBe(1234);
    expect(r.file.slots[4]).toBeUndefined();
    expect(chapterUnlocked(r.file, 4)).toBe(true);
    const half = JSON.parse(released());
    half.slots[3].chapterComplete = false;
    expect(chapterUnlocked(validateFile(half)!, 4)).toBe(false);
  });

  it('starts in the foyer with everything still to do and nothing in the bag', () => {
    const d = defaultSave(4);
    expect(d.room).toBe('foyer');
    expect(d.inventory).toEqual([]);
    expect(d.k4.versteck).toMatchObject({ round: 0, solved: false, help: 0 });
    expect(d.k4.rueckseiten).toEqual([]);
    expect(d.k4.fuerWen).toBeNull();
  });

  it('every board comes back exactly as it was left', () => {
    const d = defaultSave(4);
    d.k4.versteck = { round: 1, plaetze: [...REIHEN[1].wer], solved: true, help: 1 };
    d.k4.stichprobe = { round: 1, wahl: [0, 3], solved: true, help: 0 };
    d.k4.zollstock = { round: 1, falten: STOECKE[1].start.map((f) => !f), solved: true, help: 2 };
    d.k4.standpunkt = { round: 1, schnuere: [{ a: RAEUME[1].dinge[0].id, b: RAEUME[1].dinge[1].id }], ort: { x: 1, y: 1 }, solved: false, help: 0 };
    d.k4.zwei = { round: 1, hang: hangAnfang(WAENDE[1]).reverse(), solved: false, help: 3 };
    d.k4.rueckseiten = ['palme', 'uhr'];
    d.flags['k4.zwei'] = true;
    d.room = 'sektor';
    const back = roundTrip(d);
    expect(back.room).toBe('sektor');
    for (const id of ['versteck', 'stichprobe', 'zollstock', 'standpunkt', 'zwei', 'rueckseiten'] as const) expect(back.k4[id], id).toEqual(d.k4[id]);
  });

  it('the last boards come back too', () => {
    const d = defaultSave(4);
    for (const id of ['versteck', 'stichprobe', 'zollstock', 'standpunkt', 'zwei', 'bremsweg'] as const) d.k4[id].solved = true;
    d.k4.kreuz = { schnuere: [], ort: { x: 2, y: 5 }, solved: true, help: 1 };
    d.k4.leine = { round: 1, klammern: LEINEN[1].abzuege.map((a, i) => (i < 3 ? a.id : null)), solved: false, help: 0 };
    d.k4.girlande = { round: 1, solved: false, help: 2 };
    d.k4.fuerWen = 'naechste';
    const back = roundTrip(d);
    for (const id of ['kreuz', 'leine', 'girlande', 'fuerWen'] as const) expect(back.k4[id], id).toEqual(d.k4[id]);
    // Half way across the wet floor as well: who stands where, and after how many pushes.
    const half = defaultSave(4);
    const unterwegs = rutschen(BOEDEN[1], bodenAnfang(BOEDEN[1]), 0, 'L').stand;
    half.k4.bremsweg = { round: 1, stand: unterwegs, zuege: 1, solved: false, help: 0 };
    expect(unterwegs).not.toEqual(bodenAnfang(BOEDEN[1]));
    expect(roundTrip(half).k4.bremsweg).toEqual(half.k4.bremsweg);
    // This place in the story has been two other boards before. Whoever had finished one of them has finished this one.
    for (const [name, alter] of [
      ['schatten', { round: 2, griffe: [{ form: 'banane', k: 3, x: 1, y: 9 }], solved: true, help: 1 }],
      ['raster', { round: 2, plan: '.'.repeat(30), proben: [0, 5], solved: true, help: 2 }],
    ] as const) {
      const alt = JSON.parse(JSON.stringify(defaultSave(4)));
      delete alt.k4.bremsweg;
      alt.k4[name] = JSON.parse(JSON.stringify(alter));
      const neu = validateSave(alt, 4)!;
      expect(neu.k4.bremsweg, name).toEqual({ round: 0, stand: bodenAnfang(BOEDEN[0]), zuege: 0, solved: true, help: 0 });
      expect((neu.k4 as unknown as Record<string, unknown>)[name], name).toBeUndefined();
      alt.k4[name].solved = false;
      expect(validateSave(alt, 4)!.k4.bremsweg.solved, name).toBe(false);
    }
  });

  it('the mirror and the photo are in the bag from the first handshake on, and stay there', () => {
    const d = defaultSave(4);
    d.k4.versteck.solved = true;
    d.flags['k4.hinten'] = true;
    expect(normalize(d).inventory).toEqual([]);
    d.flags['k4.treffen'] = true;
    expect(normalize(d).inventory).toEqual(['spiegel', 'foto', 'plan']);
    d.inventory = ['marken'];
    for (const f of ['k4.urteil', 'k4.schluss']) d.flags[f] = true;
    expect(normalize(d).inventory).toEqual(['spiegel', 'foto', 'plan']);
  });

  it('nobody is anywhere they could not have got to', () => {
    const d = defaultSave(4);
    d.room = 'dunkelkammer';
    expect(normalize(d).room).toBe('foyer');
    d.k4.versteck.solved = true;
    d.flags['k4.hinten'] = true;
    d.room = 'schilder';
    expect(normalize(d).room).toBe('rueckgang');
    d.flags['k4.treffen'] = true;
    d.room = 'schilder';
    expect(normalize(d).room).toBe('schilder');
    for (const room of ['sektor', 'buehne', 'kammer', 'dunkelkammer', 'dach'] as const) {
      d.room = room;
      expect(normalize(d).room, room).toBe('rueckgang');
    }
    d.k4.stichprobe.solved = d.k4.zollstock.solved = d.flags['k4.zwei'] = true;
    for (const room of ['sektor', 'buehne', 'kammer'] as const) {
      d.room = room;
      expect(normalize(d).room, room).toBe(room);
    }
    d.k4.kreuz.solved = d.flags['k4.foto'] = true;
    d.room = 'dunkelkammer';
    expect(normalize(d).room).toBe('dunkelkammer');
  });

  it('a later puzzle is never solved without the earlier ones', () => {
    const raw = JSON.parse(JSON.stringify(defaultSave(4)));
    raw.k4.leine.solved = true;
    const d = validateSave(raw, 4)!;
    for (const id of ['versteck', 'stichprobe', 'zollstock', 'standpunkt', 'zwei', 'bremsweg', 'kreuz', 'leine'] as const) expect(d.k4[id].solved, id).toBe(true);
    // The garland in the foyer is only for fun.
    expect(d.k4.girlande.solved).toBe(false);
    for (const f of ['k4.intro', 'k4.hinten', 'k4.treffen', 'k4.zwei', 'k4.alle', 'k4.probe', 'k4.foto']) expect(d.flags[f], f).toBe(true);
  });

  it('broken boards are replaced instead of trusted', () => {
    const raw = JSON.parse(JSON.stringify(defaultSave(4)));
    raw.k4 = {
      versteck: { round: 9, plaetze: ['h1', 'h1', 'gast'], solved: 'ja', help: -2 },
      stichprobe: { round: 1, wahl: [0, 0, 44], help: 17 },
      zollstock: { round: 2, falten: [true, 'nein'] },
      standpunkt: { round: 1, schnuere: [{ a: 'nichts', b: 'nirgends' }], ort: { x: 99, y: -4 } },
      kreuz: 'hier',
      zwei: { round: 1, hang: [0, 0, 0] },
      bremsweg: { round: 2, stand: [0, 0, 7, 99], zuege: -3 },
      leine: { round: 1, klammern: ['a', 'a'] },
      girlande: { round: 'viele', solved: 1 },
      rueckseiten: ['palme', 'palme', 'mond'],
      fuerWen: 'mich',
    };
    const k = validateSave(raw, 4)!.k4;
    const fresh = defaultSave(4).k4;
    expect(k.versteck).toEqual({ round: REIHEN.length - 1, plaetze: REIHEN[REIHEN.length - 1].wer.map(() => null), solved: false, help: 0 });
    expect(k.stichprobe).toEqual({ round: 1, wahl: [], solved: false, help: 3 });
    expect(k.zollstock).toEqual({ round: 2, falten: [...STOECKE[2].start], solved: false, help: 0 });
    expect(k.standpunkt).toEqual({ round: 1, schnuere: [], ort: null, solved: false, help: 0 });
    expect(k.kreuz).toEqual(fresh.kreuz);
    expect(k.zwei).toEqual({ round: 1, hang: hangAnfang(WAENDE[1]), solved: false, help: 0 });
    expect(k.bremsweg).toEqual({ round: 2, stand: bodenAnfang(BOEDEN[2]), zuege: 0, solved: false, help: 0 });
    expect(k.leine.klammern.every((x) => x === null)).toBe(true);
    expect(k.girlande).toEqual({ round: 0, solved: false, help: 0 });
    expect(k.rueckseiten).toEqual(['palme']);
    expect(k.fuerWen).toBeNull();
  });

  it('replaying an earlier chapter keeps Kapitel 4 where it is', () => {
    const g = new GameState();
    const four = defaultSave(4);
    four.k4.versteck.solved = true;
    g.reset(four);
    g.useChapter(3, true);
    expect(g.chapter).toBe(3);
    g.useChapter(4);
    expect(g.k4.versteck.solved).toBe(true);
  });
});

describe('a scene that was left half way', () => {
  it('the main menu repairs what a reload would repair: a solved board has its door open', () => {
    const s = new GameState(fileOf(defaultSave(0)));
    // Board 1 books its solution the moment it closes; the scene that opens the door only at its end was
    // still talking when the player chose „Speichern & Hauptmenü“.
    s.data.flags['intro.done'] = true;
    s.data.k0.kaffee.solved = true;
    s.data.doors.schleuse01 = 'LOCKED';
    s.repair();
    expect(s.data.doors.schleuse01).toBe('OPEN');
    // And it is what loading the same file gives.
    const again = new GameState(JSON.parse(JSON.stringify(s.file)) as SaveFile);
    expect(again.data.doors).toEqual(s.data.doors);
    expect(again.data.flags).toEqual(s.data.flags);
  });
});

describe('Kapitel 0 played again while Kapitel 1 is under way', () => {
  it('the two leave each other alone, and Kapitel 1 keeps what it had read', () => {
    const g = atK0(k0Step('signal'));
    K0.vermerke(g, 'wels');
    const signed = K0.eintrag(g);
    expect(signed).not.toBeNull();
    g.useChapter(1, true);
    g.data.playTime = 60;
    g.useChapter(0, true);
    g.useChapter(1);
    // Kapitel 1 still knows how the player signed and what was settled, although slot 0 is empty again.
    expect(K0.eingetragen(g)).toBe(true);
    expect(K0.eintrag(g)).toBe(signed);
    expect(K0.erledigt(g, 'wels')).toBe(true);
    // What is signed and ticked off from Kapitel 1 now stays in Kapitel 1.
    g.k0.eintrag = 3;
    if (K0.inAkte(g)) g.akte.eintrag = 3;
    K0.vermerke(g, 'lampe');
    expect(g.slot(0)!.k0.eintrag).toBeNull();
    expect(g.slot(0)!.k0.erledigt).toEqual([]);
    const again = new GameState(validateFile(JSON.parse(JSON.stringify(g.file)))!);
    again.repair();
    again.useChapter(0);
    expect(again.k0.eintrag).toBeNull();
    expect(again.k0.welle.solved).toBe(false);
    expect(again.data.chapterComplete).toBe(false);
  });

  it('a Kapitel 1 that was never begun follows the new run', () => {
    const g = atK0(k0Step('signal'));
    g.useChapter(0, true);
    expect(g.slot(1)?.playTime ?? 0).toBe(0);
    g.useChapter(1);
    expect(K0.eingetragen(g)).toBe(false);
  });

  it('a slot the old game has already signed from next door is put right; real signatures stay', () => {
    const leaked = atK0(k0Step('awake'), (d) => void (d.k0.eintrag = 3));
    const fixed = normalize(JSON.parse(JSON.stringify(leaked.data)));
    expect(fixed.k0.eintrag).toBeNull();
    expect(fixed.k0.welle.solved).toBe(false);
    expect(normalize(JSON.parse(JSON.stringify(atK0(k0Step('signed in again')).data))).k0.eintrag).not.toBeNull();
  });
});
