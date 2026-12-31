/**
 * RÜCKGABE: the player hands in the Testausweis, the facility hands out the key to locker 3,
 * and neither wants to go first. Somebody has to.
 */

import type { Line } from '../../ui/dialogue';
import { A, ME, N } from '../k1/lines';

const KISTE: Line = N('Eine Holzkiste unter einem Schild: RÜCKGABE. Der Deckel ist zu. Drinnen quietscht ganz leise etwas, wie ein Gelenk, das sich schon mal aufwärmt.');

/** Before the complaints have been read. */
export const KISTE_ANSEHEN: Line[] = [KISTE];
export const KISTE_WARTET: Line[] = [KISTE, A('DIE RÜCKGABE KOMMT ERST NACH DEN BESCHWERDEN. REIHENFOLGE IST REIHENFOLGE.', 'nein'), ME('„Wie viele sind denn noch vor mir dran?“'), A('NIEMAND. NUR 112 BESCHWERDEN. SIE HÄNGEN HINTER IHNEN.', 'formular')];

/** The gripper holds out the key … */
export const TAUSCH_ANGEBOT: Line[] = [N('Der Deckel klappt auf, und ein kleiner Greifarm hält dir einen Schlüssel hin.')];
/** … and pulls it back again. */
export const TAUSCH_ZUERST: Line[] = [
  N('Du greifst danach. Er zieht ihn wieder zurück.'),
  A('ERST DER AUSWEIS.', 'nein'),
  ME('„Erst der Schlüssel!“'),
  N('Ihr seht euch eine Weile an. Also du und der Greifarm.'),
  A('VORSCHRIFT 8: BEI EINEM TAUSCH IST IMMER ZUERST DIE ANDERE SEITE DRAN.', 'formular'),
  ME('„Und wer ist die andere Seite?“'),
  A('SIE.', 'person'),
  ME('„Von mir aus gesehen sind SIE die andere Seite!“'),
  N('Es wird still. Irgendwo in der Wand wird sehr gründlich nachgeschlagen.'),
  A('DAS STIMMT LEIDER. NEUER VORSCHLAG: BEIDE GLEICHZEITIG. AUF DREI.', 'haken'),
];

export const ZAEHLEN_FRAGE = N('Du hältst deinen Ausweis hin, der Greifarm den Schlüssel. Fehlt nur noch jemand, der zählt.');
export const ZAEHLEN: Array<{ id: string; label: string; lines: Line[] }> = [
  {
    id: 'ich',
    label: '„Ich zähle.“',
    lines: [
      ME('„Eins. Zwei. Drei!“'),
      N('Nichts passiert. Ihr haltet beide noch fest.'),
      A('SIE HABEN NICHT LOSGELASSEN.', 'auge'),
      ME('„Sie doch auch nicht!“'),
      A('DIE ANLAGE WOLLTE ERST SEHEN, OB SIE LOSLASSEN.', 'auge'),
      ME('„Ja. Ich auch.“'),
    ],
  },
  {
    id: 'anlage',
    label: '„Zählen Sie bitte.“',
    lines: [
      A('DREI. ZWEI. EINS. NULL.', 'uhr'),
      N('Nichts passiert. Ihr haltet beide noch fest.'),
      ME('„Das war ja auch rückwärts!“'),
      A('DIE ANLAGE HAT BISHER NUR COUNTDOWNS GEZÄHLT.', 'uhr'),
      ME('„Und warum haben Sie dann nicht losgelassen?“'),
      A('SIE HABEN AUCH NICHT LOSGELASSEN.', 'auge'),
    ],
  },
];
export const JEMAND_FAENGT_AN: Line[] = [N('Jemand muss wohl anfangen. Du schaust dir noch einmal das Foto an, auf dem du gerade niesen musst. Dann legst du deinen Ausweis einfach in die Kiste.')];

export const TAUSCH_FERTIG: Line[] = [
  N('Der Greifarm rührt sich nicht. Dann legt er dir ganz vorsichtig den Schlüssel in die Hand und klappt deine Finger darüber zu.'),
  A('AUSWEIS ERHALTEN. DAS FOTO IST SEHR SCHLECHT.', 'person'),
  ME('„Ich musste gerade niesen.“'),
  A('ES WIRD AUFGEHOBEN.', 'haken'),
  N('An dem Schlüssel hängt ein kleiner Anhänger. Auf der einen Seite steht SPIND 3, auf der anderen ein einziges Wort: SIE.'),
];
export const KISTE_OFFEN: Line[] = [N('Die Kiste steht offen. Darin poliert der Greifarm deinen alten Testausweis. Er gibt sich große Mühe, besonders beim Foto.')];
