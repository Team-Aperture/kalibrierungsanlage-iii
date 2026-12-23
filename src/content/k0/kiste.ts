/**
 * RÜCKGABE: the player hands in the Testausweis, the facility hands out the key to locker 3,
 * and neither wants to go first. For such cases there is a box with two padlocks.
 */

import type { Line } from '../../ui/dialogue';
import { A, ME, N } from '../k1/lines';

const KISTE: Line = N('Eine Holzkiste unter einem Schild: RÜCKGABE. Vorn hängen zwei offene Vorhängeschlösser, ein gelbes und ein grünes. Daneben ist eine kleine Klappe in der Tischplatte.');

/** Before the complaints have been read. */
export const KISTE_ANSEHEN: Line[] = [KISTE];
export const KISTE_WARTET: Line[] = [KISTE, A('DIE RÜCKGABE KOMMT ERST NACH DEN BESCHWERDEN. REIHENFOLGE IST REIHENFOLGE.', 'nein'), ME('„Wie viele sind denn noch vor mir dran?“'), A('NIEMAND. NUR 112 BESCHWERDEN. SIE HÄNGEN HINTER IHNEN.', 'formular')];

export const KISTE_ZUERST: Line[] = [
  KISTE,
  A('STEMPEL 4: RÜCKGABE. SIE GEBEN IHREN TESTAUSWEIS ZURÜCK. DAFÜR ERHALTEN SIE DEN SCHLÜSSEL ZU SPIND 3.', 'person'),
  N('Die Klappe geht auf. Ein Greifarm hält dir einen kleinen Schlüssel hin. Als du danach greifst, zieht er ihn wieder zurück.'),
  A('ERST DER AUSWEIS.', 'nein'),
  ME('„Erst der Schlüssel!“'),
  N('Ihr seht euch eine Weile an. Also du und der Greifarm.'),
  A('FÜR DIESEN FALL GIBT ES DIE KISTE. SIE UND DIE ANLAGE SIND ABWECHSELND AN DER REIHE. SIE FANGEN AN.', 'pfeil'),
  A('NACH JEDEM ZUG KOMMT DIE KONTROLLE. WAS DANN NICHT IN EINER ABGESCHLOSSENEN KISTE LIEGT, GEHT INS FUNDBÜRO.', 'auge'),
  ME('„Und wie lange dauert es, bis man es von dort zurückbekommt?“'),
  A('DAS IST NOCH NIE VORGEKOMMEN.', 'leer'),
  ME('„Dann schließen wir lieber alles gut ab.“'),
  A('DIE ANLAGE HÄLT SICH AN JEDEN ABLAUFPLAN. SIE HATTE NUR NOCH NIE EINEN. BITTE SCHREIBEN SIE EINEN FÜR BEIDE.', 'formular'),
];
export const KISTE_WEITER: Line[] = [A('RÜCKGABE. IHR ABLAUFPLAN LIEGT NOCH HIER. DER GREIFARM HAT SOLANGE GEWARTET.', 'formular')];

export const KISTE_GELOEST: Line[] = [
  N('Der Greifarm nimmt deinen Testausweis und hält ihn lange gegen das Licht.'),
  A('AUSWEIS ERHALTEN. DAS FOTO IST SEHR SCHLECHT.', 'person'),
  ME('„Ich musste gerade niesen.“'),
  A('ES WIRD AUFGEHOBEN.', 'haken'),
  N('Und du hast den Schlüssel zu Spind 3. Daran hängt ein kleiner Anhänger mit einem einzigen Wort: SIE.'),
  A('ES HAT ZU KEINER ZEIT ETWAS OFFEN HERUMGELEGEN. DAS FUNDBÜRO IST ENTTÄUSCHT.', 'text'),
];
export const KISTE_OFFEN: Line[] = [N('Die Kiste steht offen, und beide Schlösser liegen davor. Unter der Klappe poliert der Greifarm deinen alten Testausweis. Er gibt sich große Mühe.')];
