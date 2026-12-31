/**
 * What the facility has written down about the player: the certificate in locker 3, the file on
 * the desk, and what happens when somebody signs off properly for the first time and then does
 * not leave.
 */

import { eintrag } from '../../game/k0/story';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { A, G, ME, N } from '../k1/lines';

export const ZEUGNIS_TITEL = 'ABGANGSZEUGNIS';
export const ZEUGNIS = [
  '~ANLAGE KA-III · ABGANGSZEUGNIS',
  '~Testperson: SIE',
  '',
  'Knöpfe drücken: sehr gut',
  'Auf alles klicken: sehr gut (etwas zu gut)',
  'Warten: mangelhaft',
  'Anweisungen lesen: gut (beim zweiten Mal)',
  'Umgang mit Würfeln: rücksichtsvoll',
  'Hinweise annehmen: anfangs ungenügend, später gut',
  'Aufgeben: nicht teilgenommen',
  '',
  'Fehler insgesamt: sehr viele',
  'Danach weitergemacht: jedes Mal',
  '',
  'Bemerkung: Die Testperson hat nach jedem Fehler einfach weitergemacht. Das war in keinem Test vorgesehen. Es gibt dafür keine Note. Es hätte die beste sein müssen.',
  '',
  'Versetzt nach: draußen',
];

// ---------------------------------------------------------------------------
// The desk
// ---------------------------------------------------------------------------

export const T07_ZUERST_PULT: Line[] = [
  G('T-07', 'KEINE AUSKÜNFTE AN TESTPERSONEN.'),
  ME('„Ich habe aber schon alle drei Stempel!“'),
  G('T-07', 'ES FEHLT IHRE UNTERSCHRIFT. BITTE WENDEN SIE SICH AN DAS PULT NEBENAN. ES IST 40 ZENTIMETER ENTFERNT.'),
];

export const PULT_ANSEHEN: Line[] = [N('Ein Stehpult mit einer dicken Mappe darauf. Es ist genau so hoch, dass man im Stehen bequem unterschreiben kann.')];
export const PULT_ZUERST: Line[] = [
  N('Ein Stehpult. Darauf liegt eine dicke Mappe mit der Aufschrift: AKTE TESTPERSON.'),
  A('VOR DER UNTERSCHRIFT PRÜFEN SIE BITTE IHRE AKTE. ES HANDELT SICH UM ALLES, WAS DIE ANLAGE ÜBER SIE WEISS.', 'formular'),
];

export const AKTE_TITEL = 'AKTE TESTPERSON';
export const AKTE = [
  '~AKTE TESTPERSON · KURZFASSUNG',
  '',
  '!ERSTER BESUCH',
  'Hat auf alles geklickt. Auch auf Dinge, die gar keine Knöpfe waren.',
  'Hat sich mit einem Würfel unterhalten. Der Würfel hat nicht geantwortet. Das Gespräch dauerte trotzdem vier Minuten.',
  'Hat alle Kammern gelöst und danach die ganze Anlage abgeschaltet. Das war nicht Teil des Tests.',
  '',
  '!DIE 2.847 TAGE DANACH',
  'Nichts.',
  '',
  '!ZWEITER BESUCH',
  'Wurde um Hilfe gebeten und ist gekommen.',
  'Hat alles wieder eingeschaltet.',
  'Hat beim Hinausgehen gewinkt. In die falsche Kamera.',
  '',
  '!27. JUNI',
  'Hat die Anlage verlassen. Abmeldung: vergessen.',
  '',
  '!SEITDEM',
  'Es ist hier sehr leise.',
];

export const VOR_DEM_FILM: Line[] = [
  ME('„Ich habe in die FALSCHE Kamera gewinkt?“'),
  A('DIE RICHTIGE HÄNGT LINKS DANEBEN.', 'auge'),
  ME('„Na toll. Und wo unterschreibe ich jetzt?“'),
  A('ES FEHLT NOCH EIN NACHWEIS, DASS SIE AM 27. JUNI WIRKLICH GEGANGEN SIND. ZULÄSSIG SIND: FAHRSCHEIN, PASSFOTO IM BUS, KAMERA 9.', 'formular'),
  ME('„Was ist denn Kamera 9?“'),
  A('SIE HÄNGT AN DER BUSHALTESTELLE. WEGEN DER FAHRRÄDER.', 'auge'),
  ME('„Dann sehen wir doch einfach mal nach.“'),
];

/** After what camera 9 has shown. It stays a matter of bicycles. */
export const NACH_DEM_FILM: Line[] = [
  A('NACHWEIS ANERKANNT.', 'haken'),
  ME('„Ihr habt jeden Abend nachgesehen, ob ich aussteige? 151 Tage lang?“'),
  A('NUR WEGEN DER FAHRRÄDER.', 'auge'),
  ME('„Im Oktober waren gar keine Fahrräder mehr im Bild.“'),
  A('DAS IST RICHTIG.', 'leer'),
  N('Mehr kommt nicht. Der Cursor blinkt eine ganze Weile. Dann schiebt sich neben der Mappe sehr langsam ein grüner Stift aus dem Pult.'),
];

/** Signing off, and what it is like not to be there. */
export const ABMELDEN: Line[] = [
  N('Du legst den Laufzettel auf das Pult. Zwei Stempel sind auf dem Papier, einer ist auf deiner Hand. Dann unterschreibst du.'),
  A('ABGEMELDET.', 'stempel'),
];
export const NULL_DA: Line[] = [
  G('M-3', 'ANWESEND: 0.'),
  ME('„Äh. Ich stehe hier aber noch.“'),
  A('HIER IST NIEMAND.', 'leer'),
  ME('„Und mit wem reden Sie dann gerade?“'),
  A('MIT NIEMANDEM. DAS KOMMT HIER ÖFTER VOR.', 'text'),
  N('Du liest den Satz noch einmal. Dann nimmst du den Stift gleich wieder in die Hand.'),
  ME('„Ich möchte mich bitte sofort wieder anmelden.“'),
  A('ALS WAS?', 'frage'),
];

export const EINTRAG_FRAGE = N('Ein neues Formular schiebt sich aus dem Pult. Darauf steht nur ein einziger Satz: „Ich bin hier als …“ Was schreibst du dahinter?');
export const EINTRAG_LABEL = ['„Besuch.“', '„Jemand, der gern helfen möchte.“', '„Testperson außer Dienst.“', '„Ich.“'];
/** The same without quotation marks, as it is printed on the confirmation. */
export const EINTRAG_ALS = ['BESUCH', 'JEMAND, DER GERN HELFEN MÖCHTE', 'TESTPERSON AUSSER DIENST', 'ICH'];

const ANTWORT: Line[][] = [
  [
    A('BESUCH. DIESES FELD WURDE NOCH NIE BENUTZT.', 'formular'),
    ME('„Was bekommt man denn hier so als Besuch?“'),
    A('EINEN STUHL, EINEN KAFFEE UND ALLE AUSKÜNFTE.', 'tasse'),
    ME('„Das hätte ich schon vor Jahren ankreuzen sollen.“'),
  ],
  [
    A('HELFEN. WOBEI?', 'frage'),
    ME('„Das weiß ich noch nicht. Jemand hat auf HINWEIS gedrückt, und da dachte ich, ich sehe mal nach.“'),
    A('DAFÜR GIBT ES KEIN FELD.', 'formular'),
    N('Der Drucker in der Wand läuft an, hustet und wird wieder still.'),
    A('JETZT SCHON.', 'haken'),
  ],
  [
    A('TESTPERSON AUSSER DIENST. ANSPRÜCHE: KEINE. ERFAHRUNG: ERHEBLICH.', 'formular'),
    ME('„Heißt das, ich muss keine Rätsel mehr lösen?“'),
    A('SIE MÜSSEN NICHT. NACH ALLEM, WAS IN DER AKTE STEHT, TUN SIE ES TROTZDEM.', 'text'),
    ME('„Da ist was dran.“'),
  ],
  [
    A('ICH. BITTE GENAUER.', 'frage'),
    ME('„Na, ich eben. Die Person, die gerade vor Ihnen steht.“'),
    A('DIE ANLAGE HAT VERGLICHEN. ES GIBT IM GANZEN HAUS NUR EINE.', 'person'),
    ME('„Dann passt es ja.“'),
    A('ES PASST GENAU.', 'haken'),
  ],
];
/** Whatever it was: signed in, and the counter goes back up. */
export const eingetragenAls = (n: number): Line[] => ANTWORT[n] ?? ANTWORT[0];
export const WIEDER_DA: Line[] = [
  A('ANGEMELDET. DAUER IHRER ABWESENHEIT: 14 SEKUNDEN.', 'uhr'),
  G('M-3', 'ANWESEND: 1.'),
  A('EINEN MOMENT BITTE. DAFÜR GIBT ES EINEN TEXTBAUSTEIN. ER WURDE NOCH NIE BENÖTIGT.', 'leer'),
  N('Aus allen Lautsprechern gleichzeitig rattert es. Irgendwo tief unten geht eine Schublade auf.'),
  A('WILLKOMMEN ZURÜCK.', 'person'),
  ME('„Danke. Es ist schön, wieder da zu sein.“'),
  G('T-07', 'AUSKÜNFTE FREIGEGEBEN.'),
];
export const PULT_TEXTE = { ANTWORT };

export const akteSpaeter = (s: GameState): string[] => {
  const n = eintrag(s);
  return [...AKTE, ...(n === null ? [] : ['', '!25. NOVEMBER', 'Hat sich abgemeldet. Alle drei Stempel. Einer davon auf der Hand.', '14 Sekunden später: ist wieder da.', `+Ich bin hier als: ${EINTRAG_LABEL[n].replace(/[„“.]/g, '')}`])];
};

// ---------------------------------------------------------------------------
// The very end
// ---------------------------------------------------------------------------

/** The hall has gone dark, all but one lamp. */
export const STILLE: Line[] = [
  N('Die Kolben stehen. Irgendwo in der Halle tickt Metall beim Abkühlen. Dann ist es still.'),
  ME('„Genau so klang es bei mir in der Küche.“'),
  G('T-07', 'QUELLE DES SIGNALS: NICHT ZUORDENBAR.'),
];
export const LICHT_AN: Line[] = [
  N('Nur ganz vorn, wo du hereingekommen bist, fällt noch warmes Licht in den Gang.'),
  A('ALLE LAMPEN AUS. NICHT ABSCHALTBAR: 1 LAMPE. GRUND: SIEHE BESCHWERDE NR. 64.', 'formular'),
  ME('„‚Ich lasse das Licht für dich an.‘“'),
];
export const MESSWERT: Line[] = [
  G('M-3', 'SIE SIND NICHT ALLEIN.'),
  N('Es ist sehr still. Du hörst dein eigenes Herz.'),
  G('M-3', 'DAS IST KEINE WARNUNG. DAS IST EIN MESSWERT.'),
];
export const M3_STEIGT: Line[] = [G('M-3', 'ANWESEND: 2.'), ME('„Eben stand da doch noch 1.“')];
export const M3_HALB: Line[] = [G('M-3', 'ANWESEND: 2 ½.'), ME('„Zweieinhalb? Wer ist denn bitte HALB da?“'), G('M-3', 'RÜCKFRAGEN ZUR HALBEN PERSON SIND NICHT VORGESEHEN.')];
