/**
 * On-demand room baking. Rooms are baked the first time they are needed (behind the
 * fade of a room change) and their neighbours are pre-warmed while the player is
 * already playing, so startup only pays for the room the save is in.
 *
 * Baking ahead must not be seen: it works only in quiet moments of the game, one piece
 * of work at a time, and only on rooms the player can walk into right now. A room that
 * is not ready when the player gets there is finished behind the loading note.
 *
 * The people a room's scenes bring in later (its `guests`) are drawn ahead in the same
 * way, so that their first appearance does not stop the scene: in quiet moments, or
 * while a chapter's opening film runs. Never behind a loading note: that is time the
 * player waits, and drawing N3-CR0W there made the note stay half as long again.
 */

import type Phaser from 'phaser';
import { drawActorTextures } from '../../art/actors';
import { bakeClock, paintedFrame, setBakePace } from '../../art/bake';
import type { RoomId } from '../../state/types';
import { ROOMS } from './index';
import type { ExitDef } from './types';

const done = new Set<RoomId>();
/** Rooms whose guests are drawn, every sheet of them. */
const drawn = new Set<RoomId>();
const pending = new Map<RoomId, Promise<void>>();
/** Who hears how far a room has got: the loading note of whoever asked last. */
const told = new Map<RoomId, (p: number) => void>();
/** How many are waiting for a room right now, behind a loading note (or with a film running in front). */
let waiting = 0;

export function isBaked(id: RoomId): boolean {
  return done.has(id);
}

/** Bakes a room; concurrent calls share the same promise. */
function prepare(scene: Phaser.Scene, id: RoomId): Promise<void> {
  const running = pending.get(id);
  if (running) return running;
  const p = ROOMS[id]
    .bake(scene, (v) => told.get(id)?.(v))
    .then(() => void done.add(id))
    .finally(() => {
      pending.delete(id);
      told.delete(id);
    });
  pending.set(id, p);
  return p;
}

/** Is there anybody left to draw for the scenes of this room? */
const guestsLeft = (id: RoomId): boolean => !drawn.has(id) && (ROOMS[id].guests?.length ?? 0) > 0;

/**
 * Draws whoever comes into a room with one of its scenes, a piece at a time: the frames, then a sheet per light
 * level. `turn` is what happens between two pieces.
 */
async function drawGuests(scene: Phaser.Scene, id: RoomId, turn: () => Promise<void> = bakeClock()): Promise<void> {
  for (const kind of ROOMS[id].guests ?? []) for (const _piece of drawActorTextures(scene, kind)) await turn();
  drawn.add(id);
}

/**
 * Bakes a room once, for somebody who waits for it. From here on nothing holds the work back: a bake that was
 * going on quietly in the background hurries as well (see `breath`).
 *
 * `guests` draws the guests of the room's scenes on top of that. Only for a wait that costs the player nothing
 * (the opening film of a chapter runs in front): behind a loading note it would just make the note stay longer.
 */
export function bakeRoom(scene: Phaser.Scene, id: RoomId, progress: (p: number) => void = () => undefined, guests = false): Promise<void> {
  const crowd = guests && guestsLeft(id);
  if (done.has(id) && !crowd) return Promise.resolve();
  waiting++;
  if (!done.has(id)) told.set(id, progress);
  return (done.has(id) ? Promise.resolve() : prepare(scene, id))
    .then(() => (crowd ? drawGuests(scene, id) : undefined))
    .finally(() => {
      waiting--;
    });
}

/** Rooms reachable through this room's exits; with `open`, only through those that can be walked through right now. */
export function neighbours(id: RoomId, open: (e: ExitDef) => boolean = () => true): RoomId[] {
  return [...new Set((ROOMS[id].exits ?? []).filter(open).map((e) => e.to))].filter((r) => r !== id);
}

/** The room that is being played, and how to ask it whether an exit is open and whether the moment is quiet. */
interface Watch {
  scene: Phaser.Scene;
  id: RoomId;
  open: (e: ExitDef) => boolean;
  quiet: () => boolean;
}
let watch: Watch | null = null;
let warming = false;
/** Pieces of work ahead of the player that are going on in the background right now (a room, somebody's pictures). */
let ahead = 0;
/** Since when the game has been quiet without a break (−1: it is not). */
let quietSince = -1;
/** So long the game has to have been quiet before work in the background goes on (ms). */
const SETTLE = 400;
/** After every piece of work in the background so many frames are painted before the next one. */
const PAUSE = 2;
/**
 * How long a bake works in one piece (ms). Behind a loading note nearly all the time should go into the work:
 * every turn for the page costs up to a whole frame, so the slices are two frames long and the note still moves.
 * Ahead of the player the picture comes first: half a frame, and then the pause.
 */
const SLICE = { loading: 32, ahead: 8 };
/** Is the only work going on work ahead of the player, with nobody waiting for anything? */
const inBackground = (): boolean => ahead > 0 && waiting === 0;

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * What a bake waits for between two pieces of work. Somebody waits behind a loading note: the next frame. Work
 * ahead of the player: a pause after every piece, and then a moment in which nobody walks and no line is being
 * typed, because one piece (a large background, all the frames of one figure) can hold the picture for a moment
 * and cannot be cut any smaller.
 */
async function breath(patient = false): Promise<void> {
  for (let frames = 1; ; frames++) {
    await paintedFrame();
    // `patient`: work nobody will ever wait for (somebody's pictures, drawn ahead). It does not hurry along when a
    // loading note is up for something else; it stands back until the game is quiet again.
    if (!patient && !inBackground()) return;
    const now = performance.now();
    if ((patient && waiting > 0) || !watch?.quiet()) {
      quietSince = -1;
      // No room is being played at all (the title screen): there is no hurry to look again.
      if (!watch) await sleep(250);
      continue;
    }
    if (quietSince < 0) quietSince = now;
    if (frames >= PAUSE && now - quietSince >= SETTLE) return;
  }
}
setBakePace({ wait: () => breath(), slice: () => (inBackground() ? SLICE.ahead : SLICE.loading) });

/**
 * Works ahead in the background while `id` is being played: first whoever is still to come into this very room,
 * then the rooms next door, one after the other, then their guests. Only rooms behind an exit that is open count
 * (`open`; asked again and again, a door may open later), and nothing happens unless `quiet` says that nothing is
 * going on in the game. Ends with the room: the next one asks again.
 */
export function prewarm(scene: Phaser.Scene, id: RoomId, open: (e: ExitDef) => boolean, quiet: () => boolean): void {
  const here: Watch = { scene, id, open, quiet };
  watch = here;
  scene.events.once('shutdown', () => {
    if (watch === here) watch = null;
  });
  if (warming) return;
  warming = true;
  // What could not be done is not tried again and again from here; walking into that room reports the error.
  const failed = new Set<string>();
  const next = (w: Watch): { what: string; run: () => Promise<void> } | null => {
    const crowd = (r: RoomId): boolean => done.has(r) && guestsLeft(r) && !failed.has(`guests of ${r}`);
    const quietly = (): Promise<void> => breath(true);
    if (crowd(w.id)) return { what: `guests of ${w.id}`, run: () => drawGuests(w.scene, w.id, quietly) };
    const near = neighbours(w.id, w.open);
    const room = near.find((r) => !done.has(r) && !failed.has(r));
    if (room) return { what: room, run: () => prepare(w.scene, room) };
    const later = near.find(crowd);
    return later ? { what: `guests of ${later}`, run: () => drawGuests(w.scene, later, quietly) } : null;
  };
  void (async () => {
    while (watch) {
      const w: Watch = watch;
      const work = waiting > 0 ? null : next(w);
      if (!work) {
        await sleep(500);
        continue;
      }
      ahead++;
      try {
        // Not even the first piece starts in the middle of a walk or of a line.
        await breath();
        if (watch === w && waiting === 0) await work.run();
      } catch {
        failed.add(work.what);
      } finally {
        ahead--;
      }
    }
  })().finally(() => {
    warming = false;
  });
}
