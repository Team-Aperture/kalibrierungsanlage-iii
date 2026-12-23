/**
 * The 112 complaints on the wall of the break room. Every device in the house may complain
 * about the player, and every one of them has. 105 are praise: there is no form for praise, so
 * they had to use the wrong one and fold it. Seven are meant, and those can be settled, in any
 * order and at any time.
 */

import type { EchteId } from '../../state/k0';
import { ECHTE } from '../../state/k0';
import { erledigt, geknickt } from '../../game/k0/story';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { A, G, ME, N, Z } from '../k1/lines';

// ---------------------------------------------------------------------------
// The wall
// ---------------------------------------------------------------------------

export const WAND_ZUERST: Line[] = [
  N('Die ganze Wand hängt voller Formulare. Gelbe und blaue, in sieben ordentlichen Reihen.'),
  A('BESCHWERDESTELLE. JEDES GERÄT IM HAUS DARF SICH ÜBER DIE TESTPERSON BESCHWEREN. DAS IST VORSCHRIFT 3.', 'formular'),
  ME('„Die GERÄTE beschweren sich? Über MICH?“'),
  A('112-MAL. GELB: IHR ERSTER BESUCH. BLAU: IHR ZWEITER. BITTE NEHMEN SIE ES NICHT PERSÖNLICH.', 'formular'),
  N('Du fängst oben links an. Nummer 1, gelb. Absender: die Tür von Kammer 1.'),
  Z('BESCHWERDE NR. 1 · TÜR, KAMMER 1', '„Die Testperson ist unfreundlich, unpünktlich, unordentlich und unausstehlich.“', 'gelb'),
  ME('„Ich habe doch nur ein bisschen an ihr gerüttelt!“'),
  N('Auf dem Formular sitzt ein Stempel: BITTE NICHT KNICKEN. Das Wort NICHT ist durchgestrichen. Ganz dünn, mit Bleistift.'),
  N('Und wenn du das Blatt schräg ins Licht hältst, siehst du zwei feine Falten.'),
];
export const WAND_WEITER: Line[] = [N('Du nimmst das Formular wieder von der Wand. Die beiden Falten sind immer noch da.')];

/** After the third form: what the complaints really were. */
export const GEKNICKT_1: Line[] = [
  A('SIE HABEN DREI BESCHWERDEN GEKNICKT.', 'nein'),
  ME('„Weil da etwas ganz anderes steht! ‚Die Testperson ist freundlich, pünktlich, ordentlich und ausstehlich.‘“'),
  A('‚AUSSTEHLICH‘ IST KEIN WORT.', 'nein'),
  ME('„Seit eben schon. Das ist keine Beschwerde. Das ist ein LOB!“'),
  A('FÜR LOB IST KEIN FORMULAR VORGESEHEN. BITTE BEACHTEN SIE VORSCHRIFT 4.', 'formular'),
  N('Unter dem Schild BESCHWERDESTELLE klebt noch ein zweites, sehr viel kleineres. Du hattest es für einen Fleck gehalten.'),
  Z('VORSCHRIFT 4', '„Für Lob nehmen Sie bitte das Formular BESCHWERDE und knicken es an der richtigen Stelle.“', 'weiss'),
  N('Du schaust an der Wand hinauf. Die Türen, die Lampen, die Knöpfe, die Druckplatten. Zwei Besuche lang hast du geglaubt, dass sie dich höchstens ertragen.'),
  ME('„Sind die etwa ALLE so?“'),
  A('105 SIND LOB. SIEBEN SIND BESCHWERDEN.', 'haken'),
];
/** One form is still blank, and there is somebody to thank for once. */
export const LOB_FRAGE = N('Auf der Ablage liegt noch ein leeres Formular. Du knickst es so, wie es sich gehört. Wen lobst du?');
export const LOB: Array<{ id: string; label: string; an: string; dank: string; lines: Line[] }> = [
  {
    id: 'tuer',
    label: '„Die Tür von Kammer 1. Wegen damals.“',
    an: 'TÜR, KAMMER 1',
    dank: 'SIE KLEMMT SEITDEM NICHT MEHR.',
    lines: [
      N('Du schreibst: „Tut mir leid, dass ich so gerüttelt habe. Du warst eine sehr gute erste Tür.“'),
      A('LOB ZUGESTELLT. REAKTION: SIE STEHT JETZT EINEN SPALT OFFEN.', 'haken'),
      ME('„Das hätte ich damals gut gebrauchen können.“'),
    ],
  },
  {
    id: 'lampe',
    label: '„Die Lampe, die das Licht angelassen hat.“',
    an: 'LAMPE ÜBER DER LEITER',
    dank: 'SIE IST SEITDEM SCHWER ZU ÜBERSEHEN.',
    lines: [
      N('Du schreibst: „Danke fürs Anlassen. Ich hätte sonst die Leiter nicht gefunden.“'),
      A('LOB ZUGESTELLT. REAKTION: HELLER.', 'haken'),
      N('Du drehst dich um. Draußen im Gang ist es tatsächlich ein bisschen heller geworden.'),
    ],
  },
  {
    id: 'kaffee',
    label: '„Die Kaffeemaschine. Hier riecht es großartig.“',
    an: 'KAFFEEMASCHINE',
    dank: 'SIE HAT ES EINGERAHMT.',
    lines: [
      N('Du schreibst: „Das ganze Haus riecht wunderbar. Ich komme gleich mit einer Tasse vorbei.“'),
      A('LOB ZUGESTELLT. REAKTION: SIE HAT NOCH EINEN GEMACHT.', 'tasse'),
      N('Hinter dir gluckert es. Es klingt ausgesprochen stolz.'),
    ],
  },
];
export const GEKNICKT_2: Line[] = [
  A('DIE SIEBEN ECHTEN BESCHWERDEN ERHALTEN SIE ALS LISTE. ES EILT NICHT. ABER SIE SIND JA GERADE DA.', 'formular'),
  N('Unter dem Bildschirm schiebt sich ein Blatt Papier aus der Wand.'),
];
/** Some were settled before anybody knew they were complaints. */
export function schonErledigt(n: number): Line[] {
  if (!n) return [];
  const wort = ['', 'EINE', 'ZWEI', 'DREI', 'VIER', 'FÜNF', 'SECHS'][n] ?? 'EINIGE';
  return [A(`${wort} DAVON HABEN SIE SCHON ERLEDIGT, OHNE DAVON ZU WISSEN. DAS WIRD MIT ERSTAUNEN ZUR KENNTNIS GENOMMEN.`, 'haken')];
}
export const ZUR_KISTE: Line[] = [
  ME('„Und auf dem letzten Formular stand: ‚Der Schlüssel, der liegt in der Kiste.‘“'),
  A('DAS WAR KEIN LOB. DAS WAR EIN HINWEIS.', 'text'),
  ME('„Noch besser. Welche Kiste denn?“'),
  A('DIE AUF DEM TISCH. DORT GEBEN SIE IHREN TESTAUSWEIS AB UND BEKOMMEN DEN SCHLÜSSEL ZU IHREM SPIND. STEMPEL 4: RÜCKGABE.', 'person'),
];

/** A few more of them, for everyone who keeps on reading. */
export const MEHR_LOB: Line[][] = [
  [Z('NR. 9 · DRUCKPLATTE, KAMMER 3', '„Die Testperson hat sich 41-mal auf mich gestellt!“', 'gelb'), N('Du knickst das Formular. Jetzt steht da: „Endlich Besuch.“')],
  [Z('NR. 14 · WÜRFEL, KAMMER 3', '„Ich wurde geschoben, gezogen und beschimpft!“', 'gelb'), N('Du knickst das Formular. Jetzt steht da: „Gerne wieder.“'), ME('„Ich habe doch gar nicht …“'), N('Du überlegst. Doch, hast du.')],
  [Z('NR. 27 · TASTE „+5 SEKUNDEN“, KAMMER 5', '„Die Testperson hat mich einmal gedrückt, und da bin ich kaputtgegangen!“', 'gelb'), N('Du knickst das Formular. Jetzt steht da: „Fünf Sekunden habe ich geschafft!“'), ME('„Es waren die wichtigsten fünf.“')],
  [Z('NR. 50 · KNOPF „HINWEIS“', '„Vierzehnmal an einem einzigen Nachmittag!“', 'blau'), N('Du knickst das Formular. Jetzt steht da: „Ich wurde gebraucht.“')],
  [Z('NR. 88 · TÜR, SEKTOR 2', '„Auf mir steht DRÜCKEN. Die Testperson hat vier Minuten lang gezogen!“', 'blau'), N('Du knickst das Formular. Jetzt steht da: „Vier Minuten!“ Mehr nicht. Es klingt stolz.')],
  [Z('NR. 111 · LAUTSPRECHER, HALLE', '„Die Testperson hat mir ununterbrochen widersprochen!“', 'blau'), N('Du knickst das Formular. Jetzt steht da: „So lange hat mir noch nie jemand zugehört.“'), N('Du hängst dieses eine Formular besonders gerade wieder auf.')],
];

// ---------------------------------------------------------------------------
// The seven that were meant
// ---------------------------------------------------------------------------

interface Echte {
  nr: number;
  von: string;
  text: string;
  wo: string;
  /** What the facility puts up when it is done. */
  fertig: Line;
}

export const ECHTE_TEXT: Record<EchteId, Echte> = {
  tasse: {
    nr: 7,
    von: 'Kaffeemaschine',
    text: 'Ich koche der Testperson jeden Morgen einen Kaffee. Seit 151 Tagen. Sie hat noch keinen einzigen getrunken!',
    wo: 'Zelle 03, Werkbank: Tasse holen. Dann zur Kaffeemaschine',
    fertig: A('NR. 7: ERLEDIGT. DIE KAFFEEMASCHINE BRUMMT EIN LIED.', 'haken'),
  },
  lampe: {
    nr: 19,
    von: 'Lampe über dem Tisch',
    text: 'Ich sage jeden Abend Hallo. In Morsezeichen, ganz deutlich! Es sagt nie jemand Hallo zurück.',
    wo: 'Pausenraum, über dem Tisch',
    fertig: A('NR. 19: ERLEDIGT. ES WURDE HALLO GESAGT.', 'haken'),
  },
  kalender: {
    nr: 31,
    von: 'Abreißkalender',
    text: 'Hier ist seit 151 Tagen Freitag. Am Anfang war das schön. Jetzt kann ich nicht mehr.',
    wo: 'Pausenraum, Rückwand',
    fertig: A('NR. 31: ERLEDIGT. ES IST WIEDER HEUTE.', 'haken'),
  },
  radio: {
    nr: 44,
    von: 'Radio',
    text: 'Ich empfange zwei Sender, einen mit Musik und einen mit Nachrichten. Ich kann mich nicht entscheiden!',
    wo: 'Pausenraum, Küchenzeile',
    fertig: A('NR. 44: ERLEDIGT. ES MUSSTE SICH GAR NICHT ENTSCHEIDEN.', 'haken'),
  },
  haken: {
    nr: 58,
    von: 'Werkzeugwand',
    text: 'Bei jeder falschen Antwort in den Kammern ertönt ein Summer. Dann wackle ich, und der 14er-Schlüssel fällt herunter. Am 3. April 31-mal!',
    wo: 'Gang B-0, Werkzeugwand hinter dem Gitter',
    fertig: A('NR. 58: ERLEDIGT. ES IST JETZT SEHR RUHIG.', 'haken'),
  },
  wels: {
    nr: 73,
    von: 'Futterrohr W-1',
    text: 'Jemand dreht mein Schild immer wieder auf HUNGER. Ich war es nicht!',
    wo: 'Pausenraum, das dicke Rohr an der Wand',
    fertig: A('NR. 73: ERLEDIGT. DAS SCHILD BLEIBT JETZT, WIE ES IST.', 'haken'),
  },
  pflanze: {
    nr: 90,
    von: 'Zimmerpflanze',
    text: 'Ich bin schon wieder gewachsen, und abgestaubt hat mich auch noch niemand.',
    wo: 'Pausenraum, neben dem Tisch',
    fertig: A('NR. 90: ERLEDIGT. ES WIRD DARUM GEBETEN, DER PFLANZE NICHTS ZU SAGEN.', 'haken'),
  },
};

/** The list as it comes out of the wall. */
export function listeText(s: GameState): string[] {
  const out = ['~BESCHWERDEN, DIE WIRKLICH ERNST GEMEINT SIND', '~Es eilt nicht. Sie warten schon etwas länger.', ''];
  for (const id of ECHTE) {
    const e = ECHTE_TEXT[id];
    const ok = erledigt(s, id);
    out.push(`${ok ? '' : '!'}NR. ${e.nr} · ${e.von.toUpperCase()}${ok ? ' · ERLEDIGT' : ''}`, `„${e.text}“`);
    if (!ok) out.push(`~Wo: ${e.wo}`);
    out.push('');
  }
  return out.slice(0, -1);
}

/** The last words on a complaint: before the list is out nobody has asked for it yet. */
const fertig = (s: GameState, id: EchteId): Line[] => [...(geknickt(s) ? [] : [A('ZUFÄLLIG LIEGT DAZU EINE BESCHWERDE VOR.', 'formular')]), ECHTE_TEXT[id].fertig];

export const erledigtLines: Record<EchteId, (s: GameState) => Line[]> = {
  tasse: (s) => [
    N('Die Tasse passt genau unter den Auslauf. Als hätte jemand vorher nachgemessen.'),
    N('Du nimmst einen Schluck. Das Pulver ist 151 Tage alt, der Kaffee ist eine Minute alt, und er schmeckt nach beidem.'),
    G('KAFFEEMASCHINE', 'BITTE BEWERTEN SIE IHREN KAFFEE. ZUR AUSWAHL STEHEN: GUT UND SEHR GUT.'),
    ME('„Gibt es auch ‚interessant‘?“'),
    G('KAFFEEMASCHINE', 'EINGETRAGEN: SEHR GUT.'),
    ...fertig(s, 'tasse'),
  ],
  lampe: (s) => [
    N('Du stellst dich genau unter die Lampe und schaust nach oben.'),
    ME('„Hallo.“'),
    N('Sie hört mitten im Blinken auf. Einen Moment lang ist es dunkel über dem Tisch.'),
    N('Dann leuchtet sie. Ganz ruhig, ganz warm und ein kleines bisschen heller als vorher.'),
    A('TECHNISCH GESEHEN WAR DAS EIN WACKELKONTAKT.', 'blitz'),
    ME('„Technisch gesehen habe ich Hallo gesagt.“'),
    ...fertig(s, 'lampe'),
  ],
  kalender: (s) => [
    N('Du reißt ein Blatt ab. Und noch eins. Ungefähr ab dem zwanzigsten hast du einen Rhythmus.'),
    N('Am Ende sind es 151 Blätter. Auf jedem steht unten ein kleiner Spruch. Auf dem für heute steht: „Ein guter Tag, um mal wieder nach dem Rechten zu sehen.“'),
    ME('„Na bitte. Dann bin ich ja richtig hier.“'),
    ...fertig(s, 'kalender'),
  ],
  radio: (s) => [
    N('Du drehst den Knopf ganz langsam von der einen Stelle zur anderen. Genau in der Mitte bleibt er von selbst stehen.'),
    N('Auf diesem Sender singt jemand die Nachrichten. Mit sehr viel Gefühl. Der Wetterbericht hat sogar einen Refrain.'),
    ME('„Siehst du? Es geht auch beides.“'),
    G('RADIO', 'ES REGNET MORGEN. AB DER ZWEITEN STROPHE HEITERT ES AUF.'),
    ...fertig(s, 'radio'),
  ],
  haken: (s) => [
    N('Du hängst den Schraubenschlüssel zurück und biegst den Haken ein Stück nach oben. Jetzt hält er.'),
    ME('„Wer hat denn am 3. April da oben 31 falsche Antworten gegeben?“'),
    A('SIE.', 'person'),
    ME('„Oh. Und dann?“'),
    A('DANN KAM NUMMER 32. DIE WAR RICHTIG.', 'haken'),
    ...fertig(s, 'haken'),
  ],
  wels: (s) => [
    N('Das Schild dreht sich auf SATT und bleibt dort.'),
    G('FUTTERROHR W-1', 'FÜTTERUNGEN SEIT JUNI: 604. DAVON VORGESEHEN: 151. DIE ANDEREN WURDEN VON UNTEN BESTELLT.'),
    ME('„Viermal am Tag?!“'),
    N('Unten im Rohr ist es auffällig still.'),
    ...fertig(s, 'wels'),
  ],
  pflanze: (s) => [
    N('Unter dem Staub ist sie sehr grün. Sehr, sehr grün. Es ist eine Plastikpflanze.'),
    N('Am Topf klebt ein Preisschild: GRÖSSE XL. Darunter klebt noch eins: L. Und darunter M. Und darunter S.'),
    ME('„Die ist aus Plastik! Und sie ist GEWACHSEN?“'),
    A('PFLANZEN WACHSEN. DAS IST VORSCHRIFT 22.', 'formular'),
    ME('„Aber doch nicht aus Plastik!“'),
    A('DAS HAT IHR NIEMAND GESAGT.', 'leer'),
    ...fertig(s, 'pflanze'),
  ],
};

/** The feeding pipe takes two tries: whoever is at the other end has a say in it. */
export const WELS_SATT: Line[] = [N('Du drehst das Schild auf SATT.')];
export const WELS_DREHT: Line[] = [
  N('Es knirscht. Ganz langsam dreht sich das Schild von allein wieder um. HUNGER.'),
  ME('„Moment mal. Wer dreht denn da?“'),
  G('FUTTERROHR W-1', 'DAS ROHR ENDET IM KÜHLTEICH. UNTEN GIBT ES AUCH EINEN GRIFF.'),
  N('Da unten wohnt ein Wels. Ein sehr, sehr großer. Du beugst dich über die Klappe und rufst in das Rohr hinein.'),
  ME('„Netter Versuch!“'),
  N('Tief unten platscht es. Es klingt ertappt.'),
];

/** Before anything has been done about them. */
export const VORHER: Record<EchteId, Line[]> = {
  tasse: [N('Eine rote Kaffeemaschine. Sie hat gerade erst wieder angefangen und ist sehr stolz darauf. Eine Kanne gibt es nicht. Man muss eine Tasse darunterstellen, und du hast keine.')],
  lampe: [
    N('Die Lampe über dem Tisch blinkt. Viermal kurz. Dann einmal kurz und einmal lang. Und so geht es noch eine ganze Weile weiter.'),
    N('Danach ist kurz Ruhe, und dann fängt sie von vorn an. Man könnte wirklich denken, sie will etwas sagen.'),
  ],
  kalender: [
    N('Ein Abreißkalender. Er zeigt Freitag, den 27. Juni. Heute ist der 25. November.'),
    N('Der 27. Juni war der Tag, an dem du nach Hause gefahren bist. Seitdem hat hier niemand mehr ein Blatt abgerissen.'),
    A('ZUM ABREISSEN WIRD EINE HAND BENÖTIGT.', 'uhr'),
  ],
  radio: [
    N('Ein kleines Radio. Es ist dasselbe Modell wie in deiner Küche. Nur ist dieses hier eingesteckt.'),
    N('Der Zeiger wandert ganz von allein hin und her. Ein Stück Musik, ein Stück Nachrichten, ein Stück Musik.'),
  ],
  haken: [N('Auf dem Boden liegt ein Schraubenschlüssel. An der Werkzeugwand darüber ist genau ein Haken frei. Daneben steht: 14 MM.')],
  wels: [
    N('Ein dickes Rohr, Kennung W-1. Es führt senkrecht nach unten. In Bauchhöhe ist eine Klappe, und daran hängt ein Wendeschild.'),
    N('Auf der einen Seite steht HUNGER, auf der anderen SATT. Gerade steht es auf HUNGER.'),
  ],
  pflanze: [N('Eine Zimmerpflanze, fast so groß wie du. Sie ist so verstaubt, dass sie beinahe grau aussieht.')],
};
export const NACHHER: Record<EchteId, Line[]> = {
  tasse: [N('Unter der Kaffeemaschine steht deine Tasse. SIE, mit grünem Rand. Sie sieht aus, als hätte sie schon immer dort gestanden.')],
  lampe: [N('Die Lampe leuchtet warm und ruhig über drei Stühlen. Mehr wollte sie gar nicht.')],
  kalender: [N('Der Kalender zeigt Dienstag, den 25. November. Er wirkt sehr erleichtert.')],
  radio: [N('Aus dem Radio singt immer noch jemand die Nachrichten. Gerade kommt der Verkehrsfunk, und zwar im Kanon.')],
  haken: [N('Alle Haken sind besetzt. Der 14er hängt gerade und rührt sich nicht. Du hältst trotzdem kurz die Luft an.')],
  wels: [N('Das Schild steht auf SATT. Ab und zu blubbert es im Rohr. Es klingt nicht nachtragend.')],
  pflanze: [N('Die Pflanze glänzt. Größe XL. Vermutlich hört sie jetzt auf zu wachsen. Sicher ist das nicht.')],
};

// ---------------------------------------------------------------------------
// All seven
// ---------------------------------------------------------------------------

export const FOTO_1: Line[] = [
  A('ALLE SIEBEN BESCHWERDEN SIND ERLEDIGT. DAMIT HAT NIEMAND GERECHNET. NIEMAND IST BEEINDRUCKT.', 'haken'),
  A('BITTE SCHAUEN SIE KURZ IN DIE LINSE. BITTE LÄCHELN.', 'auge'),
  ME('„Wie, jetzt sofo–“'),
];
export const FOTO_2: Line[] = [
  N('Es blitzt.'),
  N('Im Pausenraum hängt ab jetzt ein Bild von dir: PERSONAL DES MONATS, November. Es ist unscharf, und du hast die Augen halb zu.'),
  ME('„Können wir das noch einmal machen?“'),
  A('GERNE. IM DEZEMBER.', 'uhr'),
];
