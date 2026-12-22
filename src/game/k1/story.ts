/**
 * Where chapter 1 stands: every stage is derived from the saved puzzle and story
 * state, never stored separately, so a reload can never disagree with itself.
 */

import type { GameState } from '../../state/gameState';
import type { K1Data, RoomId } from '../../state/types';

export const k1 = (s: GameState): K1Data => s.data.k1;

export const met = (s: GameState) => s.flag('k1.reunion');
export const offered = (s: GameState) => s.flag('k1.offer');
export const westDone = (s: GameState) => k1(s).doppel.solved;
export const eastDone = (s: GameState) => k1(s).sperr.docked;
export const bothWings = (s: GameState) => westDone(s) && eastDone(s);
export const reiheDone = (s: GameState) => k1(s).reihe.solved;
export const benchDone = (s: GameState) => !!k1(s).bench.plate;
export const hintSent = (s: GameState) => k1(s).hint.sent;
export const liveDone = (s: GameState) => k1(s).live.done;
export const shiftDone = (s: GameState) => s.flag('k1.shift');


export function gunAt(s: GameState): RoomId {
  if (!met(s)) return 'vorraum';
  if (!westDone(s)) return 'magazin';
  if (!bothWings(s)) return 'musterhalle';
  if (!reiheDone(s)) return 'hauspost';
  return 'regie';
}

export function zottlAt(s: GameState): RoomId {
  if (!met(s)) return 'vorraum';
  if (!bothWings(s)) {
    if (westDone(s)) return 'rangierboden';
    if (eastDone(s)) return s.flag('k1.chalk') ? 'magazin' : 'ruecksteg';
    if (s.flag('k1.zottl.east')) return 'rangierboden';
    return s.flag('k1.chalk') ? 'magazin' : 'ruecksteg';
  }
  if (!reiheDone(s)) return 'hauspost';
  return 'regie';
}
