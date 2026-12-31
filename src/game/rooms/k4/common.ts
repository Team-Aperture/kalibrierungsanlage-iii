/** What the seven rooms of Kapitel 4 share: everybody's posts, and the mirror on a stick. */

import { RUECK, RUECK_FERTIG, SAEULE_GEWENDET } from '../../../content/k4/rueckseiten';
import { stage4, topics4 } from '../../../content/k4/talks';
import { NAME } from '../../../content/k4/name';
import { RUECKSEITEN, type RueckId } from '../../../state/k4';
import type { RoomId } from '../../../state/types';
import { talk } from '../../k1/talk';
import { turn } from '../../k2/crew';
import { hutVerbs } from '../../k2/hutVerbs';
import { platz, type Wer4 } from '../../k4/posten';
import { hatSpiegel, ringDone } from '../../k4/story';
import type { ScriptCtx } from '../../script';
import type { InteractDef, Verb } from '../types';
import type { CastSpot } from '../k1/common';

export { around, box, front, k1Room, look, rect, right, say, top } from '../k1/common';
export { fly, staged, turn } from '../../k2/crew';
export * from '../../k4/story';

export const RUFNAME: Record<Wer4, string> = { r3mi: 'R-3MI', vtgm: 'V-TGM', gun: 'GUN1-BANDE', zottl: 'Z0TTL-77', h1: 'H1', hatzz: 'HATZZ', crow: 'N3-CR0W', pruefer: NAME };

/** Talking to somebody at their post. */
export async function rede(c: ScriptCtx, wer: Wer4): Promise<void> {
  if (wer === 'h1' || wer === 'hatzz') c.look(wer);
  else turn(c, wer);
  c.faceActor(wer);
  await talk(c, stage4(c.state, wer), topics4(c.state, wer));
}

/** Everybody who can be found in a room, now or later; `extra` adds what else can be done with them. */
export function besetzung(room: RoomId, wer: readonly Wer4[], extra: Partial<Record<Wer4, (c: ScriptCtx) => Verb[]>> = {}): CastSpot[] {
  return wer.map((id) => ({
    id,
    kind: id,
    x: 0,
    y: 0,
    facing: 'sw',
    radius: id === 'h1' || id === 'hatzz' ? 5 : 6,
    when: (s) => platz(s, id, room) !== null,
    at: (s) => platz(s, id, room),
    interact: {
      name: RUFNAME[id],
      reach: 13,
      verbs: (c: ScriptCtx) => {
        const mehr = extra[id]?.(c) ?? [];
        const reden: Verb = { id: 'talk', label: 'Reden', primary: !mehr.some((v) => v.primary), run: (x) => rede(x, id) };
        return [...mehr, reden, ...(id === 'h1' || id === 'hatzz' ? hutVerbs(c.state) : [])];
      },
    },
  }));
}

// ---------------------------------------------------------------- the mirror on a stick

/** „Dahinterschauen“, for everything that has a back worth looking at. */
export function dahinter(c: ScriptCtx, id: RueckId): Verb[] {
  return hatSpiegel(c.state) ? [{ id: 'back', label: 'Dahinterschauen', run: (x) => schauDahinter(x, id) }] : [];
}

/**
 * The same with the mirror taken out of the bag and held to the thing („Benutzen mit …“): that is what the
 * inspector tells the player to do with it.
 */
export const mitSpiegel = (id: RueckId): Pick<InteractDef, 'accepts' | 'onItem'> => ({
  accepts: (_s, item) => item === 'spiegel',
  onItem: async (c, item) => {
    if (item !== 'spiegel') return false;
    await schauDahinter(c, id);
    return true;
  },
});

async function schauDahinter(c: ScriptCtx, id: RueckId): Promise<void> {
  const k = c.state.k4;
  const neu = !k.rueckseiten.includes(id);
  c.sfx('tink', { volume: 0.5, rate: 1.4 });
  // In the evening the column stands the other way round: what was its back faces the foyer now.
  await c.say(...(id === 'saeule' && ringDone(c.state) ? SAEULE_GEWENDET : RUECK[id]));
  if (id === 'textkasten') await dose(c);
  if (!neu || k.rueckseiten.includes(id)) return;
  k.rueckseiten = RUECKSEITEN.filter((r) => r === id || k.rueckseiten.includes(r));
  c.persist();
  c.refresh();
  c.sfx('sticker');
  c.toast(`Rückseiten geprüft: ${k.rueckseiten.length} von ${RUECKSEITEN.length}`);
  if (k.rueckseiten.length < RUECKSEITEN.length) return;
  c.state.setFlag('k4.rueck9');
  c.persist();
  await c.wait(c.settings.reducedMotion ? 100 : 500);
  await c.say(...RUECK_FERTIG);
}

/** The smallest cache of the house, and the inspector was here first. */
async function dose(c: ScriptCtx): Promise<void> {
  const s = c.state;
  const was = await c.choose([
    { id: 'auf', label: s.flag('k4.dose') ? 'Noch einmal hineinschauen' : 'Die Dose aufmachen' },
    { id: 'zu', label: 'Drinlassen' },
  ]);
  if (was !== 'auf') return;
  c.sfx('cap');
  const eintrag = s.flag('k4.dose');
  await c.hold(
    c.app.openReader(
      'LOGSTREIFEN',
      [
        '~(Man braucht einen sehr spitzen Stift.)',
        '',
        `Erster. Von hinten. – ${NAME}`,
        '',
        'Gefunden. – L-UX',
        '',
        'Habe drei Stunden VOR dem Kasten gesucht. – R-3MI',
        '',
        'He was very close. – V-TGM',
        ...(eintrag ? ['', '+Heute hier. Mit Spiegel. – SIE'] : []),
      ],
      true,
    ),
  );
  if (eintrag) return;
  await c.say('Unten ist noch genau eine Zeile frei. Du schreibst so klein, wie du kannst.', 'Dann rollst du den Streifen auf, drückst den Deckel zu und schiebst die Dose dahin zurück, wo sie war. Man sieht sie jetzt wieder nicht.');
  c.setFlag('k4.dose');
}
