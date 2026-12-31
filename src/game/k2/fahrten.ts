/**
 * A ride in the Umlaufaufzug as a plan: on which side one gets in and out, and which little
 * film is shown on the way. Every film begins at the storey one leaves and ends at the one
 * that was chosen.
 */

import type { Lane } from '../../art/umlauf';
import type { Shot } from '../../film/film';
import type { Level } from '../../film/shots/haus';
import { fahrtHut, fahrtOben, fahrtOffen, fahrtUnten, type Lage } from '../../film/umlauf';
import type { GameState } from '../../state/gameState';
import type { RoomId } from '../../state/types';
import { hutAuf } from './hut';
import { dawn, doorOpen, gathered, hasLenses, level, levelOf, remiOut, underway, upstairs } from './story';

export interface Plan {
  /** Up on the left (0), down on the right (1). */
  on: Lane;
  off: Lane;
  /** Hats first, then the story; the flag says that it has been seen. */
  films: Array<{ flag: string; shots: Shot[] }>;
}

/** Who is where right now, as the rooms have it, and what the house looks like. */
export function lage(s: GameState): Lage {
  // (The number stand follows the room's own rule: NR 47, NR 48 once the lockers are open, ALLE when R-3MI has left.)
  const look = { plate: 0 as const, chandelier: level(s), sign: dawn(s), queue: remiOut(s) ? 'ALLE' : hasLenses(s) ? 'NR 48' : 'NR 47' };
  const brad = !doorOpen(s);
  if (upstairs(s)) return { who: { vtgm: null, zottl: null, gun: null, brad }, look };
  const both = gathered(s) ? 'hof' : remiOut(s) ? null : 'fund';
  return { who: { vtgm: remiOut(s) ? 'hof' : 'fund', zottl: both, gun: both, brad }, look };
}

export function plan(s: GameState, to: RoomId): Plan {
  const from = levelOf(s.room) as Level;
  const goal = levelOf(to) as Level;
  const now = lage(s);
  const films: Plan['films'] = [];
  const hut = hutAuf(s) && !s.flag('k2.hut.wels');
  if (hut) films.push({ flag: 'k2.hut.wels', shots: fahrtHut(!dawn(s), from, now) });
  // On the first ride HATZZ takes whatever comes first, and that goes down.
  const unten = underway(s) && !dawn(s) && !s.flag('k2.fahrt.unten');
  if (unten) films.push({ flag: 'k2.fahrt.unten', shots: fahrtUnten(from, goal, now) });
  else if (underway(s) && !dawn(s)) {
    // Whoever has taken a hat to the catfish comes up from the very bottom.
    const start = hut ? -1 : from;
    if (to === 'lichthof' && !s.flag('k2.fahrt.oben')) films.push({ flag: 'k2.fahrt.oben', shots: fahrtOben(start, now) });
    else if ((to === 'vorablauf' || to === 'fundbuero') && !s.flag('k2.fahrt.offen')) films.push({ flag: 'k2.fahrt.offen', shots: fahrtOffen(start, goal, now) });
  }
  if (hut || unten) return { on: 1, off: 0, films };
  const lane: Lane = goal < from ? 1 : 0;
  return { on: lane, off: lane, films };
}
