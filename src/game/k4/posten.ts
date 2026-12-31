/**
 * Who stands where in Kapitel 4, in every phase of the story. One table for all seven rooms, so
 * that nobody can be in two places by accident. On purpose there is exactly one exception: the
 * inspector. Wherever you go, he has gone round by the back and is there already.
 */

import { BU } from '../../content/rooms/k4.layout';
import type { RoomId } from '../../state/types';
import type { ActorFacing } from '../entities/Actor';
import * as K from './story';

export const LEUTE = ['r3mi', 'vtgm', 'gun', 'zottl', 'h1', 'hatzz', 'crow'] as const;
export type Leute = (typeof LEUTE)[number];
export type Wer4 = Leute | 'pruefer';

export interface Platz {
  room: RoomId;
  x: number;
  y: number;
  z?: number;
  facing: ActorFacing;
}

export type Phase = 'empfang' | 'versteckt' | 'entdeckt' | 'schild' | 'leiter' | 'buehne' | 'rot' | 'foyer';

export function phase(s: K.S): Phase {
  if (!K.versteckt(s)) return 'empfang';
  if (!K.hintenOffen(s)) return 'versteckt';
  if (!K.getroffen(s)) return 'entdeckt';
  if (!K.zweiteHaelfte(s)) return 'schild';
  if (!K.alleDa(s)) return 'leiter';
  if (!K.fotografiert(s)) return 'buehne';
  if (!K.ringDone(s)) return 'rot';
  return 'foyer';
}

const p = (room: RoomId, x: number, y: number, facing: ActorFacing, z?: number): Platz => ({ room, x, y, facing, z });

/** From the player's left to the right they stand V-TGM, H1, GUN1, N3-CR0W, R-3MI, HATZZ, Z0TTL-77; from behind it is the other way round. */
const PLAN: Record<Phase, Partial<Record<Wer4, Platz[]>>> = {
  empfang: {
    r3mi: [p('foyer', 168, 84, 'sw')],
    vtgm: [p('foyer', 204, 90, 'sw')],
    zottl: [p('foyer', 26, 66, 'se')],
    gun: [p('foyer', 104, 72, 'se')],
    h1: [p('foyer', 218, 62, 'sw')],
    hatzz: [p('foyer', 236, 78, 'sw')],
  },
  versteckt: {},
  entdeckt: {
    zottl: [p('rueckgang', 53, 42, 'ne')],
    hatzz: [p('rueckgang', 91, 20, 'ne')],
    r3mi: [p('rueckgang', 126, 42, 'ne')],
    crow: [p('rueckgang', 188, 44, 'sw')],
    gun: [p('rueckgang', 208, 20, 'ne')],
    h1: [p('rueckgang', 244, 20, 'sw')],
    vtgm: [p('rueckgang', 278, 42, 'sw')],
    pruefer: [p('rueckgang', 170, 78, 'ne')],
  },
  schild: {
    zottl: [p('schilder', 150, 44, 'sw')],
    r3mi: [p('rueckgang', 83, 28, 'se')],
    gun: [p('rueckgang', 146, 40, 'sw')],
    h1: [p('rueckgang', 196, 96, 'se')],
    hatzz: [p('rueckgang', 266, 100, 'sw')],
    vtgm: [p('foyer', 200, 66, 'sw')],
    crow: [p('foyer', 80, 172, 'nw')],
    pruefer: [p('rueckgang', 150, 84, 'se'), p('schilder', 62, 118, 'se')],
  },
  leiter: {
    r3mi: [p('sektor', 214, 58, 'sw')],
    crow: [p('buehne', 90, 184, 'nw')],
    zottl: [p('buehne', 62, 106, 'ne')],
    vtgm: [p('kammer', 208, 56, 'sw')],
    h1: [p('kammer', 150, 104, 'sw')],
    hatzz: [p('kammer', 84, 112, 'se')],
    // „Wir passen auf den Haufen auf, in dem nichts ist“: they stay with it until it is time to unpack.
    gun: [p('rueckgang', 146, 40, 'sw')],
    pruefer: [p('rueckgang', 150, 84, 'se'), p('sektor', 126, 166, 'ne'), p('buehne', 236, 130, 'sw')],
  },
  buehne: {
    r3mi: [p('buehne', 170, 86, 'sw')],
    vtgm: [p('buehne', 104, 62, 'se')],
    gun: [p('buehne', 148, 136, 'nw')],
    zottl: [p('buehne', 62, 106, 'ne')],
    crow: [p('buehne', 236, 56, 'sw')],
    h1: [p('kammer', 150, 104, 'nw')],
    hatzz: [p('kammer', 84, 112, 'ne')],
    pruefer: [p('buehne', 236, 130, 'sw'), p('kammer', 214, 62, 'sw')],
  },
  rot: {
    pruefer: [p('dunkelkammer', 86, 50, 'se')],
    r3mi: [p('dunkelkammer', 58, 62, 'se')],
    h1: [p('dunkelkammer', 148, 78, 'sw')],
    hatzz: [p('dunkelkammer', 182, 84, 'sw')],
    vtgm: [p('foyer', 200, 88, 'sw')],
    gun: [p('foyer', 140, 90, 'se')],
    zottl: [p('foyer', 96, 92, 'se')],
    crow: [p('foyer', 80, 172, 'nw')],
  },
  foyer: {
    pruefer: [p('foyer', 168, 114, 'sw')],
    r3mi: [p('foyer', 194, 104, 'sw')],
    vtgm: [p('foyer', 214, 100, 'sw')],
    h1: [p('foyer', 146, 92, 'se')],
    hatzz: [p('foyer', 122, 98, 'se')],
    gun: [p('foyer', 130, 142, 'se')],
    zottl: [p('foyer', 88, 110, 'se')],
    crow: [p('foyer', 102, 178, 'se')],
  },
};

/** The top step of the ladder on the stage: from there the torch reaches the hole in the sheet. */
export const AUF_LEITER = p('buehne', BU.ding.leiter.x, BU.ding.leiter.y - 3, 'sw', 26);
/** On top of the tower, where the old photo has the inspector. */
export const AUF_TURM = p('buehne', BU.ding.turm.x, BU.ding.turm.y, 'sw', 42);

/** Every place somebody can be found at right now. */
export const plaetze = (s: K.S, wer: Wer4): Platz[] => {
  const ph = phase(s);
  // R-3MI has carried the ladder over before the wall is ready.
  if (wer === 'r3mi' && ph === 'leiter' && s.flag('k4.leiter')) return [p('buehne', 170, 86, 'sw')];
  // Once everybody has slid to their places he stands on it, as he does on the old photo, until the picture is taken.
  if (wer === 'r3mi' && ph === 'buehne' && K.plaetzeDone(s)) return [AUF_LEITER];
  // The inspector has climbed his tower. From the front only his head is left of him, so he is not in the chamber.
  if (wer === 'pruefer' && ph === 'buehne' && s.flag('k4.kreuz')) return [AUF_TURM];
  // He has left by the front door. And come back in by the other one.
  if (wer === 'pruefer' && K.vorbei(s)) return [p('schilder', 120, 26, 'sw')];
  return PLAN[ph][wer] ?? [];
};
/** Where somebody stands in this room, if they do. */
export const platz = (s: K.S, wer: Wer4, room: RoomId): Platz | null => plaetze(s, wer).find((q) => q.room === room) ?? null;
