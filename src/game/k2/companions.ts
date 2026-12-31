/**
 * H1 and HATZZ come along: they hover behind the player on the way the player has just
 * walked, so they never need a path of their own and never stand in anybody's way. In
 * staged scenes they are ordinary actors that can be sent somewhere.
 */

import type { ActorInteract } from '../scenes/WorldScene';
import type { ScriptCtx } from '../script';
import type { ActorFacing } from '../entities/Actor';

export type KeyId = 'h1' | 'hatzz';
export const KEYS: KeyId[] = ['h1', 'hatzz'];
/** How far behind the player each of them hovers, and how far to the side. */
const LAG: Record<KeyId, { back: number; side: number }> = { h1: { back: 22, side: 7 }, hatzz: { back: 34, side: -7 } };

export class Companions {
  /** The way walked, newest first. */
  private trail: Array<{ x: number; y: number }> = [];
  private held = 0;

  constructor(
    private readonly c: ScriptCtx,
    interact: (id: KeyId) => ActorInteract,
    at?: Partial<Record<KeyId, { x: number; y: number; facing?: ActorFacing }>>,
  ) {
    const p = c.scene.player;
    for (const id of KEYS) {
      if (c.actor(id)) continue;
      const o = at?.[id] ?? { x: p.x - (id === 'h1' ? 12 : 4), y: p.y - (id === 'h1' ? 4 : 14) };
      // Guests: the Werkstatt keeps places for the two under these very ids (before the lever), and its cast
      // would send away whoever answers to them as soon as a scene ends. Whoever follows the player stays.
      c.addActor({ id, kind: id, solid: false, radius: 4, height: 46, facing: 'sw', ...o, guest: true, interact: { aside: true, ...interact(id) } });
    }
    this.trail = [{ x: p.x, y: p.y }];
  }

  /** While a scene places them itself, they stay where it puts them. */
  hold(on: boolean): void {
    this.held = Math.max(0, this.held + (on ? 1 : -1));
    if (!on) this.trail = [{ x: this.c.scene.player.x, y: this.c.scene.player.y }];
  }

  setVisible(v: boolean): void {
    for (const id of KEYS) this.c.actor(id)?.setVisible(v);
  }

  /** Puts both right behind the player (after a lift ride or a staged scene). */
  gather(): void {
    const p = this.c.scene.player;
    this.trail = [{ x: p.x, y: p.y }];
    for (const id of KEYS) {
      const a = this.c.actor(id);
      a?.drift(p.x + (id === 'h1' ? -14 : 14), p.y - (id === 'h1' ? 8 : 4));
      a?.hat?.duck();
    }
  }

  update(dt: number): void {
    const p = this.c.scene.player;
    const head = this.trail[0];
    if (!head || Math.hypot(p.x - head.x, p.y - head.y) > 2) {
      this.trail.unshift({ x: p.x, y: p.y });
      if (this.trail.length > 60) this.trail.length = 60;
    }
    if (this.held || !p.sprite.visible) return;
    for (const id of KEYS) {
      const a = this.c.actor(id);
      if (!a || a.walking || !a.visible) continue;
      const target = this.behind(LAG[id].back, LAG[id].side);
      const dx = target.x - a.x;
      const dy = target.y - a.y;
      const d = Math.hypot(dx, dy);
      const talking = a.currentAction !== 'idle' && a.currentAction !== 'walk';
      if (d > 5) {
        const v = Math.min(d, Math.min(78, 14 + d * 2.6) * dt);
        a.drift(a.x + (dx / d) * v, a.y + (dy / d) * v);
        if (d > 9) {
          a.faceTowards(a.x + dx, a.y + dy);
          if (!talking) a.play('walk');
        }
      } else if (a.currentAction === 'walk') {
        a.play('idle');
        a.faceTowards(p.x, p.y);
      }
    }
  }

  /** They float over a stool, but not inside a lamp or a cabinet. */
  private clear(x: number, y: number): boolean {
    return !this.c.scene.room.props.some((p) => !p.embedded && p.box.z1 > 16 && p.box.z0 < 30 && x > p.box.x0 && x < p.box.x1 && y > p.box.y0 && y < p.box.y1);
  }

  /** The point `back` units behind the player on the walked way, a little to one side. */
  private behind(back: number, side: number): { x: number; y: number } {
    const p = this.c.scene.player;
    let prev = { x: p.x, y: p.y };
    let left = back;
    for (const q of this.trail) {
      const d = Math.hypot(q.x - prev.x, q.y - prev.y);
      if (d >= left && d > 0) {
        const k = left / d;
        const nx = (q.y - prev.y) / d;
        const ny = -(q.x - prev.x) / d;
        const x = prev.x + (q.x - prev.x) * k;
        const y = prev.y + (q.y - prev.y) * k;
        // Where the player walked there is room; next to it there may be furniture.
        for (const s of [side, -side]) if (this.clear(x + nx * s, y + ny * s)) return { x: x + nx * s, y: y + ny * s };
        return { x, y };
      }
      left -= d;
      prev = q;
    }
    // The way is still short: stay at its end instead of crowding the player.
    const d = Math.hypot(prev.x - p.x, prev.y - p.y);
    if (d < 12) {
      const a = this.c.actor(side > 0 ? 'h1' : 'hatzz');
      if (a && Math.hypot(a.x - p.x, a.y - p.y) < back + 14 && this.clear(a.x, a.y)) return { x: a.x, y: a.y };
      const at = { x: p.x + (side > 0 ? -back : back) * 0.7, y: p.y - 10 };
      return this.clear(at.x, at.y) ? at : { x: p.x, y: p.y - 8 };
    }
    return prev;
  }
}
