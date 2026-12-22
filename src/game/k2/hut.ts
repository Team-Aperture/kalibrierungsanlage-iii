/**
 * The tall hats from the lost-property office. Whoever finds them in Kapitel 2 sees H1 and
 * HATZZ wear them for as long as they like, also in the chapters after it.
 */

import type { GameState } from '../../state/gameState';

/** H1 and HATZZ have been given their hats. */
export function hutGefunden(s: GameState): boolean {
  if (s.chapter === 2) return s.flag('k2.hut');
  return s.chapter > 2 && !!s.slot(2)?.flags['k2.hut'];
}

/** … and are wearing them. A later chapter starts the way Kapitel 2 was left. */
export function hutAuf(s: GameState): boolean {
  if (!hutGefunden(s)) return false;
  if (s.flag('hut.ab')) return false;
  if (s.chapter === 2 || s.flag('hut.auf')) return true;
  return !s.slot(2)?.flags['hut.ab'];
}

/** The catfish has got the third one. */
export function welsHut(s: GameState): boolean {
  return s.chapter === 2 ? s.flag('k2.hut.wels') : s.chapter > 2 && !!s.slot(2)?.flags['k2.hut.wels'];
}
