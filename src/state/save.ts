/**
 * Local save data. Everything is validated on load: a missing, corrupt or
 * incompatible save never crashes the game – it is reported and replaced by
 * defaults (the menu then simply offers no "Fortsetzen").
 *
 * Format v2 (`ka3.save.v2`) keeps one slot per chapter, so replaying a chapter never
 * touches the progress of another. A v1 save (`ka3.save.v1`, chapter 0 only) is
 * migrated into slot 0 the first time it is found; the v1 entry itself is left in
 * place untouched as a recoverable original. Migration is idempotent: once a v2
 * save exists, v1 is never read again.
 */

import { ENERGIEPFAD, isValidRotation } from '../game/puzzles/energiepfad';
import type { Facing8 } from '../core/projection';
import { defaultK1, validateK1 } from './k1';
import { defaultK2, validateK2 } from './k2';
import { defaultK3, marken, validateK3 } from './k3';
import { CHAPTER_IDS, type ChapterId, type DoorState, type ItemId, type RoomId, type SaveData, type SaveFile } from './types';

export const SAVE_KEY = 'ka3.save.v2';
export const LEGACY_SAVE_KEY = 'ka3.save.v1';

const CHAPTER_ROOMS: Record<ChapterId, RoomId[]> = {
  0: ['wartungszelle', 'schleuse'],
  1: ['schleuse', 'wartungszelle', 'vorraum', 'musterhalle', 'magazin', 'ruecksteg', 'rangierboden', 'lacknische', 'hauspost', 'regie'],
  2: ['werkstatt', 'vorablauf', 'fundbuero', 'lichthof', 'dach'],
  3: ['fluegelc', 'archiv', 'tasche', 'gruft', 'spielhalle', 'kulisse', 'mikro'],
};
const ITEMS: ItemId[] = ['sicherung', 'kurbel', 'kappe', 'siegel', 'linsen', 'rohling', 'marken'];
const DOORS: DoorState[] = ['LOCKED', 'POWERED', 'UNLOCKED', 'OPEN'];
const FACINGS: Facing8[] = ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'];

/** Everything chapter 0 leaves behind, as the world chapter 1 starts in. */
const CHAPTER0_DONE_FLAGS = [
  'intro.done',
  'terminal.read',
  'fuse.taken',
  'fuse.inserted',
  'schleuse.seen',
  'locker.open',
  'crank.taken',
  'crank.used',
  'signal.started',
  'signal.done',
];

export function defaultSave(chapter: ChapterId = 0): SaveData {
  const d: SaveData = {
    v: 1,
    chapter,
    room: 'wartungszelle',
    player: { x: 54, y: 118, facing: 'NE' },
    inventory: [],
    flags: {},
    doors: { schleuse01: 'LOCKED', schott02: 'LOCKED' },
    puzzles: { energiepfad: { rot: ENERGIEPFAD.start.slice(), solved: false, hints: 0, moves: 0 } },
    seen: [],
    playTime: 0,
    chapterComplete: false,
    hintsUsed: 0,
    savedAt: 0,
    k1: defaultK1(),
    k2: defaultK2(),
    k3: defaultK3(),
  };
  if (chapter === 1) {
    // Chapter 1 opens where chapter 0 ended: on the walkway, by Schleuse 0-2.
    d.room = 'schleuse';
    d.player = { x: 276, y: 26, facing: 'E' };
    for (const f of CHAPTER0_DONE_FLAGS) d.flags[f] = true;
    d.doors = { schleuse01: 'OPEN', schott02: 'OPEN', schleuse02: 'LOCKED' };
    d.puzzles.energiepfad = { rot: ENERGIEPFAD.solution.slice(), solved: true, hints: 0, moves: 0 };
  }
  if (chapter === 2) {
    // Chapter 2 starts where the lift lets the player out: B-RADF1SH's workshop.
    d.room = 'werkstatt';
    d.player = { x: 46, y: 26, facing: 'S' };
    d.doors = {};
  }
  if (chapter === 3) {
    // Chapter 3 starts in the closed wing the window was blinking in.
    d.room = 'fluegelc';
    d.player = { ...FLUEGEL_START };
    d.doors = {};
  }
  return d;
}

export function defaultFile(): SaveFile {
  return { v: 2, current: 0, slots: { 0: defaultSave(0) }, savedAt: 0 };
}

export type LoadResult = { ok: true; file: SaveFile; migrated?: boolean } | { ok: false; reason: 'missing' | 'corrupt' | 'incompatible' };

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Validates one untrusted chapter slot (also accepts a whole v1 save as slot 0). */
export function validateSave(raw: unknown, chapter: ChapterId = 0): SaveData | null {
  if (!isObj(raw) || raw.v !== 1) return null;
  const ch = raw.chapter === undefined ? 0 : raw.chapter;
  if (ch !== chapter) return null;
  const d = defaultSave(chapter);
  if (typeof raw.room !== 'string' || !CHAPTER_ROOMS[chapter].includes(raw.room as RoomId)) return null;
  d.room = raw.room as RoomId;
  const p = raw.player;
  if (!isObj(p) || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
  d.player = {
    x: p.x as number,
    y: p.y as number,
    facing: FACINGS.includes(p.facing as Facing8) ? (p.facing as Facing8) : 'S',
  };
  if (Array.isArray(raw.inventory)) {
    d.inventory = raw.inventory.filter((i): i is ItemId => ITEMS.includes(i as ItemId));
    d.inventory = [...new Set(d.inventory)];
  }
  if (isObj(raw.flags)) {
    d.flags = chapter === 1 ? d.flags : {};
    for (const [k, v] of Object.entries(raw.flags)) if (typeof v === 'boolean') d.flags[k] = v;
  }
  if (isObj(raw.doors)) {
    for (const [k, v] of Object.entries(raw.doors)) if (DOORS.includes(v as DoorState)) d.doors[k] = v as DoorState;
  }
  const pz = isObj(raw.puzzles) ? raw.puzzles.energiepfad : undefined;
  if (isObj(pz)) {
    if (isValidRotation(ENERGIEPFAD, pz.rot)) d.puzzles.energiepfad.rot = (pz.rot as number[]).slice();
    d.puzzles.energiepfad.solved = pz.solved === true;
    d.puzzles.energiepfad.hints = Number.isInteger(pz.hints) ? Math.max(0, Math.min(3, pz.hints as number)) : 0;
    d.puzzles.energiepfad.moves = Number.isInteger(pz.moves) ? Math.max(0, pz.moves as number) : 0;
  }
  if (Array.isArray(raw.seen)) d.seen = raw.seen.filter((s): s is string => typeof s === 'string').slice(0, 400);
  d.playTime = Number.isFinite(raw.playTime) ? Math.max(0, raw.playTime as number) : 0;
  d.chapterComplete = raw.chapterComplete === true;
  d.hintsUsed = Number.isInteger(raw.hintsUsed) ? Math.max(0, raw.hintsUsed as number) : chapter === 0 ? d.puzzles.energiepfad.hints : 0;
  d.savedAt = Number.isFinite(raw.savedAt) ? (raw.savedAt as number) : 0;
  d.k1 = chapter === 1 ? validateK1(raw.k1) : defaultK1();
  d.k2 = chapter === 2 ? validateK2(raw.k2) : defaultK2();
  d.k3 = chapter === 3 ? validateK3(raw.k3) : defaultK3();
  return normalize(d);
}

/**
 * Repairs logically impossible combinations so a save can never strand the player:
 * e.g. a solved panel always means the door is open, the fuse is either carried or
 * inserted, and you cannot be beyond the door while it is closed.
 */
export function normalize(d: SaveData): SaveData {
  const f = d.flags;
  if (d.chapter === 2) return normalizeChapter2(d);
  if (d.chapter === 3) return normalizeChapter3(d);
  // Carried items imply they were picked up (prevents duplicates from the world).
  if (d.inventory.includes('sicherung')) f['fuse.taken'] = true;
  if (d.inventory.includes('kurbel')) {
    f['crank.taken'] = true;
    f['locker.open'] = true;
  }
  if (d.puzzles.energiepfad.solved) {
    f['fuse.inserted'] = true;
    d.doors.schleuse01 = 'OPEN';
  }
  if (f['fuse.inserted']) {
    f['fuse.taken'] = true;
    d.inventory = d.inventory.filter((i) => i !== 'sicherung');
  } else if (f['fuse.taken'] && !d.inventory.includes('sicherung')) {
    d.inventory.push('sicherung');
  }
  if (f['crank.used']) {
    f['crank.taken'] = true;
    d.inventory = d.inventory.filter((i) => i !== 'kurbel');
    d.doors.schott02 = 'OPEN';
  } else if (f['crank.taken'] && !d.inventory.includes('kurbel')) {
    d.inventory.push('kurbel');
  }
  if (d.chapter === 0 && d.room === 'schleuse' && d.doors.schleuse01 !== 'OPEN') {
    d.room = 'wartungszelle';
    d.player = { x: 142, y: 26, facing: 'SW' };
  }
  if (d.chapter === 1) {
    // Beyond Schleuse 0-2 only once it has been opened from the other side.
    const beyond = d.room !== 'schleuse' && d.room !== 'wartungszelle';
    if (f['k1.door.opened']) d.doors.schleuse02 = 'OPEN';
    if (beyond && d.doors.schleuse02 !== 'OPEN') {
      d.room = 'schleuse';
      d.player = { x: 276, y: 26, facing: 'E' };
    }
  }
  return d;
}

/** Chapter 2: what the player carries and where they can be follows from the solved puzzles. */
/** Where the player stands in the first room of Kapitel 3. */
const FLUEGEL_START = { x: 286, y: 60, facing: 'W' as Facing8 };
const ARCHIV_START = { x: 40, y: 150, facing: 'SE' as Facing8 };

/** Kapitel 3: tokens and rooms follow from the boards that are done. */
function normalizeChapter3(d: SaveData): SaveData {
  const k = d.k3;
  const f = d.flags;
  if (marken(k)) f['k3.da'] = true;
  if (f['k3.da']) f['k3.tuer'] = true;
  if (k.spring.solved || k.verben.solved) f['k3.zwei'] = true;
  if (k.mikro.solved) f['k3.vier'] = true;
  if (k.passwort.solved) f['k3.tuch'] = true;
  d.inventory = marken(k) > 0 && !f['k3.tuch'] ? ['marken'] : [];
  const open: RoomId[] = ['fluegelc'];
  if (f['k3.tuer']) open.push('archiv');
  if (f['k3.da']) open.push('tasche', 'gruft');
  if (f['k3.zwei'] && k.kontrast.solved && k.gruft.solved) open.push('spielhalle', 'kulisse');
  if (f['k3.vier'] && k.spring.solved && k.verben.solved) open.push('mikro');
  if (!open.includes(d.room)) {
    d.room = f['k3.tuer'] ? 'archiv' : 'fluegelc';
    d.player = f['k3.tuer'] ? { ...ARCHIV_START } : { ...FLUEGEL_START };
  }
  return d;
}

function normalizeChapter2(d: SaveData): SaveData {
  const k = d.k2;
  const carry = (item: ItemId, has: boolean) => {
    d.inventory = d.inventory.filter((i) => i !== item);
    if (has) d.inventory.push(item);
  };
  // Seal and lenses go into the round door together.
  const inDoor = k.schloss.solved || d.flags['k2.linsen.drin'] === true;
  carry('siegel', k.gleich.solved && !inDoor);
  carry('linsen', k.fach.solved && !inDoor);
  carry('rohling', k.abdruck.solved);
  d.inventory = d.inventory.filter((i) => ITEMS.indexOf(i) >= ITEMS.indexOf('siegel'));
  // Out of the workshop only with the two keys; onto the roof only by the platform.
  if (!k.platte.solved && d.room !== 'werkstatt') {
    d.room = 'werkstatt';
    d.player = { x: 46, y: 26, facing: 'S' };
  }
  if (!k.buehne.solved && d.room === 'dach') {
    d.room = 'lichthof';
    d.player = { x: 46, y: 26, facing: 'S' };
  }
  return d;
}

export function validateFile(raw: unknown): SaveFile | null {
  if (!isObj(raw) || raw.v !== 2 || !isObj(raw.slots)) return null;
  const file: SaveFile = { v: 2, current: 0, slots: {}, savedAt: Number.isFinite(raw.savedAt) ? (raw.savedAt as number) : 0 };
  for (const ch of CHAPTER_IDS) {
    const s = raw.slots[String(ch)];
    if (s === undefined || s === null) continue;
    const v = validateSave(s, ch);
    if (!v) return null;
    file.slots[ch] = v;
  }
  const last = CHAPTER_IDS.filter((ch) => file.slots[ch]).pop();
  if (last === undefined) return null;
  // A chapter is reached through the one before it: a later slot implies the earlier ones were completed.
  for (const ch of CHAPTER_IDS) {
    if (ch >= last || file.slots[ch]) continue;
    const done = defaultSave(ch);
    done.chapterComplete = true;
    file.slots[ch] = done;
  }
  file.current = CHAPTER_IDS.find((ch) => ch === raw.current && file.slots[ch]) ?? 0;
  return file;
}

/** Wraps a validated v1 save as a v2 file (slot 0). */
export function migrateV1(raw: unknown): SaveFile | null {
  const slot = validateSave(raw, 0);
  if (!slot) return null;
  return { v: 2, current: 0, slots: { 0: slot }, savedAt: slot.savedAt };
}

function read(storage: Storage, key: string): { text: string | null; failed: boolean } {
  try {
    return { text: storage.getItem(key), failed: false };
  } catch {
    return { text: null, failed: true };
  }
}

export function loadSave(storage: Storage | null = safeStorage()): LoadResult {
  if (!storage) return { ok: false, reason: 'missing' };
  const v2 = read(storage, SAVE_KEY);
  if (v2.failed) return { ok: false, reason: 'missing' };
  if (v2.text) {
    let raw: unknown;
    try {
      raw = JSON.parse(v2.text);
    } catch {
      return { ok: false, reason: 'corrupt' };
    }
    if (isObj(raw) && raw.v !== 2) return { ok: false, reason: 'incompatible' };
    const file = validateFile(raw);
    return file ? { ok: true, file } : { ok: false, reason: 'corrupt' };
  }
  // No v2 yet: look for a chapter-0 save from before chapters existed.
  const v1 = read(storage, LEGACY_SAVE_KEY);
  if (v1.failed || !v1.text) return { ok: false, reason: 'missing' };
  let raw: unknown;
  try {
    raw = JSON.parse(v1.text);
  } catch {
    return { ok: false, reason: 'corrupt' };
  }
  if (isObj(raw) && raw.v !== 1) return { ok: false, reason: 'incompatible' };
  const file = migrateV1(raw);
  if (!file) return { ok: false, reason: 'corrupt' };
  // Persist the migrated copy; the v1 original stays where it is.
  writeSave(file, storage);
  return { ok: true, file, migrated: true };
}

export function writeSave(file: SaveFile, storage: Storage | null = safeStorage()): boolean {
  if (!storage) return false;
  try {
    file.savedAt = Date.now();
    const slot = file.slots[file.current];
    if (slot) slot.savedAt = file.savedAt;
    storage.setItem(SAVE_KEY, JSON.stringify(file));
    return true;
  } catch {
    return false;
  }
}

/** Removes the save (both formats, so a deleted save cannot be "migrated" back). */
export function clearSave(storage: Storage | null = safeStorage()): void {
  try {
    storage?.removeItem(SAVE_KEY);
    storage?.removeItem(LEGACY_SAVE_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function safeStorage(): Storage | null {
  try {
    const s = globalThis.localStorage;
    const probe = '__ka3_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}
