/**
 * NPC actor: an animated, depth-sorted character in world space. Actors walk on the
 * room's navigation grid, face one of four screen directions, play named actions
 * ("idle", "walk", "talk", "press", …) and can show a tiny pixel-text callout above
 * their head for ambient remarks. Light follows the baked room lighting like the
 * player's, by switching between pre-stepped palette sheets.
 */

import type Phaser from 'phaser';
import { toScreen, type Vec2 } from '../../core/projection';
import type { SortBox } from '../../core/depthSort';
import { actorTexture, ensureActorTextures, type ActorFrames, type ActorKind } from '../../art/actors';
import { drawText, textWidth } from '../../art/font';
import { C, PALETTE_U32 } from '../../art/palette';
import { hasHat } from '../../art/actors/hut';
import { Hat } from './Hat';
import { Klappen } from './Klappen';

export type ActorFacing = 'se' | 'sw' | 'ne' | 'nw';

/** Screen-facing from a world-space direction (x → screen down-right, y → down-left). */
export function facingFromDir(dx: number, dy: number): ActorFacing {
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'se' : 'nw';
  return dy >= 0 ? 'sw' : 'ne';
}

export interface ActorOpts {
  id: string;
  kind: ActorKind;
  x: number;
  y: number;
  facing?: ActorFacing;
  /** Footprint radius (collision when solid, sorting). */
  radius?: number;
  height?: number;
  speed?: number;
  /** Floor height (actors seen below a gallery stand at a negative z). */
  z?: number;
}

/** How far a figure reaches above its feet in the picture, so that a bubble sits on the head and not on the face. */
const tops = new WeakMap<ActorFrames, number>();
function headroom(a: ActorFrames): number {
  let top = tops.get(a);
  if (top === undefined) {
    const f = a.frames[a.anims.idle_sw?.frames[0] ?? 0];
    top = a.ay - Math.floor(f.findIndex((c) => c !== 255) / a.w) + 3;
    tops.set(a, top);
  }
  return top;
}

/** The texture of a tiny pixel-text bubble, built once per text. */
export function calloutTexture(scene: Phaser.Scene, line: string): string {
  // The pixel font has no ellipsis of its own.
  const text = line.replace(/…/g, '...');
  const key = `callout.${text}`;
  if (scene.textures.exists(key)) return key;
  const w = textWidth(text) + 4;
  const h = 9;
  const buf = new Uint8Array(w * h).fill(C.S2);
  for (let x = 0; x < w; x++) {
    buf[x] = C.S6;
    buf[(h - 2) * w + x] = C.S6;
  }
  for (let y = 0; y < h - 1; y++) {
    buf[y * w] = C.S6;
    buf[y * w + w - 1] = C.S6;
  }
  // little tail
  const tx = Math.floor(w / 2);
  buf[(h - 1) * w + tx] = C.S6;
  for (let x = 0; x < w; x++) if (x !== tx) buf[(h - 1) * w + x] = 255;
  buf[0] = 255;
  buf[w - 1] = 255;
  drawText(buf, w, h, text, 2, 2, C.WHITE);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const u32 = new Uint32Array(img.data.buffer);
  for (let i = 0; i < w * h; i++) u32[i] = buf[i] === 255 ? 0 : PALETTE_U32[buf[i]];
  ctx.putImageData(img, 0, 0);
  scene.textures.addCanvas(key, cv);
  return key;
}

export class Actor {
  readonly id: string;
  readonly kind: ActorKind;
  x: number;
  y: number;
  facing: ActorFacing;
  readonly radius: number;
  readonly height: number;
  speed: number;
  z: number;
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly shadow: Phaser.GameObjects.Image;
  readonly box: SortBox = { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0 };
  readonly frames: ActorFrames;
  private action = 'idle';
  private animT = 0;
  private frame = 0;
  private once: (() => void) | null = null;
  private path: Vec2[] | null = null;
  private pathDone: ((ok: boolean) => void) | null = null;
  private level = 3;
  private calloutObj: Phaser.GameObjects.Image | null = null;
  private calloutTimer = 0;
  private jump: { from: [number, number, number]; to: [number, number, number]; t: number; ms: number; up: number; done: () => void } | null = null;
  /** Height above whatever is below, in the middle of a jump. */
  private arc = 0;
  /** Hidden actors are not drawn and not sorted. */
  visible = true;
  /** H1's and HATZZ's tall hats; not there until somebody finds them. */
  readonly hat: Hat | null;
  /** The inspector's face. */
  readonly klappen: Klappen | null;
  /** Hats stand still with reduced motion. */
  calm = false;
  /** Sitting on the floor until the next step; only for those who have a picture of it. */
  seated = false;

  constructor(
    private scene: Phaser.Scene,
    o: ActorOpts,
  ) {
    this.id = o.id;
    this.kind = o.kind;
    this.x = o.x;
    this.y = o.y;
    this.facing = o.facing ?? 'sw';
    this.radius = o.radius ?? 5;
    this.height = o.height ?? 24;
    this.speed = o.speed ?? 42;
    this.z = o.z ?? 0;
    this.frames = ensureActorTextures(scene, o.kind);
    this.shadow = scene.add.image(0, 0, 'player.shadow').setOrigin(0.5, 0.5).setDepth(6);
    this.sprite = scene.add.sprite(0, 0, actorTexture(o.kind, this.level), 0).setOrigin(this.frames.ax / this.frames.w, this.frames.ay / this.frames.h);
    this.hat = hasHat(o.kind) ? new Hat(scene, o.kind, o.id) : null;
    this.klappen = this.frames.display ? new Klappen(scene, o.id) : null;
    this.syncBox();
    this.applyFrame();
  }

  private animName(action: string): string {
    const a = this.frames.anims;
    if (this.seated && a[`sitz_${action}_se`]) return this.animName(`sitz_${action}`);
    const want = `${action}_${this.facing}`;
    if (a[want]) return want;
    // Front-only actions fall back to the nearest front facing.
    const front = this.facing === 'ne' ? 'se' : this.facing === 'nw' ? 'sw' : this.facing;
    if (a[`${action}_${front}`]) return `${action}_${front}`;
    if (a[`${action}_se`]) return `${action}_se`;
    return a[`idle_${this.facing}`] ? `idle_${this.facing}` : Object.keys(a)[0];
  }

  /** Loops an action (idle, walk, talk…). */
  play(action: string): void {
    if (this.action === action && !this.once) return;
    this.action = action;
    this.animT = 0;
    this.once = null;
    this.applyFrame();
  }

  /** Plays a one-shot action and resolves when its last frame has shown; then idles. */
  playOnce(action: string, hold = false): Promise<void> {
    return new Promise((resolve) => {
      this.once?.();
      this.action = action;
      this.animT = 0;
      const anim = this.frames.anims[this.animName(action)];
      // Safety net: a scene must never wait forever on an animation (actor removed, paused tab).
      const limit = anim ? (anim.frames.length / anim.fps) * 1000 + 1500 : 0;
      let settled = false;
      const timer = window.setTimeout(() => finish(), limit);
      const finish = (): void => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (this.once === finish) this.once = null;
        if (!hold && this.action === action) this.action = 'idle';
        resolve();
      };
      this.once = finish;
      this.applyFrame();
    });
  }

  get currentAction(): string {
    return this.action;
  }

  sit(): void {
    this.seated = this.hasAction('sitz_idle');
    this.applyFrame();
  }

  face(f: ActorFacing): void {
    if (this.facing === f) return;
    this.facing = f;
    this.applyFrame();
  }

  faceTowards(x: number, y: number): void {
    this.face(facingFromDir(x - this.x, y - this.y));
  }

  /** Follows world-space points; resolves true when arrived. */
  follow(points: Vec2[]): Promise<boolean> {
    this.cancel();
    this.land();
    if (!points.length) return Promise.resolve(true);
    this.path = points.slice();
    this.seated = false;
    this.play(this.walkAction);
    return new Promise((resolve) => (this.pathDone = resolve));
  }

  cancel(): void {
    if (!this.path) return;
    this.path = null;
    const r = this.pathDone;
    this.pathDone = null;
    this.play('idle');
    r?.(false);
  }

  /** Z0TTL rolls; everyone else walks. */
  get walkAction(): string {
    return this.frames.anims.walk_se ? 'walk' : 'roll';
  }

  hasAction(action: string): boolean {
    return !!(this.frames.anims[`${action}_se`] || this.frames.anims[`${action}_sw`]);
  }

  get walking(): boolean {
    return this.path !== null;
  }

  teleport(x: number, y: number, facing?: ActorFacing): void {
    this.cancel();
    this.land();
    this.x = x;
    this.y = y;
    if (facing) this.facing = facing;
    this.syncBox();
    this.applyFrame();
  }

  /** A little jump, for example onto a bench. The shadow stays on whatever is below. */
  hop(x: number, y: number, z: number, facing?: ActorFacing, ms = 420): Promise<void> {
    this.cancel();
    this.land();
    if (facing) this.face(facing);
    return new Promise((resolve) => {
      // Like the one-shot actions: nobody may wait forever for somebody who has been removed.
      const timer = window.setTimeout(() => this.land(), ms + 1200);
      const done = (): void => {
        window.clearTimeout(timer);
        resolve();
      };
      this.jump = { from: [this.x, this.y, this.z], to: [x, y, z], t: 0, ms, up: 8 + Math.max(0, z - this.z) * 0.5, done };
    });
  }

  /** Ends a jump where it was supposed to end. */
  private land(): void {
    const j = this.jump;
    if (!j) return;
    this.jump = null;
    [this.x, this.y, this.z] = j.to;
    this.arc = 0;
    this.syncBox();
    j.done();
  }

  /** Moves without a path and without restarting the animation (companions, who drift along). */
  drift(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.syncBox();
  }

  setVisible(v: boolean): void {
    this.visible = v;
    this.sprite.setVisible(v);
    this.shadow.setVisible(v);
    if (!v) {
      this.calloutObj?.setVisible(false);
      this.hat?.img.setVisible(false);
      this.klappen?.img.setVisible(false);
    }
  }

  /** `four` are the colours of a monochrome room. */
  setLightLevel(level: number, four: readonly number[] | null = null): void {
    this.hat?.light(level, four);
    this.klappen?.light(level, four);
    if (level === this.level) return;
    this.level = level;
    this.applyFrame();
  }

  /** A tiny pixel-text bubble above the head (ambient remarks, "!", "?", "♥"). */
  callout(text: string, ms = 1800): void {
    const key = calloutTexture(this.scene, text);
    if (!this.calloutObj) this.calloutObj = this.scene.add.image(0, 0, key).setOrigin(0.5, 1).setDepth(9300);
    this.calloutObj.setTexture(key).setVisible(this.visible);
    this.calloutTimer = ms / 1000;
    this.placeCallout();
  }

  update(dt: number): void {
    if (this.jump) {
      const j = this.jump;
      j.t += dt * 1000;
      const k = Math.min(1, j.t / j.ms);
      if (k >= 1) this.land();
      else {
        this.x = j.from[0] + (j.to[0] - j.from[0]) * k;
        this.y = j.from[1] + (j.to[1] - j.from[1]) * k;
        this.z = j.from[2] + (j.to[2] - j.from[2]) * k;
        this.arc = Math.sin(k * Math.PI) * j.up;
        this.syncBox();
      }
    }
    // Path following.
    if (this.path) {
      let left = this.speed * dt;
      while (left > 0 && this.path.length) {
        const t = this.path[0];
        const dx = t.x - this.x;
        const dy = t.y - this.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.01) {
          this.path.shift();
          continue;
        }
        this.face(facingFromDir(dx, dy));
        const step = Math.min(d, left);
        this.x += (dx / d) * step;
        this.y += (dy / d) * step;
        left -= step;
        if (step >= d) this.path.shift();
      }
      if (!this.path.length) {
        this.path = null;
        const r = this.pathDone;
        this.pathDone = null;
        this.play('idle');
        r?.(true);
      }
      this.syncBox();
    }
    // Animation.
    const anim = this.frames.anims[this.animName(this.action)];
    if (anim) {
      this.animT += dt;
      const n = anim.frames.length;
      let i = Math.floor(this.animT * anim.fps);
      // A one-shot ends after one full cycle – also for actions that loop (wave, hold).
      if (i >= n && this.once) {
        const done = this.once;
        done();
      }
      if (!anim.loop && i >= n) i = n - 1;
      const f = anim.frames[anim.loop ? i % n : Math.min(i, n - 1)];
      if (f !== this.frame) {
        this.frame = f;
        this.sprite.setFrame(f);
      }
    }
    const head = this.hat && this.frames.heads?.[this.frame];
    if (head) this.hat!.update(dt, this.sprite.x + head[0], this.sprite.y + head[1], head[2], this.visible, this.calm);
    if (this.klappen) {
      const at = this.frames.display![this.frame];
      this.klappen.update(dt, this.sprite.x + (at?.[0] ?? 0), this.sprite.y + (at?.[1] ?? 0), at?.[2] ?? 0, this.visible && !!at, this.calm, this.action === 'talk');
    }
    if (this.calloutObj?.visible) {
      this.calloutTimer -= dt;
      if (this.calloutTimer <= 0) this.calloutObj.setVisible(false);
      else this.placeCallout();
    }
  }

  /** Stays with the back to us even while speaking. Only for somebody who was asked to turn round. */
  keepsBack = false;

  /** Where the top of the figure is, for everything that should float above it. */
  get top(): number {
    return headroom(this.frames);
  }

  private placeCallout(): void {
    if (!this.calloutObj) return;
    const s = toScreen(this.x, this.y, this.z);
    this.calloutObj.setPosition(Math.round(s.sx), Math.round(s.sy - this.top));
  }

  private applyFrame(): void {
    const anim = this.frames.anims[this.animName(this.action)];
    const f = anim ? anim.frames[0] : 0;
    this.frame = f;
    this.sprite.setTexture(actorTexture(this.kind, this.level), f);
    const s = toScreen(this.x, this.y, this.z);
    this.sprite.setPosition(Math.round(s.sx), Math.round(s.sy - this.arc));
    this.shadow.setPosition(Math.round(s.sx), Math.round(s.sy));
  }

  syncBox(): void {
    const r = this.radius;
    this.box.x0 = this.x - r;
    this.box.x1 = this.x + r;
    this.box.y0 = this.y - r;
    this.box.y1 = this.y + r;
    this.box.z0 = this.z;
    this.box.z1 = this.z + this.height;
    const s = toScreen(this.x, this.y, this.z);
    this.sprite.setPosition(Math.round(s.sx), Math.round(s.sy - this.arc));
    this.shadow.setPosition(Math.round(s.sx), Math.round(s.sy));
  }

  destroy(): void {
    this.sprite.destroy();
    this.shadow.destroy();
    this.hat?.destroy();
    this.klappen?.destroy();
    this.calloutObj?.destroy();
  }
}
