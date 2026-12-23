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

// Who else has followed the trail to Flügel C. A game that was saved before these two flags
// existed simply goes on without them: then the four turn up later, as they always did.

/** R-3MI and V-TGM came into the crypt in the middle of the most dramatic sentence. */
export const besuch = (s: S): boolean => s.flag('k3.besuch');
/** … and until rooms 3 and 4 open they are wherever the player is: in the crypt or in the hall. */
export const besuchFrueh = (s: S): boolean => besuch(s) && !vierOffen(s);
/** Z0TTL-77 found a stage door without a sign, … */
export const zottlDa = (s: S): boolean => s.flag('k3.zottl');
/** … repaints the sea until both big rooms are played, and moves on to the hall. */
export const zottlInKulisse = (s: S): boolean => zottlDa(s) && !s.flag('k3.vier');
export const zottlInHalle = (s: S): boolean => (zottlDa(s) && vier(s)) || s.flag('k3.danach');
/** GUN1-BANDE leave room 5 when everybody comes in a little louder, and stay. */
export const gunInHalle = (s: S): boolean => fuenfOffen(s) && (s.flag('k3.fuenf') || enthuellt(s));
