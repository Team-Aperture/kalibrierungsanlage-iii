/** Where Kapitel 4 stands, read off the saved state. Rooms, scripts and the goal line share it. */

import type { GameState } from '../../state/gameState';

export type S = GameState;

/** Everybody has hidden behind the painted flats; the names on them are still missing. */
export const versteckt = (s: S): boolean => s.flag('k4.intro');
export const namenDone = (s: S): boolean => s.k4.versteck.solved;
/** The painted door in the middle of the foyer turns out to be a real one. */
export const hintenOffen = (s: S): boolean => namenDone(s) && s.flag('k4.hinten');
/** The inspector has introduced himself and shown his oldest photo. */
export const getroffen = (s: S): boolean => s.flag('k4.treffen');
export const schilderDone = (s: S): boolean => s.k4.stichprobe.solved;
export const stockDone = (s: S): boolean => s.k4.zollstock.solved;
/** Sign and handles are there; the scene about it opens the next three rooms. */
export const beides = (s: S): boolean => schilderDone(s) && stockDone(s);
export const zweiteHaelfte = (s: S): boolean => beides(s) && s.flag('k4.zwei');
export const leiterDone = (s: S): boolean => s.k4.standpunkt.solved;
export const wandDone = (s: S): boolean => s.k4.zwei.solved;
export const gebaut = (s: S): boolean => leiterDone(s) && wandDone(s);
/** Everybody is on the stage; what is still missing is something for the lamp to show. */
export const alleDa = (s: S): boolean => gebaut(s) && s.flag('k4.alle');
export const plaetzeDone = (s: S): boolean => s.k4.bremsweg.solved;
/** The dress rehearsal is over, and it is clear what nobody knows: who took that photo? */
export const geprobt = (s: S): boolean => plaetzeDone(s) && s.flag('k4.probe');
export const kreuzDone = (s: S): boolean => s.k4.kreuz.solved;
/** The shutter has clicked. */
export const fotografiert = (s: S): boolean => kreuzDone(s) && s.flag('k4.foto');
export const leineDone = (s: S): boolean => s.k4.leine.solved;
/** The circle of photos has been seen through to its end, as far as it has one. */
export const ringDone = (s: S): boolean => leineDone(s) && s.flag('k4.ring');
/** Verdict and field nine. */
export const geurteilt = (s: S): boolean => s.flag('k4.urteil');
export const vorbei = (s: S): boolean => s.flag('k4.schluss');
/** The player carries a mirror and may look behind things. */
export const hatSpiegel = (s: S): boolean => s.has('spiegel');
