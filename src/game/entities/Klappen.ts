/**
 * The split-flap display in the inspector's face. The letters are not part of his picture:
 * they turn on their own, a little later than he speaks, and say what he really thinks.
 */

import type Phaser from 'phaser';
import { ACTOR_LIGHT_STEPS, MONO_LEVEL, monoOf } from '../../art/actors';
import { flaps, Reel } from '../../art/actors/klappen';
import { img } from '../../art/actors/pix';
import { stepped } from '../../art/brand/fx';
import { PALETTE_U32 } from '../../art/palette';
import { NAME } from '../../content/k4/name';

const W = 27;
const H = 15;
/** After this time without a word his name is back (s). */
const REST = 2.2;

export class Klappen {
  readonly img: Phaser.GameObjects.Image;
  private readonly tex: Phaser.Textures.CanvasTexture;
  private readonly reel = new Reel(NAME);
  private drawn = '';
  private steps = 0;
  private four: readonly number[] | null = null;
  private rest = 0;

  constructor(scene: Phaser.Scene, id: string) {
    const key = `klappen.${id}`;
    if (scene.textures.exists(key)) scene.textures.remove(key);
    this.tex = scene.textures.createCanvas(key, W, H)!;
    this.img = scene.add.image(0, 0, key).setOrigin(0, 0).setVisible(false);
  }

  /** Shows a word; it stays while he speaks and for a moment after that. True if something turns. */
  show(word: string, calm: boolean, stay = REST): boolean {
    this.rest = stay;
    return this.reel.turn(word, calm);
  }

  light(level: number, four: readonly number[] | null): void {
    const steps = level === MONO_LEVEL ? 0 : Math.min(0, ACTOR_LIGHT_STEPS[level] ?? 0);
    const mono = level === MONO_LEVEL ? four : null;
    if (steps === this.steps && mono === this.four) return;
    this.steps = steps;
    this.four = mono;
    this.drawn = '';
  }

  /** (x, y) is the middle of the display on the screen; `at` is null while he shows his back. */
  update(dt: number, x: number, y: number, tilt: number, visible: boolean, calm: boolean, talking: boolean): void {
    if (talking) this.rest = Math.max(this.rest, 0.8);
    else if (this.rest > 0) {
      this.rest -= dt;
      if (this.rest <= 0) this.reel.turn(NAME, calm);
    }
    if (!this.reel.still) this.reel.tick(dt);
    const key = `${this.reel.text}|${this.reel.turning.join('')}|${tilt.toFixed(2)}`;
    if (key !== this.drawn) {
      this.drawn = key;
      const a = img(W, H);
      flaps(a, 2, 5, this.reel.text, false, this.reel.turning, tilt);
      const px = this.tex.context.createImageData(W, H);
      const u32 = new Uint32Array(px.data.buffer);
      for (let i = 0; i < a.p.length; i++) u32[i] = a.p[i] === 255 ? 0 : this.four ? monoOf(a.p[i], this.four) : PALETTE_U32[this.steps ? stepped(a.p[i], this.steps) : a.p[i]];
      this.tex.context.putImageData(px, 0, 0);
      this.tex.refresh();
    }
    this.img.setVisible(visible).setPosition(Math.round(x) - 13, Math.round(y) - 7);
  }

  destroy(): void {
    const { key, manager } = this.tex;
    this.img.destroy();
    manager.remove(key);
  }
}
