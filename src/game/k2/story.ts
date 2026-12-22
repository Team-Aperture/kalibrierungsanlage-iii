/** What has happened in Kapitel 2, read from the save. Everything else derives from this. */

import type { GameState } from '../../state/gameState';
import type { RoomId } from '../../state/types';

export const k2 = (s: GameState) => s.k2;
/** Both keys are off their rest plate. */
export const awake = (s: GameState): boolean => s.k2.platte.solved;
/** The lever has been pulled and everybody knows where they are going. */
export const underway = (s: GameState): boolean => s.flag('k2.lever');
export const hasSeal = (s: GameState): boolean => s.k2.gleich.solved;
export const hasLenses = (s: GameState): boolean => s.k2.fach.solved;
export const level = (s: GameState): boolean => s.k2.leuchter.solved;
export const doorOpen = (s: GameState): boolean => s.k2.schloss.solved;
/** R-3MI has got off the lift. */
export const remiOut = (s: GameState): boolean => s.flag('k2.remi');
/** The whole cast stands at the freight platform. */
export const gathered = (s: GameState): boolean => s.flag('k2.alle');
export const upstairs = (s: GameState): boolean => s.k2.buehne.solved;
export const signed = (s: GameState): boolean => s.k2.log.entry !== null && s.k2.log.trade !== null;
/** The sun is up. */
export const dawn = (s: GameState): boolean => s.flag('k2.morgen');

export const FLOORS: Array<{ room: RoomId; level: -1 | 0 | 1 | 2; name: string }> = [
  { room: 'lichthof', level: 2, name: 'Lichthof' },
  { room: 'fundbuero', level: 1, name: 'Fundbüro' },
  { room: 'vorablauf', level: 0, name: 'Prüfstrecke' },
  { room: 'werkstatt', level: -1, name: 'Werkstatt' },
];
export const levelOf = (room: RoomId): number => FLOORS.find((f) => f.room === room)?.level ?? 0;
