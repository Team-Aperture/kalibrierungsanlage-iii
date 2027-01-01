/**
 * Actor sprite registry: the cast's frame generators (see the modules next to this
 * file) turned into lit Phaser textures on first use. Like the player, every actor
 * exists at several brightness levels; a level is the base frames stepped up or down
 * their own palette ramps (never tinted), so sprites stay inside the 28 colours.
 */

import type Phaser from 'phaser';
import { withoutCopy } from '../bake';
import { stepped } from '../brand/fx';
import { C, PALETTE_U32 } from '../palette';
import { buildBrad } from './bradf1sh';
import { buildGunibande } from './gunibande';
import { buildR3mi } from './r3mi';
import { buildCrow } from './n3cr0w';
import { Reel } from './klappen';
import { buildPruefer, prueferPortrait } from './pruefer';
import { buildH1, buildHatzz } from './schluessel';
import { buildVtgm } from './vtgm';
import { buildZottl } from './zottl';

export interface ActorAnim {
  frames: number[];
  fps: number;
  loop: boolean;
}

export interface ActorFrames {
  w: number;
  h: number;
  ax: number;
  ay: number;
  frames: Uint8Array[];
  anims: Record<string, ActorAnim>;
  portraits?: Record<string, Uint8Array>;
  /** Palette colours that shine by themselves (eyes, status bands): never relit. */
  glow?: number[];
  /** Brightest relight step; characters whose colour matters stay at 0 (default 1). */
  maxStep?: number;
  /** Per frame: where a hat sits (relative to the feet) and how far the head leans. */
  heads?: Array<[x: number, y: number, tilt: number]>;
  /** Per frame: the middle of a split-flap display (relative to the feet) and its lean, or null from behind. */
  display?: Array<[x: number, y: number, tilt: number] | null>;
}

export type ActorKind = 'r3mi' | 'vtgm' | 'gun' | 'zottl' | 'h1' | 'hatzz' | 'brad' | 'crow' | 'pruefer';

const BUILDERS: Record<ActorKind, () => ActorFrames> = {
  // Their eyes shine by themselves: a dim hall does not put them out.
  r3mi: () => ({ ...buildR3mi(), glow: [C.G1, C.G2, C.MINT, C.CYAN] }),
  vtgm: () => ({ ...buildVtgm(), glow: [C.RED_D, C.RED, C.SALMON, C.PEACH] }),
  // Orange feet, a brass ring, a yellow marker: colours that matter are not bleached by bright rooms.
  gun: () => ({ ...buildGunibande(), maxStep: 0 }),
  zottl: () => ({ ...buildZottl(), maxStep: 0 }),
  h1: buildH1,
  hatzz: buildHatzz,
  brad: buildBrad,
  crow: buildCrow,
  pruefer: buildPruefer,
};

/** Palette steps per light level (dark → bright), matching the player's six levels. */
export const ACTOR_LIGHT_STEPS = [-3, -2, -1, -1, 0, 1];

const cache = new Map<ActorKind, ActorFrames>();

export function actorFrames(kind: ActorKind): ActorFrames {
  let a = cache.get(kind);
  if (!a) {
    a = BUILDERS[kind]();
    cache.set(kind, a);
  }
  return a;
}

export const actorTexture = (kind: ActorKind, level: number) => `actor.${kind}@${level}`;

/** One frame of an actor at another brightness (palette steps along its own ramps). */
export function relit(a: ActorFrames, src: Uint8Array, steps: number): Uint8Array {
  steps = Math.min(steps, a.maxStep ?? 1);
  if (steps === 0) return src;
  const out = new Uint8Array(src.length);
  for (let i = 0; i < src.length; i++) out[i] = src[i] === 255 || a.glow?.includes(src[i]) ? src[i] : stepped(src[i], steps);
  return out;
}

/** The light level of people inside a monochrome screen (LightingState.mono). */
export const MONO_LEVEL = ACTOR_LIGHT_STEPS.length;

/** One of the few colours of a monochrome room, by brightness (0…1). */
const monoPick = (four: readonly number[], v: number): number =>
  // Figures use the whole range: their dark parts are the screen's darkest green, faces its lightest.
  PALETTE_U32[four[Math.max(0, Math.min(four.length - 1, Math.floor((v * 1.35 - 0.04) * four.length)))]];
/** The same for a single palette colour. */
export function monoOf(c: number, four: readonly number[]): number {
  const v = PALETTE_U32[c];
  return monoPick(four, ((v & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + ((v >> 16) & 255) * 0.11) / 256);
}

/** Which colours a monochrome sheet was last painted in. */
const monoRamp = new Map<string, string>();

/** Recolours a sprite sheet with the few colours of a monochrome room, by brightness; frames are kept. */
export function ensureMonoSheet(scene: Phaser.Scene, base: string, four: readonly number[]): void {
  const key = `${base}@${MONO_LEVEL}`;
  const old = scene.textures.exists(key) ? (scene.textures.get(key) as Phaser.Textures.CanvasTexture) : null;
  // One room is green, another one red: whoever has been in the first must not stay green in the second.
  if (old && monoRamp.get(key) === four.join()) return;
  monoRamp.set(key, four.join());
  const src = scene.textures.get(`${base}@4`);
  const from = src.getSourceImage() as HTMLCanvasElement;
  const cv = old?.canvas ?? document.createElement('canvas');
  if (!old) {
    cv.width = from.width;
    cv.height = from.height;
  }
  // Read here, and once more when it becomes a texture.
  const g = cv.getContext('2d', { willReadFrequently: true })!;
  g.clearRect(0, 0, cv.width, cv.height);
  g.drawImage(from, 0, 0);
  const img = g.getImageData(0, 0, cv.width, cv.height);
  const u32 = new Uint32Array(img.data.buffer);
  for (let i = 0; i < u32.length; i++) {
    if (!img.data[i * 4 + 3]) continue;
    u32[i] = monoPick(four, (img.data[i * 4] * 0.3 + img.data[i * 4 + 1] * 0.59 + img.data[i * 4 + 2] * 0.11) / 256);
  }
  g.putImageData(img, 0, 0);
  if (old) {
    old.refresh();
    return;
  }
  const tex = withoutCopy(scene.textures.addCanvas(key, cv))!;
  for (const name of src.getFrameNames()) {
    const f = src.frames[name as keyof typeof src.frames] as Phaser.Textures.Frame;
    tex.add(Number(name), 0, f.cutX, f.cutY, f.cutWidth, f.cutHeight);
  }
}

/**
 * Builds (once) the sprite sheets of an actor for every light level, in pieces: first all the frames are drawn,
 * then one sheet per level is put together, and after every piece the caller may give the page a turn. A room
 * draws the guests of its scenes ahead like this (rooms/bakeQueue); drawn in one go at the moment somebody walks
 * in, N3-CR0W alone held a scene for more than a second.
 */
export function* drawActorTextures(scene: Phaser.Scene, kind: ActorKind): Generator<void, ActorFrames> {
  const fresh = !cache.has(kind);
  const a = actorFrames(kind);
  if (fresh) yield;
  const cols = Math.min(16, a.frames.length);
  const rows = Math.ceil(a.frames.length / cols);
  // Kept outside the canvas: asking it for its width once per pixel costs more than painting the pixel.
  const width = cols * a.w;
  for (const [level, steps] of ACTOR_LIGHT_STEPS.entries()) {
    // Asked for every level: somebody may have walked in while the sheets were still being made.
    if (scene.textures.exists(actorTexture(kind, level))) continue;
    const cv = document.createElement('canvas');
    cv.width = width;
    cv.height = rows * a.h;
    const ctx = cv.getContext('2d')!;
    const img = ctx.createImageData(cv.width, cv.height);
    const u32 = new Uint32Array(img.data.buffer);
    // What every colour of the palette turns into at this brightness, looked up once instead of for every pixel.
    const lit = new Uint32Array(256);
    relit(a, Uint8Array.from(PALETTE_U32, (_v, c) => c), steps).forEach((to, c) => (lit[c] = PALETTE_U32[to]));
    a.frames.forEach((f, i) => {
      const at = Math.floor(i / cols) * a.h * width + (i % cols) * a.w;
      for (let y = 0, k = 0; y < a.h; y++) for (let x = 0; x < a.w; x++, k++) u32[at + y * width + x] = lit[f[k]];
    });
    ctx.putImageData(img, 0, 0);
    const tex = withoutCopy(scene.textures.addCanvas(actorTexture(kind, level), cv))!;
    a.frames.forEach((_f, i) => tex.add(i, 0, (i % cols) * a.w, Math.floor(i / cols) * a.h, a.w, a.h));
    yield;
  }
  return a;
}

/** The same at once: whoever is placed in a room needs all of it now. */
export function ensureActorTextures(scene: Phaser.Scene, kind: ActorKind): ActorFrames {
  const pieces = drawActorTextures(scene, kind);
  for (;;) {
    const piece = pieces.next();
    if (piece.done) return piece.value;
  }
}

/** A 32×32 portrait as a canvas (for the dialogue box), or null. */
export function portraitCanvas(kind: ActorKind, mood: string): HTMLCanvasElement | null {
  const a = actorFrames(kind);
  // The inspector's face is whatever stands on it.
  const p = kind === 'pruefer' && mood !== 'neutral' ? prueferPortrait(mood) : (a.portraits?.[mood] ?? (a.portraits ? Object.values(a.portraits)[0] : undefined));
  if (!p) return null;
  const cv = document.createElement('canvas');
  cv.width = 32;
  cv.height = 32;
  paint(cv, p);
  return cv;
}

function paint(cv: HTMLCanvasElement, p: Uint8Array): void {
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(32, 32);
  const u32 = new Uint32Array(img.data.buffer);
  for (let i = 0; i < 32 * 32; i++) u32[i] = p[i] === 255 ? 0 : PALETTE_U32[p[i]];
  ctx.putImageData(img, 0, 0);
}

/** The inspector's portrait while his flaps turn from one word to the next. */
export function klappenPortrait(reel: Reel): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 32;
  const show = (): void => paint(cv, prueferPortrait(reel.text, reel.turning));
  show();
  const timer = window.setInterval(() => {
    reel.tick(0.045);
    show();
    if (reel.still) window.clearInterval(timer);
  }, 45);
  return cv;
}
