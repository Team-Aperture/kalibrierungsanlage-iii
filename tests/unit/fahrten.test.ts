import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { BlendModes: { ADD: 1 }, Math: { RND: { uuid: () => 'test' } } } }));

import type { Fahrt } from '../../src/film/umlauf';
import { along, opposite, SPACING, storey, type Level } from '../../src/film/shots/haus';
import { lage, plan, type Plan } from '../../src/game/k2/fahrten';
import { FLOORS } from '../../src/game/k2/story';
import { ROOMS } from '../../src/game/rooms';
import type { GameState } from '../../src/state/gameState';
import type { RoomId } from '../../src/state/types';
import { atK2, K2_STEPS } from './k2steps';

const SEEN = ['k2.fahrt.unten', 'k2.fahrt.offen', 'k2.fahrt.oben', 'k2.hut.wels'];

/** In the middle of Kapitel 2, standing in `room`; `open` are the films that have not been seen. */
function standing(room: RoomId, open: string[], more: string[] = []): GameState {
  const s = atK2(5);
  s.data.room = room;
  for (const f of SEEN) s.data.flags[f] = !open.includes(f);
  for (const f of more) s.data.flags[f] = true;
  return s;
}
const pairs = FLOORS.flatMap((a) => FLOORS.filter((b) => b !== a).map((b) => ({ from: a, to: b })));
const houses = (p: Plan): Fahrt[] => p.films.flatMap((f) => f.shots).filter((s): s is Fahrt => 'stops' in s);
const side = (s: number): 0 | 1 => (along(s).x < 0 ? 0 : 1);
/** The storeys one passes, in the order in which their numbers go by. */
const passed = (shot: Fahrt): Level[] => {
  const seen: Level[] = [];
  const end = shot.stops[shot.stops.length - 1];
  for (let s = shot.stops[0]; s <= end; s++) if (seen[seen.length - 1] !== storey(s)) seen.push(storey(s));
  return seen;
};

describe('rides in the Umlaufaufzug', () => {
  it('knows the storeys', () => {
    expect(pairs).toHaveLength(12);
    for (const f of FLOORS) expect(standing(f.room, []).room).toBe(f.room);
  });

  it('every ride starts at the storey one leaves and ends at the one that was pressed', () => {
    for (const { from, to } of pairs)
      for (const open of [['k2.fahrt.offen', 'k2.fahrt.oben'], ['k2.fahrt.offen'], ['k2.fahrt.oben']]) {
        const p = plan(standing(from.room, open), to.room);
        const name = `${from.level} → ${to.level}`;
        const up = to.level > from.level;
        expect([p.on, p.off], name).toEqual(up ? [0, 0] : [1, 1]);
        for (const shot of houses(p)) {
          const way = passed(shot);
          expect(way[0], `${name}: where it begins`).toBe(from.level);
          expect(way[way.length - 1], `${name}: where it ends`).toBe(to.level);
          expect(way, `${name}: straight there`).toHaveLength(Math.abs(to.level - from.level) + 1);
          for (const s of shot.stops) expect(side(s), `${name}: which side`).toBe(up ? 0 : 1);
        }
      }
  });

  it('the ride from the bug report: from 2 to 1 the numbers are 2 and 1', () => {
    const [shot] = houses(plan(standing('lichthof', ['k2.fahrt.offen']), 'fundbuero'));
    expect(passed(shot)).toEqual([2, 1]);
  });

  it('there is a film for every first ride that should have one, and none for the others', () => {
    for (const { from, to } of pairs) {
      const p = plan(standing(from.room, ['k2.fahrt.offen', 'k2.fahrt.oben']), to.room);
      expect(p.films.map((f) => f.flag)).toEqual(to.level === -1 ? [] : [to.level === 2 ? 'k2.fahrt.oben' : 'k2.fahrt.offen']);
      expect(plan(standing(from.room, []), to.room).films).toEqual([]);
    }
  });

  it('the very first ride goes round the bottom, and HATZZ reads the right numbers on the way up', () => {
    const words: Record<number, string> = { 0: 'Null ist unsere', 1: 'Eins ist unsere', 2: 'Zwei ist unsere' };
    for (const to of FLOORS.filter((f) => f.level >= 0)) {
      const p = plan(standing('werkstatt', SEEN.slice(0, 3)), to.room);
      expect([p.on, p.off]).toEqual([1, 0]);
      expect(p.films.map((f) => f.flag)).toEqual(['k2.fahrt.unten']);
      const [shot] = houses(p);
      expect(passed(shot)).toEqual(([-1, 0, 1, 2] as Level[]).filter((n) => n <= to.level));
      const last = shot.beats[shot.beats.length - 1].text!;
      expect(last).toContain(words[to.level]);
      expect(last.length).toBeLessThanOrEqual(190);
      expect(side(shot.stops[0])).toBe(1);
      expect(side(shot.stops[shot.stops.length - 1])).toBe(0);
    }
  });

  it('with the hats it also goes down first, and whatever follows comes up from the bottom', () => {
    for (const { from, to } of pairs) {
      const p = plan(standing(from.room, ['k2.hut.wels', 'k2.fahrt.offen', 'k2.fahrt.oben'], ['k2.hut']), to.room);
      expect([p.on, p.off]).toEqual([1, 0]);
      const [down, up] = houses(p);
      expect(passed(down)[0]).toBe(from.level);
      expect(passed(down)[passed(down).length - 1]).toBe(-1);
      if (!up) continue;
      expect(passed(up)[0]).toBe(-1);
      expect(passed(up)[passed(up).length - 1]).toBe(to.level);
    }
  });

  it('R-3MI is right across, on the other side, while he is calling', () => {
    for (const from of FLOORS.filter((f) => f.level < 2)) {
      const [shot] = houses(plan(standing(from.room, ['k2.fahrt.oben']), 'lichthof'));
      const call = shot.beats.findIndex((b) => b.who === 'R-3MI');
      expect(call).toBeGreaterThan(0);
      const cabin = opposite((shot.stops[call] + shot.stops[call + 1]) / 2);
      for (const s of [shot.stops[call], shot.stops[call + 1]]) {
        const [me, he] = [along(s), along(s - cabin * SPACING)];
        expect(me.x * he.x).toBeLessThan(0);
        expect(Math.abs(me.y - he.y)).toBeLessThan(80);
      }
    }
  });

  it('the house in the film shows everybody in the room they are really in', () => {
    for (let i = 0; i < K2_STEPS.length; i++) {
      const s = atK2(i);
      const { who } = lage(s);
      const inRoom = (room: RoomId, id: string): boolean => ROOMS[room].cast!.some((a) => a.id === id && a.when(s));
      for (const id of ['vtgm', 'zottl', 'gun'] as const) {
        const name = `${K2_STEPS[i].name}: ${id}`;
        expect(who[id] === 'fund', `${name} in the Fundbüro`).toBe(inRoom('fundbuero', id));
        expect(who[id] === 'hof', `${name} in the Lichthof`).toBe(inRoom('lichthof', id));
      }
      expect(who.brad, `${K2_STEPS[i].name}: brad`).toBe(inRoom('werkstatt', 'brad'));
    }
  });

  it('nobody is ever taken past the end of a lane', () => {
    for (const { from, to } of pairs)
      for (const shot of houses(plan(standing(from.room, ['k2.fahrt.offen', 'k2.fahrt.oben']), to.room)))
        for (let i = 1; i < shot.stops.length; i++) expect(shot.stops[i]).toBeGreaterThan(shot.stops[i - 1]);
  });
});
