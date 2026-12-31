/**
 * In-memory world state with change notifications. All persistent world changes
 * (doors, items, puzzle progress, flags) go through here; the app persists the
 * underlying SaveFile after every meaningful change.
 *
 * `data` is the active chapter's slot; rooms only ever see their own chapter.
 */

import { Emitter } from '../core/events';
import type { Facing8 } from '../core/projection';
import { defaultFile, defaultSave, normalize } from './save';
import { ECHTE } from './k0';
import { normalizeK1 } from './k1';
import { normalizeK2 } from './k2';
import { normalizeK3 } from './k3';
import { normalizeK4 } from './k4';
import { CHAPTER_IDS, type ChapterId, type DoorState, type ItemId, type K0Data, type K1Data, type K2Data, type K3Data, type K4Data, type RoomId, type SaveData, type SaveFile } from './types';

export interface StateEvents extends Record<string, unknown> {
  change: { kind: 'flag' | 'item' | 'door' | 'seen' | 'room' | 'k0' | 'k1' | 'k2' | 'k3' | 'k4'; key: string };
}

export class GameState extends Emitter<StateEvents> {
  file: SaveFile;
  /** Flags that already count, but only for as long as this scene is being told: see `preview`. */
  private readonly previews = new Set<string>();

  constructor(file?: SaveFile) {
    super();
    this.file = file ?? defaultFile();
    this.normalizeAll();
  }

  /** Replaces the whole save (load, delete). */
  load(file: SaveFile): void {
    this.previews.clear();
    this.file = file;
    this.normalizeAll();
    this.emit('change', { kind: 'room', key: this.data.room });
  }

  /** Replaces one chapter's slot and makes it current (new game, chapter start, tests). */
  reset(data?: SaveData): void {
    this.previews.clear();
    const d = data ?? defaultSave(0);
    d.k1 = normalizeK1(d.k1);
    d.k2 = normalizeK2(d.k2);
    d.k3 = normalizeK3(d.k3);
    d.k4 = normalizeK4(d.k4);
    normalize(d);
    this.file.slots[d.chapter] = d;
    this.file.current = d.chapter;
    this.emit('change', { kind: 'room', key: d.room });
  }

  /**
   * What loading the save again would do: every chapter is brought to a state that can exist.
   * A scene that was left half way (main menu in the middle of it) is over after this, with its end booked.
   */
  repair(): void {
    this.previews.clear();
    this.normalizeAll();
  }

  private normalizeAll(): void {
    for (const ch of CHAPTER_IDS) {
      const s = this.file.slots[ch];
      if (s) {
        s.k1 = normalizeK1(s.k1);
        s.k2 = normalizeK2(s.k2);
        s.k3 = normalizeK3(s.k3);
        s.k4 = normalizeK4(s.k4);
        normalize(s);
      }
    }
    if (!this.file.slots[this.file.current]) this.file.current = CHAPTER_IDS.find((ch) => this.file.slots[ch]) ?? 0;
    if (!this.file.slots[this.file.current]) this.file.slots[0] = defaultSave(0);
  }

  get data(): SaveData {
    return this.file.slots[this.file.current]!;
  }

  get chapter(): ChapterId {
    return this.file.current;
  }

  slot(ch: ChapterId): SaveData | undefined {
    return this.file.slots[ch];
  }

  /** Switches "Fortsetzen" to another chapter's slot (creating it fresh if needed). */
  useChapter(ch: ChapterId, fresh = false): void {
    this.previews.clear();
    // Whoever has finished a chapter can go on to the next one, even while playing this one again.
    const next = CHAPTER_IDS.find((c) => c === ch + 1);
    if (fresh && next && this.file.slots[ch]?.chapterComplete) this.file.slots[next] ??= defaultSave(next);
    if (fresh && ch === 0) this.keepK0();
    if (fresh || !this.file.slots[ch]) this.file.slots[ch] = defaultSave(ch);
    this.file.current = ch;
    this.emit('change', { kind: 'room', key: this.data.room });
  }

  get k0(): K0Data {
    return this.data.k0;
  }

  k0Changed(key: string): void {
    this.emit('change', { kind: 'k0', key });
  }

  /**
   * What the facility has on file from Kapitel 0, also when it is looked up from Kapitel 1:
   * the settled complaints and how the player has signed in belong to Kapitel 0's own slot.
   */
  get akte(): K0Data {
    // Only a finished Kapitel 0 is a file. One that is being played again is somebody's game in progress: what
    // Kapitel 1 has read from the old one was copied over when the replay began (`keepK0`).
    const z = this.file.slots[0];
    return z?.chapterComplete ? z.k0 : this.data.k0;
  }

  /**
   * Kapitel 0 is about to be played again from the top. A Kapitel 1 that is already under way keeps what it has
   * read in the old file: how the player signed, which complaints were settled, the small jobs and the praise.
   */
  private keepK0(): void {
    const old = this.file.slots[0];
    const k1 = this.file.slots[1];
    // Only a Kapitel 1 that has been played has read anything there: an untouched slot follows the new run.
    if (!old?.chapterComplete || !k1 || !(k1.playTime > 0 || k1.chapterComplete)) return;
    k1.k0.eintrag ??= old.k0.eintrag;
    k1.k0.erledigt = ECHTE.filter((id) => k1.k0.erledigt.includes(id) || old.k0.erledigt.includes(id));
    const praised = Object.keys(k1.flags).some((f) => f.startsWith('k0.lob.') && k1.flags[f]);
    for (const [f, on] of Object.entries(old.flags)) {
      if (!on) continue;
      if (f.startsWith('k0.getan.') || (f.startsWith('k0.lob.') && !praised)) k1.flags[f] = true;
    }
  }

  get k1(): K1Data {
    return this.data.k1;
  }

  k1Changed(key: string): void {
    this.emit('change', { kind: 'k1', key });
  }

  get k2(): K2Data {
    return this.data.k2;
  }

  get k3(): K3Data {
    return this.data.k3;
  }

  k3Changed(key: string): void {
    this.emit('change', { kind: 'k3', key });
  }

  get k4(): K4Data {
    return this.data.k4;
  }

  k4Changed(key: string): void {
    this.emit('change', { kind: 'k4', key });
  }

  k2Changed(key: string): void {
    this.emit('change', { kind: 'k2', key });
  }

  get room(): RoomId {
    return this.data.room;
  }

  flag(key: string): boolean {
    return this.data.flags[key] === true || this.previews.has(key);
  }

  setFlag(key: string, value = true): void {
    this.previews.delete(key);
    if ((this.data.flags[key] === true) === value) return;
    this.data.flags[key] = value;
    this.emit('change', { kind: 'flag', key });
  }

  /**
   * For the middle of a scene: the room already looks as if `key` were set, but the save doesn't
   * know it. Whoever closes the game now is told the whole scene again and not only its end.
   * `setFlag` at the end of the scene makes it last.
   */
  preview(key: string): void {
    if (this.flag(key)) return;
    this.previews.add(key);
    this.emit('change', { kind: 'flag', key });
  }

  has(item: ItemId): boolean {
    return this.data.inventory.includes(item);
  }

  give(item: ItemId): void {
    if (this.has(item)) return;
    this.data.inventory.push(item);
    this.emit('change', { kind: 'item', key: item });
  }

  take(item: ItemId): void {
    if (!this.has(item)) return;
    this.data.inventory = this.data.inventory.filter((i) => i !== item);
    this.emit('change', { kind: 'item', key: item });
  }

  door(id: string): DoorState {
    return this.data.doors[id] ?? 'LOCKED';
  }

  setDoor(id: string, state: DoorState): void {
    if (this.door(id) === state) return;
    this.data.doors[id] = state;
    this.emit('change', { kind: 'door', key: id });
  }

  seen(id: string): boolean {
    return this.data.seen.includes(id);
  }

  markSeen(id: string): void {
    if (this.seen(id)) return;
    this.data.seen.push(id);
    this.emit('change', { kind: 'seen', key: id });
  }

  /** The world starts anew, and a scene that was being told is over. */
  endPreviews(): void {
    this.previews.clear();
  }

  setRoom(room: RoomId, x: number, y: number, facing: Facing8): void {
    this.previews.clear();
    this.data.room = room;
    this.data.player = { x, y, facing };
    this.emit('change', { kind: 'room', key: room });
  }

  setPlayer(x: number, y: number, facing: Facing8): void {
    this.data.player = { x, y, facing };
  }

  /** Counts one more help stage for the current chapter's statistics. */
  usedHelp(): void {
    this.data.hintsUsed += 1;
  }
}
