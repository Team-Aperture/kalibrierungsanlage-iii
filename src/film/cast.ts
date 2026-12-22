/** The game's own sprites, cut into plain canvases for the films. */

import { actorFrames, relit, type ActorKind } from '../art/actors';
import { frameIndex, FRAMES_PER_DIR, PLAYER_ANCHOR, PLAYER_H, PLAYER_W, renderPlayerSheet, type PlayerFacing } from '../art/player';
import { drawHat, foldedHat, hasHat, hatsOn, type Cabin } from '../art/actors/hut';
import { PALETTE_U32 } from '../art/palette';

const sheets = new Map<number, HTMLCanvasElement>();

/** Draws the player with the feet on (x, y). `level` is the brightness (≈0.4…1.2). */
export function drawPlayer(g: CanvasRenderingContext2D, x: number, y: number, facing: PlayerFacing, anim: 'idle' | 'walk', frame: number, level = 0.84): void {
  let s = sheets.get(level);
  if (!s) sheets.set(level, (s = renderPlayerSheet(level)));
  const i = frameIndex(facing, anim, Math.max(0, Math.floor(frame)));
  const sx = (i % FRAMES_PER_DIR) * PLAYER_W;
  const sy = Math.floor(i / FRAMES_PER_DIR) * PLAYER_H;
  g.drawImage(s, sx, sy, PLAYER_W, PLAYER_H, Math.round(x) - PLAYER_ANCHOR.x, Math.round(y) - PLAYER_ANCHOR.y, PLAYER_W, PLAYER_H);
}

const actorCv = new Map<string, HTMLCanvasElement>();

/** The frame an animation shows after `t` seconds. */
function frameAt(kind: ActorKind, anim: string, t: number): number {
  const a = actorFrames(kind);
  const an = a.anims[anim] ?? Object.values(a.anims)[0];
  const n = Math.max(0, Math.floor(t * an.fps));
  return an.frames[an.loop ? n % an.frames.length : Math.min(n, an.frames.length - 1)];
}

/** Draws a frame of an actor's animation (`wave_se`, …) with the feet on (x, y); a hat comes with it unless `bare`. */
export function drawActor(g: CanvasRenderingContext2D, kind: ActorKind, anim: string, t: number, x: number, y: number, steps = 0, bare = false): void {
  const a = actorFrames(kind);
  const f = frameAt(kind, anim, t);
  const key = `${kind}:${f}:${steps}`;
  let cv = actorCv.get(key);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = a.w;
    cv.height = a.h;
    const ctx = cv.getContext('2d')!;
    const img = ctx.createImageData(a.w, a.h);
    const u = new Uint32Array(img.data.buffer);
    const px = relit(a, a.frames[f], steps);
    for (let i = 0; i < px.length; i++) u[i] = px[i] === 255 ? 0 : PALETTE_U32[px[i]];
    ctx.putImageData(img, 0, 0);
    actorCv.set(key, cv);
  }
  g.drawImage(cv, Math.round(x) - a.ax, Math.round(y) - a.ay);
  const head = a.heads?.[f];
  if (bare || !head || !hatsOn() || !hasHat(kind)) return;
  const [hx, hy, tilt] = head;
  drawHat(g, kind, { tilt, sway: Math.sin(t * 1.3 + (kind === 'h1' ? 0 : 2)) * 0.06, fall: tilt < 0 ? -1 : 1, grow: 1 }, Math.round(x) + hx, Math.round(y) + hy, steps);
}

/** The hat of somebody who stands in a cabin at (x, y), `dx` beside its middle. */
export function drawFolded(g: CanvasRenderingContext2D, kind: 'h1' | 'hatzz', anim: string, t: number, x: number, y: number, dx: number, c: Cabin): void {
  const head = actorFrames(kind).heads?.[frameAt(kind, anim, t)];
  if (head && hatsOn()) foldedHat(g, kind, x, y, dx + head[0], head[1], c);
}
