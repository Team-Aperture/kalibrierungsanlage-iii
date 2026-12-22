/** Every film of the game: the chapters' openings, and the short ones played on the way. */

import type { ChapterId } from '../state/types';
import type { Shot } from './film';
import { PROLOGUE } from './prologue';
import { ABSPANN, LICHTER, RUNDE } from './runde';
import { FAHRT_OBEN, FAHRT_OFFEN, FAHRT_UNTEN, fahrtHut, MORGEN, UMLAUF } from './umlauf';

export const OPENINGS: Partial<Record<ChapterId, Shot[]>> = { 0: PROLOGUE, 2: UMLAUF, 3: RUNDE };

const ALL = [PROLOGUE, UMLAUF, FAHRT_UNTEN, FAHRT_OFFEN.up, FAHRT_OFFEN.down, FAHRT_OBEN, fahrtHut(true), MORGEN, RUNDE, ABSPANN, LICHTER];

/** Finds a shot by its id (tests, previews). */
export function findShot(id: string): { film: Shot[]; index: number } {
  for (const film of ALL) {
    const index = film.findIndex((s) => s.id === id);
    if (index >= 0) return { film, index };
  }
  return { film: PROLOGUE, index: 0 };
}
