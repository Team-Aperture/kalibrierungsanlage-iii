import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { BlendModes: { ADD: 1 }, Math: { RND: { uuid: () => 'test' } } } }));

import { ROOMS } from '../../src/game/rooms';
import type { RoomId } from '../../src/state/types';

const KINDS = ['r3mi', 'vtgm', 'gun', 'zottl', 'h1', 'hatzz', 'brad', 'crow', 'pruefer'];

describe('who comes into a room with one of its scenes', () => {
  it('is drawn ahead where a first appearance used to stop the scene', () => {
    // N3-CR0W pushes his television into the foyer; H1 and HATZZ drop off their plates in the workshop.
    expect(ROOMS.foyer.guests).toContain('crow');
    expect(ROOMS.werkstatt.guests).toEqual(['h1', 'hatzz']);
  });

  it('is somebody the game knows, and is named once', () => {
    for (const room of Object.values(ROOMS)) {
      const g = room.guests ?? [];
      expect(new Set(g).size, room.id).toBe(g.length);
      for (const kind of g) expect(KINDS, `${room.id}: ${kind}`).toContain(kind);
    }
  });

  it('includes everybody a scene written in the room’s own file brings in', () => {
    const dir = new URL('../../src/game/rooms/', import.meta.url);
    const files = [
      ...['', 'k0/', 'k1/', 'k2/', 'k3/', 'k4/'].flatMap((sub) =>
        readdirSync(new URL(sub, dir))
          .filter((f) => f.endsWith('.ts'))
          .map((f) => [f.replace('.ts', ''), readFileSync(new URL(sub + f, dir), 'utf8')] as const),
      ),
    ];
    let found = 0;
    for (const [name, text] of files) {
      if (!(name in ROOMS)) continue;
      const guests = ROOMS[name as RoomId].guests ?? [];
      for (const m of text.matchAll(/addActor\(\{[^}]*\bkind: '(\w+)'/g)) {
        found++;
        expect(guests, `${name}: a scene adds ${m[1]}`).toContain(m[1]);
      }
    }
    // The check has something to check (the rooms of Kapitel 1 and 3 write such scenes in their own files).
    expect(found).toBeGreaterThan(10);
  });
});
