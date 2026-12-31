/**
 * The seven things in the building that are not quite right. Whoever finds them does what
 * H1-HATZZ did on the Vorab-Lauf. `look` is what one sees, `keys` what the two say about
 * it if they are already there.
 */

import type { Line } from '../../ui/dialogue';
import type { MangelId } from '../../state/k2';
import { H1, HZ } from '../k1/lines';

/**
 * What H1 calls them on the list, and where each one is. The names are read out as one list
 * („a, b und c“): no commas inside them, and short enough that six of them fit into one line.
 */
export const MANGEL_NAME: Record<MangelId, string> = {
  kalender: 'der 31. November',
  nummer: 'die fehlende Kammer 13',
  schild: 'das Schild mit den vertauschten Buchstaben',
  uhr: 'die Uhr mit dreizehn Stunden',
  pfeil: 'der Abwärtspfeil zum Dach',
  stufe: 'die Stufe ohne Stufe',
  fenster: 'das gemalte Fenster',
};
/** In the accusative: H1's feeling „zeigt auf“ them. */
export const MANGEL_PLACE: Record<MangelId, string> = {
  kalender: 'die Werkstatt',
  nummer: 'die Prüfstrecke',
  schild: 'das Fundbüro',
  uhr: 'das Fundbüro',
  pfeil: 'den Lichthof',
  stufe: 'den Lichthof',
  fenster: 'den Lichthof',
};

export const MANGEL_TEXT: Record<MangelId, { look: string; keys: Line[] }> = {
  kalender: {
    look: 'Ein Wandkalender. Der 31. ist dick eingekreist, daneben steht „Endlich!“. Es ist das Blatt vom November. Der November hat nur dreißig Tage.',
    keys: [
      HZ('„Den Termin hat B-RADF1SH mir auch gegeben! ‚Am 31. ist alles fertig‘, hat er gesagt.“'),
      H1('„Und du hast dich gefreut und ihn eingetragen.“', 'skeptisch'),
      HZ('„Natürlich! Wir hatten noch nie so lange im Voraus einen Termin.“', 'froh'),
    ],
  },
  nummer: {
    look: 'Zwei Kammertüren nebeneinander, 12 und 14. Dazwischen ist nur Wand. Du klopfst vorsichtshalber. Es klingt nicht einmal hohl.',
    keys: [
      H1('„Kammer 13 fehlt. Wir haben damals zwei Tage danach gesucht.“'),
      HZ('„Dann haben wir gefragt, und es hieß: ‚Aus Aberglauben weggelassen.‘“'),
      H1('„Das ist kein Grund, zwei Leute zwei Tage lang suchen zu lassen.“', 'skeptisch'),
    ],
  },
  schild: {
    look: 'Über dem Tresen hängt ein großes Schild: FUNDBÜOR. Jemand hat die Buchstaben gerade ausgerichtet, sehr sorgfältig, und dabei etwas übersehen.',
    keys: [
      HZ('„Fundbüor! Das klingt doch schön. Ein bisschen französisch.“', 'froh'),
      H1('„Das hing schon beim Vorab-Lauf so. Ich habe es gemeldet. Danach hat jemand das Schild abgestaubt.“', 'skeptisch'),
    ],
  },
  uhr: {
    look: 'Die Uhr im Fundbüro hat dreizehn Striche. Sie geht trotzdem genau, wenn man nicht so genau hinsieht.',
    keys: [
      H1('„Dreizehn. Ich habe zweimal gezählt.“'),
      HZ('„Vielleicht ist das die Stunde für die Sachen, die man verlegt hat!“'),
      H1('„… Das ist die erste Erklärung, die mir gefällt.“', 'froh'),
    ],
  },
  pfeil: {
    look: 'Ein Wegweiser mit drei Pfeilen: Aufzug, Bühne, Dach. Der Pfeil zum Dach zeigt nach unten.',
    keys: [
      H1('„Das Dach ist oben. Das liegt in der Natur von Dächern.“', 'skeptisch'),
      HZ('„Vielleicht hat ihn jemand verkehrt herum angeschraubt.“'),
      H1('„Mit vier Schrauben? Da war sich jemand sehr sicher.“'),
    ],
  },
  stufe: {
    look: 'Gelb-schwarze Streifen quer über den Boden: VORSICHT STUFE. Da ist aber gar keine Stufe. Du stolperst trotzdem ein bisschen.',
    keys: [
      HZ('„Da ist keine Stufe!“'),
      H1('„Eben. Man stolpert, weil man mit ihr rechnet. HATZZ ist hier viermal gestolpert.“'),
      HZ('„Fünfmal! Und dabei haben wir nicht mal Füße!“', 'froh'),
    ],
  },
  fenster: {
    // Read at night and, after the ending, in the morning as well.
    look: 'Eins der Fenster ist nur aufgemalt. Man merkt es daran, dass dahinter immer die Sonne scheint. Auch mitten in der Nacht.',
    keys: [
      HZ('„Ich mag das. Da ist immer schönes Wetter.“', 'froh'),
      H1('„Ich habe beim Vorab-Lauf eine halbe Stunde versucht, es zu öffnen.“'),
      HZ('„Und ich hab gesagt: Fester!“'),
    ],
  },
};
