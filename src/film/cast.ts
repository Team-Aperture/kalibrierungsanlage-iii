/** The game's own sprites, cut into plain canvases for the films. */

import { actorFrames, type ActorKind } from '../art/actors';
import { stepped } from '../art/brand/fx';
import { frameIndex, FRAMES_PER_DIR, PLAYER_ANCHOR, PLAYER_H, PLAYER_W, renderPlayerSheet, type PlayerFacing } from '../art/player';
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

/** Draws a frame of an actor's animation (`wave_se`, …) with the feet on (x, y). */
export function drawActor(g: CanvasRenderingContext2D, kind: ActorKind, anim: string, t: number, x: number, y: number, steps = 0): void {
  const a = actorFrames(kind);
  const an = a.anims[anim] ?? Object.values(a.anims)[0];
  const n = Math.floor(t * an.fps);
  const f = an.frames[an.loop ? n % an.frames.length : Math.min(n, an.frames.length - 1)];
  const key = `${kind}:${f}:${steps}`;
  let cv = actorCv.get(key);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = a.w;
    cv.height = a.h;
    const ctx = cv.getContext('2d')!;
    const img = ctx.createImageData(a.w, a.h);
    const u = new Uint32Array(img.data.buffer);
    const px = a.frames[f];
    for (let i = 0; i < px.length; i++) u[i] = px[i] === 255 ? 0 : PALETTE_U32[steps ? stepped(px[i], steps) : px[i]];
    ctx.putImageData(img, 0, 0);
    actorCv.set(key, cv);
  }
  g.drawImage(cv, Math.round(x) - a.ax, Math.round(y) - a.ay);
}
