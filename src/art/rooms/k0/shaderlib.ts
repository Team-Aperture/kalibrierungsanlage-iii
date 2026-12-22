/** The surface looks Kapitel 0 uses, in one place, plus simple boards for everything handmade. */

import { fbm } from '../../../core/rng';
import { M } from '../../materials';
import { bevel, seam } from '../../shaders';
import type { Frag } from '../../surface';

export { bevel, darkPaint, grime, hazard, inRect, rustStreaks, seam, steel, stencil, vent } from '../../shaders';

/** Plain wood, somebody made it after work. */
export function planksLike(f: Frag, base: number, seed: number): void {
  f.mat = M.WOOD;
  f.alb = base + (fbm(f.u * 0.12, f.v * 0.7, seed, 2) - 0.5) * 0.16;
  if (seam(f.v, 7, 0.7, 2)) f.alb -= 0.16;
  bevel(f, 0.12);
}
