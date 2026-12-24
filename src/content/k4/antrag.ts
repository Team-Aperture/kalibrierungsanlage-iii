/** R-3MI's application. Eight fields are filled in; the ninth is asked for at the very end. */

import type { FuerWen } from '../../state/k4';

export const ANTRAG_TITEL = 'ANTRAG AUF ÖFFNUNG DER ANLAGE';

const KOPF = [
  '~Bitte in Druckbuchstaben. Durchschlag bleibt hier.',
  '',
  '1. ANTRAGSTELLER',
  '   R-3MI! (Und alle anderen. Sie schlafen schon.)',
  '2. WAS SOLL ZUERST GEÖFFNET WERDEN?',
  '   [X] KAMMER 04',
  '~   Der Haken war schon da.',
  '3. GRUND',
  '   Wenn jemand kommt.',
  '4. FÜR WIE VIELE BESUCHER?',
  '   Eine Person. Mehr brauchen wir nicht.',
  '5. IST DIE ANLAGE SICHER?',
  '   Meistens!',
  '6. GIBT ES EINEN NOTAUSGANG?',
  '   Ja. Er ist auch der Eingang.',
  '7. IST ALLES IN ORDNUNG?',
  '   Vorn ja.',
  '8. HABEN SIE NOCH FRAGEN?',
  '   412.',
  '9. FÜR WEN?',
];
export const FUER_WEN_TEXT: Record<FuerWen, string> = { spieler3: 'Für SPIELER 3.', naechste: 'Für den Nächsten.', uns: 'Für uns.' };
/** What Z0TTL-77 paints on the empty side of the sign at the front door. */
export const OFFEN: Record<FuerWen, string> = { spieler3: 'OFFEN. AUCH FÜR SPIELER 3.', naechste: 'OFFEN. FÜR DEN NÄCHSTEN.', uns: 'OFFEN. FÜR UNS. UND FÜR DICH.' };

/** What his display would have liked to say about the day. It has six places, and praise tends to be long. */
export const LOB = ['VORBIL', 'TADELL', 'UNBEAN', 'BEMERK', 'GROSSA', 'SORGFÄ'];

/** The copy on the counter; `antwort` once somebody has filled in field nine. */
export const antrag = (antwort: FuerWen | null): string[] =>
  antwort ? [...KOPF, `+   ${FUER_WEN_TEXT[antwort]}`, '', '!UNBEANSTANDET.', '!GÜLTIG AB: MORGEN', '', 'LOB', `   ${LOB.slice(0, 3).join('   ')}`, `   ${LOB.slice(3).join('   ')}`, '~   (Die Anzeige war jedes Mal zu kurz.)'] : [...KOPF, '~   (leer. Man sieht, dass hier viermal radiert wurde.)'];
