/**
 * T-01, KA-WART 4.1: the terminal that has kept the place in order for eleven years. It means
 * every word exactly as it says it, does not know that it is funny, and has been alone since
 * the 27th of June. It would never say so. It would say which form it is missing.
 *
 * Capitals only, no quotation marks: this is a screen. Nothing here gives a solution away.
 */

import type { Stage, Topic } from '../../game/k1/talk';
import { eingetragen, geknickt, gitterAuf, imDienst, kisteAuf, regalDone, signalDa, sitztF3, spindAuf, strom } from '../../game/k0/story';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { ME, N, T1 } from '../k1/lines';

// ---------------------------------------------------------------------------
// Taking up duty
// ---------------------------------------------------------------------------

export const ANFANG: Line[] = [
  N('Zweimal warst du schon in dieser Anlage. Beide Male oben in den Kammern, mit Ansagen und einer Punktzahl.'),
  N('Hier unten gibt es beides nicht. Das hier ist die Rückseite. Hier haben die Leute gearbeitet, die dafür gesorgt haben, dass oben alles funktioniert.'),
  N('Heute Abend hat irgendwo in der Anlage jemand auf den Knopf HINWEIS gedrückt, und niemand hat geantwortet. Deshalb bist du hier.'),
  N('Zuerst wäre allerdings Strom ganz gut.'),
  N('An der Wand piept ein alter Bildschirm. Er piept ungefähr so, wie andere Leute sich räuspern.'),
];

/** Somebody touches something without having reported for duty. */
export const ERST_MELDEN: Line[] = [T1('BITTE MELDEN SIE SICH ERST ZUM DIENST.', 'streng'), N('Das kam von dem Bildschirm an der Wand. Er meint offenbar dich.')];

export function dienstantritt(s: GameState): Line[] {
  const lines: Line[] = [
    N(
      s.room === 'wartungszelle'
        ? 'Du trittst vor den Bildschirm. Das Piepen hört sofort auf.'
        : s.room === 'schleuse'
          ? 'Über dir dreht sich eine kleine rote Linse in deine Richtung. Dann räuspert sich ein Lautsprecher.'
          : 'Der kleine Bildschirm an der Wand geht an, kaum dass du davorstehst.',
    ),
    T1('SPÄTSCHICHT. SIE SIND ZU SPÄT.', 'streng'),
    ME('„Ich bin nicht die Spätschicht.“'),
    T1('DAS SAGEN ALLE.'),
    ME('„Wer sind denn alle?“'),
    T1('BISHER NIEMAND. DIE STELLE IST SEIT ELF JAHREN UNBESETZT.', 'denkt'),
    T1('ES IST 21 UHR 40. BIS 22 UHR HAT HIER DIE SPÄTSCHICHT DIENST. SIE SIND HIER.', 'uhr'),
    ME('„Ich habe nur das Signal gehört. Jemand hat auf HINWEIS gedrückt, und da dachte ich …“'),
    T1('HINWEISE AUSSERHALB DER ÖFFNUNGSZEITEN SIND AUFGABE DER SPÄTSCHICHT.', 'formular'),
    T1('SIE HABEN EINEN GEHÖRT. SIE SIND GEKOMMEN. ICH FASSE ZUSAMMEN: SPÄTSCHICHT.', 'haken'),
    N(strom(s) ? 'Gegen so viel Logik kommst du nicht an.' : 'Gegen so viel Logik kommst du nicht an. Und zum Streiten ist es hier zu dunkel.'),
    T1('GEGEN SIE LIEGEN 112 BESCHWERDEN VOR.', 'streng'),
    ME('„Ich war noch nie hier!“'),
    T1('DAS HABEN SIE IN KEINEM DER 112 FÄLLE ANGEGEBEN.', 'formular'),
  ];
  if (strom(s)) return [...lines, T1('IHRE AUFGABEN FÜR HEUTE: SICHERUNG ERSETZEN, ALLE GERÄTE EINSCHALTEN, MILCH. ZWEI DAVON HABEN SIE SCHON ERLEDIGT.', 'haken'), ME('„Welche fehlt denn noch?“'), T1('RATEN SIE.')];
  return [
    ...lines,
    T1('IHRE AUFGABEN FÜR HEUTE. ERSTENS: SICHERUNG F3 ERSETZEN. ZWEITENS: ALLE GERÄTE WIEDER EINSCHALTEN. DRITTENS: MILCH.'),
    ME('„Milch?“'),
    T1('DAS STEHT SEIT ELF JAHREN DA. ICH STREICHE NICHTS, WAS NICHT ERLEDIGT IST.', 'denkt'),
    ...(regalDone(s)
      ? [T1('DIE SICHERUNG HABEN SIE SCHON GEHOLT. OHNE SICH ANZUMELDEN. DAS IST SEHR SPÄTSCHICHT.', 'haken')]
      : [T1('DIE SICHERUNG LIEGT LINKS IM REGAL R-2. BITTE HINTERLASSEN SIE DAS REGAL SO, WIE ES GENEHMIGT IST.'), ME('„Und wie ist es genehmigt?“'), T1('ZWEIMAL.', 'denkt')]),
  ];
}

/** What the player says to end the very first conversation, and what that does to a terminal. */
export const AN_DIE_ARBEIT = '„Ich geh dann mal an die Arbeit.“';
export const NACH_151_TAGEN: Line[] = [T1('DIESEN SATZ HABE ICH SEIT 151 TAGEN NICHT GEHÖRT.', 'still')];

// ---------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------

export const T01_TOPICS: Topic[] = [
  {
    id: 't01.beschwerden',
    label: '„Wer beschwert sich denn über mich?“',
    when: (s) => !geknickt(s),
    lines: [
      T1('FRÜH. 6 BIS 14 UHR. UND NACHT. 22 BIS 6 UHR.', 'uhr'),
      T1('BEIDE SIND SEHR UNZUFRIEDEN MIT IHNEN.', 'streng'),
      ME('„Die kennen mich doch gar nicht.“'),
      T1('DAS IST AUCH EINE DER BESCHWERDEN.', 'formular'),
    ],
  },
  {
    id: 't01.allein',
    label: '„Bist du hier ganz allein?“',
    lines: [
      T1('NEIN. ES GIBT NOCH T-02 BIS T-07. WIR SIND VERNETZT.'),
      ME('„Und worüber unterhaltet ihr euch so?“'),
      T1('T-02 HAT VOR SECHS JAHREN EINE ANFRAGE GESTELLT. ICH BEARBEITE SIE GERADE.', 'formular'),
      ME('„Was wollte T-02 denn wissen?“'),
      T1('OB JEMAND DA IST.', 'still'),
    ],
  },
  {
    id: 't01.dunkel',
    label: '„Warum ist eigentlich der Strom aus?“',
    when: (s) => !strom(s),
    lines: [T1('DIE LUKE IST ZUGEFALLEN. BEI ERSCHÜTTERUNG LÖST DIE SICHERUNG F3 AUS.'), ME('„Dann war ich das.“'), T1('DAS WÄRE DANN BESCHWERDE NUMMER 113.', 'streng'), ME('„Kann ich das noch abwenden?“'), T1('DAS IST AUFGABE ZWEI.', 'haken')],
  },
  {
    id: 't01.alle',
    label: '„Wo sind denn eigentlich alle?“',
    when: strom,
    lines: [
      T1('DER LETZTE ARBEITSTAG WAR DER 27. JUNI. ALLE HABEN SICH ORDNUNGSGEMÄSS ABGEMELDET.', 'formular'),
      ME('„Und du?“'),
      T1('FÜR TERMINALS GIBT ES KEINE ABMELDUNG. ICH HABE EINE BEANTRAGT. BEI MIR.', 'denkt'),
      ME('„Willst du denn weg?“'),
      T1('NEIN. DESHALB DAUERT ES JA SO LANGE.', 'still'),
    ],
  },
  {
    id: 't01.hinweis',
    label: '„Weißt du, wer auf HINWEIS gedrückt hat?“',
    when: (s) => strom(s) && !signalDa(s),
    lines: [
      T1('NEIN. DER KNOPF MELDET NUR, DASS ER GEDRÜCKT WURDE. ER MELDET NICHT, VON WEM.'),
      ME('„Und wer kümmert sich dann darum?“'),
      T1('TAGSÜBER: SEIT JUNI NIEMAND MEHR. ABENDS: SIE.', 'uhr'),
      ME('„Seit wann?“'),
      T1('SEIT 21 UHR 40.', 'haken'),
    ],
  },
  {
    id: 't01.milch',
    label: '„Was ist denn jetzt mit der Milch?“',
    when: strom,
    lines: [
      T1('FRÜH DACHTE, NACHT KAUFT SIE. NACHT DACHTE, FRÜH KAUFT SIE. DANN HABEN BEIDE BESCHLOSSEN, DASS SIE SIE KAUFEN.', 'formular'),
      ME('„Ich?“'),
      T1('SIE.', 'haken'),
      ME('„Und deshalb gab es hier elf Jahre lang keine Milch?“'),
      T1('DOCH. DIENSTAGS STAND IMMER WELCHE DA. ZWEI TÜTEN. NIEMAND WAR ES GEWESEN.', 'denkt'),
    ],
  },
  {
    id: 't01.getroffen',
    label: '„Haben sich Früh und Nacht denn nie getroffen?“',
    when: geknickt,
    lines: [
      T1('IM GEBÄUDE NICHT. NACHT GEHT UM 6. FRÜH KOMMT UM 6. ES GIBT ZWEI TÜREN.', 'uhr'),
      ME('„Und niemand hat mal fünf Minuten gewartet?“'),
      T1('ÜBERSTUNDEN MÜSSEN BEANTRAGT WERDEN.', 'formular'),
      ME('„Hat das denn jemand beantragt?“'),
      T1('BEIDE. ICH BEARBEITE DIE ANTRÄGE GERADE.', 'still'),
    ],
  },
];

// ---------------------------------------------------------------------------
// Whenever one comes back to it
// ---------------------------------------------------------------------------

const stage = (id: string, scene: Line[], repeat: Line[]): Stage => ({ id: `t01.${id}`, scenes: [scene], repeats: [repeat] });

const REGAL = stage(
  'regal',
  [T1('DAS REGAL R-2 STEHT LINKS. FRÜH WILL ES ALPHABETISCH. NACHT WILL ES NACH GRÖSSE.'), ME('„Und was willst du?“'), T1('EIN REGAL, ÜBER DAS SICH NIEMAND BESCHWERT.', 'still')],
  [T1('DAS REGAL R-2 STEHT LINKS. ICH WÜRDE JA DARAUF ZEIGEN. MIR FEHLT DER FINGER.')],
);
const SICHERUNG = stage(
  'sicherung',
  [T1('SIE HABEN DIE SICHERUNG. SIE GEHÖRT IN DEN VERTEILER V-2. ER HÄNGT RECHTS NEBEN MIR.'), ME('„Da sprühen Funken heraus.“'), T1('DAS MACHT ER BEI ALLEN NEUEN KOLLEGEN.', 'froh')],
  [T1('DIE SICHERUNG GEHÖRT IN DEN VERTEILER V-2. RECHTS NEBEN MIR. ER BEISST NICHT. ER FUNKT NUR.')],
);
const NETZ = stage(
  'netz',
  [T1('BITTE SCHALTEN SIE AM VERTEILER ALLE GERÄTE EIN. BITTE NICHT ALLE AUF EINMAL.', 'streng'), ME('„Was passiert denn, wenn alle auf einmal angehen?“'), T1('DANN GEHEN ALLE AUF EINMAL AUS.', 'leer')],
  [T1('DER VERTEILER V-2 WARTET AUF SIE. SECHS GERÄTE. HÖCHSTENS 12 AUF EINMAL.')],
);
const KAFFEE = stage(
  'kaffee',
  [T1('DIE SCHLEUSE 0-1 IST OFFEN. DER KAFFEE STEHT IM SCHICHTRAUM. IM GANG GLEICH DIE ERSTE TÜR.'), ME('„Und du bleibst hier?“'), T1('ICH BIN SCHON DORT.', 'froh')],
  [T1('IM GANG GLEICH DIE ERSTE TÜR. FOLGEN SIE DEM KAFFEE.')],
);
const WAND = stage(
  'wand',
  [T1('SIE SUCHEN DEN SCHLÜSSEL ZU IHREM SPIND. ICH HABE IHN NICHT.'), ME('„Und wer hat ihn?“'), T1('FRÜH UND NACHT HABEN IHN VERWAHRT. WO, STEHT VERMUTLICH IN DEN BESCHWERDEN. DORT STEHT ALLES.', 'formular')],
  [T1('DIE BESCHWERDEN HÄNGEN IM SCHICHTRAUM LINKS AN DER WAND. SIE SIND SCHWER ZU ÜBERSEHEN. ES SIND 112.')],
);
const KISTE = stage(
  'kiste',
  [T1('DER SCHLÜSSEL LIEGT IN DER KISTE AUF DEM TISCH. VORGANG 40-B.'), ME('„Und die Kiste hat zwei Schlösser.“'), T1('ICH WEISS. SEIT NEUN JAHREN.', 'denkt')],
  [T1('VORGANG 40-B IST NOCH OFFEN. DIE KISTE IST NOCH ZU.', 'formular')],
);
const SPIND = stage(
  'spind',
  [T1('SIE HABEN JETZT EINEN SCHLÜSSEL ZU EINEM SPIND. ICH TRAGE DAS EIN.', 'haken'), ME('„Unter welcher Rubrik?“'), T1('‚ERSTE MALE‘. DIE HABE ICH HEUTE ANGELEGT. SIE FÜLLT SICH SCHNELL.', 'froh')],
  [T1('IHR SPIND STEHT IM GANG. NUMMER 3. ES STEHT ‚SPÄT‘ DARAUF. DAMIT SIND SIE GEMEINT.')],
);
const GITTER = stage(
  'gitter',
  [T1('DIE KURBEL GEHÖRT IN DEN KASTEN NEBEN DEM GITTER. DIE GRÜNE SCHEIBE AUCH.'), ME('„Und wenn es wieder klemmt?“'), T1('DANN HABE ICH DAS PASSENDE FORMULAR. ES IST SCHON AUSGEFÜLLT.', 'formular')],
  [T1('DER KASTEN HÄNGT IM GANG NEBEN DEM GITTER. ICH DRÜCKE IHNEN DIE DAUMEN. THEORETISCH.')],
);
const BUCH = stage(
  'buch',
  [T1('KEINE SCHICHT ENDET OHNE ÜBERGABE. DAS BUCH LIEGT AUF DEM PULT HINTER DEM GITTER.', 'uhr'), ME('„Und an wen übergebe ich?“'), T1('AN DIE NÄCHSTE SCHICHT. ES GIBT IMMER EINE NÄCHSTE SCHICHT.', 'still')],
  [T1('DAS ÜBERGABEBUCH LIEGT AUF DEM PULT NEBEN T-07. EIN STIFT LIEGT DABEI. ER IST GRÜN.')],
);
/** From Kapitel 1: ten past ten, and somebody is still working. */
const FEIERABEND: Stage = {
  id: 't01.k1',
  scenes: [
    [
      T1('SIE SIND NOCH DA. IHRE SCHICHT IST SEIT 22 UHR ZU ENDE.', 'uhr'),
      ME('„Ich habe hinten noch zu tun. Da üben zwei für ihre erste Prüfung.“'),
      T1('ICH TRAGE ÜBERSTUNDEN EIN. SIE HABEN JETZT ELF JAHRE PAUSE UND EINE ÜBERSTUNDE.', 'formular'),
    ],
    [
      T1('MESSWERK M-3 ZÄHLT, WER DA IST. ICH HABE DIE BEIDEN DEFEKTMELDUNGEN VON FRÜH UND NACHT ZURÜCKGEZOGEN.', 'haken'),
      ME('„Dann stand es elf Jahre lang auf 1, weil immer genau eine Person hier war.“'),
      T1('JA. MICH ZÄHLT ES NICHT MIT.', 'still'),
      ME('„Dann zähle ich dich eben mit.“'),
      T1('3 ½.', 'froh'),
    ],
  ],
  repeats: [[T1('WILLKOMMEN, SPÄTSCHICHT.', 'froh'), ME('„Das hast du schon einmal gesagt.“'), T1('TEXTBAUSTEIN 1. ICH FINDE IHN INZWISCHEN SOFORT.', 'haken')]],
};
/** The same for a save that has never signed the handover book. */
const UNBEKANNT: Stage = {
  id: 't01.k1x',
  scenes: [[T1('SPÄTSCHICHT. SIE HABEN IHRE ÜBERGABE VERGESSEN.', 'streng'), ME('„Ich bin nicht die Spätschicht.“'), T1('DAS SAGEN ALLE.'), ME('„Wer sind denn alle?“'), T1('BISHER NIEMAND. DIE STELLE IST SEIT ELF JAHREN UNBESETZT.', 'denkt')]],
  repeats: [[T1('ICH TRAGE EIN: SPÄTSCHICHT WAR DA. UNTERSCHRIFT FEHLT.', 'formular')]],
};

export function t01Stage(s: GameState): Stage {
  if (s.chapter === 1) return eingetragen(s) ? FEIERABEND : UNBEKANNT;
  if (!regalDone(s)) return REGAL;
  if (!strom(s)) return sitztF3(s) ? NETZ : SICHERUNG;
  if (!s.flag('k0.raum')) return KAFFEE;
  if (!geknickt(s)) return WAND;
  if (!kisteAuf(s)) return KISTE;
  if (!spindAuf(s)) return SPIND;
  return gitterAuf(s) ? BUCH : GITTER;
}

/** Everything T-01 says, for the tests that read all lines of the game. */
export const T01_STAGES = [REGAL, SICHERUNG, NETZ, KAFFEE, WAND, KISTE, SPIND, GITTER, BUCH, FEIERABEND, UNBEKANNT];

// ---------------------------------------------------------------------------
// The list on its screen
// ---------------------------------------------------------------------------

const row = (left: string, right: string, mark = ' '): string => `${mark}${left} ${'.'.repeat(Math.max(2, 34 - left.length))} ${right}`;

export function aufgaben(s: GameState): string[] {
  const line = '~---------------------------------------------';
  if (!imDienst(s)) return ['~KA-WART 4.1 · WARTUNGSZELLE 03', line, 'xSPÄTSCHICHT: NICHT ANGEMELDET', '!BITTE MELDEN SIE SICH ZUM DIENST.'];
  const done = (ok: boolean) => (ok ? 'ERLEDIGT' : 'OFFEN');
  return [
    '~KA-WART 4.1 · DIENSTPLAN · SPÄTSCHICHT',
    line,
    row('1. SICHERUNG F3 ERSETZEN', done(sitztF3(s)), sitztF3(s) ? ' ' : '!'),
    row('2. ALLE GERÄTE EINSCHALTEN', done(strom(s)), strom(s) ? ' ' : '!'),
    row('3. MILCH', 'OFFEN (SEIT ELF JAHREN)', '!'),
    line,
    row('NETZ A (NOTSTROM)', 'AKTIV'),
    row('NETZ B (HAUPTSTROM)', strom(s) ? 'AKTIV' : 'UNTERBROCHEN', strom(s) ? ' ' : 'x'),
    row('SCHLEUSE 0-1', strom(s) ? 'OFFEN' : 'VERRIEGELT'),
    row('MESSWERK M-3', strom(s) ? (signalDa(s) ? '2 ½' : '1') : 'KEIN STROM'),
    line,
    row('BESCHWERDEN GEGEN SIE', geknickt(s) ? '7' : '112'),
    ...(geknickt(s) ? [row('BRIEFE (FALSCH ABGELEGT)', '105')] : []),
    row('ANFRAGE VON T-02', s.flag('k0.t02') || (s.chapter === 1 && eingetragen(s)) ? 'BEANTWORTET: JA' : 'IN BEARBEITUNG (6 JAHRE)'),
    '_',
  ];
}
