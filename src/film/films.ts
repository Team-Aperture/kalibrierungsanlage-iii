/** Every film of the game: the chapters' openings, and the short ones played on the way. */

import type { ChapterId } from '../state/types';
import type { Shot } from './film';
import { KAMERA_9 } from './haltestelle';
import { PROLOGUE } from './prologue';
import { ABSPANN, LICHTER, RUNDE } from './runde';
import type { Level } from './shots/haus';
import { fahrtHut, fahrtOben, fahrtOffen, fahrtUnten, MORGEN, UMLAUF } from './umlauf';
import { MITTERNACHT, PREMIERE, RUNDHERUM, WENDEN } from './wenden';

export const OPENINGS: Partial<Record<ChapterId, Shot[]>> = { 0: PROLOGUE, 2: UMLAUF, 3: RUNDE, 4: WENDEN };

/** A ride looks different from every storey to every other. */
const LEVELS: Level[] = [-1, 0, 1, 2];
const RIDES = LEVELS.flatMap((from) => LEVELS.filter((to) => to !== from).map((to) => fahrtOffen(from, to)));

const ALL = [PROLOGUE, KAMERA_9, UMLAUF, fahrtUnten(-1, 1), ...RIDES, fahrtOben(1), fahrtHut(true), MORGEN, RUNDE, ABSPANN, LICHTER, WENDEN, PREMIERE, RUNDHERUM, MITTERNACHT];

/** Finds a shot by its id (tests, previews). */
export function findShot(id: string): { film: Shot[]; index: number } {
  for (const film of ALL) {
    const index = film.findIndex((s) => s.id === id);
    if (index >= 0) return { film, index };
  }
  return { film: PROLOGUE, index: 0 };
}
