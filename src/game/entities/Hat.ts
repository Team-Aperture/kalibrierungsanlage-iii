/**
 * A tall soft hat on somebody's head. It leans with the head, hangs back when its owner
 * hurries and swings out when they stop, topples to the other side when they turn, and
 * springs back to its full height after every door that was too low for it.
 */

import type Phaser from 'phaser';
import { ACTOR_LIGHT_STEPS, MONO_LEVEL, monoOf } from '../../art/actors';
import { HAT_H, HAT_W, hatColour, hatsOn, standingHat, stanceKey, type HatOwner, type HatPic, type Stance } from '../../art/actors/hut';
import { PALETTE_U32 } from '../../art/palette';

/** How far a hat is folded after a door or a lift. */
const DUCKED = 0.28;

export class Hat {
  readonly img: Phaser.GameObjects.Image;
  private readonly tex: Phaser.Textures.CanvasTexture;
  private readonly pixels: ImageData;
  private readonly u32: Uint32Array;
  private pic: HatPic | null = null;
  private drawn = '';
  private steps = 0;
  private four: readonly number[] | null = null;
  private stance: Stance = { tilt: 0, sway: 0, fall: 1, grow: 0 };
  private v = { sway: 0, fall: 0, grow: 0 };
  private lastX: number | null = null;
  private t = Math.random() * 9;
  /** A scene may decide how much of the hat there is; otherwise it is simply on or off. */
  private staged: number | null = null;
  private shown = false;

  constructor(
    scene: Phaser.Scene,
    private readonly who: HatOwner,
    id: string,
  ) {
    const key = `hat.${id}`;
    if (scene.textures.exists(key)) scene.textures.remove(key);
    this.tex = scene.textures.createCanvas(key, HAT_W, HAT_H)!;
    this.pixels = this.tex.context.createImageData(HAT_W, HAT_H);
    this.u32 = new Uint32Array(this.pixels.data.buffer);
    this.img = scene.add.image(0, 0, key).setOrigin(0, 0).setVisible(false);
    this.duck();
  }

  /** `grow` 0…1 while a scene unfolds the hat, null to go back to what the story says. */
  stage(grow: number | null): void {
    if (this.staged === null && grow !== null) {
      this.stance.grow = Math.min(this.stance.grow, grow);
      this.v.grow = 0;
    }
    this.staged = grow;
  }

  /** How much of a hat is on this head right now (0 = folded flat), or null for none. */
  get worn(): number | null {
    return this.staged ?? (hatsOn() ? 1 : null);
  }

  /** Folded together, about to spring up. */
  duck(): void {
    this.stance.grow = DUCKED;
    this.v.grow = 0;
    this.lastX = null;
  }

  light(level: number, four: readonly number[] | null): void {
    const steps = level === MONO_LEVEL ? 0 : Math.min(0, ACTOR_LIGHT_STEPS[level] ?? 0);
    const mono = level === MONO_LEVEL ? four : null;
    if (steps === this.steps && mono === this.four) return;
    this.steps = steps;
    this.four = mono;
    this.drawn = '';
  }

  /** Whether there is felt at this point of the room's picture. */
  covers(x: number, y: number): boolean {
    if (!this.img.visible || !this.pic) return false;
    const u = Math.floor(x - this.img.x);
    const v = Math.floor(y - this.img.y);
    return u >= 0 && v >= 0 && u < this.pic.w && v < this.pic.h && this.pic.p[v * this.pic.w + u] !== 255;
  }

  /** (x, y) is the top of the head on the screen. */
  update(dt: number, x: number, y: number, tilt: number, visible: boolean, calm: boolean): void {
    const goal = this.staged ?? (hatsOn() ? 1 : 0);
    const s = this.stance;
    const { v } = this;
    if (goal === 0 && this.staged === null && (!this.shown || s.grow <= 0.02)) {
      this.shown = false;
      this.img.setVisible(false);
      this.duck();
      return;
    }
    this.shown = true;
    dt = Math.min(0.05, dt);
    s.tilt = tilt;
    const side = tilt < 0 ? -1 : 1;
    if (calm) {
      s.sway = 0;
      s.fall = side;
      s.grow = goal;
    } else {
      this.t += dt;
      const moved = this.lastX === null ? 0 : x - this.lastX;
      const speed = Math.abs(moved) > 30 || dt === 0 ? 0 : moved / dt;
      const back = Math.max(-0.62, Math.min(0.62, -speed * 0.0058)) + Math.sin(this.t * 1.3) * 0.025;
      const spring = (key: 'sway' | 'fall' | 'grow', to: number, stiff: number, damp: number): void => {
        v[key] += ((to - s[key]) * stiff - v[key] * damp) * dt;
        s[key] += v[key] * dt;
      };
      spring('sway', back, 42, 3.4);
      spring('fall', side, 46, 7);
      spring('grow', goal, 130, goal ? 9 : 20);
      s.sway = Math.max(-0.9, Math.min(0.9, s.sway));
      s.grow = Math.max(0, Math.min(1.12, s.grow));
    }
    this.lastX = x;
    const key = stanceKey(this.who, s);
    if (key !== this.drawn) {
      this.drawn = key;
      this.pic = standingHat(this.who, s);
      const { p } = this.pic;
      for (let i = 0; i < p.length; i++) this.u32[i] = p[i] === 255 ? 0 : this.four ? monoOf(p[i], this.four) : PALETTE_U32[hatColour(p[i], this.steps)];
      this.tex.context.putImageData(this.pixels, 0, 0);
      this.tex.refresh();
    }
    this.img.setVisible(visible).setPosition(Math.round(x) - this.pic!.ax, Math.round(y) - this.pic!.ay);
  }

  destroy(): void {
    const { key, manager } = this.tex;
    this.img.destroy();
    manager.remove(key);
  }
}
