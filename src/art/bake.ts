/**
 * Baking: G-buffer surfaces × lighting states → Phaser textures.
 * Keeps a registry of where each baked texture sits in projected screen space.
 */

import type Phaser from 'phaser';
import { indicesToCanvas, shade, shadeRows, type LightingState } from './light';
import { PALETTE_U32 } from './palette';
import type { Surface } from './surface';

export interface BakedInfo {
  key: string;
  ox: number;
  oy: number;
  w: number;
  h: number;
}

const registry = new Map<string, BakedInfo>();

export function bakedInfo(key: string): BakedInfo {
  const info = registry.get(key);
  if (!info) throw new Error(`Texture not baked: ${key}`);
  return info;
}

export function hasBaked(key: string): boolean {
  return registry.has(key);
}

/**
 * Phaser keeps a second copy of every canvas it is handed, for reading single pixels out of it. Nothing here reads
 * them that way (`getPixelAlpha` draws into a canvas of its own, `refresh` only uploads, and a lost WebGL context
 * is restored from the canvas itself), and the copy is as big as the picture: over a whole game that came to more
 * than a hundred megabytes. So it is let go; `update()` would fetch it again.
 */
export function withoutCopy<T extends Phaser.Textures.CanvasTexture | null>(tex: T): T {
  if (tex) {
    const t = tex as unknown as Record<'imageData' | 'data' | 'pixels' | 'buffer', unknown>;
    t.imageData = t.data = t.pixels = t.buffer = null;
  }
  return tex;
}

export function addCanvasTexture(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement, ox = 0, oy = 0): BakedInfo {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  withoutCopy(scene.textures.addCanvas(key, canvas));
  const info = { key, ox, oy, w: canvas.width, h: canvas.height };
  registry.set(key, info);
  return info;
}

export function bakeSurface(scene: Phaser.Scene, key: string, surf: Surface, state: LightingState): BakedInfo {
  const idx = shade(surf, state);
  const cv = indicesToCanvas(idx, surf.w, surf.h, PALETTE_U32);
  return addCanvasTexture(scene, key, cv, surf.ox, surf.oy);
}

/** So many rows of a surface are lit before the clock is looked at again. */
const BAND = 8;

/**
 * The same picture as `bakeSurface`, lit a few rows at a time: `turn` is asked after every band and gives the page
 * its turn when it is time. (One light on one large background took a phone a third of a second in one piece.)
 */
export async function bakeSurfaceInBands(scene: Phaser.Scene, key: string, surf: Surface, state: LightingState, turn: () => Promise<void>): Promise<BakedInfo> {
  const idx = new Uint8Array(surf.w * surf.h).fill(255);
  for (let y = 0; y < surf.h; y += BAND) {
    shadeRows(surf, state, idx, y, Math.min(surf.h, y + BAND));
    await turn();
  }
  const cv = indicesToCanvas(idx, surf.w, surf.h, PALETTE_U32);
  return addCanvasTexture(scene, key, cv, surf.ox, surf.oy);
}

/**
 * The next animation frame. Falls back to a timer because animation frames stop in hidden tabs (e.g. when a
 * phone user switches apps while the game is loading).
 */
export function paintedFrame(): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(finish);
    setTimeout(finish, 32);
  });
}

/** How a bake takes its turns: what it waits for between two slices of work, and how long a slice is (ms). */
export interface BakePace {
  wait: () => Promise<void>;
  slice: () => number;
}
let pace: BakePace | null = null;

/**
 * Whoever starts the bakes says how they take their turns. Behind a loading note: long slices, then the next
 * frame. A room that is baked ahead while its neighbour is being played: short slices, and between them a quiet
 * moment of the game (rooms/bakeQueue).
 */
export function setBakePace(p: BakePace | null): void {
  pace = p;
}

/** Lets the browser breathe between heavy bake steps (keeps the loader animated). */
export function nextFrame(): Promise<void> {
  return pace ? pace.wait() : paintedFrame();
}

/**
 * How long a bake works in one piece before the page gets a turn (ms), if nobody says otherwise. Two frames: a
 * turn costs up to a whole frame of waiting each time, and with turns after every few milliseconds a slow device
 * spent more time waiting for frames than baking.
 */
const SLICE = 32;

/**
 * A bake's clock. The function it returns is called after every piece of work (a surface built, a few rows lit)
 * and gives the page a turn once those pieces have filled a slice. By the clock and not by the count: three heavy
 * jobs in a row held the picture (and the music) for a second.
 */
export function bakeClock(): () => Promise<void> {
  let since = performance.now();
  return async () => {
    if (performance.now() - since < (pace ? pace.slice() : SLICE)) return;
    await nextFrame();
    since = performance.now();
  };
}
