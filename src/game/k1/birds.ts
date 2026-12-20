/**
 * The six wind-up mail penguins as small in-world images: textures generated on
 * demand from the palette sprites, placed at world positions and kept above the
 * prop they stand on.
 */

import type Phaser from 'phaser';
import { PALETTE_U32 } from '../../art/palette';
import { penguinSmall, type Belly, type HeadPiece, type Pix } from '../../art/actors/penguins';
import { toScreen } from '../../core/projection';
import type { WorldScene } from '../scenes/WorldScene';

export function pixTexture(scene: Phaser.Scene, key: string, p: Pix): string {
  if (scene.textures.exists(key)) return key;
  const cv = document.createElement('canvas');
  cv.width = p.w;
  cv.height = p.h;
  const g = cv.getContext('2d')!;
  const img = g.createImageData(p.w, p.h);
  const u32 = new Uint32Array(img.data.buffer);
  for (let i = 0; i < p.data.length; i++) if (p.data[i] !== 255) u32[i] = PALETTE_U32[p.data[i]];
  g.putImageData(img, 0, 0);
  scene.textures.addCanvas(key, cv);
  return key;
}

export function birdTexture(scene: Phaser.Scene, belly: Belly, head: HeadPiece, frame = 4, facing: 'se' | 'sw' = 'se'): string {
  return pixTexture(scene, `bird.${belly}${head}${frame}${facing}`, penguinSmall(belly, head, frame, facing));
}

export interface WorldBird {
  img: Phaser.GameObjects.Image;
  belly: Belly;
  head: HeadPiece;
  x: number;
  y: number;
  z: number;
}

/** Places a bird (feet at world x, y, z), drawn just above prop `on`. */
export function placeBird(scene: WorldScene, on: string, belly: Belly, head: HeadPiece, x: number, y: number, z: number, facing: 'se' | 'sw' = 'se'): WorldBird {
  const s = toScreen(x, y, z);
  const img = scene.add.image(Math.round(s.sx) - 5, Math.round(s.sy) - 12, birdTexture(scene, belly, head, 4, facing)).setOrigin(0, 0);
  scene.attach(on, img, 2);
  return { img, belly, head, x, y, z };
}

export function moveBird(b: WorldBird, x: number, y: number, z: number): void {
  const s = toScreen(x, y, z);
  b.img.setPosition(Math.round(s.sx) - 5, Math.round(s.sy) - 12);
  b.x = x;
  b.y = y;
  b.z = z;
}

/** Waddles a bird to a new spot (a few frames, then still). */
export async function waddle(scene: WorldScene, b: WorldBird, x: number, y: number, z: number, ms: number, reduced: boolean): Promise<void> {
  const facing: 'se' | 'sw' = x - b.x - (y - b.y) >= 0 ? 'se' : 'sw';
  if (reduced || ms <= 0) {
    moveBird(b, x, y, z);
    return;
  }
  const x0 = b.x;
  const y0 = b.y;
  const z0 = b.z;
  const steps = Math.max(2, Math.round(ms / 90));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    b.img.setTexture(birdTexture(scene, b.belly, b.head, i % 4, facing));
    moveBird(b, x0 + (x - x0) * t, y0 + (y - y0) * t, z0 + (z - z0) * t);
    await scene.wait(ms / steps);
  }
  b.img.setTexture(birdTexture(scene, b.belly, b.head, 4, facing));
}

export function setHead(scene: Phaser.Scene, b: WorldBird, head: HeadPiece): void {
  b.head = head;
  b.img.setTexture(birdTexture(scene, b.belly, head, 4, 'se'));
}
