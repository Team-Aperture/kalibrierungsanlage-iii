import { describe, expect, it, vi } from 'vitest';
import { FakeEl, installFakeDom } from './fakedom';

vi.mock('phaser', () => ({ default: { BlendModes: { ADD: 1 }, Math: { RND: { uuid: () => 'test' } } } }));

// Three small rooms for the queue: `vor` leads to `offen` through an open door and to `zu` through one that a flag opens.
const baked: string[] = [];
const flags = { door: false };
vi.mock('../../src/game/rooms/index', async () => {
  const { nextFrame } = await import('../../src/art/bake');
  const room = (id: string, exits: Array<{ to: string; active?: () => boolean }>, guests?: string[]) => ({
    id,
    exits,
    guests,
    bake: async (_scene: unknown, progress: (p: number) => void) => {
      for (let i = 1; i <= 3; i++) {
        baked.push(`${id}.${i}`);
        progress(i / 3);
        await nextFrame();
      }
    },
  });
  return {
    ROOMS: {
      vor: room('vor', [{ to: 'offen' }, { to: 'zu', active: () => flags.door }, { to: 'vor' }]),
      offen: room('offen', [{ to: 'vor' }]),
      zu: room('zu', [{ to: 'vor' }], ['zottl']),
      // The first room of a chapter: somebody walks in with its opening scene.
      erst: room('erst', [], ['zottl']),
    },
  };
});

installFakeDom();
// Frames come by timer here (as in a hidden tab), so the queue's waiting can be watched.
delete (globalThis as Record<string, unknown>).requestAnimationFrame;

import { bakeSurface } from '../../src/art/bake';
import { lamp, lighting, runJobs, surfaceFor, type BakeJob } from '../../src/art/kit';
import { shade, shadeRows } from '../../src/art/light';
import { steel } from '../../src/art/shaders';
import type { Surface } from '../../src/art/surface';
import { bakeRoom, isBaked, neighbours, prewarm } from '../../src/game/rooms/bakeQueue';
import type { ExitDef } from '../../src/game/rooms/types';
import type { RoomId } from '../../src/state/types';

/** A scene as far as baking needs one: it keeps what was put into every texture. */
function fakeScene() {
  const made = new Map<string, Uint8ClampedArray>();
  const off: Array<() => void> = [];
  const scene = {
    textures: {
      exists: (k: string) => made.has(k),
      remove: (k: string) => void made.delete(k),
      addCanvas: (k: string, cv: FakeEl) => (made.set(k, cv.pixels ?? new Uint8ClampedArray(0)), { add: () => undefined }),
    },
    events: { once: (_e: string, fn: () => void) => void off.push(fn) },
  };
  return { scene: scene as never, made, shutdown: () => off.splice(0).forEach((fn) => fn()) };
}

const STATES = {
  hell: lighting('hell', 0.3, [lamp(20, 10, 40, 120, 1.4, 'amber'), lamp(-10, 30, 25, 90, 0.9, 'cold', { shadows: true })]),
  dunkel: lighting('dunkel', 0.08, [lamp(20, 10, 40, 60, 0.6, 'green')], { fog: { z0: 10, z1: -20, amount: 0.6 } }),
};
const build = (): Surface => {
  const s = surfaceFor([[0, 0, 0, 40, 30, 24]]);
  s.box(0, 0, 0, 40, 30, 24, (f) => (steel(f, 0.55, 7), true));
  s.box(8, 6, 24, 20, 16, 34, (f) => (steel(f, 0.7, 8), true));
  return s;
};
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

describe('lighting a surface a few rows at a time', () => {
  it('gives exactly the picture that lighting it in one go gives', () => {
    const s = build();
    for (const state of Object.values(STATES)) {
      const whole = shade(s, state);
      expect(new Set(whole).size).toBeGreaterThan(3);
      for (const band of [1, 3, 8, 1000]) {
        const out = new Uint8Array(s.w * s.h).fill(255);
        for (let y = 0; y < s.h; y += band) shadeRows(s, state, out, y, Math.min(s.h, y + band));
        expect(out, `${state.id}, ${band} rows at a time`).toEqual(whole);
      }
    }
  });
});

describe('the bake jobs of a room', () => {
  it('bake every job in every light, in order, to the same pixels as the plain bake', async () => {
    const order: string[] = [];
    const jobs: BakeJob[] = [
      { key: 'a', build, prepare: [() => void order.push('first'), () => void order.push('second')] },
      { key: 'b', build: () => (order.push('build b'), build()), lights: ['dunkel'] },
    ];
    const { scene, made } = fakeScene();
    const seen: number[] = [];
    const surfaces = await runJobs(scene, jobs, STATES, (p) => seen.push(p));
    expect(order).toEqual(['first', 'second', 'build b']);
    expect(seen).toEqual([0.5, 1]);
    expect([...made.keys()]).toEqual(['a@hell', 'a@dunkel', 'b@dunkel']);
    const plain = fakeScene();
    bakeSurface(plain.scene, 'a@hell', build(), STATES.hell);
    bakeSurface(plain.scene, 'a@dunkel', build(), STATES.dunkel);
    expect(made.get('a@hell')).toEqual(plain.made.get('a@hell'));
    expect(made.get('a@dunkel')).toEqual(plain.made.get('a@dunkel'));
    expect(made.get('b@dunkel')).toEqual(plain.made.get('a@dunkel'));
    expect([...surfaces.keys()]).toEqual(['a', 'b']);
  });

  it('let go of a G-buffer once its pictures are baked, and hand it back unchanged to whoever asks', async () => {
    let builds = 0;
    const { scene } = fakeScene();
    const surfaces = await runJobs(scene, [{ key: 'a', build: () => (builds++, build()) }], STATES, () => undefined);
    const s = surfaces.get('a')!;
    const fresh = build();
    // Where it lies and how big it is stays known without the buffer.
    expect([s.ox, s.oy, s.w, s.h]).toEqual([fresh.ox, fresh.oy, fresh.w, fresh.h]);
    expect(builds).toBe(1);
    for (const k of ['mat', 'alb', 'emi', 'depth', 'pos', 'nrm', 'owner'] as const) expect(Object.getOwnPropertyDescriptor(s, k)!.get, k).toBeTypeOf('function');
    // A screen that is mapped onto one of its faces reads positions and materials: they are the ones that were baked.
    expect(s.pos).toEqual(fresh.pos);
    expect(builds).toBe(2);
    for (const k of ['mat', 'alb', 'emi', 'depth', 'nrm', 'owner'] as const) expect(s[k], k).toEqual(fresh[k]);
    expect(builds).toBe(2);
  });
});

describe('baking the rooms next door', () => {
  const id = (r: string): RoomId => r as RoomId;
  const open = (e: ExitDef): boolean => !e.active || e.active(null as never);

  it('leaves out rooms behind an exit that is not open yet', () => {
    expect(neighbours(id('vor'))).toEqual(['offen', 'zu']);
    expect(neighbours(id('vor'), open)).toEqual(['offen']);
    flags.door = true;
    expect(neighbours(id('vor'), open)).toEqual(['offen', 'zu']);
    flags.door = false;
  });

  it('works only while the game is quiet, and a room nobody baked is finished for whoever walks in', async () => {
    const { scene, made, shutdown } = fakeScene();
    let quiet = false;
    prewarm(scene, id('vor'), open, () => quiet);
    await wait(700);
    // Somebody is walking: nothing at all has been started.
    expect(baked).toEqual([]);
    quiet = true;
    const since = performance.now();
    while (!baked.length && performance.now() - since < 5000) await wait(4);
    // Quiet for a while (not at once): the first piece of the open neighbour, and only of that one.
    expect(performance.now() - since).toBeGreaterThan(350);
    expect(baked).toEqual(['offen.1']);
    // Walking again in the middle of it: the work stops where it is.
    quiet = false;
    await wait(600);
    expect(baked).toEqual(['offen.1']);
    expect(isBaked(id('offen'))).toBe(false);
    // The player walks into that very room: now it is finished at once, and the loading note hears how far it is.
    const heard: number[] = [];
    await bakeRoom(scene, id('offen'), (p) => heard.push(p));
    expect(baked).toEqual(['offen.1', 'offen.2', 'offen.3']);
    expect(heard.at(-1)).toBe(1);
    expect(isBaked(id('offen'))).toBe(true);
    // The door that is shut: its room was never touched, and walking in bakes it.
    quiet = true;
    await wait(1200);
    expect(baked.some((b) => b.startsWith('zu'))).toBe(false);
    expect(isBaked(id('zu'))).toBe(false);
    await bakeRoom(scene, id('zu'));
    expect(baked.slice(3)).toEqual(['zu.1', 'zu.2', 'zu.3']);
    expect(isBaked(id('zu'))).toBe(true);
    // Nobody is drawn behind the loading note: that would only make it stay longer.
    expect([...made.keys()]).toEqual([]);
    shutdown();
  });

  it('draws the guests of the room that is being played in the quiet, before their scene', async () => {
    const { scene, made, shutdown } = fakeScene();
    let quiet = false;
    prewarm(scene, id('zu'), open, () => quiet);
    await wait(700);
    expect([...made.keys()]).toEqual([]);
    quiet = true;
    const since = performance.now();
    while (made.size < 6 && performance.now() - since < 20_000) await wait(20);
    expect([...made.keys()]).toEqual([0, 1, 2, 3, 4, 5].map((l) => `actor.zottl@${l}`));
    shutdown();
  });

  it('draws them at once where the wait costs nothing (a chapter’s first room, with its film running)', async () => {
    const { scene, made } = fakeScene();
    baked.length = 0;
    await bakeRoom(scene, id('erst'), undefined, true);
    expect(baked).toEqual(['erst.1', 'erst.2', 'erst.3']);
    expect([...made.keys()]).toEqual([0, 1, 2, 3, 4, 5].map((l) => `actor.zottl@${l}`));
    // Asked again (the chapter is played once more): nothing is left to do.
    made.clear();
    await bakeRoom(scene, id('erst'), undefined, true);
    expect(baked.length).toBe(3);
    expect(made.size).toBe(0);
  });

  it('bakes a room behind a door as soon as the door is open, in the quiet', async () => {
    baked.length = 0;
    const { scene, shutdown } = fakeScene();
    // A fourth room would be needed to see it happen: `vor` itself is the only one left unbaked.
    prewarm(scene, id('offen'), open, () => true);
    const since = performance.now();
    while (!isBaked(id('vor')) && performance.now() - since < 20_000) await wait(20);
    expect(baked).toEqual(['vor.1', 'vor.2', 'vor.3']);
    expect(isBaked(id('vor'))).toBe(true);
    shutdown();
  });
});
