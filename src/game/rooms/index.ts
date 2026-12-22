import type { RoomId } from '../../state/types';
import { schichtraum } from './k0/schichtraum';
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
import { archiv } from './k3/archiv';
import { fluegelc } from './k3/fluegelc';
import { gruft } from './k3/gruft';
import { kulisse } from './k3/kulisse';
import { mikro } from './k3/mikro';
import { spielhalle } from './k3/spielhalle';
import { tasche } from './k3/tasche';
import { schleuse } from './schleuse';
import type { RoomDef } from './types';
import { wartungszelle } from './wartungszelle';

export const ROOMS: Record<RoomId, RoomDef> = {
  // Kapitel 0
  wartungszelle,
  schleuse,
  schichtraum,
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
  // Kapitel 3
  fluegelc,
  archiv,
  tasche,
  gruft,
  spielhalle,
  kulisse,
  mikro,
};
