/** What the seven rooms of Kapitel 3 share: the two companions, N3-CR0W, the painted eggs. */

import { EI_TEXT } from '../../../content/k3/eier';
import { crowStage, crowTopics, keyTalk3 } from '../../../content/k3/talks';
import { EIER, type EiId } from '../../../state/k3';
import type { GameState } from '../../../state/gameState';
import { talk, type Stage, type Topic } from '../../k1/talk';
import { Companions, type KeyId } from '../../k2/companions';
import { setTroupe, troupe, turn } from '../../k2/crew';
import { hutVerbs } from '../../k2/hutVerbs';
import { anzahl } from '../../k3/story';
import type { ScriptCtx } from '../../script';
import type { ActorFacing } from '../../entities/Actor';
import type { PropDef, RoomDef, Verb } from '../types';
import type { Box3 } from '../../../content/rooms/k3.layout';
import type { Vec2, Vec3 } from '../../../core/projection';
import { box, k1Room, type CastSpot, type K1RoomSpec } from '../k1/common';

export { around, box, front, k1Art, look, rect, right, say, top } from '../k1/common';
export { fly, staged, troupe, turn } from '../../k2/crew';
export * from '../../k3/story';
export type { K1RoomSpec };
export type Spot = CastSpot;

/** A room in which H1 and HATZZ always come along. */
export function k3Room(spec: K1RoomSpec): RoomDef {
  return k1Room({
    ...spec,
    status: spec.status,
    setup: (ctx) => {
      const crew = new Companions(ctx, (id) => ({
        name: id === 'h1' ? 'H1' : 'HATZZ',
        reach: 12,
        verbs: ({ state }) => [{ id: 'talk', label: 'Reden', primary: true, run: (c) => chat(c, id) }, ...hutVerbs(state)],
      }));
      setTroupe(ctx, { lift: null, crew });
      const hooks = spec.setup?.(ctx) ?? {};
      return {
        ...hooks,
        update: (dt, time) => {
          crew.update(dt);
          hooks.update?.(dt, time);
        },
      };
    },
  });
}

async function chat(c: ScriptCtx, id: KeyId): Promise<void> {
  c.look(id);
  c.faceActor(id);
  const { stage, topics } = keyTalk3(c.state, id);
  await talk(c, stage, topics);
}

export const spielmarken = (s: GameState): string => `SPIELMARKEN ${anzahl(s)}/5`;

// ---------------------------------------------------------------- N3-CR0W

export interface CrowPlace {
  x: number;
  y: number;
  z?: number;
  facing: ActorFacing;
}

/** He is where somebody is playing. */
export function crowSpot(at: CrowPlace | ((s: GameState) => CrowPlace), when: (s: GameState) => boolean = (s) => s.flag('k3.da')): Spot {
  const place = typeof at === 'function' ? at : () => at;
  return {
    id: 'crow',
    kind: 'crow',
    x: 0,
    y: 0,
    facing: 'sw',
    radius: 6,
    when,
    at: place,
    interact: { name: 'N3-CR0W', reach: 13, verbs: () => [{ id: 'talk', label: 'Reden', primary: true, run: talkToCrow }] },
  };
}

export async function talkToCrow(c: ScriptCtx): Promise<void> {
  const a = c.actor('crow');
  if (a && !a.z) turn(c, 'crow');
  c.faceActor('crow');
  await talk(c, crowStage(c.state), crowTopics(c.state));
}

// ---------------------------------------------------------------- the others

export type VisitorId = 'r3mi' | 'vtgm' | 'gun' | 'zottl';
const VISITOR_NAME: Record<VisitorId, string> = { r3mi: 'R-3MI', vtgm: 'V-TGM', gun: 'GUN1-BANDE', zottl: 'Z0TTL-77' };

/** Somebody from the house who has come over for the day. */
export function visitorSpot(
  id: VisitorId,
  at: CrowPlace | ((s: GameState) => CrowPlace),
  when: (s: GameState) => boolean,
  stage: (s: GameState) => Stage,
  topics: (s: GameState) => Topic[],
): Spot {
  return {
    id,
    kind: id,
    x: 0,
    y: 0,
    facing: 'sw',
    radius: 6,
    when,
    at: typeof at === 'function' ? at : () => at,
    interact: {
      name: VISITOR_NAME[id],
      reach: 13,
      verbs: () => [
        {
          id: 'talk',
          label: 'Reden',
          primary: true,
          run: async (c) => {
            turn(c, id);
            c.faceActor(id);
            await talk(c, stage(c.state), topics(c.state));
          },
        },
      ],
    },
  };
}

// ---------------------------------------------------------------- eggs

export function eggProp(id: EiId, b: Box3, key: string, points: Vec2[], hotspot: Vec3): PropDef {
  return {
    id: 'ei',
    box: box(b),
    texture: (s) => (s.k3.eier.includes(id) ? null : key),
    interact: {
      name: 'Bemaltes Ei',
      points,
      hotspot,
      reach: 12,
      enabled: (s) => !s.k3.eier.includes(id),
      // Nobody is told that it is there, but whoever sees it can touch it, whatever it lies in.
      aside: 'bar',
      verbs: () => [
        { id: 'take', label: 'Ei nehmen', primary: true, run: (c) => findEgg(c, id) },
        { id: 'look', label: 'Untersuchen', run: async (c) => c.say(EI_TEXT[id].look) },
      ],
    },
  };
}

/** What an egg is hidden in: whoever takes a close look at it finds the egg as well. */
export const withEgg = (id: EiId, v: Verb): Verb => ({
  ...v,
  run: async (c) => {
    await v.run(c);
    await findEgg(c, id);
  },
});

async function findEgg(c: ScriptCtx, id: EiId): Promise<void> {
  const k = c.state.k3;
  if (k.eier.includes(id)) return;
  await c.say(EI_TEXT[id].look);
  k.eier = EIER.filter((e) => e === id || k.eier.includes(e));
  c.persist();
  c.refresh();
  c.sfx('tink');
  c.toast(`Bemalte Eier: ${k.eier.length} von ${EIER.length}`);
  await c.say(...EI_TEXT[id].talk);
}

/** The board of a game: opens it, and runs the scene behind it once it is finished. */
export function gameVerbs(o: {
  label: string;
  done: (s: GameState) => boolean;
  open: (c: ScriptCtx) => Promise<boolean>;
  after: (c: ScriptCtx) => Promise<void>;
  again: (c: ScriptCtx) => Promise<void>;
  look: string;
  /** What a look tells once the game is finished, where its screen then shows something else. */
  lookDone?: string;
}): (c: ScriptCtx) => Verb[] {
  return ({ state }) => {
    const lk: Verb = { id: 'look', label: 'Untersuchen', run: async (c) => c.say(o.done(c.state) ? (o.lookDone ?? o.look) : o.look) };
    if (o.done(state)) return [{ id: 'use', label: 'Noch einmal ansehen', primary: true, run: o.again }, lk];
    return [
      {
        id: 'use',
        label: o.label,
        primary: true,
        run: async (c) => {
          if (await o.open(c)) await o.after(c);
        },
      },
      lk,
    ];
  };
}

export { troupe as crewOf };
