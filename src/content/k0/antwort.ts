/**
 * Ten past ten. T-01 has delivered the line from the handover book, and there is an answer.
 * Played in Kapitel 1, at the desk next to T-07.
 */

import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { FR, L, ME, N, NA, R, T1 } from '../k1/lines';

/** Behind Schleuse 0-2 there are two heads and one body, and M-3 has counted them. */
export const ANZEIGE: Line[] = [N('Der linke Kopf schaut an dir vorbei zur Wand. Dort hängt eine kleine Anzeige.'), L('„Was steht da?“'), R('„Zweieinhalb.“'), L('„Und wer ist der Halbe?“'), R('„Na, nach dir.“')];
export const ANZEIGE_T01: Line[] = [
  T1('ZWEI KÖPFE. EIN KÖRPER. MESSWERK M-3 ARBEITET EINWANDFREI.', 'haken'),
  ME('„Ach, DESHALB zweieinhalb.“'),
  N('Hinter dir rattert es. Aus dem Übergabepult schiebt sich ganz langsam ein Streifen Papier.'),
];

export const ANTWORT_KOMMT: Line[] = [
  N('Am Pult hängt ein langer Papierstreifen aus dem Schlitz. Er ist noch warm.'),
  T1('ICH HABE IHREN EINTRAG ZUGESTELLT. AN BEIDE.', 'haken'),
  ME('„Und unter welcher Rubrik diesmal?“'),
  T1('ES GIBT JETZT EIN FORMULAR FÜR FREUNDLICHKEIT. NUMMER 113. ES HAT NUR EIN FELD.', 'froh'),
  N('Auf dem Streifen stehen zwei Handschriften, dicht untereinander. So dicht schreibt man nur, wenn man am selben Tisch sitzt.'),
];
const ANTWORT: Line[][] = [
  [NA('„Es gibt dich?! Und du hast das Regal sortiert? BEIDE Ordnungen?!“'), FR('„Genau genommen habe ich das elf Jahre lang für unmöglich gehalten. Ich bringe morgen früh Milch vorbei.“')],
  [NA('„Es gibt dich?! Und es stimmt, du warst es wirklich nie.“'), FR('„Genau genommen waren es immer wir. Danke, dass du es trotzdem machst.“')],
  [NA('„Es gibt dich?! Das Licht habe ich am letzten Tag angelassen. Eigentlich für Früh.“'), FR('„Ich habe es noch gesehen. Und dann auch angelassen. Für dich.“')],
  [NA('„Es gibt dich?! Und du hast dich hingesetzt!“'), FR('„Ich habe jedes Jahr die Schrauben nachgezogen.“'), NA('„Moment. ICH habe jedes Jahr die Schrauben nachgezogen.“')],
];
const ANTWORT_ALLE: Line[] = [
  NA('„Wir trinken jetzt jeden Sonntag zusammen Kaffee. Um 14 Uhr.“'),
  FR('„Das ist genau genommen deine Zeit. Komm doch mal vorbei.“'),
  NA('„Und lass bitte den Koffer auf dem Spind stehen, den holen wir am Samstag ab. Wir fahren ans Meer!“'),
  FR('„Gleichzeitig.“'),
];
const BESCHWERDE: Line[] = [
  T1('ES LIEGT AUCH EINE BESCHWERDE BEI. SIE HÄTTEN SCHON VIEL FRÜHER KOMMEN SOLLEN.', 'formular'),
  ME('„Bin ich etwa schon wieder zu spät?“'),
  T1('SPÄTSCHICHT.', 'froh'),
];
export const antwort = (s: GameState): Line[] => [...ANTWORT_KOMMT, ...(ANTWORT[s.dienst.eintrag ?? 0] ?? []), ...ANTWORT_ALLE, ...BESCHWERDE];
export const ANTWORTEN = { ANTWORT, ANTWORT_ALLE, BESCHWERDE };

export function antwortStreifen(s: GameState): string[] {
  const words = (l: Line): string[] => [(l.text ?? '').replace(/[„“]/g, ''), `@${l.who === 'frueh' ? 'Früh' : 'Nacht'}`];
  return ['~ANTWORT AUF IHREN EINTRAG · FORMULAR 113', '', ...[...(ANTWORT[s.dienst.eintrag ?? 0] ?? []), ...ANTWORT_ALLE].flatMap(words)];
}
