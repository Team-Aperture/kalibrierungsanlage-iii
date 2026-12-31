/**
 * Nine things in Kapitel 4 are worth a look from behind. Whoever carries the mirror on a stick
 * finds „Dahinterschauen“ on them. Nothing here is needed for the story; everything is true.
 */

import type { RueckId } from '../../state/k4';
import type { Line } from '../../ui/dialogue';
import { ME, N } from '../k1/lines';

export const RUECK: Record<RueckId, Line[]> = {
  saeule: [
    N('Du hältst den Spiegel hinter die Säule. Hinten ist sie aus Sperrholz. In der Farbe ist ein Abdruck: zwei Arme, zwei Beine und eine sehr erschrockene Antenne.'),
    N('Daneben steht mit Bleistift: „Bitte nicht anlehnen, solange es nass ist. Ich habe es ausprobiert. R-3MI.“'),
  ],
  palme: [N('Hinten am Topf hängt ein Schildchen. Darauf steht: ECHT.'), N('Und darunter, in einer anderen Handschrift: „Sagt sie.“')],
  plakat: [
    N('Auf der Rückseite steht die erste Fassung: BALD OFFEN! HILFE!'),
    N('Das HILFE ist ordentlich durchgestrichen. Daneben klebt ein Zettel: „Klingt zu ehrlich. Ich mal es noch mal. Z.“'),
  ],
  hinweisschild: [N('Du schaust hinter das Schild, auf dem KEIN SCHILD steht. Hinten steht: SCHILD.'), N('Und ganz klein in der Ecke: „Irgendwo muss es ja hin.“')],
  textkasten: [
    N('Du stehst hinter dem Textkasten. Also zeigt dir der Spiegel ausnahmsweise die Vorderseite: „*KLONK*. Es klang, als hätte etwas aufgehört, sich zu bewegen.“'),
    ME('„Das habe ich gelesen. Damals, von der anderen Seite.“'),
    N('Unten im Rahmen, da, wo er am dicksten ist, klemmt eine Dose. Sie ist kaum größer als ein Fingerhut.'),
  ],
  zeiger: [
    N('Der Mauszeiger ist so groß wie du und hängt an vier Fäden. Von hinten sieht man, dass er hohl ist.'),
    N('Innen steht mit Bleistift: „Hängt noch genau da, wo ihn der Letzte losgelassen hat. Bitte nicht verschieben. Falls jemand ihn sucht.“'),
  ],
  knopf: [
    N('Unter dem Knopf sind eine Feder, ein Draht und ein Zettel.'),
    N('Auf dem Zettel steht: „Wenn hier jemand drückt, klingelt es hinten. Dann bitte alle auf ihre Plätze.“'),
  ],
  spiegel: [
    N('Du hältst den Spiegel hinter den Spiegel. Jetzt siehst du dich, wie du einen Spiegel hinter einen Spiegel hältst.'),
    N('Und darin siehst du dich noch einmal, und noch einmal, bis du so klein bist wie ein Stecknadelkopf.'),
    N('Du winkst. Alle winken zurück. Nur ganz hinten dauert es einen Moment länger.'),
  ],
  uhr: [
    N('Die Uhr in der Dunkelkammer hat nur einen Sekundenzeiger. Die beiden anderen kleben hinten, ordentlich nebeneinander, unter einem Streifen Klebeband.'),
    N('Daneben steht: „Hier drin braucht man nur Sekunden. Um den Rest kümmern sich andere Räume.“'),
  ],
};

/** In the evening every flat has been turned round: behind the column is its painted side now. */
export const SAEULE_GEWENDET: Line[] = [
  N('Du hältst den Spiegel hinter die Säule. Seit heute Abend steht sie andersherum. Also zeigt er dir die Vorderseite: Marmor aus drei Schichten Farbe.'),
  N('Der Abdruck von R-3MI ist jetzt vorn. Für den braucht man keinen Spiegel mehr.'),
];

export const RUECK_FERTIG: Line[] = [
  N('Das war die letzte. Neun Rückseiten, und an keiner war etwas auszusetzen.'),
  N('Als du den Spiegel einsteckst, klebt auf seiner Rückseite ein runder grüner Aufkleber: UNBEANSTANDET. Du hast ihn nicht dort hingeklebt.'),
  N('Darunter steht, sehr klein und sehr gerade: „Gute Arbeit.“'),
];
