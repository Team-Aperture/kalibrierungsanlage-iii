/**
 * Seven painted eggs. N3-CR0W hides them every spring and then has to find them himself,
 * because nobody else ever comes by. Finding all of them is optional.
 */

import type { EiId } from '../../state/k3';
import type { Line } from '../../ui/dialogue';
import { CR, H1, HZ, ME, N } from '../k1/lines';

export const EI_TEXT: Record<EiId, { look: string; talk: Line[] }> = {
  flur: {
    look: 'Zwischen den Blättern liegt ein bemaltes Ei. Rot mit weißen Punkten. Jemand hat sehr sorgfältig um jeden einzelnen Punkt herumgemalt.',
    talk: [HZ('„Ein EI! Die Pflanze hat ein EI gelegt!“', 'froh'), H1('„Pflanzen legen keine Eier, HATZZ. Das hat jemand versteckt.“', 'skeptisch'), HZ('„Vor wem?“'), H1('„… Das ist eine sehr gute Frage. Hier kommt ja niemand vorbei.“', 'erstaunt')],
  },
  archiv: {
    look: 'Hinter den Kassetten im Regal steht ein grünes Ei in einem Fingerhut. Auf dem Fingerhut klebt ein Schild: „Kein Exponat“.',
    talk: [HZ('„Noch eins! Und es hat einen HUT, aber unten!“', 'froh'), H1('„Er hat es beschriftet, damit er es nicht aus Versehen archiviert.“')],
  },
  tasche: {
    look: 'Mitten auf dem runden Knopf A liegt ein Ei. Es ist grün. Hier drinnen ist allerdings alles grün, also ist das kein Hinweis.',
    talk: [H1('„Welche Farbe es wohl draußen hat?“'), HZ('„Grün!“', 'froh'), H1('„Woher willst du das wissen?“', 'skeptisch'), HZ('„Ich hab’s jetzt gesehen, und da war es grün!“', 'froh')],
  },
  gruft: {
    look: 'In der Schatztruhe liegt kein Schatz, sondern ein Ei mit einem winzigen aufgemalten Totenkopf. Der Totenkopf trägt eine Schleife.',
    talk: [N('Draußen rollt leise der Donner. Es klingt, als hätte er sich ein bisschen mehr erhofft.'), H1('„Eine Truhe in einer Gruft, und darin ist ein Ei. Ich finde das sehr beruhigend.“', 'froh')],
  },
  spielhalle: {
    look: 'Im Greifautomaten liegt ein gestreiftes Ei, ganz oben auf den Plüschtieren. Man kommt dran, wenn man an der Seite durch die Klappe greift. Das ist vermutlich geschummelt.',
    talk: [HZ('„Mit dem Greifer kriegt man es NIE! Ich hab’s viermal versucht!“', 'traurig'), H1('„Und dann?“'), HZ('„Dann hab ich die Klappe gesehen!“', 'froh')],
  },
  kulisse: {
    look: 'Unter der Ruderbank vom Boot klemmt ein blaues Ei mit kleinen Wellen darauf. Es passt so gut dahin, dass man es fast für Absicht vom Bühnenbild halten könnte.',
    talk: [H1('„Das ist mit einem sehr dünnen Pinsel gemalt. Oder mit sehr viel Zeit.“'), ME('„Beides, glaube ich.“')],
  },
  mikro: {
    look: 'Im Riesenschuh steckt ein Ei. Es ist normal groß. Neben dem Schuh sieht es aus, als hätte es sich verlaufen.',
    talk: [HZ('„SCHNELL! NIMM! EI!“', 'froh'), H1('„Das ist kein Mikrospiel, HATZZ.“'), HZ('„Hat aber trotzdem Spaß gemacht!“', 'froh')],
  },
};

/** What he says about the eggs, by how many are found. */
export function eierLines(n: number): Line[] {
  if (n === 7)
    return [
      ME('„Ich hab deine Eier gefunden. Alle sieben.“'),
      CR('„Alle sieben.“', 'staunen'),
      ME('„Flur, Regal, Knopf A, Truhe, Greifautomat, Boot, Schuh.“'),
      N('N3-CR0W zählt an den Flügelspitzen mit und kommt auf dasselbe Ergebnis. Er zählt noch einmal.'),
      CR('„Ich verstecke sie jedes Jahr im Frühling. Und dann suche ich sie. Ich bin sehr gut darin geworden.“', 'trocken'),
      HZ('„Du findest deine EIGENEN Eier?“', 'erstaunt'),
      CR('„Ich gehe dabei sehr fair vor. Ich warte immer drei Wochen, damit ich ein paar Verstecke vergesse.“'),
      H1('„Und wie viele hast du vergessen?“'),
      CR('„Dieses Jahr offenbar alle.“', 'freude'),
      CR('„Es ist etwas anderes, wenn sie jemand findet, der sie nicht versteckt hat. Ich hatte ganz vergessen, dass das der eigentliche Sinn ist.“', 'ernst'),
      HZ('„Nächstes Jahr such ich mit! Und ich guck NICHT vorher! Höchstens kurz!“', 'froh'),
      CR('„Dann verstecke ich vierzehn.“', 'freude'),
    ];
  return [
    ME(n === 1 ? '„Ich hab ein bemaltes Ei gefunden.“' : `„Ich hab schon ${['', '', 'zwei', 'drei', 'vier', 'fünf', 'sechs'][n]} bemalte Eier gefunden.“`),
    CR('„Ach. Die. Ich verstecke sie im Frühling, und dann suche ich sie. Sieben Stück, in jedem Raum eins.“', 'zu'),
    ME('„Du suchst sie selbst?“'),
    CR('„Es kommt ja sonst niemand. Ich bin sehr gut darin geworden.“', 'trocken'),
    ...(n < 7 ? [CR(`„Du hast also noch ${['', 'sechs', 'fünf', 'vier', 'drei', 'zwei', 'eins'][n]} vor dir. Ich sage nichts. Ich gucke nur ganz unauffällig woandershin.“`, 'freude')] : []),
  ];
}
