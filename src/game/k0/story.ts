/**
 * Conditions of Kapitel 0, derived from the save. The settled complaints and the line on the
 * form belong to Kapitel 0's own slot, so they are looked up there from Kapitel 1 (after
 * whatever Kapitel 1 has noted down itself).
 */

import { ECHTE, NEBENBEI, nebenbeiFlag, type EchteId, type NebenbeiId, type SachId } from '../../state/k0';
import type { GameState } from '../../state/gameState';

/** The player has reported at a screen and holds the form with the three empty boxes. */
export const hatLaufzettel = (s: GameState) => s.flag('k0.laufzettel');
/** The last fuse has left shelf R-2, which is still busy with its two regulations. */
export const hatSicherung = (s: GameState) => s.flag('fuse.taken');
export const sitztF3 = (s: GameState) => s.flag('fuse.inserted');
export const strom = (s: GameState) => s.k0.kaffee.solved;
/** The complaints have turned out to be praise, and the three real ones hang on the list. */
export const geknickt = (s: GameState) => s.k0.knick.solved;
/** The badge has been handed in, and the key to locker 3 has come back for it. */
export const getauscht = (s: GameState) => s.flag('k0.tausch');
export const spindAuf = (s: GameState) => s.flag('locker.open');
export const gitterAuf = (s: GameState) => s.flag('crank.used');
/** The player's file has been read, with everything camera 9 has to add to it. */
export const akteGelesen = (s: GameState) => s.flag('k0.akte') || eingetragen(s);
/**
 * As what the player has signed in again (null: not yet). The slot being played comes first: a signature given at
 * the desk in Kapitel 1 stays there, whatever a Kapitel 0 that is being played again says meanwhile.
 */
export const eintrag = (s: GameState): number | null => s.k0.eintrag ?? s.akte.eintrag;
/** Signed off, and signed in again as something else. */
export const eingetragen = (s: GameState) => eintrag(s) !== null;
/**
 * Whether Kapitel 0's own slot may be written to from here: while it is the chapter being played, or a finished one
 * that Kapitel 1 adds to. A Kapitel 0 that is being played again is none of Kapitel 1's business (it used to be
 * signed and ended from the desk next door).
 */
export const inAkte = (s: GameState): boolean => s.chapter === 0 || !!s.slot(0)?.chapterComplete;
export const signalDa = (s: GameState) => s.flag('signal.done');

/** The boxes on the form, in the order they are filled: one for every board. */
export const STEMPEL = ['strom', 'beschwerden', 'ausgang'] as const;
export type StempelId = (typeof STEMPEL)[number];
const VERDIENT: Record<StempelId, (s: GameState) => boolean> = { strom, beschwerden: geknickt, ausgang: gitterAuf };
export const stempel = (s: GameState): StempelId[] => STEMPEL.filter((id) => VERDIENT[id](s));
/**
 * A board is solved, and the scene it sets off has not been told to its end. The flag is saved together with the
 * board and taken back by the last line of the scene, so whoever closes the game in between (or leaves for the main
 * menu) is told the whole scene on coming back. Saves from before this flag simply do not have it.
 */
export const szeneOffen = (id: StempelId): string => `k0.szene.${id}`;

export const erledigt = (s: GameState, id: EchteId) => s.k0.erledigt.includes(id) || s.akte.erledigt.includes(id);
export const anzahlErledigt = (s: GameState) => ECHTE.filter((id) => erledigt(s, id)).length;
export const alleErledigt = (s: GameState) => anzahlErledigt(s) === ECHTE.length;
/** The picture on the wall: only for somebody who also knows what it is for. */
export const fotoDa = (s: GameState) => geknickt(s) && alleErledigt(s);

/** Nobody has complained about these. */
export const nebenbei = (id: SachId): id is NebenbeiId => (NEBENBEI as readonly string[]).includes(id);
/** Whether something has been put right, asked for or not. */
export function getan(s: GameState, id: SachId): boolean {
  if (!nebenbei(id)) return erledigt(s, id);
  const flag = nebenbeiFlag(id);
  // Kapitel 0's own slot is asked as well, but not while it is being played again (see `inAkte`).
  return s.flag(flag) || (inAkte(s) && s.file.slots[0]?.flags[flag] === true);
}

/** Notes it down: complaints are ticked off in the slot being played and in Kapitel 0's own (see `inAkte`). */
export function vermerke(s: GameState, id: SachId): void {
  if (nebenbei(id)) return s.setFlag(nebenbeiFlag(id));
  for (const k of new Set(inAkte(s) ? [s.k0, s.akte] : [s.k0])) if (!k.erledigt.includes(id)) k.erledigt = ECHTE.filter((x) => x === id || k.erledigt.includes(x));
  s.k0Changed('erledigt');
}
