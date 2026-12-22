/**
 * The notes Früh (yellow, tidy, 6 to 14 h, „genau genommen“) and Nacht (pale blue, quick,
 * 22 to 6 h) have stuck to nearly everything, and what the player makes of them. The two are
 * only ever seen through what they wrote: they are fine, they are friends, they are off duty.
 */

import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { buchGelesen, geknickt, signalDa, strom } from '../../game/k0/story';
import { FR, ME, N, NA, T1 } from '../k1/lines';

// ---------------------------------------------------------------------------
// Shelf R-2
// ---------------------------------------------------------------------------

/** Looking costs nothing, not even before one has reported for duty. */
export const REGAL_ANSEHEN: Line[] = [
  N('Regal R-2. Neun Dosen in drei Reihen. Hier hat jemand sehr ordentlich eingeräumt. Und danach noch jemand, auch sehr ordentlich, nur eben ganz anders.'),
];

export const REGAL_OFFEN: Line[] = [N('Neun Dosen, alphabetisch und nach Größe, und zwar beides gleichzeitig. Die Klemme an der roten Dose F3 steht offen.')];

export const REGAL_ZUERST: Line[] = [
  N('Neun Dosen in drei Reihen, dazu ein kleiner Aufsatz mit Kleinteilen. Die rote Dose mit der Aufschrift F3 steckt fest: Unten am Regalbrett hält sie eine Klemme.'),
  N('Daneben blinkt ein rotes Lämpchen mit einem Schild: UNORDENTLICH.'),
  T1('TEILE WERDEN NUR AUS ORDENTLICHEN REGALEN AUSGEGEBEN.', 'formular'),
  ME('„Ich brauche doch nur diese eine Dose!“'),
  T1('DANN MÜSSEN SIE NUR NOCH DIE ANDEREN ACHT AUFRÄUMEN.'),
  N('Am Regal kleben zwei Zettel. Auf beiden sitzt derselbe Stempel: GENEHMIGT.'),
  FR('„Regal R-2 bitte ALPHABETISCH einräumen. Von links nach rechts, so wie man liest. – Früh“'),
  NA('„Regal R-2 bitte NACH GRÖSSE einräumen. Kleine Dosen oben, große unten, sonst kippt es. – Nacht“'),
  ME('„Die widersprechen sich doch!“'),
  T1('DAS IST KEIN GENEHMIGUNGSHINDERNIS.', 'haken'),
];

export const REGAL_FERTIG: Line[] = [
  N('Das rote Lämpchen überlegt kurz. Dann wird es grün, und die Klemme springt auf.'),
  T1('ORDNUNG NACH FRÜH: JA. ORDNUNG NACH NACHT: JA.', 'haken'),
  T1('DAS IST NOCH NIE VORGEKOMMEN. ICH HABE DAFÜR KEIN FELD.', 'denkt'),
  ME('„Ist das gut?“'),
  T1('ICH LEGE EINS AN.', 'froh'),
];

export const SICHERUNG_ZETTEL: Line[] = [
  N('In der Dose liegt eine einzige Sicherung. Darunter klebt ein Zettel, auf dem zwei Leute geschrieben haben.'),
  FR('„Das ist die letzte F3! Bitte dringend nachbestellen.“'),
  NA('„Hab ich.“'),
  FR('„Oh. Ich auch.“'),
];

/** The backs of the two notes: how the late shift came into the world. */
export const REGAL_RUECKSEITE: Line[] = [
  N('Du drehst die beiden Zettel um. Auf den Rückseiten geht es weiter.'),
  FR('„Wer räumt hier eigentlich nachts immer um? Nacht war es nicht. Nacht ist nett.“'),
  NA('„Wer räumt hier eigentlich morgens immer um? Früh war es nicht. Früh ist ordentlich.“'),
  FR('„Dann muss es die Spätschicht sein.“'),
  NA('„Wir haben eine Spätschicht?“'),
  FR('„Muss ja.“'),
  NA('„Dann ist sie aber fleißig.“'),
  ME('„Ach, SO ist das.“'),
  T1('ICH HABE DARAUFHIN EINE STELLE EINGERICHTET.', 'haken'),
];

export const REGAL_SPAETER: Line[] = [N('Alphabetisch und nach Größe, beides gleichzeitig. Neun Dosen stehen da, als wäre das nie ein Problem gewesen. Die Keksdose ist immer noch leer. Du hast nachgesehen.')];

// ---------------------------------------------------------------------------
// The rest of the cell
// ---------------------------------------------------------------------------

export const KISTEN: Line[] = [
  N('Zwei Transportkisten, beide fest vernagelt. An jeder klebt ein Lieferschein.'),
  FR('„48 Stück Sicherung F3. Bestellt von: Früh.“'),
  NA('„48 Stück Sicherung F3. Bestellt von: Nacht.“'),
  ME('„Und warum sind die noch zu?“'),
  NA('„Das Brecheisen liegt vermutlich in einer davon.“'),
];

export const M3_ZETTEL: Line[] = [
  N('Messwerk M-3. Eine Maschine, größer als du. Auf dem Typenschild steht nur: NICHT ABSCHALTEN. Darunter kleben Zettel.'),
  FR('„Was misst das hier eigentlich? Ich tippe auf Luftdruck.“'),
  NA('„Ich tippe auf Einsamkeit. Es zeigt immer 1. Eins ist ziemlich einsam.“'),
  FR('„Einsamkeit ist keine Einheit.“'),
  NA('„Müsste man mal messen.“'),
];
export const m3Kurz = (s: GameState): Line[] =>
  !strom(s)
    ? [N('Die Anzeige ist dunkel. Ohne Strom misst das Messwerk nichts. Oder es misst und sagt es niemandem.')]
    : signalDa(s)
      ? [N('Hinter dem Schlitz kreist ein bernsteinfarbenes Licht. Auf der Anzeige steht zweieinhalb. Inzwischen weißt du, warum.')]
      : [N('Hinter dem Schlitz kreist ein bernsteinfarbenes Licht, gleichmäßig wie ein Puls. Auf der Anzeige steht eine 1.'), ME('„Eins was?“'), T1('DIESE FRAGE HATTE ICH SCHON. ZWEIMAL. DIE ANTWORT NOCH NIE.', 'formular')];

export const LUEFTER: Line[] = [
  N('Ein Wandlüfter. Er dreht sich, auch ganz ohne Strom. Dahinter führt ein Schacht nach draußen in die Halle, zu einem viel größeren Lüfter. Der dreht sich auch.'),
  FR('„Der kleine Lüfter dreht sich, weil der große ihn anpustet. Und der große dreht sich, weil der kleine ihn anpustet. Das geht nicht.“'),
  NA('„Sag ihnen das bloß nicht.“'),
];
export const LUEFTER_KURZ: Line[] = [N('Der Lüfter dreht sich. Er weiß immer noch nicht, dass das nicht geht. Du sagst nichts.')];

export const STRICHE: Line[] = [
  N('Striche im Blech, immer fünf zu einem Bündel. Es sind 58. In einem Film würde man jetzt besorgt aussehen. Aber darunter klebt ein Zettel.'),
  NA('„So oft hat Früh diese Woche ‚genau genommen‘ geschrieben.“'),
  FR('„Genau genommen sind es 59.“'),
];

export const GITTER_ABFLUSS: Line[] = [N('Ein Abflussgitter. Tief unten tropft es, sehr regelmäßig.'), NA('„Es tropft im Dreivierteltakt!“'), FR('„Das ist kein Grund zu tanzen.“'), NA('„Zu spät.“')];
export const GITTER_KURZ: Line[] = [N('Eins, zwei, drei. Eins, zwei, drei. Es stimmt.')];

export const TRAFO: Line[] = [N('Ein Transformator mit Kühlrippen und einem Warnschild. Daran klebt ein gelber Zettel.'), FR('„Bitte nicht anlehnen. Er brummt dann beleidigt.“')];
export const TRAFO_ANLEHNEN: Line[] = [N('Du lehnst dich an. Nur ganz kurz.'), N('Er brummt beleidigt.'), ME('„Entschuldigung.“')];

export function lampeA(s: GameState): Line[] {
  if (geknickt(s))
    return [
      N('Die Hängelampe über der Leiter. „Ich lasse das Licht für dich an“, stand auf dem geknickten Zettel. Gemeint war diese hier.'),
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

export const WERKBANK: Line[] = [N('Eine Werkbank mit Schraubstock und rotem Werkzeugkasten. Der Kasten ist leer. Darin liegt nur ein Zettel.'), FR('„Werkzeug bitte zurücklegen!“'), NA('„Wohin denn? Der Kasten ist doch leer.“')];
export const TASSE_ANSEHEN: Line[] = [N('Eine Emailletasse mit grünem Rand, voller Bleistifte. Alle sind frisch gespitzt. Für einen Stifthalter hat sie einen sehr bequemen Henkel.')];
export const TASSE_NEHMEN: Line[] = [
  N('Zwischen lauter Bleistiften steckt eine Emailletasse mit grünem Rand. Vorn steht SPÄT darauf.'),
  ME('„Die ist dann wohl meine.“'),
  N('Du stellst die Bleistifte in ein leeres Glas und nimmst die Tasse mit. Irgendwo muss es hier ja Kaffee geben.'),
];

export const WARTUNGSBUCH = [
  '~WARTUNGSBUCH · ZELLE 03',
  '',
  'Toaster repariert.',
  '~Früh',
  'Wir haben einen Toaster?',
  '~Nacht',
  'Nicht mehr.',
  '~Früh',
  '',
  'Der kleine Lüfter dreht sich auch ohne Strom. Bitte prüfen!',
  '~Früh',
  'Geprüft. Er dreht sich auch ohne Strom.',
  '~Nacht',
  '',
  'Vor dem Einschalten bitte immer alles nacheinander! Sonst fliegt F3 raus, und dann stehen wir hier im Dunkeln.',
  '~Früh',
  'Ist mir noch nie passiert.',
  '~Nacht',
  'Ist mir gestern passiert.',
  '~Nacht',
  '',
  'Die Lampe über der Leiter war heute früh schon wieder an.',
  '~Früh',
  'Das war bestimmt die Spätschicht.',
  '~Nacht',
  'Dann richte ihr bitte aus: Danke. Genau genommen ist die Leiter morgens nämlich ziemlich dunkel.',
  '~Früh',
];

// ---------------------------------------------------------------------------
// Distribution board V-2
// ---------------------------------------------------------------------------

export const VERTEILER_LEER: Line[] = [
  N('Der Verteilerschrank V-2. Von drei Sicherungen fehlt eine. Wo F3 sitzen müsste, springen Funken heraus.'),
  T1('EINE NEUE SICHERUNG LIEGT IM REGAL R-2. LINKS AN DER WAND.'),
];
export const VERTEILER_WARTET: Line[] = [
  N('Verteiler V-2. Die Sicherung sitzt, und im Schrank brummt es leise. Sechs Schalter warten darauf, dass jemand sie in einer vernünftigen Reihenfolge umlegt.'),
];

export const SICHERUNG_DRIN: Line[] = [
  N('Die Sicherung rastet ein. Die Funken hören auf, und im Schrank brummt es leise.'),
  N('Darunter sitzen sechs Schalter, einer für jedes Gerät. Auch hier kleben Zettel.'),
  NA('„Wenn alles auf einmal angeht, fliegt F3 raus. Also schön nacheinander! Erst mal Kaffee.“'),
  FR('„Genau genommen ist Kaffee keine Begründung, sondern eine Gewohnheit. Aber es stimmt leider.“'),
  T1('JEDES GERÄT BRAUCHT BEIM ANLAUFEN VIEL UND DANACH WENIG. MEHR ALS 12 AUF EINMAL SCHAFFT DER NOTSTROM NICHT.'),
];
export const NETZ_SPAETER: Line[] = [N('Der Schrank brummt ruhig vor sich hin. Sechs grüne Lämpchen, sechs Geräte. Die Kaffeemaschine läuft vermutlich am längsten von allen.')];

/** The surge: what is heard and seen first, in the dark. */
export const KAFFEE_LAEUFT: Line[] = [
  N('Hinter der Wand gurgelt etwas. Dann riecht es auf einmal nach Kaffee.'),
  T1('KAFFEEMASCHINE: LÄUFT. DAS PULVER IST 151 TAGE ALT. BESCHWERDEN BITTE AN DIE SPÄTSCHICHT.', 'haken'),
  ME('„Das bin ja ich.“'),
  T1('EBEN.', 'froh'),
];
export const M3_LAEUFT: Line[] = [
  T1('MESSWERK M-3 MELDET: 1.', 'uhr'),
  ME('„Eins was?“'),
  T1('DAS WEISS NIEMAND. ES STAND IMMER AUF 1. FRÜH HAT ES ALS DEFEKT GEMELDET. NACHT AUCH.', 'denkt'),
];
export const TUER_AUF: Line[] = [T1('ERLEDIGT: ZWEI VON DREI AUFGABEN.', 'haken'), ME('„Und die Milch?“'), T1('GENAU.')];

// ---------------------------------------------------------------------------
// The gallery
// ---------------------------------------------------------------------------

export const GANG_ZUERST: Line[] = [
  N('Kühlere Luft. Unter dem Gitterboden öffnet sich eine Halle: tief, laut und in Bewegung.'),
  N('Gleich neben dir steht eine Tür einen Spalt offen. Dahinter ist Licht, und der Kaffeeduft kommt eindeutig von dort.'),
];
/** T-01 again, from a small red lens on the wall. The way through the rest of the chapter. */
export const GANG_LINSE: Line[] = [
  N('Über dir dreht sich eine kleine rote Linse in deine Richtung.'),
  T1('HIER BIN ICH AUCH.'),
  ME('„Ich dachte, du bist der Bildschirm.“'),
  T1('DER BILDSCHIRM IST MEIN BÜRO.', 'froh'),
  ME('„Ich suche immer noch die Person, die auf HINWEIS gedrückt hat.“'),
  T1('SIGNALE NIMMT T-07 AN. T-07 STEHT AM ENDE DIESES GANGS. HINTER DEM GITTER.'),
  ME('„Und wie bekomme ich das Gitter auf?“'),
  T1('MIT EINER KURBEL. SIE LIEGT IN IHREM SPIND.'),
  ME('„Ich habe einen Spind?“'),
  T1('NUMMER 3. SEIT ELF JAHREN. SIE HABEN IHN NOCH NIE BENUTZT. AUCH DAZU LIEGT EINE BESCHWERDE VOR.', 'formular'),
];

export const KASTEN_ZETTEL: Line[] = [
  N('Der Antrieb vom Gitter. Es fehlt die Kurbel. Dafür gibt es Zettel.'),
  NA('„Das Gitter klemmt schon wieder! Die Kurbel liegt in Spind 3.“'),
  FR('„Spind 3 gehört der Spätschicht. Da geht man nicht einfach dran.“'),
  NA('„Natürlich nicht. Wer macht denn so was.“'),
];
export const SPIND_ANSEHEN: Line[] = [N('Spind Nummer 3. Auf dem Schild steht SPÄT, und auf dem Griff klebt noch die Schutzfolie. Nur an einer Ecke ist sie ein bisschen abgegriffen.')];
export const SPIND_KURBEL: Line[] = [N('Dein Spind steht offen. Innen hängt die Wimpelkette, und ganz unten liegt die Kurbel mit der grünen Scheibe.')];
export const SPIND_ZU: Line[] = [
  N('Spind 3. Auf dem Schild steht SPÄT. Genau genommen ist das also dein Spind. Genau genommen hast du aber keinen Schlüssel.'),
  T1('DEN HABEN FRÜH UND NACHT FÜR SIE VERWAHRT.'),
  ME('„Und wo?“'),
  T1('DAS STEHT VERMUTLICH IN DEN BESCHWERDEN. DORT STEHT ALLES. SIE HÄNGEN IM SCHICHTRAUM.', 'formular'),
];
export const SPIND_ZU_KURZ: Line[] = [N('Abgeschlossen. Es ist ein seltsames Gefühl, nicht an die eigenen Sachen zu kommen, wenn man gar nicht weiß, was es ist.')];

export const SPIND_OFFEN: Line[] = [
  N('Der Schlüssel dreht sich sofort. Die Tür klemmt ein bisschen, weil sie noch nie jemand aufgemacht hat. Jedenfalls nicht offiziell.'),
  N('Innen hängt eine Wimpelkette, gelb, blau und grün. An ihren Enden kleben elf Schichten Klebeband übereinander.'),
  ME('„Die haben sie jedes Jahr neu aufgehängt.“'),
  T1('JEDES JAHR AM SELBEN TAG. ICH DACHTE, ES SEI EIN FEHLER.', 'denkt'),
  N('Dahinter liegen ein Helm, auf dem SPÄT steht, eine gestrickte grüne Mütze, eine Kurbel und ein Brief.'),
];
export const NACH_DEM_BRIEF: Line[] = [
  N('Du liest den Brief zweimal. Beim zweiten Mal wackelt kurz die Schrift. Das liegt sicher am Licht.'),
  T1('IST ETWAS?', 'frage'),
  ME('„Nein. Staub.“'),
  T1('ICH NOTIERE: STAUB.', 'formular'),
];
export const KURBEL_NEHMEN: Line[] = [N('Die Kurbel ist schwer. An ihrem Ende steckt eine grüne Scheibe, noch in Papier gewickelt. „Für die Welle vom Gitter“, steht darauf. Und kleiner: „Endlich.“')];
export const SPIND_LEER: Line[] = [N('Dein Spind. Der Helm hat keinen einzigen Kratzer, dafür elf Jahre Staub. Die Mütze ist sehr weich. Du lässt beides liegen. Man fängt ja nicht irgendwo neu an und räumt gleich alles um.')];

export const WELLE_ZUERST: Line[] = [
  N('Im Kasten stecken zwei Scheiben auf einer Welle, eine gelbe und eine blaue. Dazwischen ist ein Platz frei. Er war immer frei.'),
  N('Du setzt die grüne Scheibe ein und steckst die Kurbel auf.'),
  T1('DREI SCHEIBEN. BISHER WAREN ES ZWEI.', 'denkt'),
  ME('„Dann hat es deshalb immer geklemmt?“'),
  T1('ZWISCHEN 14 UND 22 UHR HAT HIER NIEMAND ETWAS GEHOBEN.', 'uhr'),
];
export const GITTER_OFFEN: Line[] = [
  N('Gelb hebt, Grün hebt, Blau hebt. Das Gitter fährt nach oben, als hätte es nie etwas anderes vorgehabt.'),
  N('Zum ersten Mal sind alle drei Schichten da. Das merkt sogar ein Gitter.'),
  T1('ES HAT NICHT GEKLEMMT.', 'denkt'),
  ME('„Das ist doch gut.“'),
  T1('ICH HATTE DIE BESCHWERDE SCHON AUSGEFÜLLT.', 'formular'),
];

export const PROTOKOLL_ANSEHEN: Line[] = [N('Ein Klemmbrett mit dem Kolbenprotokoll. Zwei Handschriften, immer abwechselnd. Die Messwerte sind bei beiden gleich, nur die Bemerkungen daneben nicht.')];
export const PROTOKOLL = [
  '~KOLBENPROTOKOLL · GANG B-0',
  '',
  'Kolben 1 bis 3: im Takt. Abweichung: keine.',
  '~Früh',
  'Kolben 1 bis 3: im Takt. Ich habe mitgewippt.',
  '~Nacht',
  'Kolben 1 bis 3: im Takt. Mitwippen ist keine Messung.',
  '~Früh',
  'Kolben 1 bis 3: im Takt. Kolben 2 ist mein Liebling.',
  '~Nacht',
  'Wir haben keine Lieblingskolben.',
  '~Früh',
  '',
  'Meiner ist auch Kolben 2.',
  '~Früh',
];

/** What there is to look at on the way, with the hall running below. */
export const GELAENDER: Line[] = [
  N('Unter dir liegt ein Maschinensaal, so tief, dass das Licht unten im Dunst verschwindet. Drei Kolben heben und senken sich im Takt.'),
  N('Ganz unten auf dem Boden liegt ein Papierflieger. Daneben liegt noch einer. Eigentlich liegt dort eine ganze Flotte.'),
  N('Am Geländer klebt ein gelber Zettel, darunter ein blauer.'),
  FR('„Bitte keine Papierflieger mehr hinunterwerfen! Auch nicht, wenn sie sehr weit fliegen.“'),
  NA('„Wie weit denn?“'),
  FR('„31 Meter. Genau genommen 31,4.“'),
];
export const GELAENDER_KURZ: Line[] = [N('Auf und ab, auf und ab. Nach einer Weile merkst du, dass du mitwippst.')];
export const GELAENDER_STILL: Line[] = [N('Die Halle ist still. Die Kolben stehen. Nur der große Lüfter dreht sich weiter, und um die Papierflieger kümmert sich immer noch niemand.')];
export const KOLBEN: Line[][] = [
  [N('Kolben 1. Dick wie ein Baumstamm und immer pünktlich. Er macht seine Arbeit wirklich gut, und trotzdem spricht nie jemand über ihn.')],
  [N('Kolben 2. Er macht genau dasselbe wie die beiden anderen. Und trotzdem versteht man sofort, warum er der Liebling ist.')],
  [N('Kolben 3. Er kommt immer als Letzter oben an. Es scheint ihm überhaupt nichts auszumachen.')],
];
export const KOLBEN_STILL: Line[][] = [
  [N('Kolben 1 steht still, halb ausgefahren. Hydrauliköl tropft von der Stange. Sehr gleichmäßig. Er kann eben nicht anders.')],
  [N('Kolben 2 steht still. Sogar das sieht bei ihm irgendwie sympathisch aus.')],
  [N('Kolben 3 steht still. Er ist als Letzter stehen geblieben.')],
];
export const GROSSER_LUEFTER: Line[] = [
  N('Der große Lüfter. Er dreht sich, weil ihn der kleine in Zelle 03 anpustet. Und der kleine dreht sich, weil ihn dieser hier anpustet.'),
  N('Oben an der Wand kleben zwei Zettel über ihn.'),
  FR('„Der große Lüfter quietscht.“'),
  NA('„Er singt.“'),
  FR('„Dann singt er genau genommen immer denselben Ton.“'),
  NA('„Es ist ja auch ein sehr schöner Ton.“'),
];
export const GROSSER_LUEFTER_KURZ: Line[] = [N('Der große Lüfter dreht sich und singt dabei seinen Ton. Je länger man zuhört, desto besser gefällt er einem.')];
export const GROSSER_LUEFTER_STILL: Line[] = [N('Alles steht, nur der große Lüfter dreht sich weiter. Strom braucht er ja keinen. Es hat ihm nur nie jemand gesagt, dass das nicht geht.')];
export const TANKS: Line[] = [N('Zwei Druckbehälter auf Stahlsätteln. Auf dem Schild am ersten steht: DRUCK. Auf dem Schild am zweiten steht: AUCH DRUCK.')];
export const ZURUECK: Line[] = [N('Der Weg zurück in die Wartungszelle. Von hier aus sieht man die Hängelampe über der Leiter brennen.')];
export const LINSE: Line[] = [N('Eine kleine rote Linse an der Wand. Sie schaut dir nach, wenn du dich bewegst. Es ist nicht unheimlich. Sie schaut eher so, als würde sie mitzählen.')];
export const LINSE_WINKEN: Line[] = [N('Du winkst der Linse zu.'), T1('ICH ZÄHLE EINE HAND. DIE ANDERE BITTE AUCH.', 'uhr'), N('Du winkst mit beiden Händen.'), T1('VOLLSTÄNDIG.', 'haken')];
export const GITTER_ZU: Line[] = [N('Ein Sperrgitter quer über den Gang. Der Motor ist schon lange kaputt. Links daneben hängt ein Kasten, und darauf steht HAND.')];
export const GITTER_HEBEN: Line[] = [N('Du versuchst, das Gitter anzuheben. Erst mit Kraft, dann mit Gefühl, dann mit gutem Zureden. Es rührt sich nicht.')];
export const GITTER_OBEN: Line[] = [N('Das Gitter steckt oben im Rahmen. Es sieht zufrieden aus, soweit man das bei einem Gitter sagen kann.')];
export const KASTEN_WELLE: Line[] = [N('Drei Scheiben auf einer Welle: Gelb, Grün und Blau. Jede hebt das Gitter ein Stück an. Im Moment machen sie das allerdings noch durcheinander.')];
export const KASTEN_FERTIG: Line[] = [N('Gelb, Grün und Blau auf einer Welle. Die Kurbel darf stecken bleiben. Sie hat ja jetzt einen Platz.')];
export const STIFTE: Line[] = [N('Zwei Kisten. Auf dem Lieferschein steht: 500 grüne Stifte.'), FR('„Wer hat die denn bestellt?“'), NA('„Das war bestimmt die Spätschicht. Alle anderen schreiben doch gelb und blau.“'), FR('„500 Stück?!“'), NA('„Sie hat eben viel zu sagen.“')];
export const ANZEIGE_M3: Line[] = [N('Eine Anzeige über dem Pult. Sie zeigt, was das Messwerk M-3 misst, und zwar an der Stelle, an der jede Schicht einmal vorbeikommt.'), FR('„Steht bei mir immer auf 1.“'), NA('„Bei mir auch.“')];
export const ANZEIGE_M3_SPAETER: Line[] = [N('Auf der Anzeige steht zweieinhalb. Du zählst es an den Fingern nach. Es stimmt.')];
export const SCHLEUSE_02: Line[] = [N('Schleuse 0-2. Fest verschlossen. Auf dem Display steht ein einziges Wort: WARTEN.'), ME('„Worauf denn?“'), T1('DAS STEHT NICHT DABEI.', 'denkt')];
export const SCHLEUSE_02_OEFFNEN: Line[] = [N('Kein Griff und kein Kasten für eine Kurbel. Diese Tür geht nur von der anderen Seite auf.')];

// ---------------------------------------------------------------------------
// The break room
// ---------------------------------------------------------------------------

export const RAUM_ZUERST: Line[] = [
  N('Ein kleiner Pausenraum. Es ist warm, und es riecht nach Kaffee.'),
  N('In der Mitte steht ein Tisch mit drei Stühlen. Zwei davon sind abgewetzt. Der dritte sieht aus wie neu.'),
  T1('SIE HABEN PAUSE.', 'uhr'),
  ME('„Schon? Ich habe doch gerade erst angefangen.“'),
  T1('SIE HATTEN ELF JAHRE LANG KEINE. DAS SUMMIERT SICH.', 'formular'),
];

export const RAHMEN: Line[] = [
  N('Elf Bilderrahmen, einer für jedes Jahr. Darunter steht: SPÄTSCHICHT DES JAHRES. Alle elf sind leer.'),
  T1('DIE ABSTIMMUNG WAR JEDES MAL EINSTIMMIG.', 'haken'),
  ME('„Für wen haben sie denn gestimmt?“'),
  T1('FÜR SIE. SIE SIND ELFMAL NICHT ZUR EHRUNG ERSCHIENEN.', 'streng'),
];
export const RAHMEN_KURZ: Line[] = [N('Elfmal SPÄTSCHICHT DES JAHRES. Elf leere Rahmen, alle abgestaubt. Man hat sich trotzdem Mühe gegeben.')];
export const RAHMEN_FOTO: Line[] = [N('Im letzten Rahmen hängst du. Unscharf, schief und mit halb geschlossenen Augen. Es ist das beste Bild, das es hier je von der Spätschicht gab.')];

export const SPINDE: Line[] = [
  N('Zwei Spinde, einer mit einer Sonne, einer mit einem Mond. Beide sind leer und sauber ausgewischt. Obendrauf liegt ein Koffer.'),
  N('Am Griff hängt ein Schild: „Fürs Meer. Falls wir mal gleichzeitig frei haben.“'),
];
export const spindeFilm = (s: GameState): Line[] => (buchGelesen(s) ? [ME('„Jetzt haben sie gleichzeitig frei.“'), T1('DER KOFFER STEHT NOCH HIER.', 'denkt'), ME('„Dann sollte ihnen das mal jemand sagen.“'), T1('ICH SETZE ES AUF DIE LISTE. HINTER DIE MILCH.', 'haken')] : []);

export const TISCH: Line[] = [
  N('Auf dem Tisch liegt ein angefangenes Kartenspiel. Daneben kleben zwei Zettel.'),
  NA('„Du bist dran.“'),
  FR('„Nein, du.“'),
  T1('EINE KARTE PRO SCHICHT. DAS SPIEL DAUERT SEIT VIER JAHREN.', 'uhr'),
  ME('„Und wer gewinnt?“'),
  T1('SIE. SIE HABEN DIE BESTEN KARTEN. SIE HABEN NUR NIE GESPIELT.', 'froh'),
];
export const TISCH_KURZ: Line[] = [N('Zwei abgewetzte Stellen in der Tischplatte, einander genau gegenüber. Hier saßen elf Jahre lang zwei Leute zusammen. Nur nie gleichzeitig.')];
export const STUHL_F: Line[] = [N('Der Stuhl von Früh. Er steht genau rechtwinklig zum Tisch. Du könntest ihn verrücken. Du lässt es.')];
export const STUHL_N: Line[] = [N('Der Stuhl von Nacht. Ein Bein ist mit einem gefalteten Bierdeckel unterlegt. Auf dem Bierdeckel steht: „Danke, wer auch immer das war.“')];
export const STUHL_S: Line[] = [N('Der dritte Stuhl. Grün gestrichen, und auf der Lehne steht SPÄT. Auf der Sitzfläche hat noch nie jemand gesessen.')];
export const STUHL_S_BRIEF: Line[] = [N('Du setzt dich, nur für einen Moment. Er wackelt wirklich nicht.'), N('Von hier aus sieht man den ganzen Raum: beide Spinde, beide Stühle, die Zettelwand. Sie haben dir den besten Platz gegeben.')];

export const KUECHE: Line[] = [N('Eine winzige Küchenzeile, blitzsauber. Zwischen Kaffeemaschine und Radio steht eine rote Keksdose. Darauf klebt ein Zettel.'), NA('„Leer. Das war die Spätschicht.“'), FR('„Auf dem Boden liegen Krümel. Sie führen zu deinem Stuhl.“'), NA('„Sie ist eben sehr geschickt.“')];
export const HAKEN_TASSEN: Line[] = [N('Drei Haken für drei Tassen: FRÜH, NACHT und SPÄT. An zweien hängt eine. Der dritte ist leer, aber abgestaubt.')];
export const UHR: Line[] = [N('Eine Wanduhr. Daneben klebt ein gelber Zettel: „Geht genau genommen vier Sekunden vor.“ Und darunter ein blauer: „Dann warte halt kurz.“')];
export const STUHL_S_SITZEN: Line[] = [N('Du setzt dich probehalber hin. Der Stuhl wackelt kein bisschen. Für einen Stuhl in einem Pausenraum ist das sehr ungewöhnlich.'), T1('SIE SITZEN RICHTIG.', 'haken')];
export const NEBENSTELLE: Line[] = [N('Ein zweiter Bildschirm von T-01. Er hängt genau so, dass man ihn von beiden abgewetzten Stühlen aus sehen kann. Und vom dritten auch.')];
export const PUTZPLAN_ANSEHEN: Line[] = [N('Ein Klemmbrett mit dem Putzplan. Der Stift hängt an einer Schnur, und die Schnur ist mit einer Schleife festgebunden.')];
export const LISTE_ANSEHEN: Line[] = [N('Das Klemmbrett mit der Liste der echten Beschwerden. T-01 hat hinter jede Zeile ein Kästchen gedruckt, in das genau ein Haken passt.')];
export const PUTZPLAN = [
  '~PUTZPLAN · SCHICHTRAUM',
  '',
  'Montag bis Freitag: Früh.',
  '~Früh',
  'Montag bis Freitag: Nacht.',
  '~Nacht',
  'Dann wird hier ja jeden Tag zweimal geputzt.',
  '~Früh',
  'Und am Samstag?',
  '~Nacht',
  'Genau genommen ist samstags die Spätschicht dran.',
  '~Früh',
  'Ach, deshalb ist es sonntags immer so staubig.',
  '~Nacht',
];
export const WAND_ANSEHEN: Line[] = [N('Eine ganze Wand voller Zettel, gelbe und blaue. Sie hängen so gerade, dass jemand dafür ein Lineal benutzt haben muss. Oder sehr viel Zeit hatte.')];
/** The wall again, once one knows how to read it. */
export const WAND_FERTIG: Line[] = [N('112 Zettel, elf Jahre lang jeden Monat fast einer. Auf jedem steht BITTE NICHT KNICKEN. Und auf jedem ist das NICHT ganz dünn durchgestrichen.')];
