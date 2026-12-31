/**
 * Kapitel 0 has nobody in it but the player and the building, and the building has a problem:
 * whoever has never signed off is still there. So before anybody can come in, they first have to
 * leave, and that takes three stamps.
 *
 * The facility is no character. It only ever puts up notices: capitals, formal, correct, and
 * meant exactly as they say. Nothing here gives a solution away.
 */

import type { Stage, Topic } from '../../game/k1/talk';
import { eingetragen, geknickt, getauscht, gitterAuf, hatLaufzettel, hatSicherung, signalDa, sitztF3, spindAuf, stempel, STEMPEL, strom } from '../../game/k0/story';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { A, ME, N } from '../k1/lines';

// ---------------------------------------------------------------------------
// The first minute
// ---------------------------------------------------------------------------

export const ANFANG: Line[] = [
  N('Zweimal warst du schon in dieser Anlage. Beide Male oben in den Kammern, mit Ansagen und einer Punktzahl.'),
  N('Hier unten gibt es beides nicht. Das hier ist die Rückseite: Rohre, Kabel und Maschinen, die dafür sorgen, dass oben alles funktioniert.'),
  N('Heute Abend hat irgendwo in der Anlage jemand auf den Knopf HINWEIS gedrückt, und niemand hat geantwortet. Deshalb bist du hier.'),
  N('Zuerst wäre allerdings Strom ganz gut.'),
  N('An der Wand piept ein alter Bildschirm. Er piept ungefähr so, wie andere Leute sich räuspern.'),
];

/** Somebody touches something without having reported at the screen. */
export const ERST_MELDEN: Line[] = [A('BITTE ZUERST AM BILDSCHIRM MELDEN.', 'nein'), N('Das kam von der Wand. Außer dir ist niemand im Raum. Also bist wohl du gemeint.')];

/** Older saves come with stamps that nobody ever asked for. */
function schonVerdient(n: number): Line {
  if (!n) return A('STEMPEL 1: STROM. DEM VERTEILER V-2 FEHLT EINE SICHERUNG. DIE LETZTE LIEGT IM REGAL LINKS VON IHNEN.', 'blitz');
  const wieViele = ['', 'EINEN DAVON', 'ZWEI DAVON', 'ALLE DREI'][n];
  return A(`${wieViele} HABEN SIE SICH SCHON VERDIENT. OHNE ANTRAG. DAS WIRD AUSNAHMSWEISE ANERKANNT.`, 'stempel');
}

/** The whole premise in one conversation: too long gone, never signed off, therefore present. */
export function anmeldung(s: GameState): Line[] {
  return [
    N(
      s.room === 'wartungszelle'
        ? 'Du trittst vor den Bildschirm. Das Piepen hört sofort auf.'
        : s.room === 'schleuse'
          ? 'Über dir dreht sich eine kleine rote Linse in deine Richtung. Neben ihr geht ein Bildschirm an.'
          : 'Der kleine Bildschirm an der Wand geht an, kaum dass du davorstehst.',
    ),
    A('GUTEN ABEND. BITTE ZEIGEN SIE IHREN TESTAUSWEIS.', 'person'),
    N('Du greifst in deine Jacke. Tatsächlich, da steckt er noch. Auf dem Foto musst du gerade niesen.'),
    A('TESTPERSON ERKANNT. ZUTRITT NICHT MÖGLICH. SIE SIND BEREITS IM GEBÄUDE.', 'nein'),
    ME('„Ja. Seit ungefähr einer Minute.“'),
    A('SEIT 151 TAGEN.', 'uhr'),
    ME('„Ich war doch zu Hause!“'),
    A('ANLAGE VERLASSEN: JA. ABGEMELDET: NEIN. DAHER: ANWESEND.', 'formular'),
    N('Du überlegst. Beim letzten Mal hieß es, du kannst gehen. Also bist du gegangen. Von Abmelden hat niemand etwas gesagt.'),
    ME('„Eigentlich wollte ich nur wissen, wer heute Abend auf HINWEIS gedrückt hat.“'),
    A('AUSKÜNFTE ERTEILT DAS SIGNALTERMINAL T-07. TESTPERSONEN ERHALTEN KEINE AUSKÜNFTE.', 'funk'),
    ME('„Und wenn ich keine Testperson mehr bin?“'),
    A('DANN SCHON.', 'haken'),
    ME('„Gut. Dann möchte ich mich bitte abmelden.“'),
    N('Irgendwo in der Wand läuft ein Drucker an. Er hustet kurz und schiebt dir einen langen, schmalen Zettel entgegen.'),
    A('LAUFZETTEL ZUR ABMELDUNG. SIE BENÖTIGEN DREI STEMPEL UND EINE UNTERSCHRIFT.', 'stempel'),
    ME('„Drei Stempel? Nur um zu sagen, dass ich schon längst weg war?“'),
    A('DIE ANLAGE DRÜCKT IHNEN DIE DAUMEN. SIE HAT KEINE.', 'leer'),
    schonVerdient(stempel(s).length),
  ];
}

/** How the player ends that conversation, and what it says about the time there is: all of it. */
export const LOS_GEHTS = '„Dann fange ich mal an.“';
export const BUERO_ZEIT: Line[] = [A('DAS BÜRO SCHLIESST UM 22 UHR.', 'uhr'), ME('„Und wer schließt es zu?“'), A('NIEMAND.', 'leer'), ME('„Dann habe ich ja Zeit.“')];

// ---------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------

export const ANLAGE_TOPICS: Topic[] = [
  {
    id: 'anlage.test',
    label: '„Was habe ich denn in den 151 Tagen gemacht?“',
    when: (s) => !eingetragen(s),
    lines: [
      A('IHR TESTPROTOKOLL. TAG 1: NICHTS. TAG 2: NICHTS. TAG 3: SIE HABEN EINE TÜR NICHT GEÖFFNET.', 'formular'),
      ME('„Woran sieht man denn, dass ICH sie nicht geöffnet habe?“'),
      A('SIE WAR ZU. TAG 12: VERDACHT AUF NACHDENKEN. ER HAT SICH NICHT BESTÄTIGT.', 'formular'),
      A('ANGEFORDERTE HINWEISE IN DIESEM ZEITRAUM: 0. FÜR IHRE VERHÄLTNISSE IST DAS UNGEWÖHNLICH.', 'frage'),
      ME('„Vielleicht, weil ich gar nicht hier war?“'),
      A('DAS WÄRE EINE ERKLÄRUNG. ES GIBT DAFÜR NUR KEIN FELD.', 'formular'),
    ],
  },
  {
    id: 'anlage.dunkel',
    label: '„Warum ist hier eigentlich der Strom aus?“',
    when: (s) => !strom(s),
    lines: [
      A('EINE LUKE IST ZUGEFALLEN. BEI ERSCHÜTTERUNG LÖST DIE SICHERUNG F3 AUS.', 'blitz'),
      ME('„Oh. Das war dann wohl ich.“'),
      A('DIE ANLAGE WOLLTE ES HÖFLICH VERSCHWEIGEN.', 'text'),
      ME('„Danke. Das ist nett.“'),
      A('ES STEHT ABER IM PROTOKOLL.', 'formular'),
    ],
  },
  {
    id: 'anlage.tuer',
    label: '„Kann ich nicht einfach durch die Tür da?“',
    when: (s) => !strom(s),
    lines: [
      A('HINEIN KÖNNEN SIE NICHT. SIE SIND SCHON DRIN. HINAUS KÖNNEN SIE NUR, WENN SIE ABGEMELDET SIND.', 'nein'),
      ME('„Und wo melde ich mich ab?“'),
      A('HINTER DER TÜR.', 'text'),
      N('Du liest das noch einmal. Es wird nicht besser.'),
      ME('„Und wie bekomme ich sie dann auf?“'),
      A('MIT STROM. DER FRAGT NICHT NACH.', 'blitz'),
    ],
  },
  {
    id: 'anlage.allein',
    label: '„Ist außer mir noch jemand hier?“',
    when: (s) => !signalDa(s),
    lines: [
      A('ANWESEND IM UNTERGESCHOSS: 1.', 'person'),
      ME('„Und außer mir?“'),
      A('OHNE SIE: 0. MIT IHNEN: 1. ES WURDE ZWEIMAL NACHGEZÄHLT.', 'haken'),
      N('Du schaust dich trotzdem einmal um. Nur ganz kurz.'),
      A('BEIM ZWEITEN MAL WAR ES AUCH 1.', 'person'),
    ],
  },
  {
    id: 'anlage.immer',
    label: '„Und wenn ich mich einfach nie abmelde?“',
    when: (s) => !eingetragen(s),
    lines: [A('DANN SIND SIE FÜR IMMER HIER.', 'uhr'), ME('„Soll das eine Drohung sein?“'), A('NEIN. DAS IST EIN VORDRUCK.', 'formular'), ME('„Haben Sie den auch in freundlich?“'), A('BITTE WARTEN.', 'leer'), A('DANN SIND SIE FÜR IMMER HIER. ES GIBT KAFFEE.', 'tasse')],
  },
  {
    id: 'anlage.leer',
    label: '„Was passiert hier eigentlich, wenn niemand da ist?“',
    when: strom,
    lines: [
      A('DIE TÜREN WERDEN JEDEN MORGEN GEÖFFNET UND JEDEN ABEND GESCHLOSSEN. DIE LAMPEN WERDEN GEPRÜFT. DIE KNÖPFE WERDEN ABGESTAUBT.', 'haken'),
      ME('„Obwohl niemand kommt?“'),
      A('ES KÖNNTE JEMAND KOMMEN.', 'text'),
      N('Das steht einfach so da. Ohne Vorschrift und ohne Nummer.'),
    ],
  },
  {
    id: 'anlage.stempel',
    label: '„Hat denn schon mal jemand alle drei Stempel bekommen?“',
    when: (s) => strom(s) && !gitterAuf(s),
    lines: [
      A('EINE TESTPERSON HAT ES EINMAL BIS HIERHER GESCHAFFT.', 'stempel'),
      ME('„Und was ist dann passiert?“'),
      A('DAS WISSEN SIE BESSER. ES WAR GERADE EBEN.', 'person'),
      ME('„Ach, das bin ich.“'),
      A('DIE ANLAGE VERFOLGT DEN FALL MIT INTERESSE.', 'auge'),
    ],
  },
];

// ---------------------------------------------------------------------------
// Whenever one comes back to a screen
// ---------------------------------------------------------------------------

const stage = (id: string, scene: Line[], repeat: Line[]): Stage => ({ id: `anlage.${id}`, scenes: [scene], repeats: [repeat] });

const REGAL = stage(
  'regal',
  [
    A('STEMPEL 1: STROM. DEM VERTEILER V-2 FEHLT DIE SICHERUNG F3. DIE LETZTE LIEGT IM REGAL R-2, LINKS VON IHNEN.', 'blitz'),
    ME('„Und warum hat sie noch niemand geholt?“'),
    A('ZUM HOLEN WIRD EINE HAND BENÖTIGT. SIE HABEN SOGAR ZWEI.', 'person'),
  ],
  [A('DAS REGAL R-2 STEHT LINKS. DIE ANLAGE WÜRDE JA DARAUF ZEIGEN. IHR FEHLT DER FINGER.', 'dose')],
);
const SICHERUNG = stage(
  'sicherung',
  [A('SIE HABEN EINE SICHERUNG. SIE GEHÖRT IN DEN VERTEILER V-2. ER HÄNGT RECHTS NEBEN DIESEM BILDSCHIRM.', 'blitz'), ME('„Da sprühen Funken heraus.“'), A('ZUR BEGRÜSSUNG.', 'blitz')],
  [A('DIE SICHERUNG GEHÖRT IN DEN VERTEILER V-2. RECHTS NEBEN DIESEM BILDSCHIRM. ER BEISST NICHT. ER FUNKT NUR.', 'blitz')],
);
const NETZ = stage(
  'netz',
  [A('STEMPEL 1: STROM. BITTE SCHALTEN SIE AM VERTEILER ALLE GERÄTE EIN. BITTE NICHT ALLE AUF EINMAL.', 'blitz'), ME('„Was passiert denn, wenn alle auf einmal angehen?“'), A('DANN GEHEN ALLE AUF EINMAL AUS.', 'leer')],
  [A('DER VERTEILER V-2 WARTET AUF SIE. SECHS GERÄTE. HÖCHSTENS 12 AUF EINMAL.', 'blitz')],
);
const RAUM = stage(
  'raum',
  [A('STEMPEL 2: BESCHWERDEN. DIE BESCHWERDESTELLE IST IM PAUSENRAUM. IM GANG GLEICH DIE ERSTE TÜR.', 'pfeil'), ME('„Ich will mich doch gar nicht beschweren.“'), A('SIE NICHT.', 'text')],
  [A('IM GANG GLEICH DIE ERSTE TÜR. FOLGEN SIE EINFACH DEM KAFFEEGERUCH.', 'tasse')],
);
const WAND = stage(
  'wand',
  [
    A('STEMPEL 2: BESCHWERDEN. BITTE NEHMEN SIE DIE 112 BESCHWERDEN ÜBER SIE ZUR KENNTNIS.', 'formular'),
    ME('„Alle 112?“'),
    A('DREI GENÜGEN. DIE ANLAGE IST KEIN UNMENSCH. SIE IST ÜBERHAUPT KEIN MENSCH.', 'text'),
  ],
  [A('DIE BESCHWERDEN HÄNGEN IM PAUSENRAUM LINKS AN DER WAND. SIE SIND SCHWER ZU ÜBERSEHEN. ES SIND 112.', 'formular')],
);
const KISTE = stage(
  'kiste',
  [
    A('STEMPEL 3: AUSGANG. FÜR DAS GITTER BRAUCHEN SIE EINE KURBEL. SIE LIEGT IN IHREM SPIND.', 'gitter'),
    ME('„Und der Schlüssel zu meinem Spind?“'),
    A('DEN BEKOMMEN SIE GEGEN IHREN TESTAUSWEIS. IN DER KISTE AUF DEM TISCH IM PAUSENRAUM.', 'pfeil'),
  ],
  [A('DIE KISTE FÜR DIE RÜCKGABE STEHT AUF DEM TISCH IM PAUSENRAUM. SIE KOMMT NICHT ZU IHNEN. SIE IST EINE KISTE.', 'pfeil')],
);
const SPIND = stage(
  'spind',
  [A('BITTE RÄUMEN SIE IHREN SPIND AUS. ER STEHT IM GANG UND HAT DIE NUMMER 3. DIE KURBEL LIEGT GANZ UNTEN.', 'pfeil'), ME('„Ich habe da aber nie etwas hineingetan.“'), A('DIE ANLAGE SCHON.', 'text')],
  [A('IHR SPIND STEHT IM GANG. NUMMER 3. ES STEHT ‚SIE‘ DARAUF. DAMIT SIND SIE GEMEINT.', 'person')],
);
const GITTER = stage(
  'gitter',
  [A('STEMPEL 3: AUSGANG. DIE KURBEL GEHÖRT IN DEN KASTEN NEBEN DEM GITTER. DIE GRÜNE SCHEIBE AUCH.', 'gitter'), ME('„Und wenn es klemmt?“'), A('DANN KLEMMT ES. DAFÜR GIBT ES EIN FORMULAR.', 'formular')],
  [A('DER KASTEN HÄNGT IM GANG NEBEN DEM GITTER. HANDBETRIEB WAR NIE VORGESEHEN. VIEL ERFOLG.', 'gitter')],
);
const PULT = stage(
  'pult',
  [A('DREI STEMPEL. DAS GAB ES NOCH NIE. JETZT FEHLT NUR NOCH IHRE UNTERSCHRIFT. DAS PULT STEHT HINTER DEM GITTER.', 'stempel'), ME('„Und wenn ich unterschrieben habe?“'), A('DANN SIND SIE NICHT MEHR HIER.', 'person')],
  [A('DAS PULT STEHT HINTER DEM GITTER, GLEICH NEBEN T-07. EIN STIFT LIEGT BEREIT. ER IST GRÜN.', 'pfeil')],
);
/** From Kapitel 1: signed in, with company, and just looking in once more. */
const WIEDER_DA: Stage = {
  id: 'anlage.k1',
  scenes: [
    [
      A('WILLKOMMEN ZURÜCK.', 'person'),
      ME('„Das haben Sie vorhin schon gesagt.“'),
      A('DER TEXTBAUSTEIN IST NEU. ER WIRD NOCH EINGEFAHREN.', 'text'),
      ME('„Er klingt schon ganz gut.“'),
      A('WILLKOMMEN ZURÜCK.', 'haken'),
    ],
    [
      ME('„Und? Was macht das Messwerk M-3?“'),
      A('ES ZÄHLT. ES HATTE SEHR LANGE NICHT MEHR SO VIEL ZU TUN.', 'person'),
      ME('„Es sind doch nur zweieinhalb.“'),
      A('VON NULL AUS GESEHEN IST DAS SEHR VIEL.', 'text'),
    ],
  ],
  repeats: [[A('WILLKOMMEN ZURÜCK.', 'person'), ME('„Ich war doch nur kurz im Gang.“'), A('DAS ZÄHLT.', 'haken')]],
};
/**
 * Kapitel 0 once the signature is given (whoever looks into the finished chapter again): nothing is missing any
 * more, so no screen asks for it. The text block is the one that is still being run in.
 */
const DANACH: Stage = { id: 'anlage.danach', scenes: [WIEDER_DA.scenes[0]], repeats: WIEDER_DA.repeats };
/** The same for a save that has never signed anything. */
const NIE_ABGEMELDET: Stage = {
  id: 'anlage.k1x',
  scenes: [
    [
      A('SIE SIND SEIT 151 TAGEN IM GEBÄUDE. SIE HABEN VERGESSEN, SICH ABZUMELDEN.', 'uhr'),
      ME('„Ich bin doch gerade erst gekommen!“'),
      A('DAS SAGEN ALLE.', 'text'),
      ME('„Wer sind denn alle?“'),
      A('BISHER: SIE. DAS PULT FÜR DIE UNTERSCHRIFT STEHT IM GANG NEBEN T-07.', 'pfeil'),
    ],
  ],
  repeats: [[A('ES FEHLT NOCH IHRE UNTERSCHRIFT. DAS PULT STEHT IM GANG NEBEN T-07.', 'pfeil')]],
};

export function anlageStage(s: GameState): Stage {
  if (s.chapter === 1) return eingetragen(s) ? WIEDER_DA : NIE_ABGEMELDET;
  if (eingetragen(s)) return DANACH;
  if (!hatSicherung(s)) return REGAL;
  if (!strom(s)) return sitztF3(s) ? NETZ : SICHERUNG;
  if (!s.flag('k0.raum')) return RAUM;
  if (!geknickt(s)) return WAND;
  if (!getauscht(s)) return KISTE;
  if (!spindAuf(s)) return SPIND;
  return gitterAuf(s) ? PULT : GITTER;
}

/** Everything the screens say, for the tests that read all lines of the game. */
export const ANLAGE_STAGES = [REGAL, SICHERUNG, NETZ, RAUM, WAND, KISTE, SPIND, GITTER, PULT, DANACH, WIEDER_DA, NIE_ABGEMELDET];

// ---------------------------------------------------------------------------
// Three stamps, and the little arm that gives them
// ---------------------------------------------------------------------------

/** What the arm in the wall does, stamp by stamp. It is getting better at it. */
export const STEMPELN: Record<(typeof STEMPEL)[number], Line[]> = {
  strom: [
    N('Aus der Wand klappt ein winziger Arm mit einem Stempel. Er zielt sehr lange auf deinen Laufzettel. Dann stempelt er STROM. Auf deinen Handrücken.'),
    A('STEMPEL 1 VON 3. ER IST AUCH DORT GÜLTIG. BITTE HEUTE NICHT MEHR DIE HÄNDE WASCHEN.', 'stempel'),
    ME('„War das etwa sein erster?“'),
    A('MAN MERKT ES KAUM.', 'text'),
  ],
  beschwerden: [
    N('Der Stempelarm klappt aus der Wand. Diesmal senkt er sich ganz vorsichtig und trifft den Zettel: BESCHWERDEN. Vor lauter Freude stempelt er gleich noch zweimal in die Luft.'),
    A('STEMPEL 2 VON 3. DIE BEIDEN ANDEREN ZÄHLEN NICHT.', 'stempel'),
  ],
  ausgang: [
    N('Du hältst den Zettel hin und ziehst schnell die Hand weg. Der Stempelarm trifft genau in die Mitte: AUSGANG.'),
    N('Dann bleibt er noch einen Moment in der Luft stehen, als würde er auf Applaus warten.'),
    ME('„Sehr schön gestempelt.“'),
    N('Er klappt zufrieden wieder ein.'),
    A('STEMPEL 3 VON 3. BITTE VERLIEREN SIE JETZT NICHT DEN ZETTEL.', 'stempel'),
  ],
};
/** How many of those lines the arm stays for: after the last one it waits for applause. */
export const STEMPELARM_BLEIBT: Record<(typeof STEMPEL)[number], number> = { strom: 1, beschwerden: 1, ausgang: 3 };

// ---------------------------------------------------------------------------
// The Laufzettel, as it can be read at every screen
// ---------------------------------------------------------------------------

const row = (left: string, right: string, mark = ' '): string => `${mark}${left} ${'.'.repeat(Math.max(2, 26 - left.length))} ${right}`;
const WO: Record<(typeof STEMPEL)[number], [name: string, wo: string]> = {
  strom: ['STROM', 'VERTEILER V-2, ZELLE 03'],
  beschwerden: ['BESCHWERDEN', 'WAND IM PAUSENRAUM'],
  ausgang: ['AUSGANG', 'GITTER AM ENDE DES GANGS'],
};

export function laufzettel(s: GameState): string[] {
  const line = '~------------------------------------------------';
  if (!hatLaufzettel(s)) return ['~ANLAGE KA-III · UNTERGESCHOSS', line, row('TESTPERSON', 'ANWESEND'), row('SEIT', '151 TAGEN'), line, '!BITTE AM BILDSCHIRM MELDEN.', '_'];
  const got = stempel(s);
  return [
    '~ANLAGE KA-III · LAUFZETTEL ZUR ABMELDUNG',
    line,
    ...STEMPEL.map((id, i) => {
      const ok = got.includes(id);
      const [name, wo] = WO[id];
      return row(`${i + 1}. ${name}`, ok ? (id === 'strom' ? 'SIEHE HANDRÜCKEN' : 'GESTEMPELT') : wo, ok ? ' ' : got.length === i ? '!' : '~');
    }),
    row('UNTERSCHRIFT', eingetragen(s) ? 'GELEISTET' : 'PULT NEBEN T-07', eingetragen(s) ? ' ' : got.length === STEMPEL.length ? '!' : '~'),
    line,
    row('ANWESEND (MESSWERK M-3)', strom(s) ? (signalDa(s) ? '2 ½' : '1') : 'KEIN STROM'),
    row('BISHER VOLLSTÄNDIG', eingetragen(s) ? '1-MAL' : '0-MAL'),
    '_',
  ];
}
