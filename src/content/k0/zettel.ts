/**
 * Everything that can be looked at behind the scenes. Nobody has ever been down here, but the
 * facility has a regulation, a label or a form for all of it, and it means every single one.
 * Whatever is reserved for the player says SIE.
 */

import { geknickt, signalDa, strom, eingetragen } from '../../game/k0/story';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { A, G, ME, N, Z } from '../k1/lines';

// ---------------------------------------------------------------------------
// Shelf R-2
// ---------------------------------------------------------------------------

/** Looking costs nothing, not even before one has reported at the screen. */
export const REGAL_ANSEHEN: Line[] = [N('Regal R-2. Neun Dosen in drei Reihen. Sie stehen so gerade, als hätte jemand ein Lineal benutzt. Nach welcher Ordnung, sieht man allerdings nicht.')];

export const REGAL_OFFEN: Line[] = [N('Neun Dosen, alphabetisch und nach Größe, und zwar beides gleichzeitig. Die Klemme an der roten Dose F3 steht offen.')];

export const REGAL_ZUERST: Line[] = [
  N('Neun Dosen in drei Reihen, dazu ein kleiner Aufsatz mit Kleinteilen. Die rote Dose mit der Aufschrift F3 steckt fest: Unten am Regalbrett hält sie eine Klemme.'),
  N('Daneben blinkt ein rotes Lämpchen mit einem Schild: UNORDENTLICH.'),
  G('REGAL R-2', 'TEILE WERDEN NUR AUS ORDENTLICHEN REGALEN AUSGEGEBEN.'),
  ME('„Ich brauche doch nur diese eine Dose!“'),
  G('REGAL R-2', 'DANN MÜSSEN SIE NUR NOCH DIE ANDEREN ACHT AUFRÄUMEN.'),
  N('Am Regal kleben zwei Vorschriften, eine gelbe und eine blaue. Auf beiden sitzt derselbe Stempel: GENEHMIGT.'),
  Z('VORSCHRIFT 12', '„Dosen sind ALPHABETISCH einzuräumen, und zwar von links nach rechts.“', 'gelb'),
  Z('VORSCHRIFT 13', '„Dosen sind NACH GRÖSSE einzuräumen. Kleine Dosen oben, große unten.“', 'blau'),
  ME('„Die widersprechen sich doch!“'),
  G('REGAL R-2', 'DAS WURDE BEIM GENEHMIGEN NICHT GEPRÜFT.'),
];

export const REGAL_FERTIG: Line[] = [
  N('Das rote Lämpchen überlegt kurz. Dann wird es grün, und die Klemme springt auf.'),
  G('REGAL R-2', 'VORSCHRIFT 12: EINGEHALTEN. VORSCHRIFT 13: EINGEHALTEN. BEIDE GLEICHZEITIG.'),
  ME('„Ist das gut?“'),
  G('REGAL R-2', 'DAS IST NOCH NIE VORGEKOMMEN. BITTE FASSEN SIE HIER NIE WIEDER ETWAS AN.'),
];

/** The last fuse, and what happens to a shelf that has run out of something. */
export const SICHERUNG_ZETTEL: Line[] = [
  N('In der Dose liegt eine einzige Sicherung. Darunter klebt ein Etikett.'),
  Z('ETIKETT', '„Letztes Stück. Sobald die Dose leer ist, wird automatisch nachbestellt.“', 'gelb'),
  N('Du nimmst die Sicherung heraus. Irgendwo im Regal macht es leise Klick.'),
  G('REGAL R-2', 'NACHBESTELLT: 48 STÜCK. VIELEN DANK FÜR IHREN EINKAUF.'),
];

/** The backs of the two regulations. */
export const REGAL_RUECKSEITE: Line[] = [
  N('Du drehst die beiden Vorschriften um. Auf den Rückseiten geht es weiter.'),
  Z('VORSCHRIFT 12 · RÜCKSEITE', '„Bei Widersprüchen gilt Vorschrift 13.“', 'gelb'),
  Z('VORSCHRIFT 13 · RÜCKSEITE', '„Bei Widersprüchen gilt Vorschrift 12.“', 'blau'),
  ME('„Und was gilt jetzt?“'),
  G('REGAL R-2', 'SEIT HEUTE GILT, WAS SIE GEMACHT HABEN. DAS REGAL STEHT UNTER DENKMALSCHUTZ.'),
];

export const REGAL_SPAETER: Line[] = [N('Alphabetisch und nach Größe, beides gleichzeitig. Neun Dosen stehen da, als wäre das nie ein Problem gewesen. Die Keksdose ist immer noch leer. Du hast nachgesehen.')];

// ---------------------------------------------------------------------------
// The rest of the cell
// ---------------------------------------------------------------------------

export const KISTEN: Line[] = [
  N('Zwei Transportkisten, beide fest vernagelt. An jeder klebt ein Lieferschein.'),
  Z('LIEFERSCHEIN 1', '„48 Stück Sicherung F3. Automatisch bestellt. Grund: Dose leer.“', 'gelb'),
  Z('LIEFERSCHEIN 2', '„48 Stück Sicherung F3. Automatisch bestellt. Grund: Lieferung 1 ist nicht in der Dose.“', 'blau'),
  ME('„Und warum macht niemand die Kisten auf?“'),
  N('Unten auf beiden Kisten steht: „Nur mit Brecheisen öffnen.“ Und darunter: „Inhalt: 48 Sicherungen, 1 Brecheisen.“'),
];

export const M3_ZETTEL: Line[] = [
  N('Messwerk M-3. Eine Maschine, größer als du. Vorn sitzt ein Schlitz mit einer Anzeige, darunter ein Typenschild.'),
  Z('TYPENSCHILD', '„Zählt, wie viele Personen da sind. Auf eine halbe Person genau.“', 'weiss'),
  ME('„Eine HALBE Person?“'),
  Z('TYPENSCHILD', '„Rückfragen zur halben Person sind nicht vorgesehen.“', 'weiss'),
];
export const m3Kurz = (s: GameState): Line[] =>
  !strom(s)
    ? [N('Die Anzeige ist dunkel. Ohne Strom zählt das Messwerk nicht. Oder es zählt und sagt es niemandem.')]
    : signalDa(s)
      ? [N(s.chapter === 0 ? 'Hinter dem Schlitz kreist ein bernsteinfarbenes Licht. Auf der Anzeige steht zweieinhalb. Du schaust dich um. Dann schaust du dich noch ein halbes Mal um.' : 'Hinter dem Schlitz kreist ein bernsteinfarbenes Licht. Auf der Anzeige steht zweieinhalb. Inzwischen weißt du, warum.')]
      : [N('Hinter dem Schlitz kreist ein bernsteinfarbenes Licht, gleichmäßig wie ein Puls. Auf der Anzeige steht eine 1. Das bist du.')];

/** Half of a joke; the other half turns in the hall. */
export const LUEFTER: Line[] = [
  N('Ein Wandlüfter. Er dreht sich, auch ganz ohne Strom. Dahinter führt ein Schacht nach draußen in die Halle, zu einem viel größeren Lüfter.'),
  Z('PRÜFPLAKETTE · KLEINER LÜFTER', '„Hat keinen Motor. Dreht sich, weil ihn der große Lüfter anpustet.“', 'gelb'),
  ME('„Und wer pustet den großen an?“'),
  N('Das steht hier nicht. Der große hat bestimmt seine eigene Plakette.'),
];
export const LUEFTER_KURZ: Line[] = [N('Der kleine Lüfter dreht sich, ganz ohne Strom und ohne Motor. Er macht dabei einen sehr zufriedenen Eindruck.')];

export const STRICHE: Line[] = [
  N('Striche im Blech, immer fünf zu einem Bündel. Es sind 58. In einem Film würde man jetzt besorgt aussehen.'),
  N('Aber daneben hängt ein Schild: „So oft ist die Luke schon zugefallen.“ Der letzte Strich ist noch ganz frisch.'),
  ME('„Wer hat den denn so schnell gemacht?“'),
  N('Unten am Blech klappt ein winziger Arm mit einem Nagel ganz leise in die Wand zurück.'),
];

export const GITTER_ABFLUSS: Line[] = [
  N('Ein Abflussgitter. Tief unten tropft es, sehr regelmäßig. Eins, zwei, drei. Eins, zwei, drei.'),
  Z('REPARATURAUFTRAG', '„Tropfen beseitigen. ABGELEHNT. Begründung: Es ist ein Walzer.“', 'blau'),
  N('Du hörst noch ein bisschen zu. Es stimmt. Es ist sogar ein ziemlich guter Walzer.'),
];
export const GITTER_KURZ: Line[] = [N('Eins, zwei, drei. Eins, zwei, drei. Dein Fuß wippt längst mit.')];

export const TRAFO: Line[] = [N('Ein Transformator mit Kühlrippen und einem Warnschild.'), Z('WARNSCHILD', '„Bitte nicht anlehnen. Er brummt dann beleidigt.“', 'gelb')];
export const TRAFO_ANLEHNEN: Line[] = [N('Du lehnst dich an. Nur ganz kurz.'), N('Er brummt beleidigt.'), ME('„Entschuldigung.“'), N('Das Brummen wird ein bisschen freundlicher.')];

export function lampeA(s: GameState): Line[] {
  if (geknickt(s))
    return [
      N('Die Hängelampe über der Leiter. „Ich lasse das Licht für dich an“, stand auf dem geknickten Formular. Der Absender war diese hier.'),
      N('Sie brennt seit 151 Tagen. Nur einmal ist sie kurz ausgegangen. Das warst du.'),
    ];
  if (strom(s)) return [N('Alle Lampen im Raum sind jetzt an. Diese hier war es schon vorher, und zwar seit einer ganzen Weile. Der Staub obendrauf ist richtig festgebacken.')];
  return [N('Eine einzelne Hängelampe am Notstrom. Sie flackert ein bisschen, aber sie brennt. Alles andere hier ist ordentlich ausgeschaltet. Nur diese eine Lampe nicht.')];
}

export const LEITER: Line[] = [N('Die Leiter, über die du gekommen bist. Elf Meter weiter oben ist die Luke zugefallen. Sie ist immer noch sehr kalt. Die Leiter, nicht die Luke. Die Luke vermutlich auch.')];
export const leiterHoch = (s: GameState): Line[] => [
  N('Du kletterst ein Stück hinauf und drückst gegen die Luke. Sie bewegt sich nicht. Von oben ging das leichter.'),
  N(strom(s) ? 'Macht nichts. Unten ist jetzt Licht, und das Schott steht offen.' : 'Also wieder hinunter. Hinaus geht es heute durch das Schott, und das braucht Strom.'),
];

export const WERKBANK: Line[] = [
  N('Eine Werkbank mit Schraubstock und rotem Werkzeugkasten. Auf dem Kasten klebt ein Siegel: „Auf Vollständigkeit geprüft. Es fehlt nichts.“'),
  N('Der Kasten ist leer. Das Siegel hat trotzdem recht. Es war nämlich nie etwas darin.'),
];
export const TASSE_ANSEHEN: Line[] = [N('Eine Emailletasse mit grünem Rand, voller Bleistifte. Alle sind frisch gespitzt. Für einen Stifthalter hat sie einen sehr bequemen Henkel.')];
/** The first of many things with this word on it, so it is explained at once. */
export const TASSE_NEHMEN: Line[] = [
  N('Zwischen lauter Bleistiften steckt eine Emailletasse mit grünem Rand. Vorn steht SIE darauf.'),
  ME('„Wer sind denn ‚sie‘?“'),
  A('SIE.', 'person'),
  ME('„Ach so. Ich.“'),
  N('Du stellst die Bleistifte in ein leeres Glas und nimmst deine Tasse mit. Irgendwo muss es hier ja Kaffee geben.'),
];

export const WARTUNGSBUCH = [
  '~WARTUNGSBUCH · ZELLE 03',
  '~Schreibt sich selbst.',
  '',
  'TAG 1',
  'Testperson hat die Anlage verlassen. Alle Lampen aus.',
  'Eine Lampe brennt noch. Abschaltung eingeleitet.',
  '',
  'TAG 2',
  'Lampe brennt. Abschaltung wiederholt.',
  '',
  'TAG 5',
  'Lampe brennt. Birne herausgedreht.',
  '',
  'TAG 6',
  'Lampe brennt. Es wird nicht mehr nachgefragt.',
  '',
  'TAG 40',
  'Toaster repariert.',
  '',
  'TAG 41',
  'Frage: Wozu braucht die Anlage einen Toaster?',
  'Toaster explodiert. Frage erledigt.',
  '',
  'TAG 90',
  'Keine besonderen Vorkommnisse. Auch keine normalen.',
  '',
  'TAG 151',
  'Luke zugefallen. Strom aus. Schritte auf der Leiter!',
  '!Bleistifte gespitzt.',
];

// ---------------------------------------------------------------------------
// Distribution board V-2
// ---------------------------------------------------------------------------

export const VERTEILER_LEER: Line[] = [
  N('Der Verteilerschrank V-2. Von drei Sicherungen fehlt eine. Wo F3 sitzen müsste, springen Funken heraus.'),
  G('VERTEILER V-2', 'SICHERUNG F3 FEHLT. EINE NEUE LIEGT IM REGAL R-2. LINKS AN DER WAND.'),
];
export const VERTEILER_WARTET: Line[] = [N('Verteiler V-2. Die Sicherung sitzt, und im Schrank brummt es leise. Sechs Schalter warten darauf, dass jemand sie in einer vernünftigen Reihenfolge umlegt.')];

export const SICHERUNG_DRIN: Line[] = [
  N('Die Sicherung rastet ein. Die Funken hören auf, und im Schrank brummt es leise.'),
  N('Darunter sitzen sechs Schalter, einer für jedes Gerät. An der Schranktür klebt eine Vorschrift.'),
  Z('VORSCHRIFT 1', '„Alle Geräte nacheinander einschalten! Erst mal Kaffee.“', 'gelb'),
  ME('„Endlich mal eine Vorschrift, die ich verstehe.“'),
  G('VERTEILER V-2', 'JEDES GERÄT BRAUCHT BEIM ANLAUFEN VIEL UND DANACH WENIG. MEHR ALS 12 AUF EINMAL SCHAFFT DER NOTSTROM NICHT.'),
];
export const NETZ_SPAETER: Line[] = [N('Der Schrank brummt ruhig vor sich hin. Sechs grüne Lämpchen, sechs Geräte. Die Kaffeemaschine ist vermutlich die lauteste von allen.')];

/** The surge: what is heard and seen first, in the dark. */
export const KAFFEE_LAEUFT: Line[] = [
  N('Hinter der Wand gurgelt etwas. Dann riecht es auf einmal nach Kaffee.'),
  G('KAFFEEMASCHINE', 'KAFFEE FÜR DIE TESTPERSON IST FERTIG. ZUM 151. MAL.'),
  ME('„Und wer hat die anderen 150 getrunken?“'),
  G('KAFFEEMASCHINE', 'NIEMAND.'),
];
export const M3_LAEUFT: Line[] = [
  G('M-3', 'ANWESEND: 1.'),
  ME('„Das bin dann wohl ich.“'),
  G('M-3', 'SEIT 151 TAGEN. DURCHGEHEND.'),
  ME('„Ich war zwischendurch einkaufen. Und im Urlaub!“'),
  G('M-3', 'DAVON IST HIER NICHTS BEKANNT.'),
];
export const TUER_AUF: Line[] = [A('SCHLEUSE 0-1 IST OFFEN. STEMPEL 3 BEKOMMEN SIE BEI DER BESCHWERDESTELLE. BITTE FOLGEN SIE DEM KAFFEEGERUCH.', 'pfeil')];

// ---------------------------------------------------------------------------
// The gallery
// ---------------------------------------------------------------------------

export const GANG_ZUERST: Line[] = [
  N('Kühlere Luft. Unter dem Gitterboden öffnet sich eine Halle: tief, laut und in Bewegung.'),
  N('Gleich neben dir steht eine Tür einen Spalt offen. Dahinter ist Licht, und der Kaffeeduft kommt eindeutig von dort.'),
];
/** The way through the rest of the chapter, from a small red lens on the wall. */
export const GANG_LINSE: Line[] = [
  N('Über dir dreht sich eine kleine rote Linse in deine Richtung.'),
  A('TESTPERSON IM GANG. DAS IST DIE ERSTE BEWEGUNG SEIT 151 TAGEN.', 'auge'),
  ME('„Ist das da hinten T-07? Hinter dem Gitter?“'),
  A('JA. DAS GITTER IST DER AUSGANG FÜR TESTPERSONEN. DAFÜR GIBT ES DEN SECHSTEN STEMPEL.', 'gitter'),
  ME('„Und ich habe erst zwei.“'),
  A('DAS SIND SCHON ZWEI MEHR ALS ALLE ANDEREN.', 'stempel'),
  ME('„Welche anderen?“'),
  A('KEINE.', 'leer'),
];

export const KASTEN_ZETTEL: Line[] = [
  N('Der Antrieb vom Gitter. Zwei kleine Motoren, und beide stehen still. Dazwischen ist ein Vierkant, auf den eine Kurbel passt.'),
  Z('SCHILD', '„Handbetrieb. Kurbel: siehe Spind 3.“', 'gelb'),
  ME('„Und Spind 3 ist abgeschlossen.“'),
  N('Neben dem Schild klebt ein zweites, viel kleineres: „Ja.“'),
];
export const SPIND_ANSEHEN: Line[] = [N('Spind Nummer 3. Auf dem Schild steht SIE, und auf dem Griff klebt noch die Schutzfolie.')];
export const SPIND_KURBEL: Line[] = [N('Dein Spind steht offen. Innen hängt die Wimpelkette, und ganz unten liegt die Kurbel mit der grünen Scheibe.')];
export const SPIND_ZU: Line[] = [
  N('Spind 3. Auf dem Schild steht SIE. Das ist also dein Spind. Du hast nur leider keinen Schlüssel.'),
  A('DEN SCHLÜSSEL ERHALTEN SIE BEI DER RÜCKGABE IHRES TESTAUSWEISES. IM PAUSENRAUM.', 'person'),
  ME('„Und was ist da drin?“'),
  A('IHRE SACHEN.', 'text'),
  ME('„Ich habe hier gar keine Sachen.“'),
  A('DOCH.', 'haken'),
];
export const SPIND_ZU_KURZ: Line[] = [N('Abgeschlossen. Es ist ein seltsames Gefühl, nicht an die eigenen Sachen zu kommen, wenn man gar nicht weiß, was es ist.')];

export const SPIND_OFFEN: Line[] = [
  N('Der Schlüssel dreht sich sofort. Die Tür klemmt ein bisschen, weil sie noch nie jemand aufgemacht hat.'),
  N('Innen hängt eine Wimpelkette, gelb, blau und grün. Aus einem Schlitz darüber fällt Konfetti. Es ist genau ein Stück.'),
  Z('VORSCHRIFT 31', '„Bei Abschieden ist für Stimmung zu sorgen.“', 'gelb'),
  ME('„Ist das etwa alles für mich?“'),
  A('SIE MELDEN SICH AB. DAS HAT NOCH NIE JEMAND GEMACHT. BITTE FEIERN SIE JETZT.', 'haken'),
  N('Du feierst. Ganz kurz, und nur mit einer Hand.'),
  N('Im Spind liegen ein Helm, auf dem SIE steht, eine grüne Mütze, eine Kurbel und ein zusammengerolltes Blatt Papier: dein Abgangszeugnis.'),
];
export const NACH_DEM_ZEUGNIS: Line[] = [
  N('Du liest das Zeugnis zweimal. Beim zweiten Mal wackelt kurz die Schrift. Das liegt sicher am Licht.'),
  A('IST ETWAS?', 'frage'),
  ME('„Nein. Staub.“'),
  A('STAUB. DIE REINIGUNG WIRD VERSTÄNDIGT.', 'formular'),
  N('Weit hinten im Gang springt ein Staubsauger an. Dann merkt er wohl, dass er stört, und geht wieder aus.'),
];
export const KURBEL_NEHMEN: Line[] = [N('Die Kurbel ist schwer. An ihrem Ende steckt eine grüne Scheibe, noch in Papier gewickelt. Darauf steht: „Für die Welle vom Gitter. Falls eines Tages jemand selbst hinauswill.“')];
export const SPIND_LEER: Line[] = [
  N('Dein Spind. Am Helm ist kein einziger Kratzer. Die Mütze ist sehr weich, und an ihr hängt ein Etikett: „Es ist November.“'),
  N('Du lässt beides liegen. Man weiß ja nie, wann man wieder einmal hier hereinklettert.'),
];

export const WELLE_ZUERST: Line[] = [
  N('Im Kasten stecken zwei Scheiben auf einer Welle, eine gelbe und eine blaue. Dazwischen ist ein Platz frei.'),
  G('GITTER', 'MOTOR A: DEFEKT. MOTOR B: DEFEKT. BEIDE HATTEN SICH AUF DEN JEWEILS ANDEREN VERLASSEN.'),
  N('Du setzt die grüne Scheibe ein und steckst die Kurbel auf.'),
  G('GITTER', 'DRITTER ANTRIEB ERKANNT. BEZEICHNUNG: SIE.'),
  ME('„Und worauf muss ich achten?“'),
  G('GITTER', 'HEBT EINE SCHEIBE, GEHT ES HINAUF. HEBEN ZWEI, KLEMMT ES. HEBT KEINE, RUTSCHT ES. MEHR MUSS MAN ÜBER GITTER NICHT WISSEN.'),
];
export const GITTER_OFFEN: Line[] = [
  N('Gelb hebt, Grün hebt, Blau hebt. Das Gitter fährt nach oben, als hätte es nie etwas anderes vorgehabt.'),
  G('GITTER', 'HANDBETRIEB ERFOLGREICH. HANDBETRIEB WAR NIE VORGESEHEN.'),
  ME('„Und wozu lag dann eine Kurbel in meinem Spind?“'),
  G('GITTER', 'FÜR SIE.'),
];

export const PROTOKOLL_ANSEHEN: Line[] = [N('Ein Klemmbrett mit dem Kolbenprotokoll. Es schreibt sich selbst. Ein kleiner Stift an einem Draht wartet schon auf die nächste Zeile.')];
export const PROTOKOLL = [
  '~KOLBENPROTOKOLL · GANG B-0',
  '~Schreibt sich selbst.',
  '',
  'Kolben 1: im Takt.',
  'Kolben 2: im Takt.',
  'Kolben 3: im Takt. Kommt immer als Letzter oben an, macht aber nichts.',
  '',
  'Lieblingskolben: Diese Angabe ist nicht zulässig.',
  '',
  'Lieblingskolben: Diese Angabe ist weiterhin nicht zulässig.',
  '',
  'Lieblingskolben: Kolben 2.',
];

/** What there is to look at on the way, with the hall running below. */
export const GELAENDER: Line[] = [
  N('Unter dir liegt ein Maschinensaal, so tief, dass das Licht unten im Dunst verschwindet. Drei Kolben heben und senken sich im Takt.'),
  N('Ganz unten auf dem Boden liegen Papierflieger. Einer, zwei, drei, und dann hörst du auf zu zählen. Es ist eine ganze Flotte.'),
  Z('AUSHANG · LUFTPOST', '„Versuchsreihe: Formulare als Papierflieger. Weg zur anderen Seite: 34 Meter. Bester Flug bisher: 31 Meter.“', 'blau'),
  N('Am Geländer klappt ein winziges Katapult auf und wirft einen neuen Flieger. Er segelt wunderschön durch die Halle. Ungefähr 31 Meter weit.'),
  ME('„Fast!“'),
];
export const GELAENDER_KURZ: Line[] = [N('Auf und ab, auf und ab. Nach einer Weile merkst du, dass du mitwippst.')];
export const GELAENDER_STILL: Line[] = [N('Die Halle ist still. Die Kolben stehen. Nur der große Lüfter dreht sich weiter, und ab und zu segelt ein Papierflieger vorbei.')];
export const KOLBEN: Line[][] = [
  [N('Kolben 1. Dick wie ein Baumstamm und immer pünktlich. Er macht seine Arbeit wirklich gut, und trotzdem spricht nie jemand über ihn.')],
  [N('Kolben 2. Er macht genau dasselbe wie die beiden anderen. Und trotzdem hat man ihn sofort am liebsten.')],
  [N('Kolben 3. Er kommt immer als Letzter oben an. Es scheint ihm überhaupt nichts auszumachen.')],
];
export const KOLBEN_STILL: Line[][] = [
  [N('Kolben 1 steht still, halb ausgefahren. Hydrauliköl tropft von der Stange. Sehr gleichmäßig. Er kann eben nicht anders.')],
  [N('Kolben 2 steht still. Sogar das sieht bei ihm irgendwie sympathisch aus.')],
  [N('Kolben 3 steht still. Er ist als Letzter stehen geblieben.')],
];
export const GROSSER_LUEFTER: Line[] = [
  N('Der große Lüfter, so hoch wie ein Haus. Auch er hat eine Prüfplakette.'),
  Z('PRÜFPLAKETTE · GROSSER LÜFTER', '„Hat keinen Motor. Dreht sich, weil ihn der kleine Lüfter in Zelle 03 anpustet.“', 'gelb'),
  ME('„Moment mal. Und der kleine dreht sich, weil ihn der große anpustet?“'),
  N('Du schaust dem großen Lüfter eine Weile zu. So etwas kann gar nicht gehen. Er weiß es nur noch nicht.'),
  N('Du beschließt, den beiden nichts zu sagen.'),
];
export const GROSSER_LUEFTER_KURZ: Line[] = [N('Der große Lüfter dreht sich, weil sich der kleine dreht, weil sich der große dreht. Du sagst nichts. Du gehst sogar ein bisschen leiser.')];
export const GROSSER_LUEFTER_STILL: Line[] = [N('Alles steht, nur der große Lüfter dreht sich weiter. Strom braucht er ja keinen. Es hat ihm nur nie jemand gesagt, dass das nicht geht.')];
export const TANKS: Line[] = [N('Zwei Druckbehälter auf Stahlsätteln. Auf dem Schild am ersten steht: DRUCK. Auf dem Schild am zweiten steht: AUCH DRUCK.')];
export const ZURUECK: Line[] = [N('Der Weg zurück in die Wartungszelle. Von hier aus sieht man die Hängelampe über der Leiter brennen.')];
export const LINSE: Line[] = [N('Eine kleine rote Linse an der Wand. Sie schaut dir nach, wenn du dich bewegst. Es ist nicht unheimlich. Sie schaut eher so, als würde sie mitzählen.')];
export const linseWinken = (s: GameState): Line[] =>
  eingetragen(s)
    ? [N('Du winkst der Linse zu.'), G('LINSE', 'HANDZEICHEN ERKANNT. BEDEUTUNG: HALLO.'), ME('„Sie haben es gelernt!“'), N('Die Linse dreht sich ein kleines Stück nach links und wieder nach rechts. Nach links und wieder nach rechts. Sie winkt zurück.')]
    : [N('Du winkst der Linse zu.'), G('LINSE', 'HANDZEICHEN ERKANNT. BEDEUTUNG: UNBEKANNT.'), N('Du winkst mit beiden Händen.'), G('LINSE', 'HANDZEICHEN ERKANNT. BEDEUTUNG: SEHR UNBEKANNT.')];
export const GITTER_ZU: Line[] = [N('Ein Sperrgitter quer über den Gang. Beide Motoren sind schon lange kaputt. Links daneben hängt ein Kasten, und darauf steht HAND.')];
export const GITTER_HEBEN: Line[] = [N('Du versuchst, das Gitter anzuheben. Erst mit Kraft, dann mit Gefühl, dann mit gutem Zureden. Es rührt sich nicht.')];
export const GITTER_OBEN: Line[] = [N('Das Gitter steckt oben im Rahmen. Es sieht zufrieden aus, soweit man das bei einem Gitter sagen kann.')];
export const KASTEN_WELLE: Line[] = [N('Drei Scheiben auf einer Welle: Gelb, Grün und Blau. Jede hebt das Gitter ein Stück an. Im Moment machen sie das allerdings noch durcheinander.')];
export const KASTEN_FERTIG: Line[] = [N('Gelb, Grün und Blau auf einer Welle. Die Kurbel darf stecken bleiben. Vielleicht will ja irgendwann wieder jemand selbst hinaus.')];
export const STIFTE: Line[] = [
  N('Zwei Kisten. Auf dem Lieferschein steht: 500 grüne Stifte.'),
  Z('LIEFERSCHEIN', '„Verwendung: Unterschrift der Testperson. Benötigt: 1 Stift. Reserve: 499.“', 'gelb'),
  ME('„So viele Fehler traut man mir zu?“'),
  N('Du denkst an deine beiden letzten Besuche. Eigentlich ist es eine vernünftige Bestellung.'),
];
export const ANZEIGE_M3: Line[] = [
  N('Eine Anzeige über dem Pult. Sie zeigt, was das Messwerk M-3 zählt: wie viele Personen gerade hier unten sind.'),
  N('Da steht eine 1. Es ist eigentlich ganz schön, wenn man irgendwo mitgezählt wird.'),
];
export const anzeigeM3Spaeter = (s: GameState): Line[] => [N(s.chapter === 0 ? 'Auf der Anzeige steht zweieinhalb. Du zählst nach: eins. Du zählst noch einmal nach. Immer noch eins.' : 'Auf der Anzeige steht zweieinhalb. Du zählst es an den Fingern nach. Es stimmt.')];
export const SCHLEUSE_02: Line[] = [N('Schleuse 0-2. Fest verschlossen. Auf dem Display steht ein einziges Wort: WARTEN.'), ME('„Worauf denn?“'), N('Das Display überlegt. Dann steht da: „WARTEN, BITTE.“')];
export const SCHLEUSE_02_OEFFNEN: Line[] = [N('Kein Griff und kein Kasten für eine Kurbel. Diese Tür geht nur von der anderen Seite auf.')];

// ---------------------------------------------------------------------------
// The break room
// ---------------------------------------------------------------------------

export const RAUM_ZUERST: Line[] = [
  N('Ein kleiner Pausenraum. Es ist warm, und es riecht nach Kaffee.'),
  N('In der Mitte steht ein Tisch mit drei Stühlen. Alle drei sehen aus wie neu.'),
  A('WILLKOMMEN IM PAUSENRAUM. ER IST FÜR MINDESTENS DREI PERSONEN VORGESCHRIEBEN. SIE SIND DIE ERSTE.', 'person'),
  ME('„Heute?“'),
  A('ÜBERHAUPT.', 'leer'),
];

export const RAHMEN: Line[] = [
  N('Elf Bilderrahmen. Darüber steht: PERSONAL DES MONATS. Unter jedem hängt ein Schildchen. Januar: NIEMAND. Februar: NIEMAND. Und so geht es weiter bis November.'),
  ME('„Wer hat denn da abgestimmt?“'),
  A('NIEMAND.', 'person'),
  ME('„Und wer hat gewonnen?“'),
  A('NIEMAND. JEDES MAL EINSTIMMIG.', 'haken'),
];
export const RAHMEN_KURZ: Line[] = [N('Elf leere Rahmen, elfmal NIEMAND. Abgestaubt sind sie trotzdem. Das war bestimmt auch niemand.')];
export const RAHMEN_FOTO: Line[] = [N('Personal des Monats November: SIE. Im Rahmen hängst du, unscharf, schief und mit halb geschlossenen Augen. Es ist das beste Bild an dieser Wand. Es ist allerdings auch das einzige.')];

/** "Leiter" is a boss, and also a ladder. */
export const SPINDE: Line[] = [
  N('Zwei Spinde. Auf dem linken steht LEITER.'),
  ME('„Ach, hier hat jemand das Sagen?“'),
  N('Du machst ihn auf. Darin steht eine Leiter.'),
  N('Auf dem rechten steht STV., also Stellvertretung. Darin steht eine etwas kleinere Leiter.'),
  N('Obendrauf liegt noch ein Koffer mit einem Anhänger: „Für alle Fälle.“ Er ist leer.'),
];
export const SPINDE_KURZ: Line[] = [N('Links die Leiter, rechts ihre Vertretung. Die beiden kommen offenbar gut miteinander aus.')];

export const TISCH: Line[] = [
  N('Auf dem Tisch liegt eine angefangene Patience. Alle Karten sind ausgelegt, nur eine fehlt noch.'),
  Z('SPIELSTAND', '„Patience für 1 Person. Zug 51 von 52. Für den letzten Zug wird eine Hand benötigt.“', 'weiss'),
  N('Du nimmst die letzte Karte und legst sie an ihren Platz. Es macht ein sehr zufriedenes Geräusch.'),
  A('GEWONNEN. DIE ANLAGE BEDANKT SICH FÜR DIE HAND.', 'haken'),
  ME('„Jederzeit.“'),
];
export const TISCH_KURZ: Line[] = [N('Die Patience ist aufgegangen. Du hast dafür nur einen einzigen Zug gemacht. Aber das war der, auf den es ankam.')];
export const STUHL_1: Line[] = [N('Stuhl 1. Auf der Sitzfläche klebt noch die Folie aus dem Laden. Darauf steht: „Vor dem ersten Hinsetzen abziehen.“')];
export const STUHL_2: Line[] = [N('Stuhl 2. Unter einem Bein klemmt ein gefalteter Bierdeckel, damit er nicht wackelt. Dabei hat noch nie jemand darauf gesessen. Man wollte wohl sichergehen.')];
export const STUHL_SIE: Line[] = [N('Der dritte Stuhl. Er ist grün gestrichen, und auf der Lehne steht SIE. Hier wurde offenbar fest mit dir gerechnet.')];
export const STUHL_SIE_SITZEN: Line[] = [
  N('Du setzt dich probehalber hin. Der Stuhl wackelt kein bisschen. Für einen Stuhl in einem Pausenraum ist das sehr ungewöhnlich.'),
  A('IHRE PAUSE HAT BEGONNEN. DAUER: ZEHN SEKUNDEN.', 'uhr'),
  N('Du machst zehn Sekunden Pause. Es sind richtig gute zehn Sekunden.'),
];

export const KUECHE: Line[] = [
  N('Eine winzige Küchenzeile, blitzsauber. Zwischen Kaffeemaschine und Radio steht eine rote Keksdose.'),
  Z('ETIKETT', '„Kekse für Gäste. Bitte greifen Sie zu.“', 'gelb'),
  N('Du greifst zu. In der Dose liegt genau ein Keks. Er ist aus Holz. Auf der Rückseite steht: „Muster.“'),
];
export const HAKEN_TASSEN: Line[] = [N('Drei Haken für drei Tassen, beschriftet mit 1, 2 und SIE. An zweien hängt eine Tasse, und an beiden Tassen hängt noch das Preisschild. Der dritte Haken ist leer.')];
export const UHR: Line[] = [
  N('Eine Wanduhr. Darunter hängt ein Schild.'),
  Z('SCHILD', '„Bitte nicht so lange auf die Uhr sehen. Sie verzählt sich sonst.“', 'gelb'),
  N('Du schaust höflich woandershin. Hinter dir tickt es erleichtert weiter.'),
];
export const NEBENSTELLE: Line[] = [N('Ein zweiter Bildschirm, kleiner als der in der Zelle. Er hängt genau so, dass man ihn vom grünen Stuhl aus gut lesen kann.')];
export const PUTZPLAN_ANSEHEN: Line[] = [N('Ein Klemmbrett mit dem Putzplan. Der Raum ist blitzsauber. Es hat ihn ja auch noch nie jemand schmutzig gemacht.')];
export const LISTE_ANSEHEN: Line[] = [N('Das Klemmbrett mit den echten Beschwerden. Hinter jeder Zeile ist ein Kästchen, in das genau ein Haken passt.')];
export const PUTZPLAN = [
  '~PUTZPLAN · PAUSENRAUM',
  '',
  'Montag: Niemand. Erledigt: ja.',
  'Dienstag: Niemand. Erledigt: ja.',
  'Mittwoch: Niemand. Erledigt: ja.',
  'Donnerstag: Niemand. Erledigt: ja.',
  'Freitag: Niemand. Erledigt: ja.',
  'Samstag: Niemand hat frei.',
  '',
  '~Niemand hat hier noch nie etwas liegen lassen. Bitte nehmen Sie sich daran ein Beispiel.',
];
export const WAND_ANSEHEN: Line[] = [N('Eine ganze Wand voller Formulare, gelbe und blaue. Sie hängen so gerade, dass man dafür ein Lineal gebraucht haben muss. Oder sehr viel Zeit.')];
/** The wall again, once one knows how to read it. */
export const WAND_FERTIG: Line[] = [N('112 Formulare. Auf jedem steht BITTE NICHT KNICKEN. Und auf 105 davon ist das Wort NICHT ganz dünn durchgestrichen. Man hätte es sehen können.')];
