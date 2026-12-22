/** Taking the tall hats off and putting them on again, in every chapter H1 and HATZZ come along. */

import { AB, AUF } from '../../content/k2/hut';
import type { GameState } from '../../state/gameState';
import type { Verb } from '../rooms/types';
import type { ScriptCtx } from '../script';
import { hutAuf, hutGefunden } from './hut';

const spoken = { ab: 0, auf: 0 };

/** „Hüte abnehmen“ / „Hüte aufsetzen“, for whoever talks to H1 or HATZZ. */
export function hutVerbs(s: GameState): Verb[] {
  if (!hutGefunden(s)) return [];
  const on = hutAuf(s);
  return [{ id: 'hut', label: on ? 'Hüte abnehmen' : 'Hüte aufsetzen', run: (c) => wechseln(c, !on) }];
}

async function wechseln(c: ScriptCtx, on: boolean): Promise<void> {
  if (!on) await c.say(...AB[spoken.ab++ % AB.length]);
  c.setFlag('hut.ab', !on);
  c.setFlag('hut.auf', on);
  c.refresh();
  void klacken(c, on);
  await c.wait(c.settings.reducedMotion ? 150 : 700);
  if (on) await c.say(...AUF[spoken.auf++ % AUF.length]);
}

/** Twelve little rings snap open one after the other, or shut. */
export async function klacken(c: ScriptCtx, open: boolean, each?: (k: number) => void): Promise<void> {
  const n = c.settings.reducedMotion ? 2 : 12;
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    c.sfx('klack', { volume: 0.55, rate: open ? 0.75 + k * 0.85 : 1.6 - k * 0.85 });
    each?.(open ? k : 1 - k);
    await c.wait(c.settings.reducedMotion ? 60 : i === 1 && each ? 420 : 46);
  }
}
