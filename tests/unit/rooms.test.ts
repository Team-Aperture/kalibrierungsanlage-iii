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

function state(mut: (d: ReturnType<typeof defaultSave>) => void = () => undefined, chapter: 0 | 1 = 0): GameState {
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
  d.puzzles.energiepfad.solved = true;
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

const CH0 = new Set(['wartungszelle']);

describe('room layouts', () => {
  for (const [id, room] of Object.entries(ROOMS)) {
    const st = CH0.has(id) ? state() : id === 'schleuse' ? state(solved) : openK1();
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
        const s = id === 'wartungszelle' || (id === 'schleuse' && exit.to !== 'vorraum') ? state(solved) : openK1();
        const world = { bounds: room.bounds, solids: room.solids(s) };
        const nav = new NavGrid(world, PLAYER_RADIUS, 4);
        const c = nav.cellOf(exit.approach.x, exit.approach.y);
        expect(nav.isWalkableCell(c.c, c.r)).toBe(true);
        expect(inRect(exit.rect, nav.center(c.c, c.r))).toBe(true);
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
