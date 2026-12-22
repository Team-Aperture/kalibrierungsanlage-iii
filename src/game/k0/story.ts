/**
 * Conditions of Kapitel 0, derived from the save. The settled complaints and the line in the
 * handover book belong to Kapitel 0's own slot, so they are looked up there from Kapitel 1.
 */

import { ECHTE, type EchteId } from '../../state/k0';
import type { GameState } from '../../state/gameState';

/** T-01 has taken the player on as the late shift. */
export const imDienst = (s: GameState) => s.flag('k0.dienst');
export const regalDone = (s: GameState) => s.k0.regal.solved;
export const sitztF3 = (s: GameState) => s.flag('fuse.inserted');
export const strom = (s: GameState) => s.k0.kaffee.solved;
/** The complaints have turned out to be letters, and the seven real ones hang on the list. */
export const geknickt = (s: GameState) => s.k0.knick.solved;
export const kisteAuf = (s: GameState) => s.k0.kiste.solved;
export const spindAuf = (s: GameState) => s.flag('locker.open');
export const gitterAuf = (s: GameState) => s.flag('crank.used');
export const eingetragen = (s: GameState) => s.dienst.eintrag !== null;
/** The handover book has been read, with everything camera 9 has to add to it. */
export const buchGelesen = (s: GameState) => s.flag('k0.buch') || eingetragen(s);
export const signalDa = (s: GameState) => s.flag('signal.done');

export const erledigt = (s: GameState, id: EchteId) => s.k0.erledigt.includes(id) || s.dienst.erledigt.includes(id);
export const anzahlErledigt = (s: GameState) => ECHTE.filter((id) => erledigt(s, id)).length;
export const alleErledigt = (s: GameState) => anzahlErledigt(s) === ECHTE.length;

/** Ticks a complaint off, in the slot that is being played and in Kapitel 0's own. */
export function vermerke(s: GameState, id: EchteId): void {
  for (const k of new Set([s.k0, s.dienst])) if (!k.erledigt.includes(id)) k.erledigt = ECHTE.filter((x) => x === id || k.erledigt.includes(x));
  s.k0Changed('erledigt');
}
