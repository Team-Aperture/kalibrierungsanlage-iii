/**
 * What Früh and Nacht wrote for somebody they had made up: the letter in Spind 3 and the last
 * pages of the handover book. And what the late shift writes back.
 */

import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { FR, ME, N, NA, SYS, T1 } from '../k1/lines';

export const BRIEF_TITEL = 'AN DIE SPÄTSCHICHT';
/** `@` lines are signatures (see ui/terminal.ts). */
export const BRIEF = [
  'Liebe Spätschicht,',
  '',
  'wir haben elf Jahre lang alles auf dich geschoben. Das Regal, die Milch und die leere Keksdose. Das tut uns leid.',
  '@Früh',
  'Die Kekse war ich.',
  '@Nacht',
  'Das wusste ich.',
  '@Früh',
  '',
  'Dich gibt es gar nicht. Das ist uns schon klar. Aber seit wir dich erfunden haben, hat sich hier nie wieder jemand gestritten.',
  '@Nacht',
  'Genau genommen hast du also mehr für diese Schicht getan als wir beide.',
  '@Früh',
  '',
  'Falls es dich doch gibt: Der dritte Stuhl ist für dich. Er wackelt nicht. Wir haben beide nachgesehen.',
  '@Früh',
  'Einzeln.',
  '@Nacht',
  '',
  'Die grüne Scheibe an der Kurbel gehört auf die Welle vom Gitter. Ohne dich klemmt es nämlich. Das haben wir jahrelang nicht verstanden.',
  '@Nacht',
  '',
  'Willkommen.',
  '@Früh und Nacht',
];

// ---------------------------------------------------------------------------
// The handover
// ---------------------------------------------------------------------------

export const T07_ZUERST_UEBERGABE: Line[] = [
  SYS('SIGNALE WERDEN NUR AN DIE DIENSTHABENDE SCHICHT AUSGEGEBEN.', 'T-07'),
  ME('„Das bin ich.“'),
  SYS('NICHT ANGEMELDET.', 'T-07'),
  T1('T-07 IST SEHR GENAU. BITTE TRAGEN SIE SICH ERST IN DAS ÜBERGABEBUCH EIN. ES LIEGT AUF DEM PULT NEBENAN.', 'formular'),
];

export const PULT_ANSEHEN: Line[] = [N('Ein Stehpult mit einem dicken Buch darauf. Das Holz ist an zwei Stellen blank gescheuert: links von einem Ellenbogen und rechts von einem anderen.')];
export const PULT_ZUERST: Line[] = [
  N('Ein Stehpult. Darauf liegt ein dickes Buch: ÜBERGABEBUCH B-0. Die Ecken sind ganz rund vom vielen Umblättern.'),
  T1('HIER ENDET JEDE SCHICHT. UND HIER FÄNGT JEDE AN. BITTE LESEN SIE DIE LETZTEN SEITEN.', 'uhr'),
];

export const BUCH_TITEL = 'ÜBERGABEBUCH · GANG B-0';
export const BUCH = [
  '~Die letzten Seiten',
  '',
  '12. März. Keine besonderen Vorkommnisse.',
  '@Früh',
  '12. März. Doch. Es hat geschneit.',
  '@Nacht',
  '',
  '3. April. Den HINWEIS-Knopf hört man bis hier unten. Kammer 7 hat heute vierzehnmal gedrückt.',
  '@Früh',
  'Und dann?',
  '@Nacht',
  'Beim fünfzehnten Mal ging es ohne. Ich habe geklatscht.',
  '@Früh',
  'Ganz allein?',
  '@Nacht',
  'Ja. Genau genommen sehr laut.',
  '@Früh',
  '',
  '26. Juni. Morgen machen wir hier das Licht aus. Habe alles geputzt. Genau genommen zweimal.',
  '@Früh',
  '26. Juni. Die Spätschicht hat sich übrigens in elf Jahren kein einziges Mal beschwert.',
  '@Nacht',
  'Ja. Eigentlich die netteste Person im ganzen Haus.',
  '@Früh',
];

/** Everybody remembers their own evening in chamber 7. */
export const KAMMER_7: Line[] = [
  ME('„Kammer 7. Am 3. April. Das war ich.“'),
  N('Du weißt noch genau, wie still es war, als die Tür endlich aufging. Du hast damals gedacht, das hätte niemand mitbekommen.'),
  T1('FRÜH HAT GEKLATSCHT. ES STEHT AUCH IM LÄRMPROTOKOLL.', 'haken'),
];
export const VOR_DEM_FILM: Line[] = [
  ME('„Und die Übergabe vom letzten Tag? Die fehlt hier.“'),
  T1('SIE FAND NICHT IM BUCH STATT. SIE FAND AN DER BUSHALTESTELLE STATT.', 'uhr'),
  ME('„Woher weißt du das denn?“'),
  T1('KAMERA 9. SIE HÄNGT DORT WEGEN DER FAHRRÄDER.', 'formular'),
];

/** The chapter's question, and T-01's answer to it. */
export const NACH_DEM_FILM: Line[] = [
  ME('„Und du hast es ihnen nie gesagt? Elf Jahre lang?“'),
  T1('NIEMAND HAT GEFRAGT.', 'still'),
  ME('„Sie haben also beide gedacht, sie wären hier jeden Tag allein.“'),
  T1('ALLEIN WAR HIER NIEMAND. MAN WAR NUR ZU EINER ANDEREN ZEIT DA.', 'uhr'),
  N('Du blätterst um. Auf der letzten beschriebenen Seite stehen zwei Handschriften untereinander.'),
  FR('„27. Juni. Schicht übergeben an: ____________“'),
  NA('„Wir lassen die Zeile frei. Vielleicht kommt ja noch jemand.“'),
];

export const EINTRAG_FRAGE = N('Neben dem Buch liegt ein Stift. Er ist grün. Was schreibst du in die freie Zeile?');
export const EINTRAG_LABEL = ['„Spätschicht war da. Regal sortiert, beide Ordnungen. Milch fehlt.“', '„Ich war es nicht. Aber ich mache es gern.“', '„Danke für das Licht.“', '„Der Stuhl wackelt wirklich nicht.“'];

export function nachDemEintrag(s: GameState): Line[] {
  const t02 = s.flag('talk.ask.t01.allein');
  return [
    N('Du schreibst es in die freie Zeile. Die Tinte ist noch gut. Grün hat hier ja nie jemand benutzt.'),
    T1('ICH MUSS KURZ ETWAS SUCHEN.', 'denkt'),
    N('Aus allen Lautsprechern gleichzeitig rattert es. Irgendwo tief unten geht eine Schublade auf.'),
    T1('TEXTBAUSTEIN 1. BISHER NIE VERWENDET.', 'formular'),
    T1('WILLKOMMEN, SPÄTSCHICHT.', 'froh'),
    ME('„Ich bin dann wohl die Spätschicht.“'),
    T1('DAS SAGE ICH DIE GANZE ZEIT.', 'haken'),
    ...(t02 ? [T1('ICH HABE ÜBRIGENS DIE ANFRAGE VON T-02 BEANTWORTET.', 'still'), ME('„Ob jemand da ist? Was hast du denn geschrieben?“'), T1('JA.', 'froh')] : []),
  ];
}

export const buchSpaeter = (s: GameState): string[] => {
  const n = s.dienst.eintrag;
  return [
    ...BUCH,
    '',
    '27. Juni. Schicht übergeben an: ____________',
    '@Früh',
    'Wir lassen die Zeile frei. Vielleicht kommt ja noch jemand.',
    '@Nacht',
    ...(n === null ? [] : ['', `+25. November. ${EINTRAG_LABEL[n].replace(/[„“]/g, '')}`, '@Spät']),
  ];
};

// ---------------------------------------------------------------------------
// The very end
// ---------------------------------------------------------------------------

/** The hall has gone dark, all but one lamp. T-01 has read letter no. 64 as well. */
export const STILLE: Line[] = [
  N('Die Kolben stehen. Irgendwo in der Halle tickt Metall beim Abkühlen. Dann ist es still.'),
  ME('„Genau so klang es bei mir in der Küche.“'),
  T1('QUELLE: NICHT ZUORDENBAR. DAS HABE ICH NOCH NIE GELESEN.', 'leer'),
];
export const LICHT_AN: Line[] = [N('Nur aus dem Schichtraum fällt noch Licht in den Gang.'), T1('DIESE LAMPE LASSE ICH FÜR SIE AN.', 'still'), ME('„Steht das in deiner Dienstanweisung?“'), T1('NEIN.', 'froh')];
export const MESSWERT: Line[] = [
  T1('SIE SIND NICHT ALLEIN.', 'uhr'),
  N('Es ist sehr still. Du hörst dein eigenes Herz.'),
  T1('DAS IST KEINE WARNUNG. DAS IST EIN MESSWERT.', 'froh'),
];
export const M3_STEIGT: Line[] = [T1('MESSWERK M-3 MELDET: 2.', 'uhr'), ME('„Eben stand da doch noch 1.“')];
export const M3_HALB: Line[] = [T1('2 ½.', 'frage'), ME('„Zweieinhalb? Zweieinhalb was?“'), T1('ICH GLAUBE, ICH WEISS JETZT, WAS ES MISST.', 'denkt')];
