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

import { FO, RG } from '../content/rooms/k4.layout';
import type { Facing8 } from '../core/projection';
import { ausAlpha06, defaultK0, doneK0, normalizeChapter0, validateK0 } from './k0';
import { defaultK1, validateK1 } from './k1';
import { defaultK2, validateK2 } from './k2';
import { defaultK3, marken, validateK3 } from './k3';
import { defaultK4, validateK4 } from './k4';
import { CHAPTER_IDS, type ChapterId, type DoorState, type ItemId, type K0Data, type RoomId, type SaveData, type SaveFile } from './types';

export const SAVE_KEY = 'ka3.save.v2';
export const LEGACY_SAVE_KEY = 'ka3.save.v1';

const CHAPTER_ROOMS: Record<ChapterId, RoomId[]> = {
  0: ['wartungszelle', 'schleuse', 'pausenraum'],
  1: ['schleuse', 'wartungszelle', 'pausenraum', 'vorraum', 'musterhalle', 'magazin', 'ruecksteg', 'rangierboden', 'lacknische', 'hauspost', 'regie'],
  2: ['werkstatt', 'vorablauf', 'fundbuero', 'lichthof', 'dach'],
  3: ['fluegelc', 'archiv', 'tasche', 'gruft', 'spielhalle', 'kulisse', 'mikro'],
  4: ['foyer', 'rueckgang', 'schilder', 'sektor', 'kammer', 'buehne', 'dunkelkammer'],
};
const ITEMS: ItemId[] = ['ausweis', 'sicherung', 'tasse', 'spindschluessel', 'kurbel', 'kappe', 'siegel', 'linsen', 'rohling', 'marken', 'spiegel', 'foto'];
const DOORS: DoorState[] = ['LOCKED', 'POWERED', 'UNLOCKED', 'OPEN'];
const FACINGS: Facing8[] = ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'];

/** Kapitel 0 seen from Kapitel 1: every board is done, only what the player has left behind varies. */
const afterK0 = (k: K0Data): K0Data => ({ ...doneK0(), erledigt: k.erledigt, eintrag: k.eintrag });

/** Everything chapter 0 leaves behind, as the world chapter 1 starts in. */
const CHAPTER0_DONE_FLAGS = [
  'intro.done',
  'k0.laufzettel',
  'fuse.taken',
  'fuse.inserted',
  'schleuse.seen',
  'k0.raum',
  'k0.tausch',
  'locker.open',
  'crank.taken',
  'crank.in',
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
    seen: [],
    playTime: 0,
    chapterComplete: false,
    hintsUsed: 0,
    savedAt: 0,
    k0: chapter === 1 ? doneK0() : defaultK0(),
    k1: defaultK1(),
    k2: defaultK2(),
    k3: defaultK3(),
    k4: defaultK4(),
  };
  if (chapter === 1) {
    // Chapter 1 opens where chapter 0 ended: on the walkway, by Schleuse 0-2.
    d.room = 'schleuse';
    d.player = { x: 276, y: 26, facing: 'E' };
    for (const f of CHAPTER0_DONE_FLAGS) d.flags[f] = true;
    d.doors = { schleuse01: 'OPEN', schott02: 'OPEN', schleuse02: 'LOCKED' };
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
  if (chapter === 4) {
    // Chapter 4 starts at the front door for once, in the middle of the carpet.
    d.room = 'foyer';
    d.player = { ...FO.arrivals.start };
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
  if (Array.isArray(raw.seen)) d.seen = raw.seen.filter((s): s is string => typeof s === 'string').slice(0, 400);
  d.playTime = Number.isFinite(raw.playTime) ? Math.max(0, raw.playTime as number) : 0;
  d.chapterComplete = raw.chapterComplete === true;
  d.hintsUsed = Number.isInteger(raw.hintsUsed) ? Math.max(0, raw.hintsUsed as number) : 0;
  d.savedAt = Number.isFinite(raw.savedAt) ? (raw.savedAt as number) : 0;
  d.k0 = chapter === 0 ? validateK0(raw.k0) : chapter === 1 ? afterK0(validateK0(raw.k0)) : defaultK0();
  if (chapter < 2) ausAlpha06(raw.k0, d.flags);
  // Before the revision the net was a board of pipes. Whoever connected them has power.
  const pipes = isObj(raw.puzzles) ? raw.puzzles.energiepfad : undefined;
  if (chapter === 0 && isObj(pipes)) {
    if (pipes.solved === true) d.k0.kaffee.solved = true;
    if (raw.hintsUsed === undefined && Number.isInteger(pipes.hints)) d.hintsUsed = Math.max(0, Math.min(3, pipes.hints as number));
  }
  d.k1 = chapter === 1 ? validateK1(raw.k1) : defaultK1();
  d.k2 = chapter === 2 ? validateK2(raw.k2) : defaultK2();
  d.k3 = chapter === 3 ? validateK3(raw.k3) : defaultK3();
  d.k4 = chapter === 4 ? validateK4(raw.k4) : defaultK4();
  return normalize(d);
}

/**
 * Repairs logically impossible combinations so a save can never strand the player:
 * e.g. running devices always mean the door is open, the fuse is either carried or
 * inserted, and you cannot be beyond the door while it is closed.
 */
export function normalize(d: SaveData): SaveData {
  const f = d.flags;
  if (d.chapter === 2) return normalizeChapter2(d);
  if (d.chapter === 3) return normalizeChapter3(d);
  if (d.chapter === 4) return normalizeChapter4(d);
  normalizeChapter0(d);
  if (d.chapter === 1) {
    // Beyond Schleuse 0-2 only once it has been opened from the other side.
    const beyond = !CHAPTER_ROOMS[0].includes(d.room);
    if (f['k1.door.opened']) d.doors.schleuse02 = 'OPEN';
    if (beyond && d.doors.schleuse02 !== 'OPEN') {
      d.room = 'schleuse';
      d.player = { x: 276, y: 26, facing: 'E' };
    }
  }
  return d;
}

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

/** Kapitel 4: which doors are open, and what the player carries, follows from what is done. */
function normalizeChapter4(d: SaveData): SaveData {
  const k = d.k4;
  const f = d.flags;
  if (k.versteck.solved) f['k4.intro'] = true;
  if (k.stichprobe.solved || k.zollstock.solved) f['k4.treffen'] = true;
  if (f['k4.treffen']) f['k4.hinten'] = true;
  if (k.standpunkt.solved || k.zwei.solved) f['k4.zwei'] = true;
  if (k.schatten.solved) f['k4.alle'] = true;
  if (k.kreuz.solved) f['k4.probe'] = true;
  if (k.leine.solved) f['k4.foto'] = true;
  d.inventory = [];
  if (f['k4.treffen']) d.inventory.push('spiegel');
  if (f['k4.treffen'] && !f['k4.urteil']) d.inventory.push('foto');
  const open: RoomId[] = ['foyer'];
  if (k.versteck.solved && f['k4.hinten']) open.push('rueckgang');
  if (f['k4.treffen']) open.push('schilder');
  if (f['k4.zwei'] && k.stichprobe.solved && k.zollstock.solved) open.push('sektor', 'buehne', 'kammer');
  if (f['k4.foto'] && k.kreuz.solved) open.push('dunkelkammer');
  if (!open.includes(d.room)) {
    const back = open.includes('rueckgang');
    d.room = back ? 'rueckgang' : 'foyer';
    d.player = back ? { ...RG.arrivals.fromFoyer } : { ...FO.arrivals.start };
  }
  return d;
}

/** Chapter 2: what the player carries and where they can be follows from the solved puzzles. */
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
