/** What the rooms of Kapitel 2 share: the lift in the wall, the two companions, the oddities. */

import { FLOORS, awake, levelOf, underway } from '../../k2/story';
import { Companions, KEYS, type KeyId } from '../../k2/companions';
import { Lift } from '../../k2/lift';
import { LIFT } from '../../../content/rooms/k2.layout';
import { MANGEL_TEXT } from '../../../content/k2/maengel';
import { keyTalk } from '../../../content/k2/talks';
import { MAENGEL, type MangelId } from '../../../state/k2';
import type { RoomId } from '../../../state/types';
import { talk } from '../../k1/talk';
import type { ActorFacing } from '../../entities/Actor';
import type { ScriptCtx } from '../../script';
import type { PropDef, RoomDef, RoomHooks } from '../types';
import { k1Room, type K1RoomSpec } from '../k1/common';

export { around, box, front, k1Art, look, rect, right, say, top } from '../k1/common';
export * from '../../k2/story';
export type { K1RoomSpec };

export interface Troupe {
  lift: Lift | null;
  crew: Companions | null;
}

const troupes = new WeakMap<ScriptCtx, Troupe>();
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

function liftProp(id: RoomId): PropDef {
  return {
    id: 'lift',
    box: { x0: LIFT.x0, y0: 0, z0: 0, x1: LIFT.x1, y1: 1, z1: LIFT.h },
    texture: null,
    embedded: true,
    interact: {
      name: 'Umlaufaufzug',
      points: [
        { x: LIFT.door.x, y: LIFT.door.y + 6 },
        { x: LIFT.x0 + 14, y: LIFT.door.y + 6 },
        { x: LIFT.x1 - 12, y: LIFT.door.y + 6 },
      ],
      hotspot: { x: LIFT.door.x, y: 0, z: LIFT.h - 14 },
      reach: 18,
      verbs: () => [
        {
          id: 'use',
          label: 'Einsteigen',
          primary: true,
          run: async (c) => {
            if (!underway(c.state)) {
              await c.say(awake(c.state) ? 'Du könntest einsteigen. Aber die beiden wollten dir gerade noch etwas zeigen.' : 'Du könntest gleich wieder einsteigen. Aber B-RADF1SH hat bestimmt nicht angerufen, damit du nur kurz durchfährst.');
              return;
            }
            const others = FLOORS.filter((f) => f.room !== id);
            const pick = await c.choose([...others.map((f) => ({ id: f.room, label: `Ebene ${f.level < 0 ? '−1' : f.level} · ${f.name}` })), { id: 'bleiben', label: 'Hierbleiben' }], 'Eine Kabine nach der anderen zieht vorbei. Wohin?');
            const to = others.find((f) => f.room === pick);
            if (to) await troupe(c).lift?.ride(to.room);
          },
        },
        {
          id: 'look',
          label: 'Untersuchen',
          run: async (c) => c.say('Zwei Öffnungen in der Wand: links geht es nach oben, rechts nach unten. Der Aufzug hat keinen Knopf, keine Tür und keine Pause.', 'An der Rückwand jeder Kabine hängt ein kleines Schild: 2 PERSONEN. Es ist nicht zu sehen, wer das kontrolliert.'),
        },
      ],
    },
  };
}

export function k2Room(spec: K1RoomSpec & { lift?: boolean }): RoomDef {
  const hasLift = spec.lift !== false;
  return k1Room({
    ...spec,
    props: hasLift ? [...spec.props, liftProp(spec.id)] : spec.props,
    setup: (ctx) => {
      const t: Troupe = { lift: hasLift ? new Lift(ctx) : null, crew: null };
      troupes.set(ctx, t);
      /** Where the two were before they started to follow, so that nobody jumps. */
      const last: ConstructorParameters<typeof Companions>[2] = {};
      const remember = (): void => {
        for (const id of KEYS) {
          const a = ctx.actor(id);
          if (a) last[id] = { x: a.x, y: a.y, facing: a.facing };
        }
      };
      const join = (): void => {
        if (t.crew || !awake(ctx.state) || ctx.state.flag('k2.asleep')) return;
        for (const id of KEYS) ctx.removeActor(id);
        t.crew = new Companions(
          ctx,
          (id) => ({
            name: id === 'h1' ? 'H1' : 'HATZZ',
            reach: 12,
            verbs: () => [{ id: 'talk', label: 'Reden', primary: true, run: (c) => chat(c, id) }],
          }),
          last,
        );
        if (t.lift) t.lift.companions = t.crew;
      };
      join();
      const hooks: RoomHooks = spec.setup?.(ctx) ?? {};
      return {
        update: (dt, time) => {
          t.lift?.update(dt);
          if (t.crew) t.crew.update(dt);
          else remember();
          hooks.update?.(dt, time);
        },
        refresh: () => {
          join();
          hooks.refresh?.();
        },
        destroy: () => {
          t.lift?.destroy();
          hooks.destroy?.();
        },
      };
    },
    onEnter: async (ctx, arrival) => {
      if (arrival === 'fromLift') await troupe(ctx).lift?.arrive();
      await spec.onEnter?.(ctx, arrival);
    },
  });
}

async function chat(c: ScriptCtx, id: KeyId): Promise<void> {
  c.look(id);
  c.faceActor(id);
  const { stage, topics } = keyTalk(c.state, id);
  await talk(c, stage, topics);
}

/** Looks at one of the seven oddities; the first time it goes onto the list. */
export async function mangel(c: ScriptCtx, id: MangelId): Promise<void> {
  const list = c.state.k2.maengel;
  const text = MANGEL_TEXT[id];
  await c.say(text.look);
  if (list.includes(id)) return;
  c.state.k2.maengel = MAENGEL.filter((m) => m === id || list.includes(m));
  c.persist();
  c.sfx('tink');
  const n = c.state.k2.maengel.length;
  c.toast(`Mängelliste: ${n} von ${MAENGEL.length}`);
  if (awake(c.state)) await c.say(...text.keys);
}

export { levelOf };
