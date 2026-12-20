import type { RoomId } from '../../state/types';
import { hauspost } from './k1/hauspost';
import { lacknische } from './k1/lacknische';
import { magazin } from './k1/magazin';
import { musterhalle } from './k1/musterhalle';
import { rangierboden } from './k1/rangierboden';
import { regie } from './k1/regie';
import { ruecksteg } from './k1/ruecksteg';
import { vorraum } from './k1/vorraum';
import { schleuse } from './schleuse';
import type { RoomDef } from './types';
import { wartungszelle } from './wartungszelle';

export const ROOMS: Record<RoomId, RoomDef> = { wartungszelle, schleuse, vorraum, musterhalle, magazin, ruecksteg, rangierboden, lacknische, hauspost, regie };
