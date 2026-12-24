import type { RoomId } from '../../state/types';
import { pausenraum } from './k0/pausenraum';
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
import { buehne } from './k4/buehne';
import { dunkelkammer } from './k4/dunkelkammer';
import { foyer } from './k4/foyer';
import { kammer } from './k4/kammer';
import { rueckgang } from './k4/rueckgang';
import { schilder } from './k4/schilder';
import { sektor } from './k4/sektor';
import { schleuse } from './schleuse';
import type { RoomDef } from './types';
import { wartungszelle } from './wartungszelle';

export const ROOMS: Record<RoomId, RoomDef> = {
  // Kapitel 0
  wartungszelle,
  schleuse,
  pausenraum,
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
  // Kapitel 4
  foyer,
  rueckgang,
  schilder,
  sektor,
  kammer,
  buehne,
  dunkelkammer,
};
