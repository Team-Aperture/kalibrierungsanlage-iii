import { describe, expect, it, vi } from 'vitest';

// Room modules use a few Phaser constants for overlays; gameplay data needs none of it.
vi.mock('phaser', () => ({ default: { BlendModes: { ADD: 1 }, Math: { RND: { uuid: () => 'test' } } } }));

import { isFree } from '../../src/core/collision';
import { NavGrid } from '../../src/core/navgrid';
import { ROOMS } from '../../src/game/rooms';
import type { RoomDef } from '../../src/game/rooms/types';
import { PLAYER_RADIUS } from '../../src/game/entities/Player';
import { GameState } from '../../src/state/gameState';
import { defaultSave } from '../../src/state/save';
import * as K4 from '../../src/game/k4/story';
import { stueckliste } from '../../src/game/k4/panels';
import { erreichbar, type PlanRaum } from '../../src/ui/k4/plan';
import { goalFor } from '../../src/game/goal';
import type { ChapterId, RoomId } from '../../src/state/types';
import { atK0, K0_STEPS, k0Step } from './k0steps';
import { atK2, K2_STEPS } from './k2steps';
import { atK3, K3_STEPS, k3Step } from './k3steps';
import { atK4, K4_STEPS, k4Step } from './k4steps';
import { crowStage } from '../../src/content/k3/talks';

function state(mut: (d: ReturnType<typeof defaultSave>) => void = () => undefined, chapter: ChapterId = 0): GameState {
  const d = defaultSave(chapter);
  mut(d);
  const g = new GameState();
  g.reset(d);
  return g;
}

const solved = (d: ReturnType<typeof defaultSave>) => {
  d.flags['intro.done'] = true;
  d.flags['fuse.taken'] = true;
  d.flags['fuse.inserted'] = true;
  d.k0.kaffee.solved = true;
  d.doors.schleuse01 = 'OPEN';
};

function reachable(room: RoomDef, s: GameState, from: { x: number; y: number }, to: { x: number; y: number }, reach = 10): boolean {
  const world = { bounds: room.bounds, solids: room.solids(s) };
  const nav = new NavGrid(world, PLAYER_RADIUS, 4);
  const res = nav.findPath(from, to);
  if (!res) return false;
  const end = res.points[res.points.length - 1] ?? from;
  return res.reachedTarget || Math.hypot(end.x - to.x, end.y - to.y) <= reach * 0.8;
}

/** Chapter-1 state with every one-way passage open (doors, the Rücksteg latch). */
const openK1 = () =>
  state((d) => {
    d.doors.schleuse02 = 'OPEN';
    d.flags['k1.latch'] = true;
  }, 1);

const openK2 = () => atK2(K2_STEPS.length - 1);
const K2_ROOMS: RoomId[] = ['werkstatt', 'vorablauf', 'fundbuero', 'lichthof', 'dach'];

const openK3 = () => atK3(K3_STEPS.length - 1);
const K3_ROOMS: RoomId[] = ['fluegelc', 'archiv', 'tasche', 'gruft', 'spielhalle', 'kulisse', 'mikro'];

const openK4 = () => atK4(K4_STEPS.length - 1);
const K4_ROOMS: RoomId[] = ['foyer', 'rueckgang', 'schilder', 'sektor', 'kammer', 'buehne', 'dunkelkammer'];

const CH0 = new Set(['wartungszelle', 'pausenraum']);
const CH4 = new Set<string>(K4_ROOMS);
const CH3 = new Set<string>(K3_ROOMS);
const CH2 = new Set<string>(K2_ROOMS);

describe('room layouts', () => {
  for (const [id, room] of Object.entries(ROOMS)) {
    const st = CH0.has(id) ? state(id === 'pausenraum' ? solved : undefined) : id === 'schleuse' ? state(solved) : CH2.has(id) ? openK2() : CH3.has(id) ? openK3() : CH4.has(id) ? openK4() : openK1();
    describe(id, () => {
      it('arrival points are free', () => {
        const world = { bounds: room.bounds, solids: room.solids(st) };
        const st1 = id === 'schleuse' ? openK1() : st;
        const world1 = { bounds: room.bounds, solids: room.solids(st1) };
        for (const [name, a] of Object.entries(room.arrivals)) {
          const w = name.startsWith('k1') || name === 'fromVorraum' ? world1 : world;
          expect(isFree(w, a.x, a.y, PLAYER_RADIUS), name).toBe(true);
        }
      });

      it('has at least six objects with meaningful interactions', () => {
        expect(room.props.filter((p) => p.interact).length).toBeGreaterThanOrEqual(6);
      });
    });
  }

  it('Wartungszelle: every interactive object is reachable from the start, before and after power', () => {
    const room = ROOMS.wartungszelle;
    for (const s of [state(), state(solved)]) {
      for (const p of room.props) {
        if (!p.interact) continue;
        const ok = p.interact.points.some((pt) => reachable(room, s, room.arrivals.start, pt, p.interact!.reach ?? 10));
        expect(ok, p.id).toBe(true);
      }
    }
  });

  it('Wartungszelle: the exit is reachable once the door is open', () => {
    const room = ROOMS.wartungszelle;
    const exit = room.exits!.find((z) => z.id === 'exit')!;
    const s = state(solved);
    expect(exit.active!(s)).toBe(true);
    expect(exit.active!(state())).toBe(false);
    expect(reachable(room, s, room.arrivals.start, exit.approach, 0)).toBe(true);
  });

  it('Schleuse: the gate blocks the way until it is cranked open', () => {
    const room = ROOMS.schleuse;
    const t07 = room.props.find((p) => p.id === 't07')!.interact!.points[0];
    const closed = state(solved);
    expect(reachable(room, closed, room.arrivals.fromZelle, t07)).toBe(false);
    const open = state((d) => {
      solved(d);
      d.flags['locker.open'] = true;
      d.flags['crank.taken'] = true;
      d.flags['crank.used'] = true;
    });
    expect(open.door('schott02')).toBe('OPEN');
    expect(reachable(room, open, room.arrivals.fromZelle, t07)).toBe(true);
    // Locker and crank box are on the near side of the gate.
    for (const id of ['locker', 'gateBox', 'clipboard']) {
      const pt = room.props.find((p) => p.id === id)!.interact!.points[0];
      expect(reachable(room, closed, room.arrivals.fromZelle, pt), id).toBe(true);
    }
  });

  it('Schleuse: the way back is always available', () => {
    const room = ROOMS.schleuse;
    const exit = room.exits!.find((z) => z.id === 'back')!;
    expect(exit.active?.(state(solved)) ?? true).toBe(true);
    expect(reachable(room, state(solved), room.arrivals.fromZelle, exit.approach, 0)).toBe(true);
  });
});

/** The player's centre must be able to stand inside an exit; arrivals must not stand inside one. */
describe('exits', () => {
  const inRect = (r: { x0: number; y0: number; x1: number; y1: number }, p: { x: number; y: number }) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;
  for (const [id, room] of Object.entries(ROOMS)) {
    for (const exit of room.exits ?? []) {
      it(`${id} → ${exit.to}: the approach point lies in a reachable cell inside the exit`, () => {
        expect(inRect(exit.rect, exit.approach)).toBe(true);
        const s = CH0.has(id) || (id === 'schleuse' && exit.to !== 'vorraum') ? state(solved) : CH2.has(id) ? openK2() : CH3.has(id) ? openK3() : CH4.has(id) ? openK4() : openK1();
        const world = { bounds: room.bounds, solids: room.solids(s) };
        const nav = new NavGrid(world, PLAYER_RADIUS, 4);
        const c = nav.cellOf(exit.approach.x, exit.approach.y);
        expect(nav.isWalkableCell(c.c, c.r)).toBe(true);
        expect(inRect(exit.rect, nav.center(c.c, c.r))).toBe(true);
      });
      it(`${id} → ${exit.to}: whoever stops a little short of the approach point is through all the same`, () => {
        const { x0, y0, x1, y1 } = exit.rect;
        const { bounds: b } = room;
        // From how far off the walk counts as finished; sides that lie on the wall can't be come from.
        const sides = [x0 > b.x0 + 1 && exit.approach.x - x0, y0 > b.y0 + 1 && exit.approach.y - y0, x1 < b.x1 - 1 && x1 - exit.approach.x, y1 < b.y1 - 1 && y1 - exit.approach.y];
        for (const s of sides) if (s !== false) expect(s).toBeGreaterThanOrEqual(2);
      });
      it(`${id} → ${exit.to}: the arrival in the target room is outside its exits`, () => {
        const target = ROOMS[exit.to];
        const a = target.arrivals[exit.arrival];
        expect(a, `${exit.to}.${exit.arrival}`).toBeDefined();
        for (const back of target.exits ?? []) expect(inRect(back.rect, a), `${exit.to}.${back.id}`).toBe(false);
      });
    }
  }
});

/*
 * A right click or a long press looks at something without using it. An object that has
 * nothing to say to that simply stays silent, and the player thinks the game is stuck.
 */
describe('whatever can be used can also be looked at', () => {
  const silent = (rooms: RoomId[], states: Array<[string, GameState]>): string[] => {
    const out = new Set<string>();
    for (const id of rooms)
      for (const [name, s] of states)
        for (const p of ROOMS[id].props) {
          const def = p.interact;
          if (!def || (def.enabled && !def.enabled(s))) continue;
          const verbs = def.verbs({ state: s } as unknown as Parameters<typeof def.verbs>[0]);
          if (!verbs.some((v) => v.id === 'look')) out.add(`${id}.${p.id} (${name}): ${verbs.map((v) => v.label).join(', ')}`);
        }
    return [...out];
  };
  it('in Kapitel 0', () => expect(silent(['wartungszelle', 'schleuse', 'pausenraum'], K0_STEPS.map((step, i) => [step.name, atK0(i)]))).toEqual([]));
  it('in Kapitel 1', () => {
    const K1: RoomId[] = ['schleuse', 'vorraum', 'musterhalle', 'magazin', 'ruecksteg', 'rangierboden', 'lacknische', 'hauspost', 'regie'];
    const later = (d: ReturnType<typeof defaultSave>) => ['schleuse02', 'vorraum', 'hall', 'chalk', 'wing', 'reihe', 'regie'].forEach((f) => void (d.flags[`k1.${f}`] = true));
    expect(silent(K1, [['at first', state(() => undefined, 1)], ['later', state(later, 1)]])).toEqual([]);
  });
  it('in Kapitel 2', () => expect(silent(['werkstatt', 'vorablauf', 'fundbuero', 'lichthof', 'dach'], K2_STEPS.map((step, i) => [step.name, atK2(i)]))).toEqual([]));
  it('in Kapitel 3', () => expect(silent(['fluegelc', 'archiv', 'tasche', 'gruft', 'spielhalle', 'kulisse', 'mikro'], K3_STEPS.map((step, i) => [step.name, atK3(i)]))).toEqual([]));
  it('in Kapitel 4', () => expect(silent(K4_ROOMS, K4_STEPS.map((step, i) => [step.name, atK4(i)]))).toEqual([]));
});

describe('Kapitel 0, step by step', () => {
  const entry = (id: RoomId): string => (id === 'schleuse' ? 'fromZelle' : 'start');
  const GATE_X = 176;
  /** The gallery and the break room are behind the first door; nothing else is locked away. */
  const openRooms = (i: number): RoomId[] => (i >= k0Step('power') ? ['wartungszelle', 'schleuse', 'pausenraum'] : ['wartungszelle']);

  for (const [i, step] of K0_STEPS.entries()) {
    it(`${step.name}: everything that can be used can be reached, and what is behind the gate cannot`, () => {
      const s = atK0(i);
      const gate = i >= k0Step('gate');
      for (const id of openRooms(i)) {
        const room = ROOMS[id];
        s.data.room = id;
        const from = room.arrivals[entry(id)];
        expect(isFree({ bounds: room.bounds, solids: room.solids(s) }, from.x, from.y, PLAYER_RADIUS), `${id}: ${entry(id)}`).toBe(true);
        for (const p of room.props) {
          if (!p.interact || (p.interact.enabled && !p.interact.enabled(s))) continue;
          const beyond = id === 'schleuse' && p.interact.points.every((pt) => pt.x > GATE_X);
          const ok = p.interact.points.some((pt) => reachable(room, s, from, pt, p.interact!.reach ?? 10));
          expect(ok, `${id}: ${p.id}`).toBe(gate || !beyond);
        }
        for (const e of room.exits ?? []) if (e.active?.(s) ?? true) expect(reachable(room, s, from, e.approach, 0), `${id} → ${e.to}`).toBe(true);
      }
    });
    it(`${step.name}: the goal line says something short in every room`, () => {
      const s = atK0(i);
      for (const id of openRooms(i)) {
        s.data.room = id;
        const goal = goalFor(s);
        // The signal comes by itself, and afterwards the chapter is over.
        if (i >= k0Step('signal')) expect(goal, id).toBe('Geschafft! Sieh dich um, solange du magst.');
        else if (i >= k0Step('signed in again') && id !== 'wartungszelle') expect(goal, id).toBeNull();
        // Before the first screen the gallery has a scene of its own.
        else if (step.name === 'awake' && id !== 'wartungszelle') expect(goal, id).toBeNull();
        else {
          expect(goal, `${step.name} in ${id}`).toBeTruthy();
          expect(goal!.length, goal!).toBeLessThanOrEqual(95);
        }
      }
    });
  }

  it('the break room can be left from every chair of the table', () => {
    const room = ROOMS.pausenraum;
    const s = atK0(k0Step('break room'));
    for (const id of ['stuhl1', 'stuhl2', 'stuhlSie', 'pflanze', 'wand']) {
      const pt = room.props.find((p) => p.id === id)!.interact!.points[0];
      expect(reachable(room, s, pt, room.exits![0].approach, 0), id).toBe(true);
    }
  });

  it('from Kapitel 1 one can still go back to all three rooms, and the desk is in reach', () => {
    const s = state(() => undefined, 1);
    for (const id of ['wartungszelle', 'schleuse', 'pausenraum'] as const) {
      const room = ROOMS[id];
      s.data.room = id;
      const from = id === 'schleuse' ? room.arrivals.k1start : room.arrivals[id === 'wartungszelle' ? 'fromSchleuse' : 'start'];
      for (const p of room.props) {
        if (!p.interact || (p.interact.enabled && !p.interact.enabled(s))) continue;
        const ok = p.interact.points.some((pt) => reachable(room, s, from, pt, p.interact!.reach ?? 10));
        expect(ok, `${id}: ${p.id}`).toBe(true);
      }
    }
  });
});

describe('Kapitel 2, step by step', () => {
  /** Where the player can enter a room from outside. */
  const entry = (id: RoomId): string => (id === 'dach' ? 'fromStage' : 'fromLift');

  for (const [i, step] of K2_STEPS.entries()) {
    it(`${step.name}: everything that can be used can be reached`, () => {
      const s = atK2(i);
      // Without the two keys nobody leaves the workshop; the roof needs the platform.
      const rooms = K2_ROOMS.filter((r) => (r === 'werkstatt' ? true : r === 'dach' ? s.k2.buehne.solved : s.flag('k2.lever')));
      for (const id of rooms) {
        const room = ROOMS[id];
        const from = room.arrivals[entry(id)];
        expect(from, `${id}.${entry(id)}`).toBeDefined();
        expect(isFree({ bounds: room.bounds, solids: room.solids(s) }, from.x, from.y, PLAYER_RADIUS), `${id}: ${entry(id)}`).toBe(true);
        for (const p of room.props) {
          if (!p.interact || (p.interact.enabled && !p.interact.enabled(s))) continue;
          const ok = p.interact.points.some((pt) => reachable(room, s, from, pt, p.interact!.reach ?? 10));
          expect(ok, `${id}: ${p.id}`).toBe(true);
        }
      }
    });
    it(`${step.name}: the goal line says something, and it fits on one phone line or two`, () => {
      const goal = goalFor(atK2(i));
      // While the last scene is still to come (breakfast after the sunrise) there is nothing to do.
      if (step.name === 'sunrise') return expect(goal).toBeNull();
      expect(goal, step.name).toBeTruthy();
      expect(goal!.length, goal!).toBeLessThanOrEqual(95);
    });
  }

  it('the roof can be left and entered again', () => {
    const s = openK2();
    const room = ROOMS.lichthof;
    expect(isFree({ bounds: room.bounds, solids: room.solids(s) }, room.arrivals.fromRoof.x, room.arrivals.fromRoof.y, PLAYER_RADIUS)).toBe(true);
  });
});

describe('Kapitel 4, step by step', () => {
  const start: Record<string, string> = { foyer: 'start', rueckgang: 'fromFoyer', schilder: 'fromRueckgang', sektor: 'fromRueckgang', kammer: 'fromBuehne', buehne: 'fromRueckgang', dunkelkammer: 'fromRueckgang' };
  /** The rooms somebody can be in after a step. */
  const openRooms = (i: number): RoomId[] =>
    K4_ROOMS.filter((r) => {
      const from = { foyer: 'everybody hides', rueckgang: 'found', schilder: 'the inspector', sektor: 'half way', kammer: 'half way', buehne: 'half way', dunkelkammer: 'the picture' }[r as 'foyer'];
      return i >= k4Step(from);
    });

  /** After these steps the next scene starts as soon as one is in the room. */
  const quiet: Record<string, RoomId[]> = {
    'the ruler': ['rueckgang'],
    'the handles': ['rueckgang'],
    'the boards': ['buehne'],
    'the wall': ['buehne'],
    'the places': K4_ROOMS,
    'red light': K4_ROOMS,
    'the verdict': K4_ROOMS,
  };

  for (const [i, step] of K4_STEPS.entries()) {
    it(`${step.name}: everything that can be used can be reached`, () => {
      const s = atK4(i);
      for (const id of openRooms(i)) {
        const room = ROOMS[id];
        s.data.room = id;
        const from = room.arrivals[start[id]];
        const world = { bounds: room.bounds, solids: room.solids(s) };
        expect(isFree(world, from.x, from.y, PLAYER_RADIUS), `${id}: ${start[id]}`).toBe(true);
        for (const p of room.props) {
          if (!p.interact || (p.interact.enabled && !p.interact.enabled(s))) continue;
          const ok = p.interact.points.some((pt) => reachable(room, s, from, pt, p.interact!.reach ?? 10));
          expect(ok, `${id}: ${p.id}`).toBe(true);
        }
        for (const e of room.exits ?? []) if (e.active?.(s) ?? true) {
          const nav = new NavGrid(world, PLAYER_RADIUS, 4);
          const c = nav.cellOf(e.approach.x, e.approach.y);
          expect(reachable(room, s, from, nav.center(c.c, c.r), 0), `${id} → ${e.to}`).toBe(true);
        }
      }
    });
    it(`${step.name}: the goal line says something short`, () => {
      const s = atK4(i);
      for (const id of openRooms(i)) {
        s.data.room = id;
        const goal = goalFor(s);
        // Only where a scene is about to start by itself there is nothing to say.
        if (goal === null) expect(quiet[step.name]?.includes(id), `${step.name}, ${id}: no goal`).toBe(true);
        else expect(goal.length, goal).toBeLessThanOrEqual(95);
      }
    });
  }
});

describe('Kapitel 3, step by step', () => {
  const start = (id: RoomId): string => (id === 'fluegelc' ? 'start' : id === 'archiv' ? 'fromFluegel' : 'fromArchiv');
  /** The rooms somebody can be in after a step. */
  const openRooms = (i: number): RoomId[] =>
    K3_ROOMS.filter((r) => {
      const from = { fluegelc: 'arrived', archiv: 'somebody opened', tasche: 'N3-CR0W', gruft: 'N3-CR0W', spielhalle: 'visitors', kulisse: 'visitors', mikro: 'the bulge' }[r as 'archiv'];
      return i >= k3Step(from);
    });

  for (const [i, step] of K3_STEPS.entries()) {
    it(`${step.name}: everything that can be used can be reached`, () => {
      const s = atK3(i);
      for (const id of openRooms(i)) {
        const room = ROOMS[id];
        s.data.room = id;
        const from = room.arrivals[start(id)];
        const world = { bounds: room.bounds, solids: room.solids(s) };
        expect(isFree(world, from.x, from.y, PLAYER_RADIUS), `${id}: ${start(id)}`).toBe(true);
        for (const p of room.props) {
          if (!p.interact || (p.interact.enabled && !p.interact.enabled(s))) continue;
          const ok = p.interact.points.some((pt) => reachable(room, s, from, pt, p.interact!.reach ?? 10));
          expect(ok, `${id}: ${p.id}`).toBe(true);
        }
        for (const e of room.exits ?? []) if (e.active?.(s) ?? true) {
          const nav = new NavGrid(world, PLAYER_RADIUS, 4);
          const c = nav.cellOf(e.approach.x, e.approach.y);
          expect(reachable(room, s, from, nav.center(c.c, c.r), 0), `${id} → ${e.to}`).toBe(true);
        }
      }
    });
    it(`${step.name}: the goal line says something short`, () => {
      const s = atK3(i);
      for (const id of openRooms(i)) {
        s.data.room = id;
        const goal = goalFor(s);
        // Between two scenes that follow each other by themselves there is nothing to do.
        if (step.name === 'answered' || (step.name === 'somebody opened' && id === 'archiv')) expect(goal).toBeNull();
        else {
          expect(goal, `${step.name} in ${id}`).toBeTruthy();
          expect(goal!.length, goal!).toBeLessThanOrEqual(95);
        }
      }
    });
  }

  it('the closed arches are walls, and open one pair after the other', () => {
    const room = ROOMS.archiv;
    const active = (i: number) => (room.exits ?? []).filter((e) => e.active?.(atK3(i)) ?? true).map((e) => e.to);
    expect(active(k3Step('somebody opened'))).toEqual(['fluegelc']);
    expect(active(k3Step('N3-CR0W'))).toEqual(['tasche', 'gruft', 'fluegelc']);
    expect(active(k3Step('visitors'))).toEqual(['tasche', 'gruft', 'spielhalle', 'kulisse', 'fluegelc']);
    expect(active(k3Step('the bulge'))).toContain('mikro');
  });

  it('a restored save never starts inside a piece of furniture', () => {
    const g = atK3(k3Step('N3-CR0W'), (d) => ((d.room = 'mikro'), void (d.player = { x: 128, y: 104, facing: 'S' })));
    expect(g.data.room).toBe('archiv');
    const room = ROOMS.archiv;
    expect(isFree({ bounds: room.bounds, solids: room.solids(g) }, g.data.player.x, g.data.player.y, PLAYER_RADIUS)).toBe(true);
    expect(crowStage(g).scenes.length).toBeGreaterThan(0);
  });
});

describe('Kapitel 4: the Lageplan', () => {
  it('the Lageplan shows exactly the rooms one can walk into, at every step of the day', () => {
    for (let i = 0; i < K4_STEPS.length; i++) {
      const s = atK4(i);
      const zwei = K4.zweiteHaelfte(s);
      const plan = erreichbar({ hinten: K4.hintenOffen(s), lager: K4.getroffen(s), dunkel: K4.fotografiert(s), sektor: zwei, buehne: zwei, klappe: zwei, vorhang: K4.alleDa(s) });
      // Independently: follow the exits of the rooms themselves, starting in the foyer.
      const da = new Set<string>(['foyer']);
      for (let grew = true; grew; ) {
        grew = false;
        for (const id of [...da])
          for (const e of ROOMS[id as RoomId].exits ?? [])
            if ((!e.active || e.active(s)) && !da.has(e.to)) {
              da.add(e.to);
              grew = true;
            }
      }
      expect([...plan].sort(), K4_STEPS[i].name).toEqual([...da].sort());
      expect(plan.has(K4_STEPS[i].room as PlanRaum), `${K4_STEPS[i].name}: the room one stands in`).toBe(true);
    }
  });

  it('the list on the Lageplan follows the day: four things first, the rest as it comes due, and in the end everything is ticked', () => {
    const at = (name: string) => stueckliste(atK4(k4Step(name)));
    expect(at('the inspector').map((l) => l.done)).toEqual([false, false, false, false]);
    expect(at('the wet sign').map((l) => l.done)).toEqual([true, false, false, false]);
    expect(at('the handles').map((l) => l.done)).toEqual([true, true, false, false]);
    expect(at('the inspector')[2].text).toMatch(/sobald Schild und Griffe da sind/);
    expect(at('half way')[2].text).not.toMatch(/sobald/);
    expect(at('the wall').map((l) => l.done)).toEqual([true, true, true, true]);
    expect(at('everybody is there')).toHaveLength(5);
    expect(at('the rehearsal')).toHaveLength(7);
    expect(at('the picture')).toHaveLength(8);
    expect(at('the end')).toHaveLength(9);
    expect(at('the end').every((l) => l.done)).toBe(true);
    for (let i = k4Step('the inspector'); i < K4_STEPS.length; i++)
      for (const l of stueckliste(atK4(i))) {
        expect(l.text.length, l.text).toBeLessThanOrEqual(150);
        expect(l.text, l.text).toMatch(/^[A-ZÄÖÜ].*\.$/);
      }
  });
});
