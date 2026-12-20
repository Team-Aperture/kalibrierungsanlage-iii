/**
 * On-demand room baking. Rooms are baked the first time they are needed (behind the
 * fade of a room change) and their neighbours are pre-warmed while the player is
 * already playing, so startup only pays for the room the save is in.
 */

import type Phaser from 'phaser';
import type { RoomId } from '../../state/types';
import { ROOMS } from './index';

const done = new Set<RoomId>();
const pending = new Map<RoomId, Promise<void>>();

export function isBaked(id: RoomId): boolean {
  return done.has(id);
}

/** Bakes a room once; concurrent calls share the same promise. */
export function bakeRoom(scene: Phaser.Scene, id: RoomId, progress: (p: number) => void = () => undefined): Promise<void> {
  if (done.has(id)) return Promise.resolve();
  const running = pending.get(id);
  if (running) return running;
  const p = ROOMS[id]
    .bake(scene, progress)
    .then(() => {
      done.add(id);
      pending.delete(id);
    })
    .catch((e) => {
      pending.delete(id);
      throw e;
    });
  pending.set(id, p);
  return p;
}

/** Rooms reachable through this room's exits. */
export function neighbours(id: RoomId): RoomId[] {
  return [...new Set((ROOMS[id].exits ?? []).map((e) => e.to))].filter((r) => r !== id);
}

let warming: Promise<void> | null = null;

/** Bakes the neighbours of `id` one after another in the background. */
export function prewarm(scene: Phaser.Scene, id: RoomId): void {
  if (warming) return;
  const queue = neighbours(id).filter((r) => !done.has(r));
  if (!queue.length) return;
  warming = (async () => {
    for (const r of queue) {
      if (!scene.sys.isActive()) break;
      await bakeRoom(scene, r).catch(() => undefined);
    }
  })().finally(() => {
    warming = null;
  });
}
