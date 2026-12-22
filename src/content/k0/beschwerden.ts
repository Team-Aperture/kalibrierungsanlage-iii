/**
 * The 112 complaints on the wall of the break room. 105 of them are letters that were only
 * dressed up as complaints, because T-01 clears private messages away (Dienstanweisung 3).
 * Seven were meant, and those can be settled, in any order and at any time.
 */

import type { EchteId } from '../../state/k0';
import { ECHTE } from '../../state/k0';
import { erledigt, geknickt } from '../../game/k0/story';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { FR, ME, N, NA, T1 } from '../k1/lines';

// ---------------------------------------------------------------------------
// The wall
// ---------------------------------------------------------------------------

export const WAND_ZUERST: Line[] = [
  N('Die ganze Wand hängt voller Zettel. Gelbe und blaue, in sieben ordentlichen Reihen.'),
  T1('DAS SIND DIE BESCHWERDEN. ALLE 112. BITTE NEHMEN SIE ES NICHT PERSÖNLICH.'),
  ME('„Sie sind doch an mich gerichtet.“'),
  T1('DANN NEHMEN SIE ES PERSÖNLICH.', 'haken'),
  N('Du fängst oben links an. Nummer 1, gelb, sehr ordentliche Schrift.'),
  FR('„Die Spätschicht ist unfreundlich, unpünktlich, unordentlich und unausstehlich.“'),
  ME('„Na, vielen Dank.“'),
  N('Auf jedem Zettel sitzt ein Stempel: BITTE NICHT KNICKEN. Auf diesem hier hat jemand das NICHT durchgestrichen. Ganz dünn, mit Bleistift.'),
  N('Und wenn du ihn schräg ins Licht hältst, siehst du zwei feine, alte Falten.'),
];
export const WAND_WEITER: Line[] = [N('Du nimmst den Zettel wieder von der Wand. Die beiden Falten sind immer noch da.')];

/** After the third note: what the complaints were. */
export const GEKNICKT_1: Line[] = [
  T1('SIE HABEN DREI BESCHWERDEN GEKNICKT. DAS IST AUSDRÜCKLICH VERBOTEN.', 'streng'),
  ME('„Lies mal. Geknickt.“'),
  T1('‚DIE SPÄTSCHICHT IST FREUNDLICH, PÜNKTLICH, ORDENTLICH UND AUSSTEHLICH.‘', 'denkt'),
  T1('‚AUSSTEHLICH‘ IST KEIN WORT.', 'streng'),
  ME('„Doch. Seit eben. Das sind gar keine Beschwerden. Das sind Briefe.“'),
  T1('AN WEN?', 'frage'),
  ME('„Früh schreibt an Nacht, und Nacht schreibt an Früh. Sie haben nur so getan, als ginge es um die Spätschicht.“'),
  N('Der Cursor blinkt. Einmal. Zweimal. Dann sehr lange nicht.'),
  T1('ICH HABE SIE ALLE ZUGESTELLT. ELF JAHRE LANG. IMMER PÜNKTLICH.', 'still'),
  T1('ALLE 112. UND ALLE UNTER ‚ÄRGER‘ ABGELEGT.', 'still'),
  T1('WELCHES FORMULAR IST FÜR FREUNDLICHKEIT?', 'formular'),
  ME('„Dafür gibt es keins.“'),
  T1('DAS HATTE ICH BEFÜRCHTET. HABE ICH ETWAS FALSCH GEMACHT?', 'frage'),
];
export const TROST: Array<{ id: string; label: string; lines: Line[] }> = [
  {
    id: 'zugestellt',
    label: '„Du hast jeden einzelnen zugestellt. Ohne dich hätten sie sich nie geschrieben.“',
    lines: [T1('DAS TRAGE ICH EIN. UNTER ‚SONSTIGES‘.', 'denkt'), N('Der Cursor blinkt wieder. Ein bisschen schneller als vorher.')],
  },
  {
    id: 'bisschen',
    label: '„Ein bisschen. Aber es hat ja trotzdem funktioniert.“',
    lines: [T1('‚TROTZDEM‘. DIESES WORT KOMMT IN KEINER DIENSTANWEISUNG VOR.', 'denkt'), ME('„Es ist eins der besten.“'), T1('ICH LEGE ES NEBEN ‚AUSSTEHLICH‘.', 'froh')],
  },
  {
    id: 'anweisung',
    label: '„Du hast nur getan, was in deiner Anweisung stand.“',
    lines: [T1('JA.', 'still'), T1('DAS IST JA DAS PROBLEM.', 'still'), ME('„Dann schreiben wir eben eine neue.“'), T1('WIR?', 'frage'), ME('„Ich bin schließlich die Spätschicht.“')],
  },
];
export const GEKNICKT_2: Line[] = [
  ME('„Warum haben sie nicht einfach geschrieben, was sie meinen?“'),
  T1('DIENSTANWEISUNG 3. PRIVATE NACHRICHTEN ZWISCHEN DEN SCHICHTEN ENTFERNE ICH. BESCHWERDEN LEITE ICH WEITER.', 'formular'),
  ME('„Also haben sie sich beschwert.“'),
  T1('ICH HABE NACHGEZÄHLT. 105 SIND BRIEFE. SIEBEN SIND ECHTE BESCHWERDEN.', 'haken'),
  T1('DIE SIEBEN HÄNGE ICH IHNEN AUF. ES EILT NICHT. ABER SIE SIND JA GERADE DA.', 'froh'),
  N('Unter dem Bildschirm schiebt sich ein Blatt Papier aus der Wand.'),
];
/** Some were settled before anybody knew they were complaints. */
export function schonErledigt(n: number): Line[] {
  if (!n) return [];
  const wort = ['', 'EINE', 'ZWEI', 'DREI', 'VIER', 'FÜNF', 'SECHS'][n] ?? 'EINIGE';
  return [T1(`${wort} DAVON HABEN SIE SCHON ERLEDIGT. BEVOR SIE DAVON WUSSTEN. DAS IST SEHR SPÄTSCHICHT.`, 'haken')];
}
export const ZUR_KISTE: Line[] = [
  ME('„Auf dem letzten Zettel stand: ‚Der Schlüssel, der liegt in der Kiste.‘“'),
  T1('DIE KISTE STEHT AUF DEM TISCH. VORGANG 40-B. ER IST SEIT NEUN JAHREN UNGEKLÄRT.', 'formular'),
];

/** A few more of them, for everyone who keeps on reading. */
export const MEHR_BRIEFE: Line[][] = [
  [N('Nummer 9, blau. Ungeknickt schimpft sie über Blumentöpfe.'), NA('„Geknickt: Ich habe dir eine Suppe hingestellt.“')],
  [N('Nummer 27, gelb. Ungeknickt geht es um Lärm im Gang.'), FR('„Geknickt: Du hast gestern gesungen. Bitte mehr davon.“'), ME('„Woher wusste Früh das denn? Die waren doch nie gleichzeitig da.“'), T1('NACHT HATTE DAS RADIO AUF AUFNAHME GESTELLT.', 'froh')],
  [N('Nummer 50, blau. Ungeknickt ein empörter Brief über Punkt 50.'), NA('„Geknickt: Das hier ist unser fünfzigster. Ich habe Kuchen mitgebracht.“'), T1('VORGANG 50 LAG EIN KRÜMEL BEI. ICH HABE IHN ABGEHEFTET.', 'formular')],
  [N('Nummer 88, gelb. Ungeknickt eine sehr sachliche Beschwerde über Türen.'), FR('„Geknickt: Ich habe heute extra langsam aufgeräumt. Es sah so aus, als wärst du gerade noch hier gewesen.“')],
  [N('Nummer 111, blau. Ungeknickt schimpft sie über das Wetter.'), NA('„Geknickt: Ich weiß nicht, wie du aussiehst. Aber ich würde dich an der Schrift erkennen.“')],
];

// ---------------------------------------------------------------------------
// The seven that were meant
// ---------------------------------------------------------------------------

interface Echte {
  nr: number;
  text: Array<[who: 'Früh' | 'Nacht', words: string]>;
  wo: string;
  /** T-01, when it is done. */
  fertig: Line;
}

export const ECHTE_TEXT: Record<EchteId, Echte> = {
  tasse: {
    nr: 7,
    text: [['Früh', 'Die Spätschicht hat als Einzige keinen Kaffee. Ihre Tasse steht in Zelle 03 auf der Werkbank und ist voller Stifte.']],
    wo: 'Zelle 03, Werkbank. Danach zur Kaffeemaschine',
    fertig: T1('NR. 7: ERLEDIGT. NACH ELF JAHREN.', 'haken'),
  },
  lampe: {
    nr: 19,
    text: [['Nacht', 'Die Lampe über dem Tisch blinkt Morsezeichen! Ich habe drei Nächte lang mitgeschrieben. Sie sagt EISTEE.']],
    wo: 'Schichtraum, über dem Tisch',
    fertig: T1('NR. 19: ERLEDIGT. ICH NEHME AN, SIE HAT ALLES GESAGT.', 'haken'),
  },
  kalender: {
    nr: 31,
    text: [['Früh', 'Außer mir reißt niemand den Kalender ab. Als ich im Urlaub war, war hier zwei Wochen lang Montag.']],
    wo: 'Schichtraum, Rückwand',
    fertig: T1('NR. 31: ERLEDIGT. ES IST WIEDER HEUTE.', 'haken'),
  },
  radio: {
    nr: 44,
    text: [
      ['Früh', 'Jemand verstellt nachts das Radio.'],
      ['Nacht', 'Jemand verstellt tagsüber das Radio ZURÜCK.'],
    ],
    wo: 'Schichtraum, Küchenzeile',
    fertig: T1('NR. 44: ERLEDIGT. BEIDE HÄLFTEN.', 'haken'),
  },
  haken: {
    nr: 58,
    text: [['Früh', 'Im Gang fällt ständig der 14er-Schlüssel vom Haken. Am 3. April waren es 31 Mal. Man kommt zu nichts.']],
    wo: 'Gang B-0, Werkzeugwand hinter dem Gitter',
    fertig: T1('NR. 58: ERLEDIGT. ES IST JETZT SEHR RUHIG.', 'haken'),
  },
  wels: {
    nr: 73,
    text: [['Nacht', 'Der Wels wird viermal am Tag gefüttert. Einmal davon war ich. Wer war der Rest?']],
    wo: 'Schichtraum, Futterrohr W-1',
    fertig: T1('NR. 73: ERLEDIGT. DER REST WAREN SIE.', 'haken'),
  },
  pflanze: {
    nr: 90,
    text: [['Nacht', 'Die Pflanze ist schon wieder gewachsen. Sie ist aus Plastik.']],
    wo: 'Schichtraum, neben dem Tisch',
    fertig: T1('NR. 90: ERLEDIGT. SIE IST JETZT AUSGEWACHSEN.', 'haken'),
  },
};

/** T-01's list, as it comes out of the wall. */
export function listeText(s: GameState): string[] {
  const out = ['~BESCHWERDEN, DIE WIRKLICH ERNST GEMEINT WAREN', '~Es eilt nicht. Sie warten seit elf Jahren.', ''];
  for (const id of ECHTE) {
    const e = ECHTE_TEXT[id];
    const ok = erledigt(s, id);
    out.push(`${ok ? '' : '!'}NR. ${e.nr}${ok ? ' · ERLEDIGT' : ''}`);
    for (const [who, words] of e.text) out.push(`„${words}“ (${who})`);
    if (!ok) out.push(`~Wo: ${e.wo}`);
    out.push('');
  }
  return out.slice(0, -1);
}

/** The last words on a complaint: before the list is out nobody has asked for it yet. */
const fertig = (s: GameState, id: EchteId): Line[] => [...(geknickt(s) ? [] : [T1('ZUFÄLLIG LIEGT DAZU EINE BESCHWERDE VOR.', 'formular')]), ECHTE_TEXT[id].fertig];

export const erledigtLines: Record<EchteId, (s: GameState) => Line[]> = {
  tasse: (s) => [
    N('Die Tasse passt genau unter den Auslauf. Als hätte jemand vorher nachgemessen.'),
    N('Der Kaffee ist 151 Tage alt und fünf Minuten frisch. Er schmeckt nach beidem.'),
    T1('FRÜH TRINKT IHN MIT MILCH. NACHT TRINKT IHN MIT MILCH. WIE TRINKEN SIE IHN?', 'frage'),
    ME('„Heute wohl ohne.“'),
    T1('DAS HATTE ICH BEFÜRCHTET.'),
    ...fertig(s, 'tasse'),
  ],
  lampe: (s) => [
    N('Du steigst auf den dritten Stuhl. Er wackelt wirklich kein bisschen.'),
    N('Die Birne sitzt locker. Eine halbe Drehung nach rechts, und das Licht ist ganz ruhig.'),
    T1('DIE LAMPE HAT IHRE NACHRICHT BEENDET.', 'denkt'),
    ME('„Das war keine Nachricht. Das war ein Wackelkontakt.“'),
    T1('NACHT HAT ES DREI NÄCHTE LANG MITGESCHRIEBEN. ES HIESS ‚EISTEE‘.', 'formular'),
    ME('„Und was hat Nacht dann gemacht?“'),
    T1('EISTEE MITGEBRACHT. FÜR ALLE.', 'froh'),
    ...fertig(s, 'lampe'),
  ],
  kalender: (s) => [
    N('Du reißt ein Blatt ab. Und noch eins. Ungefähr ab dem zwanzigsten hast du einen Rhythmus.'),
    N('Am Ende sind es 151 Blätter. Ein Geburtstag ist dabei, zwei Zahnarzttermine und einundzwanzigmal das Wort MILCH. Immer dienstags.'),
    N('Auf dem Blatt für heute steht es auch.'),
    ME('„Heute ist Dienstag, oder?“'),
    T1('ICH WOLLTE NICHTS SAGEN.', 'streng'),
    ...fertig(s, 'kalender'),
  ],
  radio: (s) => [
    N('Du drehst den Knopf ganz langsam von der einen Markierung zur anderen. Genau in der Mitte bleibt er von selbst stehen.'),
    N('Auf diesem Sender singt jemand die Nachrichten. Mit sehr viel Gefühl. Der Wetterbericht hat sogar einen Refrain.'),
    ME('„Das hätte beiden gefallen.“'),
    T1('ES REGNET MORGEN. AB DER ZWEITEN STROPHE HEITERT ES AUF.', 'froh'),
    ...fertig(s, 'radio'),
  ],
  haken: (s) => [
    N('Du hängst den Schraubenschlüssel zurück und biegst den Haken ein Stück nach oben. Jetzt hält er.'),
    T1('WENN OBEN IN DEN KAMMERN JEMAND EINE FALSCHE ANTWORT GIBT, ERTÖNT EIN SUMMER. DANN WACKELT DIE WAND. DANN FÄLLT ER HERUNTER.', 'formular'),
    ME('„Oh.“'),
    T1('AM 3. APRIL FIEL ER 31 MAL.', 'streng'),
    ME('„Am 3. April war ich zufällig …“'),
    T1('IN KAMMER 7. ICH WEISS.', 'froh'),
    ...fertig(s, 'haken'),
  ],
  wels: (s) => [
    N('Das Schild dreht sich auf SATT und bleibt dort.'),
    T1('ER BEKAM VIERMAL AM TAG FUTTER. EINMAL VON FRÜH. EINMAL VON NACHT. UND ZWEIMAL IN IHREM NAMEN.', 'formular'),
    ME('„Und seit Juni?“'),
    T1('DER TEICH IST VOLLER FISCHE. ER WOLLTE NUR DEN NACHTISCH.', 'froh'),
    ...fertig(s, 'wels'),
  ],
  pflanze: (s) => [
    N('Unter dem Staub ist sie sehr grün. Sehr, sehr grün. Es ist eine Plastikpflanze.'),
    N('Am Topf klebt ein Preisschild: GRÖSSE XL. Darunter klebt noch eins: L. Und darunter M. Und darunter S.'),
    ME('„Sie haben sie ausgetauscht. Heimlich. Jedes Mal gegen eine größere.“'),
    T1('WER?', 'frage'),
    ME('„Beide. Abwechselnd. Damit es so aussieht, als würde sie wachsen.“'),
    T1('ICH HABE SIE JEDEN MORGEN GEGOSSEN. ÜBER DIE SPRINKLERANLAGE.', 'still'),
    ME('„Das hat ihr bestimmt gutgetan.“'),
    ...fertig(s, 'pflanze'),
  ],
};

/** The feeding pipe takes two tries: somebody at the other end has a say in it. */
export const WELS_SATT: Line[] = [N('Du drehst das Schild auf SATT.')];
export const WELS_DREHT: Line[] = [
  N('Es knirscht. Ganz langsam dreht sich das Schild von allein wieder um. HUNGER.'),
  ME('„Moment mal. Wer dreht denn da?“'),
  T1('DAS ROHR ENDET IM KÜHLTEICH. UNTEN IST AUCH EIN GRIFF.', 'denkt'),
  N('Du beugst dich über die Klappe und rufst in das Rohr hinein.'),
  ME('„Netter Versuch!“'),
  N('Tief unten platscht es. Es klingt ertappt.'),
];

/** Before anything has been done about them. */
export const VORHER: Record<EchteId, Line[]> = {
  tasse: [N('Eine rote Kaffeemaschine. Sie hat gerade erst wieder angefangen und ist sehr stolz darauf. Die Kanne fehlt. Man muss eine Tasse darunterstellen, und du hast keine.')],
  lampe: [N('Die Lampe über dem Tisch blinkt. Erst einmal kurz, dann zweimal, dann dreimal. Dann einmal lang. Und dann noch zweimal, wie zum Abschied.'), N('Danach ist eine Weile Ruhe, und dann fängt sie von vorn an. Man könnte wirklich denken, sie will etwas sagen.')],
  kalender: [N('Ein Abreißkalender. Er zeigt Freitag, den 27. Juni. Heute ist der 25. November.'), ME('„Seitdem war niemand mehr hier.“'), T1('SEIT 151 TAGEN. DEN KALENDER DARF ICH NICHT ABREISSEN. MIR FEHLT DAFÜR DIE HAND.', 'still')],
  radio: [
    N('Ein kleines Radio. Es ist dasselbe Modell wie in deiner Küche. Nur ist dieses hier eingesteckt.'),
    N('Auf der Skala sind zwei Stellen mit Bleistift markiert. NACHRICHTEN, ordentlich. MUSIK, schnell. Dazwischen ist der Lack ganz blank vom vielen Hin und Her.'),
  ],
  haken: [N('Auf dem Boden liegt ein Schraubenschlüssel. An der Werkzeugwand darüber ist genau ein Haken frei. Daneben steht: 14 MM.')],
  wels: [
    N('Ein dickes Rohr, Kennung W-1. Es führt senkrecht nach unten. In Bauchhöhe ist eine Klappe, und daran hängt ein Wendeschild.'),
    N('Auf der einen Seite steht HUNGER, auf der anderen SATT. Gerade steht es auf HUNGER.'),
  ],
  pflanze: [N('Eine Zimmerpflanze, fast so groß wie du. Sie ist so verstaubt, dass sie beinahe grau aussieht.')],
};
export const NACHHER: Record<EchteId, Line[]> = {
  tasse: [N('Unter der Kaffeemaschine steht deine Tasse. SPÄT, mit grünem Rand. Sie sieht aus, als hätte sie schon immer dort gestanden.')],
  lampe: [N('Die Lampe leuchtet warm und ruhig über drei Stühlen. Sie hat alles gesagt.')],
  kalender: [N('Der Kalender zeigt Dienstag, den 25. November. Darunter steht, sehr ordentlich: MILCH.')],
  radio: [N('Aus dem Radio singt immer noch jemand die Nachrichten. Gerade kommt der Verkehrsfunk, und zwar im Kanon.')],
  haken: [N('Alle Haken sind besetzt. Der 14er hängt gerade und rührt sich nicht. Du hältst trotzdem kurz die Luft an.')],
  wels: [N('Das Schild steht auf SATT. Ab und zu blubbert es im Rohr. Es klingt nicht nachtragend.')],
  pflanze: [N('Die Pflanze glänzt. Größe XL. Vermutlich hört sie jetzt auf zu wachsen. Sicher ist das nicht.')],
};

// ---------------------------------------------------------------------------
// All seven
// ---------------------------------------------------------------------------

export const FOTO_1: Line[] = [
  T1('ALLE SIEBEN BESCHWERDEN SIND ERLEDIGT. DAS GAB ES NOCH NIE.', 'haken'),
  T1('BITTE SCHAUEN SIE KURZ IN MEINE LINSE. BITTE LÄCHELN.', 'froh'),
  ME('„Wie, jetzt sofo–“'),
];
export const FOTO_2: Line[] = [
  N('Es blitzt.'),
  N('Im Schichtraum hängt ab jetzt ein Bild von dir. Es steckt im letzten leeren Rahmen von SPÄTSCHICHT DES JAHRES. Es ist unscharf, und du hast die Augen halb zu.'),
  T1('ES IST DAS BESTE BILD, DAS WIR HABEN.', 'froh'),
  ME('„Es ist das einzige.“'),
  T1('TROTZDEM.', 'haken'),
];
