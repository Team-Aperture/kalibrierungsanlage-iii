import type { RoomId } from '../../state/types';
import { hauspost } from './k1/hauspost';
import { lacknische } from './k1/lacknische';
import { magazin } from './k1/magazin';
import { musterhalle } from './k1/musterhalle';
import { rangierboden } from './k1/rangierboden';
import { regie } from './k1/regie';
import { ruecksteg } from './k1/ruecksteg';
import { vorraum } from './k1/vorraum';
import { dach } from './k2/dach';
import { fundbuero } from './k2/fundbuero';
import { lichthof } from './k2/lichthof';
import { vorablauf } from './k2/vorablauf';
import { werkstatt } from './k2/werkstatt';
import { schleuse } from './schleuse';
import type { RoomDef } from './types';
import { wartungszelle } from './wartungszelle';

export const ROOMS: Record<RoomId, RoomDef> = {
  // Kapitel 0
  wartungszelle,
  schleuse,
  // Kapitel 1
  vorraum,
  musterhalle,
  magazin,
  ruecksteg,
  rangierboden,
  lacknische,
  hauspost,
  regie,
  // Kapitel 2
  werkstatt,
  vorablauf,
  fundbuero,
  lichthof,
  dach,
};
