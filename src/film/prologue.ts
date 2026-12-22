/**
 * Vorspann: why somebody who had already gone home twice climbs down a maintenance shaft
 * on a Tuesday in November. Runs before Kapitel 0 and can be watched again from the
 * chapter list.
 */

import type { Shot } from './film';
import { abschied, eingang } from './shots/eingang';
import { anlage } from './shots/anlage';
import { busfahrt } from './shots/bus';
import { knopf, kueche, radio } from './shots/kueche';
import { schacht } from './shots/schacht';
import { teich } from './shots/teich';

const nothing = () => () => undefined;

export const PROLOGUE: Shot[] = [
  {
    id: 'schwarz',
    ambience: 'wind',
    cutIn: true,
    cutOut: true,
    make: nothing,
    beats: [{ text: 'Zweimal warst du schon in der Kalibrierungsanlage.', ms: 3600 }],
  },
  {
    id: 'anlage',
    ambience: 'wind',
    music: 'erinnerung',
    make: anlage,
    beats: [
      { text: 'Beim ersten Mal warst du Testperson. Du hast alle Kammern gelöst, eine nach der anderen. Und dann hast du die Anlage abgeschaltet.', ms: 9200, sfx: [['relay', 1700], ['relay', 2900], ['relay', 4100], ['relay', 5400]] },
      { text: 'Beim zweiten Mal haben dich zwei von dort zurückgeholt: R-3MI und V-TGM. Die beiden brauchten Hilfe, und du hast alles wieder eingeschaltet.', ms: 9400, sfx: [['switch', 1700], ['switch', 2600], ['powerUp', 3300]] },
    ],
  },
  {
    id: 'abschied',
    ambience: 'wind',
    make: abschied,
    beats: [
      { text: 'Danach haben sie die Schlüssel bekommen, und du bist nach Hause gegangen.', ms: 6200 },
      { text: 'Hinter dir blieb die Tür offen. Die beiden haben versprochen, dass sie nie wieder abgeschlossen wird.', ms: 7000 },
    ],
  },
  {
    id: 'kueche',
    ambience: 'rain',
    make: (s) => kueche(s, false),
    beats: [
      { text: 'Das ist jetzt ein paar Monate her.', ms: 4200 },
      { text: 'Es ist ein Dienstagabend im November. Draußen regnet es, und du trocknest gerade eine Tasse ab.', music: 'none' },
      { text: 'Da geht in der Küche das Radio an.', ms: 4200, sfx: [['click', 0], ['hiss', 120, { volume: 0.5 }]] },
    ],
  },
  {
    id: 'radio',
    ambience: 'rain',
    make: radio,
    beats: [
      { text: 'Das ist seltsam. Es ist nämlich seit dem Sommer nicht mehr eingesteckt.' },
      { text: 'Es ist kein Lied und auch keine Stimme. Nur ein Muster aus kurzen Tönen, sechs Sekunden lang.', ms: 7600, sfx: 'radio' },
      { text: 'Du erkennst es trotzdem sofort. So klingt es, wenn in der Anlage jemand auf den Knopf HINWEIS drückt.' },
    ],
  },
  {
    id: 'knopf',
    ambience: 'hum',
    make: knopf,
    beats: [
      { text: 'Du weißt das so genau, weil du ihn damals selbst ziemlich oft gedrückt hast.', sfx: [['click', 700], ['beep', 1150, { volume: 0.5 }], ['click', 1850], ['beep', 2300, { volume: 0.5 }], ['click', 3000], ['beep', 3450, { volume: 0.5 }]] },
      { text: 'Und jedes Mal hat dir jemand geantwortet.', ms: 4600, sfx: [['click', 400], ['beep', 850, { volume: 0.5 }], ['click', 1550], ['beep', 2000, { volume: 0.5 }]] },
    ],
  },
  {
    id: 'kueche2',
    ambience: 'rain',
    make: (s) => kueche(s, true),
    beats: [
      { text: 'Heute antwortet niemand.', ms: 4600 },
      { text: 'Du wartest noch eine Weile, ob das jemand anderes übernimmt. Es sieht nicht so aus.' },
      { text: 'Also stellst du die Tasse hin, nimmst den Zettel mit den Koordinaten vom Kühlschrank und ziehst deine Jacke an. Den Weg kennst du eigentlich auswendig.', sfx: [['paper', 900], ['tink', 1300]] },
    ],
  },
  {
    id: 'bus',
    ambience: 'drive',
    music: 'fahrt',
    make: busfahrt,
    beats: [
      { text: 'Der letzte Bus fährt um 20:40 Uhr. Außer dir sitzt niemand drin.', ms: 5600 },
      { text: 'An der Endhaltestelle dreht sich der Fahrer um. „Zur Anlage? Da ist doch seit Monaten alles dunkel.“', sfx: [['hiss', 2500]] },
      { text: '„Ich weiß“, sagst du. „Ich schaue auch nur kurz nach.“', ambience: 'rain' },
      { text: '„Früher hatte ich hier jeden Morgen zwei Leute“, sagt er. „Einmal raus, einmal rein. ‚Nach Ihnen.‘ ‚Nein, nach Ihnen.‘ Jeden Morgen drei Minuten Verspätung.“' },
      { text: '„Na dann“, sagt er. „Grüßen Sie den Fisch.“', ms: 6200, sfx: [['hiss', 300]], music: 'none' },
    ],
  },
  {
    id: 'teich',
    ambience: 'water',
    music: 'teich',
    make: teich,
    beats: [
      { text: 'Der kürzeste Weg führt am alten Kühlbecken vorbei. Inzwischen hat es aufgehört zu regnen.', ms: 6600 },
      { text: 'Im Wasser spiegelt sich die rote Lampe vom Schornstein. Und dann spiegelt sich plötzlich gar nichts mehr, weil etwas sehr Großes darunter hindurchschwimmt.', ms: 11000, sfx: [['bubbles', 3600], ['bubbles', 7000, { volume: 0.6 }]] },
      { text: 'Am Steg hängt ein Schild: „RIESENWELS. 2,47 M. GEMÜTSZUSTAND: GELASSEN.“ Darunter hat jemand mit rotem Stift geschrieben: „Bitte nicht noch mal messen. Er weiß es jetzt.“' },
      { text: 'Dann taucht er auf und sieht dich an. Ganz ruhig, wie jemand, der schon immer hier wohnt und gegen Besuch nichts einzuwenden hat.', sfx: [['splash', 1300]] },
      { text: '„Schöne Grüße vom Busfahrer“, sagst du.', ms: 4400 },
      { text: 'Er scheint sich zu freuen. Bei Welsen ist das schwer zu sagen.', ms: 5600, sfx: [['bubbles', 900, { volume: 0.7 }]] },
    ],
  },
  {
    id: 'eingang',
    ambience: 'wind',
    music: 'ankunft',
    make: eingang,
    beats: [
      { text: 'Vor der großen Tür stehen Absperrungen. „Umbau. Bitte hinten herum“, steht auf dem Schild. Und darunter, in sehr ordentlicher Schrift: “The door is not locked. It is only full.”' },
      { text: 'Durch die Scheiben sieht man, was gemeint ist: Leitern, Eimer, ein halbes Gerüst. Ein Würfel guckt heraus. Die Tür ist wirklich nicht abgeschlossen. Sie ist nur voll.' },
      { text: 'Daneben klebt ein Zettel, mit dickem Stift geschrieben: „Falls Sie Testperson sind: Sie müssen hier gar nichts mehr! Falls du es bist: Pass auf, die Leiter ist kalt. R-3MI“' },
      { text: 'Testpersonen sind immer durch diese Tür gegangen: vorne hinein, durch die Kammern, vorne wieder hinaus. Heute gehst du zum ersten Mal hinten herum. Dort, wo früher die Leute hineingingen, die das alles gebaut haben.', ms: 12500 },
    ],
  },
  {
    id: 'schacht',
    ambience: 'wind',
    make: schacht,
    cutOut: true,
    beats: [
      { text: 'Der Wartungseingang ist eine Luke im Boden. Sie ist nicht abgeschlossen. Versprochen ist versprochen.' },
      { text: 'Elf Meter Leiter. Sie ist wirklich kalt.', ms: 6000, sfx: rungs(8, 520) },
      { text: 'Von hinten sieht die Anlage ganz anders aus, als du sie kennst. Keine Ansagen, keine Punktzahl. Nur Rohre, Kabel und Lampen, die älter sind als alles, was du hier je gelöst hast.', ms: 11500, ambience: 'hum', sfx: rungs(11, 560) },
      { text: 'Unten brennt noch eine davon. Oben fällt die Luke zu.', ms: 5200, music: 'none', sfx: [['hatch', 2400]] },
      { text: 'Und dann geht unten auch noch das Licht aus.', ms: 4200, ambience: 'none', sfx: [['spark', 350], ['relay', 1100]] },
    ],
  },
  {
    id: 'dunkel',
    cutIn: true,
    cutOut: true,
    make: nothing,
    beats: [{ text: 'Das war vermutlich die Sicherung.', ms: 3600 }],
  },
];

function rungs(n: number, every: number): Array<['rung', number, { rate: number }]> {
  return Array.from({ length: n }, (_, i) => ['rung', 200 + i * every, { rate: 0.94 + ((i * 7) % 5) * 0.03 }]);
}
