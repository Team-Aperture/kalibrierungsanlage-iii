/**
 * Conditions of Kapitel 0, derived from the save. The settled complaints and the line on the
 * form belong to Kapitel 0's own slot, so they are looked up there from Kapitel 1.
 */

import { ECHTE, type EchteId } from '../../state/k0';
import type { GameState } from '../../state/gameState';

/** The player has reported at a screen and holds the form with the six empty boxes. */
export const hatLaufzettel = (s: GameState) => s.flag('k0.laufzettel');
export const regalDone = (s: GameState) => s.k0.regal.solved;
export const sitztF3 = (s: GameState) => s.flag('fuse.inserted');
export const strom = (s: GameState) => s.k0.kaffee.solved;
/** The complaints have turned out to be praise, and the seven real ones hang on the list. */
export const geknickt = (s: GameState) => s.k0.knick.solved;
export const kisteAuf = (s: GameState) => s.k0.kiste.solved;
export const spindAuf = (s: GameState) => s.flag('locker.open');
export const gitterAuf = (s: GameState) => s.flag('crank.used');
/** The player's file has been read, with everything camera 9 has to add to it. */
export const akteGelesen = (s: GameState) => s.flag('k0.akte') || eingetragen(s);
/** Signed off, and signed in again as something else. */
export const eingetragen = (s: GameState) => s.akte.eintrag !== null;
export const signalDa = (s: GameState) => s.flag('signal.done');

/** The boxes on the form, in the order they are filled. */
export const STEMPEL = ['lager', 'strom', 'beschwerden', 'rueckgabe', 'spind', 'ausgang'] as const;
export type StempelId = (typeof STEMPEL)[number];
const VERDIENT: Record<StempelId, (s: GameState) => boolean> = { lager: regalDone, strom, beschwerden: geknickt, rueckgabe: kisteAuf, spind: spindAuf, ausgang: gitterAuf };
export const stempel = (s: GameState): StempelId[] => STEMPEL.filter((id) => VERDIENT[id](s));

export const erledigt = (s: GameState, id: EchteId) => s.k0.erledigt.includes(id) || s.akte.erledigt.includes(id);
export const anzahlErledigt = (s: GameState) => ECHTE.filter((id) => erledigt(s, id)).length;
export const alleErledigt = (s: GameState) => anzahlErledigt(s) === ECHTE.length;

/** Ticks a complaint off, in the slot that is being played and in Kapitel 0's own. */
export function vermerke(s: GameState, id: EchteId): void {
  for (const k of new Set([s.k0, s.akte])) if (!k.erledigt.includes(id)) k.erledigt = ECHTE.filter((x) => x === id || k.erledigt.includes(x));
  s.k0Changed('erledigt');
}
