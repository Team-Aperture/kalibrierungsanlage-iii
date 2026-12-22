/** Where Kapitel 3 stands, read off the saved state. Rooms, scripts and the goal line share it. */

import type { GameState } from '../../state/gameState';
import { marken } from '../../state/k3';

export type S = GameState;

/** Somebody has knocked back, and the door to the archive is open. */
export const inside = (s: S): boolean => s.flag('k3.tuer');
/** N3-CR0W has introduced himself and the five games. */
export const metCrow = (s: S): boolean => s.flag('k3.da');
export const kontrastDone = (s: S): boolean => s.k3.kontrast.solved;
export const gruftDone = (s: S): boolean => s.k3.gruft.solved;
export const springDone = (s: S): boolean => s.k3.spring.solved;
export const verbenDone = (s: S): boolean => s.k3.verben.solved;
export const mikroDone = (s: S): boolean => s.k3.mikro.solved;
/** Rooms 1 and 2 are played; the scene about it opens rooms 3 and 4. */
export const zwei = (s: S): boolean => kontrastDone(s) && gruftDone(s);
export const vierOffen = (s: S): boolean => zwei(s) && s.flag('k3.zwei');
export const vier = (s: S): boolean => springDone(s) && verbenDone(s);
export const fuenfOffen = (s: S): boolean => vier(s) && s.flag('k3.vier');
/** The cover is off the cabinet for two. */
export const enthuellt = (s: S): boolean => s.flag('k3.tuch');
export const passwortDone = (s: S): boolean => s.k3.passwort.solved;
export const duoDone = (s: S): boolean => s.k3.zuzweit.solved;
/** Evening: the window blinks again, and this time somebody answers. */
export const abend = (s: S): boolean => duoDone(s) && s.flag('k3.abend');
export const gesendet = (s: S): boolean => s.flag('k3.gesendet');
export const vorbei = (s: S): boolean => s.flag('k3.schluss');
export const anzahl = (s: S): number => marken(s.k3);
/** V-TGM looks after the dark cabinet in the arcade, and joins the others in the hall later. */
export const vtgmInHalle = (s: S): boolean => fuenfOffen(s) && (enthuellt(s) || s.k3.dunkel.solved);
