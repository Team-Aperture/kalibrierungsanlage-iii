/** H1 and HATZZ in staged scenes: who is with the player, and how they are sent somewhere. */

import type { ActorFacing } from '../entities/Actor';
import type { ScriptCtx } from '../script';
import type { Companions, KeyId } from './companions';
import type { Lift } from './lift';

export interface Troupe {
  lift: Lift | null;
  crew: Companions | null;
}

const troupes = new WeakMap<ScriptCtx, Troupe>();
export const setTroupe = (c: ScriptCtx, t: Troupe): void => void troupes.set(c, t);
/** The lift and the companions of the room this script runs in. */
export const troupe = (c: ScriptCtx): Troupe => troupes.get(c) ?? { lift: null, crew: null };

/** Runs a scene in which H1 and HATZZ are moved like any other actor. */
export async function staged(c: ScriptCtx, fn: () => Promise<void>): Promise<void> {
  troupe(c).crew?.hold(true);
  try {
    await c.cutscene(fn);
  } finally {
    troupe(c).crew?.hold(false);
  }
}

/** H1 and HATZZ need no path: they float straight across whatever is in the way. */
export async function fly(c: ScriptCtx, id: KeyId, x: number, y: number, o: { face?: ActorFacing; speed?: number } = {}): Promise<void> {
  const a = c.actor(id);
  if (!a) return;
  if (c.settings.reducedMotion) a.teleport(x, y);
  else {
    const speed = a.speed;
    a.speed = o.speed ?? 84;
    await c.hold(a.follow([{ x, y }]));
    a.speed = speed;
  }
  if (o.face) a.face(o.face);
}

/** Somebody turns to the player, but like an actor on a stage: never with their back to the audience. */
export function turn(c: ScriptCtx, id: string): void {
  c.look(id);
  const a = c.actor(id);
  if (a?.facing === 'nw') a.face('sw');
  else if (a?.facing === 'ne') a.face('se');
}
