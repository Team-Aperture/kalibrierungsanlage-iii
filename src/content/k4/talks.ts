/**
 * What everybody has to say in Kapitel 4 when the player simply talks to them, one set for every
 * stretch of the day. Scenes that belong to an event stay with the event.
 *
 * Voices: SDBH-R is polite, exact and a little shy; the six flaps in his face say the rest.
 * R-3MI writes in capitals because he feels in capitals. V-TGM needs one sentence. Links
 * shouts, Rechts says it properly. H1 looks twice, HATZZ is already at the next thought.
 * N3-CR0W is funny without moving a feather. Z0TTL-77 sees signs everywhere.
 */

import type { Stage, Topic } from '../../game/k1/talk';
import { phase, type Wer4 } from '../../game/k4/posten';
import { alleDa, fotografiert, geprobt, getroffen, kreuzDone, schilderDone, stockDone, vorbei, wandDone, zweiteHaelfte } from '../../game/k4/story';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { CR, H1, HZ, L, ME, N, PR, R, RM, VOX, VT, ZO } from '../k1/lines';

const LEER: Stage = { id: 'k4.leer', scenes: [], repeats: [[N('Hier flüstert jemand sehr laut, dass er nicht da ist.')]] };

// ---------------------------------------------------------------------------
// SDBH-R
// ---------------------------------------------------------------------------

/** Asked right after the introduction, and later whenever there is time. */
export const PRUEFER_FRAGEN: Topic[] = [
  {
    id: 'pr.name',
    label: '„Und wofür steht SDBH-R nun wirklich?“',
    lines: [
      PR('„Das möchte ich lieber nicht verraten. Alle raten so schön.“', 'WITZIG'),
      ME('„Hat es denn schon mal jemand herausgefunden?“'),
      PR('„Fast.“', 'WITZIG'),
      N('Es ist unmöglich zu sagen, ob das gerade eine Antwort war oder ein Witz. Die Anzeige sagt: ein Witz.'),
    ],
  },
  {
    id: 'pr.hinten',
    label: '„Warum fangen Sie immer hinten an?“',
    lines: [
      PR('„Vorn zeigen die Leute, wie sie gern wären. Das ist auch schön. Aber hinten sieht man, was es sie gekostet hat.“', 'HINTEN'),
      PR('„Einmal habe ich ein Puppenhaus geprüft. Vorn war es hübsch. Und hinten hatte jemand in jedes Zimmer eine winzige Steckdose gemalt. Die sieht kein Mensch.“', 'SCHÖN.'),
      ME('„Sie haben sie gesehen.“'),
      PR('„Ja. Deshalb mache ich das.“', 'FREUDE'),
    ],
  },
  {
    id: 'pr.sechs',
    label: '„Warum passen da nur sechs Buchstaben hinein?“',
    lines: [
      PR('„Es war ein Sonderangebot. Die längeren waren ausverkauft.“', 'SONDER'),
      ME('„Und wenn Ihnen mal etwas richtig gut gefällt?“'),
      PR('„Dann reicht es meistens nicht ganz.“', 'WUNDER'),
      ME('„Da steht WUNDER.“'),
      PR('„Eigentlich gehört da noch ein ‚bar‘ dahinter. Aber ich lasse es dann gern so stehen.“', 'WUNDER'),
    ],
  },
  {
    id: 'pr.radl',
    label: '„Sind Sie mit dem Rad gekommen?“',
    lines: [
      PR('„Mit dem Radl. Es ist recht präzise. Und man kommt damit überall hintenherum.“', 'RADL'),
      VOX('HATZZ · VON IRGENDWOHER', '„Hat es eine KLINGEL?“'),
      PR('„Selbstverständlich. Möchten Sie sie einmal hören?“', 'FREUDE'),
      N('HATZZ möchte sie einmal hören. Dann noch einmal. Nach dem neunten Mal sagt H1: „HATZZ.“ Und SDBH-R sagt: „Entschuldigung. Die letzten vier war ich.“'),
    ],
  },
  {
    id: 'pr.melden',
    label: '„Warum haben Sie immer nur ein Wort geschickt?“',
    lines: [
      PR('„Ich melde mich immer ordentlich an. Es ist mir nur noch nie gelungen, mehr als sechs Buchstaben auf einmal zu schicken.“', 'SERVUS'),
      ME('„Auf Kanal 0? Da ist doch schon SPIELER 3.“'),
      PR('„Ja. Ich habe gefragt, ob ich kurz darf. Er hat drei Punkte geschickt. Das habe ich als Ja verstanden.“', 'DANKE!'),
      ME('„Und wer ist das? Wissen Sie das?“'),
      PR('„Nein. Er war aber sehr höflich. Er ist sofort ein Stück zur Seite gerückt.“', 'WARUM?'),
    ],
  },
  {
    id: 'pr.angst',
    label: '„Macht Ihnen dieses Foto keine Angst?“',
    when: zweiteHaelfte,
    lines: [
      PR('„Unruhig macht mich nur, was nicht stimmt. Und das hier stimmt ja.“', 'STIMMT'),
      ME('„Aber es kann doch gar nicht stimmen.“'),
      PR('„Es stimmt sogar besser, als mir lieb ist.“', 'HM...'),
      PR('„Wissen Sie, die meisten Sachen, die nicht sein können, sind schlecht gemacht. Dieses Foto ist sehr gut gemacht. Da bin ich lieber neugierig.“', 'SCHÖN.'),
    ],
  },
];

/** Everybody has a theory. Whoever has collected all six may present them. */
const NAMEN = ['h1.name', 'hz.name', 'cr.name', 'zo.name', 'vt.name', 'gu.name'];
const VORSCHLAEGE: Topic = {
  id: 'pr.vorschlaege',
  label: '„Ich habe mich wegen SDBH-R einmal umgehört.“',
  when: (s) => NAMEN.every((n) => s.flag(`talk.ask.${n}`)),
  lines: [
    ME('„H1 sagt: ‚Sachlich, Diskret, Bedächtig, Höflich. Rund.‘“'),
    PR('„Fast.“', 'RUND.'),
    ME('„HATZZ sagt: ‚Sehr Doller Besuch! Hallo! R!‘“'),
    PR('„Fast.“', 'HALLO!'),
    ME('„Z0TTL-77 sagt: ‚Schild, Das Bald Hinfällt. Rums!‘“'),
    PR('„Fast.“', 'RUMS!'),
    ME('„N3-CR0W sagt: ‚Speichern. Danach Bitte Herunterfahren. Ruhe.‘“'),
    PR('„Fast.“', 'RUHE.'),
    ME('„V-TGM sagt: ‚Still Doing Backward Homework. Really.‘“'),
    PR('„Fast.“', 'REALLY'),
    ME('„Und GUN1-BANDE sagen: ‚Sehr Dezenter Besuch, Herr R.‘ Eins davon muss doch stimmen!“'),
    PR('„Fast.“', 'WITZIG'),
    N('Er schreibt sich trotzdem alle sechs auf. Und zwar auf die Rückseite.'),
  ],
};

function prueferStage(s: GameState): Stage {
  if (vorbei(s))
    return {
      id: 'k4.pr.nachher',
      scenes: [
        [
          N('Zwischen den runden Schildern an der Wand steht noch eins. Es ist rund, weiß und bewegt sich auffällig wenig.'),
          PR('„…“', 'SCHILD'),
          ME('„Ich sehe Sie.“'),
          PR('„Nein.“', 'SCHILD'),
          ME('„Sie haben Schuhe an.“'),
          PR('„…“', 'OHA...'),
          ME('„Ich dachte, Sie sind vorn hinausgegangen!“'),
          PR('„Bin ich auch. Danach bin ich hinten wieder hereingekommen. Es ist so ein schönes Haus.“', 'FREUDE'),
          ME('„Ich verrate nichts.“'),
          PR('„Danke. Ich bleibe nur, bis es aufmacht. Danach bin ich ein ganz normales Schild.“', 'SERVUS'),
        ],
      ],
      repeats: [
        [PR('„…“', 'SCHILD'), ME('„Ich gehe schon.“'), PR('„Danke.“', 'DANKE!')],
        [ME('„Haben Sie den Rückspiegel schon ausprobiert?“'), PR('„Ja. Ich habe mich die ganze Fahrt lang gefragt, wer mir da folgt. Es war meine Klingel.“', 'WITZIG'), N('Das Schild sieht sehr zufrieden aus. Für ein Schild.')],
      ],
    };
  switch (phase(s)) {
    case 'schild':
      return {
        id: 'k4.pr.schild',
        scenes: [
          [
            ME('„Was schreiben Sie da eigentlich die ganze Zeit?“'),
            PR('„‚Kulisse sechs, Rückseite. Neben dem Löwen steht: Nicht traurig sein, du wirst noch schöner.‘“', 'MOMENT'),
            ME('„Und was heißt das für die Prüfung?“'),
            PR('„Dass jemand einen Löwen getröstet hat. Dafür habe ich leider kein Feld. Ich habe es an den Rand geschrieben.“', 'SCHÖN.'),
          ],
          [
            PR('„Lassen Sie sich von mir nicht stören. Ich sehe mich nur um.“', 'KAFFEE'),
            ME('„Da steht KAFFEE.“'),
            PR('„Das ist privat.“', 'NERVÖS'),
            N('Er stellt sich ein bisschen anders hin. Jetzt sieht man, dass aus seiner Tasche eine Thermoskanne guckt.'),
          ],
        ],
        repeats: [[PR('„Es gibt immer noch ein Hinten.“', 'HINTEN')], [PR('„Bisher nichts zu beanstanden. Ich schaue aber gern noch einmal nach.“', 'PASST.')]],
      };
    case 'leiter':
      return {
        id: 'k4.pr.leiter',
        scenes: [
          [
            ME('„Waren Sie nicht eben noch nebenan?“'),
            PR('„Ja.“', 'IMMER'),
            ME('„Und wie sind Sie dann vor mir hier?“'),
            PR('„Ich gehe immer los, wenn Sie sich umdrehen.“', 'WITZIG'),
            N('Du drehst dich um. Du drehst dich ganz schnell wieder zurück. Er steht noch da. Er sieht aber aus, als wäre es knapp gewesen.'),
          ],
          [
            ME('„Haben Sie überhaupt schon mal etwas beanstandet?“'),
            PR('„Einmal. Eine Kekspackung. Vorn stand: ‚Hier öffnen.‘ Es ging hinten viel besser.“', 'HINTEN'),
            ME('„Und was ist aus der Beschwerde geworden?“'),
            PR('„Man hat mir eine zweite Packung geschickt. Die habe ich dann von beiden Seiten geprüft.“', 'FREUDE'),
          ],
        ],
        repeats: [[PR('„Eine Leiter und eine Wand. Danach fehlen uns nur noch die Leute.“', 'GENAU.')], [PR('„Ich war hier übrigens auch schon, bevor Sie hereingekommen sind.“', 'IMMER')]],
      };
    case 'buehne':
      return {
        id: 'k4.pr.buehne',
        scenes: [
          [
            // Once the camera's place is found he sits up there himself, and says so.
            s.flag('k4.kreuz')
              ? PR('„Hier oben auf dem Turm soll ich gesessen haben. Es ist erstaunlich bequem.“', 'MOMENT')
              : PR('„Dort oben auf dem Turm soll ich gesessen haben. Ich habe es vorhin ausprobiert. Es ist erstaunlich bequem.“', 'MOMENT'),
            ME('„Und? Kommt die Erinnerung?“'),
            PR('„Nein. Aber in dem Brett ist eine Kuhle. Als hätte dort schon jemand lange gewartet.“', 'WARUM?'),
            ME('„Vielleicht ist die Kuhle auch nur zu früh.“'),
            N('Du weißt selbst nicht, warum du das gesagt hast. SDBH-R schreibt es auf.'),
          ],
          [
            ME('„Sind Sie aufgeregt?“'),
            PR('„Nein.“', 'NERVÖS'),
            ME('„Da steht aber …“'),
            PR('„Ich weiß, was da steht.“', 'NERVÖS'),
          ],
        ],
        repeats: [[PR('„Bitte jeder genau so wie auf dem Foto. Lächeln ist nicht vorgeschrieben. Es ist aber drauf.“', 'FOTO')]],
      };
    default:
      return {
        id: 'k4.pr.rot',
        scenes: [
          [
            PR('„Beim Entwickeln kann man nichts beschleunigen. Man sitzt da und wartet, bis man sieht, was man gemacht hat.“', 'RUHE.'),
            ME('„Und wenn es nichts geworden ist?“'),
            PR('„Dann hat man es wenigstens in Ruhe erfahren.“', 'WITZIG'),
          ],
        ],
        repeats: [[PR('„Suchen Sie das kleine Foto. Es hängt auf jedem irgendwo an der Wand.“', 'BITTE')]],
      };
  }
}

// ---------------------------------------------------------------------------
// R-3MI
// ---------------------------------------------------------------------------

function remiStage(s: GameState): Stage {
  switch (phase(s)) {
    case 'schild':
      return {
        id: 'k4.rm.schild',
        scenes: [
          [
            RM('„Frag mich NICHT, was da drunter ist! Ich weiß es nicht! Also, ich weiß es! Aber ich sag NICHTS!“', 'nervous'),
            ME('„Ich hab doch gar nicht gefragt.“'),
            RM('„Du hast aber GEGUCKT! Du hast gefragt geguckt!“', 'nervous'),
            N('Er stellt sich noch ein bisschen breiter vor den Haufen. R-3MI ist ungefähr so breit wie ein Besenstiel.'),
          ],
          [
            RM('„Ich versteh das nicht mit dem FOTO. Ich merk mir doch ALLES, was mir peinlich ist! Und auf einer Leiter stehen und zwinkern, das wär mir SEHR peinlich!“', 'nervous'),
            ME('„Vielleicht sieht der da oben dir nur ähnlich.“'),
            RM('„Aber die Antenne ist meine! Guck, die hat genau DEN Knick! Den hat sie seit …“', 'nervous'),
            N('Er fasst sich an die Antenne. Er rechnet.'),
            RM('„… seit VORHIN.“', 'soft'),
          ],
          [
            RM('„Den LÖWEN hab ich gemalt! Ganz allein! Das Vorbild war L-UX, gleich nach dem Aufwachen!“', 'happy'),
            ME('„Weiß L-UX das?“'),
            RM('„Ich hab ihn eingeladen! Und er hat geantwortet: ‚Nein.‘ Das heißt bei ihm: VIELLEICHT!“', 'happy'),
          ],
        ],
        repeats: [[RM('„Ich steh hier nur GANZ zufällig!“', 'nervous')], [RM('„Er schreibt! Siehst du das? Er schreibt schon wieder! Was SCHREIBT er denn?!“', 'nervous')]],
      };
    case 'leiter':
      return s.room === 'buehne'
        ? {
            id: 'k4.rm.leiter2',
            scenes: [
              [
                RM('„Ich übe schon mal STEHEN! Stehen ist viel schwerer, wenn man dabei daran DENKT!“', 'nervous'),
                ME('„Dann denk an etwas anderes.“'),
                RM('„An WAS denn? … Jetzt denk ich ans FALLEN! Danke!“', 'nervous'),
              ],
            ],
            repeats: [[RM('„Eine Stufe geht schon! Zwei gehen auch schon! Drei gehen, wenn ich mich FESTHALTE!“', 'happy')]],
          }
        : {
            id: 'k4.rm.leiter',
            scenes: [
              [
                RM('„In Ordner eins sind vier Fehler. In Ordner zwei sind vierzig. Und dann hab ich gemerkt, dass man die Blätter auch auf der Rückseite beschreiben kann.“', 'soft'),
                ME('„Hinten.“'),
                RM('„Jetzt fängst DU auch noch an!“', 'nervous'),
                PR('„Mich freut es.“', 'HINTEN'),
              ],
              [
                RM('„Weißt du, was komisch ist? Hier war es damals so DUNKEL. Und heute ist es nur ein Raum. Mit einem Fass.“', 'soft'),
                ME('„Und mit einem Eimer.“'),
                RM('„Der Eimer und ich, wir reden nicht MITEINANDER.“', 'nervous'),
              ],
            ],
            repeats: [[RM('„Zwei Schnüre, ein Punkt! Ich würd dir ja helfen, aber ich steh hier noch auf dem TUCH!“', 'nervous')]],
          };
    case 'buehne':
      return {
        id: 'k4.rm.buehne',
        scenes: [
          [
            RM('„Die Lampe hat DREI Stufen! Hell, sehr hell und ENTSCHULDIGUNG!“', 'happy'),
            ME('„Und auf welcher steht sie jetzt?“'),
            RM('„Auf ENTSCHULDIGUNG! Deshalb guck ich auch lieber weg!“', 'nervous'),
          ],
          [
            RM('„Wenn ich jetzt runterfalle, dann ist das für immer auf einem FOTO!“', 'nervous'),
            ME('„Auf dem Foto fällst du aber gar nicht runter.“'),
            RM('„Stimmt! Dann KANN ich ja gar nicht runterfallen! Das ist ja schon BEWIESEN!“', 'happy'),
            N('Er wackelt sofort ein bisschen weniger.'),
          ],
        ],
        repeats: [[RM('„Nicht an die Leiter STOSSEN! Nicht an die Leiter DENKEN! Am besten alle ganz normal ATMEN!“', 'nervous')]],
      };
    case 'rot':
      return {
        id: 'k4.rm.rot',
        scenes: [
          [
            RM('„Ich FLÜSTER schon die ganze Zeit! Merkt man das?“', 'nervous'),
            N('Man merkt es nicht.'),
            ME('„Ja. Ganz deutlich.“'),
            RM('„GUT!“', 'happy'),
          ],
          [
            RM('„Wenn man den Schalter drückt, sind alle Fotos KAPUTT. Deshalb guck ich ihn nicht mal AN.“', 'nervous'),
            ME('„Du guckst ihn gerade an.“'),
            RM('„Damit er weiß, dass ich ihn SEHE!“', 'nervous'),
          ],
        ],
        repeats: [[RM('„Ich zähl mit, wie oft ich auf den Fotos ZWINKER! Bis jetzt: ZWEIMAL! Und beide Male gleich!“', 'nervous')]],
      };
    default:
      return {
        id: 'k4.rm.nachher',
        scenes: [
          [
            RM('„Ich hab einen neuen Ordner angefangen! Nummer fünfzehn! Aber auf dem steht nicht MEINE FEHLER. Auf dem steht: SACHEN, DIE HEUTE GEKLAPPT HABEN!“', 'happy'),
            ME('„Und was steht drin?“'),
            RM('„Erst mal nur eine Seite. Aber von BEIDEN Seiten!“', 'happy'),
          ],
          [
            RM('„Glaubst du, dass da morgen wirklich jemand kommt?“', 'soft'),
            ME('„Ich weiß es nicht.“'),
            RM('„Ich auch nicht. Aber das Licht ist AN.“', 'soft'),
            N('Er sieht zur Glastür. Dann putzt er sie noch einmal. Es ist das dritte Mal seit eben.'),
          ],
          [
            RM('„Auf dem Gruppenfoto bin ich ganz VERSCHWOMMEN! V-TGM hat gesagt, ich bin genau getroffen! Ist das jetzt ein KOMPLIMENT?“', 'nervous'),
            VT('“Yes.”', 'Ja.', 'soft'),
            RM('„Dann häng ich es mir ÜBER MEIN BETT! Ich hab gar kein Bett! Ich häng es trotzdem da hin!“', 'happy'),
          ],
        ],
        repeats: [[RM('„Von innen kann man sehen, ob draußen jemand kommt! Ich guck nur alle paar SEKUNDEN!“', 'happy')]],
      };
  }
}

// ---------------------------------------------------------------------------
// V-TGM
// ---------------------------------------------------------------------------

function vtgmStage(s: GameState): Stage {
  switch (phase(s)) {
    case 'schild':
      return {
        id: 'k4.vt.schild',
        scenes: [
          [
            ME('„Versteckst du dich gar nicht?“'),
            VT('“I am hiding. I am hiding where everybody can see me.”', 'Doch. Ich verstecke mich da, wo mich alle sehen.', 'deadpan'),
            ME('„Und klappt das?“'),
            VT('“You asked. So: no.”', 'Du hast gefragt. Also: nein.', 'amused'),
          ],
          [
            VT('“The back of the garland says NEMMOKLLIW HCILZREH. I looked it up. It is not in the book.”', 'Hinten auf der Girlande steht NEMMOKLLIW HCILZREH. Ich habe nachgeschlagen. Es steht nicht drin.', 'neutral'),
            ME('„In welchem Buch denn?“'),
            VT('“In no book.”', 'In keinem Buch.', 'deadpan'),
            N('V-TGM geht einen Schritt zur Seite und steht jetzt vor etwas, das vermutlich auch kein Buch ist.'),
          ],
        ],
        repeats: [[VT('“The paint is dry. The panic is not.”', 'Die Farbe ist trocken. Die Panik noch nicht.', 'deadpan')]],
      };
    case 'leiter':
      return {
        id: 'k4.vt.leiter',
        scenes: [
          [
            VT('“The wall would like to know something. Is it der Strahl or die Strahl?”', 'Die Wand möchte etwas wissen. Heißt es der Strahl oder die Strahl?', 'neutral'),
            ME('„Der Strahl.“'),
            VT('“The wall says thank you.”', 'Die Wand sagt danke.', 'deadpan'),
            ME('„Gern. Liest die Wand heute noch etwas vor?“'),
            VT('“The wall has not decided.”', 'Das hat die Wand noch nicht entschieden.', 'soft'),
          ],
          [
            VT('“Do you know the word Eichhörnchen?”', 'Kennst du das Wort Eichhörnchen?', 'neutral'),
            ME('„Klar. Warum?“'),
            VT('“No reason. I collect difficult words.”', 'Ohne Grund. Ich sammle schwierige Wörter.', 'deadpan'),
            N('Als du weitergehst, hörst du hinter dir ganz leise: „Eich … hörn … chen.“'),
          ],
        ],
        repeats: [[VT('“Please do not listen to the wall.”', 'Hör bitte nicht auf die Wand.', 'deadpan')]],
      };
    case 'buehne':
      return {
        id: 'k4.vt.buehne',
        scenes: [
          [
            ME('„Bist du aufgeregt?“'),
            VT('“No.”', 'Nein.', 'deadpan'),
            N('Das Mikrofon ist eingeschaltet. Aus allen Lautsprechern hört man, wie jemand schluckt.'),
            VT('“That was the microphone.”', 'Das war das Mikrofon.', 'deadpan'),
          ],
          ...(geprobt(s)
            ? [
                [
                  VT('“I wrote five cards today. You had read every one of them before.”', 'Ich habe heute fünf Karten geschrieben. Du hattest jede davon schon gelesen.', 'neutral'),
                  ME('„Vor Jahren sogar.“'),
                  VT('“Then I am very fast. Or very late.”', 'Dann bin ich sehr schnell. Oder sehr spät.', 'amused'),
                ],
              ]
            : []),
        ],
        repeats: [[VT('“One sentence. In front of people. It is only one sentence.”', 'Ein Satz. Vor Leuten. Es ist nur ein Satz.', 'soft')]],
      };
    case 'rot':
      return {
        id: 'k4.vt.rot',
        scenes: [
          [
            ME('„Das Mikrofon hat vorhin sehr schön gesprochen.“'),
            VT('“It practised.”', 'Es hat geübt.', 'soft'),
            ME('„Nachts? So wie die Wand?“'),
            VT('“They know each other.”', 'Die beiden kennen sich.', 'amused'),
          ],
          [
            VT('“We are turning the lion around. He did not want to.”', 'Wir drehen gerade den Löwen um. Er wollte nicht.', 'deadpan'),
            L('„Er ist SCHWER!“'),
            R('„Er meint: würdevoll.“'),
          ],
        ],
        repeats: [[VT('“Do not tell him what we are doing. He would like it too early.”', 'Verrat ihm nicht, was wir machen. Sonst freut er sich zu früh.', 'amused')]],
      };
    default:
      return {
        id: 'k4.vt.nachher',
        scenes: [
          [
            VT('“I looked up MORGEN. It means two things.”', 'Ich habe MORGEN nachgeschlagen. Es bedeutet zwei Dinge.', 'neutral'),
            ME('„Den Tag danach und den Anfang vom Tag.“'),
            VT('“German has a back side.”', 'Deutsch hat eine Rückseite.', 'amused'),
          ],
          [
            VT('“My notebook is on a plinth. Everybody can read it.”', 'Mein Heft liegt auf einem Podest. Jeder kann es lesen.', 'neutral'),
            ME('„Ist das schlimm?“'),
            VT('“I corrected one word before he came. Then I put the mistake back.”', 'Bevor er kam, habe ich ein Wort verbessert. Dann habe ich den Fehler wieder hineingeschrieben.', 'soft'),
          ],
          [
            ME('„Du hast vorhin gesagt: Lass das Licht an.“'),
            VT('“It saves him getting up three times to check.”', 'Dann muss er nicht dreimal aufstehen und nachsehen.', 'deadpan'),
            ME('„Und das ist der einzige Grund?“'),
            N('V-TGM sieht zur Glastür.'),
            VT('“Somebody left it on for us once.”', 'Für uns hat es auch mal jemand angelassen.', 'soft'),
          ],
        ],
        repeats: [[VT('“Good night. That is not a hint.”', 'Gute Nacht. Das ist kein Hinweis.', 'amused')]],
      };
  }
}

// ---------------------------------------------------------------------------
// GUN1-BANDE
// ---------------------------------------------------------------------------

function gunStage(s: GameState): Stage {
  switch (phase(s)) {
    case 'schild':
      return {
        id: 'k4.gu.schild',
        scenes: [
          [
            L('„STOPP! Hier ist NICHTS!“'),
            R('„Guten Tag.“'),
            L('„Und es ist auch nicht für DICH!“'),
            R('„Links.“'),
            L('„Was denn? Ich hab doch gar nichts GESAGT!“'),
          ],
          [
            ME('„Darf ich raten, was da drin ist?“'),
            R('„Nein.“'),
            L('„Rat mal!“'),
            ME('„… Fische?“'),
            N('Die beiden sehen sich lange an.'),
            L('„Rechts! Das schreiben wir auf! Für NÄCHSTES MAL!“'),
          ],
        ],
        repeats: [[R('„Wir bewachen hier nichts. Aber das sehr gründlich.“')], [L('„Weitergehen! Hier gibt’s nix zu SEHEN! Noch nicht!“')]],
      };
    case 'leiter':
      return {
        id: 'k4.gu.leiter',
        scenes: [
          [
            L('„Hast du zufällig SCHNUR?“'),
            ME('„Wofür denn?“'),
            L('„Für eine SCHLEI–“'),
            R('„Für eine Schleuse. Er meint: Schleuse.“'),
            L('„Genau! Für eine SCHLEUSE! Eine WEISSE!“'),
          ],
          [
            L('„Weißt du, wie viel KLEBEBAND man für NICHTS braucht?“'),
            R('„Links meint das ganz allgemein.“'),
            L('„VIER ROLLEN!“'),
            R('„Eine davon klebt noch an mir. Wir haben sie bis jetzt nicht wiedergefunden.“'),
          ],
        ],
        repeats: [[L('„Wir haben zu TUN! Geheim! Also, nicht geheim! GAR NICHTS haben wir zu tun!“'), R('„Es dauert auch nicht mehr lange.“')]],
      };
    case 'buehne':
      return {
        id: 'k4.gu.buehne',
        scenes: [
          [
            L('„Ich bin das LICHT!“'),
            R('„Wir sind beide das Licht.“'),
            L('„Ich bin AN und du bist AUS!“'),
            R('„Das nennt man Arbeitsteilung.“'),
          ],
          [
            L('„Der Teststrahl ist nur ROT, weil vor der Lampe ein BONBONPAPIER klebt! Von UNSEREM Bonbon!“'),
            R('„Das Bonbon haben wir geteilt. Das Papier haben wir gespendet.“'),
            ME('„Und ohne das Papier?“'),
            R('„Dann wäre es ein weißer Teststrahl. So einer stand damals nirgends auf der Seite. Bei einer Prüfung fällt das sofort auf.“'),
          ],
        ],
        repeats: [[L('„Darf ich die anderen Bonbons auch ESSEN?“'), R('„Erst nach der Prüfung. Bis dahin sind sie Ersatzteile.“')]],
      };
    case 'rot':
      return {
        id: 'k4.gu.rot',
        scenes: [
          [
            L('„Wir machen noch ein GESCHENK! Für IHN! Weil auf seinem Gesicht SCHADE stand!“'),
            R('„Er hätte das nie laut gesagt. Deshalb haben wir es auch niemandem laut gesagt.“'),
            L('„JETZT SCHON!“'),
            R('„Ja. Jetzt schon.“'),
          ],
          [
            L('„Wir drehen ALLES um!“'),
            R('„Nicht alles.“'),
            L('„Ich hab den TEPPICH umgedreht!“'),
            R('„Den haben wir wieder zurückgedreht.“'),
          ],
        ],
        repeats: [[L('„Nicht GUCKEN! Doch, guck! Nein, erst NACHHER!“')]],
      };
    default:
      return {
        id: 'k4.gu.nachher',
        scenes: [
          [
            L('„Weißt du, was das SCHÖNSTE am Schenken ist?“'),
            ME('„Wenn sich jemand freut?“'),
            L('„Das EINPACKEN! Und DANN, wenn sich jemand freut!“'),
            R('„Und danach das Aufräumen. Das mache meistens ich.“'),
          ],
          [
            L('„Wir haben ausgerechnet, wie oft wir heute UMARMT worden sind!“'),
            ME('„Und? Wie oft?“'),
            R('„Einmal.“'),
            L('„Aber den GANZEN TAG lang!“'),
          ],
        ],
        repeats: [[R('„Der Karton wollte übrigens nicht weggeräumt werden. Er steht jetzt auf einem Podest. Er wächst daran.“')], [L('„Die ERSATZTEILE waren LECKER!“'), R('„Wir haben nach der Prüfung genau eins übrig gelassen. Für das Protokoll.“')]],
      };
  }
}

// ---------------------------------------------------------------------------
// Z0TTL-77
// ---------------------------------------------------------------------------

function zottlStage(s: GameState): Stage {
  switch (phase(s)) {
    case 'schild':
      return schilderDone(s)
        ? {
            id: 'k4.zo.trocken',
            scenes: [
              [
                ZO('„Alle sagen immer: langweilig, wie Farbe beim Trocknen zugucken. Aber da passiert total viel! Nur halt langsam!“', 'grin'),
                ME('„Und was passiert gerade?“'),
                ZO('„Der Tropfen überlegt noch, wo er hinwill.“', 'soft'),
                N('Ihr seht dem Tropfen eine Weile zu. Er entscheidet sich für unten.'),
              ],
            ],
            repeats: [[ZO('„Noch nicht anfassen! Ich sag Bescheid! Ich bring’s dann rüber!“', 'grin')]],
          }
        : {
            id: 'k4.zo.schild',
            scenes: [
              [
                ZO('„Guck, da: VORSICH! Das T ist eine Zeile tiefer gerutscht! Man muss nur weiterlesen, dann hat man’s! Eigentlich ist das ein Schild zum Mitmachen!“', 'grin'),
                ME('„Und das da? OHA?“'),
                ZO('„Das hat keiner bestellt. Da war einfach ein Oha-Tag.“', 'soft'),
              ],
              [
                ME('„Welches magst du am liebsten?“'),
                ZO('„Das kleine da. HM.“', 'soft'),
                ZO('„Das ist das einzige, bei dem ich mir ganz sicher war.“', 'grin'),
              ],
            ],
            repeats: [[ZO('„Nur umdrehen, was die Regel kaputt machen könnte! Hat er gesagt! Ich hätt einfach alle umgedreht!“', 'grin')]],
          };
    case 'leiter':
      return {
        id: 'k4.zo.leiter',
        scenes: [
          [
            ZO('„Der Nagel lässt mir keine Ruhe. Ich hab ihn mir mal genau angeguckt. Der ist ganz neu! Da ist noch kein bisschen Rost dran!“', 'sorry'),
            ME('„Dann hat ihn vielleicht jemand erst gestern eingeschlagen.“'),
            ZO('„Aber die Wand gibt’s doch erst seit HEUTE!“', 'sorry'),
            N('Ihr schaut beide den Nagel an. Der Nagel sagt nichts dazu.'),
          ],
          [
            ZO('„Ich hab ‚Bitte nicht anlehnen‘ gemalt! Für die Wand hier! Damit sie nicht umfällt!“', 'grin'),
            ME('„Und wo ist das Schild?“'),
            ZO('„Da drüben! Es lehnt an der Wand.“', 'grin'),
          ],
        ],
        repeats: wandDone(s) ? [[ZO('„Ich hab’s jetzt sechsmal gelesen. ‚Noch eine Runde mit dir?‘ Da steht nicht mal ein Fehler drin!“', 'soft')]] : [[ZO('„Ich halt die Bretter, und du sagst, welche! Oder andersrum! Nee, so rum ist besser!“', 'grin')]],
      };
    case 'buehne':
      return {
        id: 'k4.zo.buehne',
        scenes: [
          [
            ZO('„Ich bin für die Ruhe zuständig! Wenn’s laut wird, klopf ich an das Schild!“', 'grin'),
            ME('„Macht das nicht selber Krach?“'),
            ZO('„Klar! Deshalb klopf ich auch erst, wenn’s richtig laut ist! Dann merkt’s keiner!“', 'grin'),
          ],
          [
            ZO('„Die neue Kappe sitzt so gut, dass ich sie nicht mehr abkriege!“', 'sorry'),
            ME('„Oh. Und jetzt?“'),
            ZO('„Jetzt hab ich einen sehr schönen Stock!“', 'grin'),
          ],
        ],
        repeats: [[ZO('„Psst!“', 'soft'), N('Es war gar nicht laut. Z0TTL-77 wollte es nur einmal ausprobieren.')]],
      };
    case 'rot':
      return {
        id: 'k4.zo.rot',
        scenes: [
          [
            ZO('„An jede Kulisse kommt ein kleines Schild: ‚Selbst gemacht‘! Das ist das erste, bei dem ich mich gar nicht verschreiben kann!“', 'grin'),
            ZO('„… Selbst schreibt man mit B, oder?“', 'sorry'),
            ME('„Mit B.“'),
            ZO('„Puh!“', 'grin'),
          ],
          [
            ZO('„N3-CR0W hat mich gefragt, was ich nachher anziehe.“', 'soft'),
            ME('„Und was hast du gesagt?“'),
            ZO('„Meine neue Kappe! Und dann hat er ganz ernst genickt! Und dann sind wir beide weggegangen, in verschiedene Richtungen!“', 'grin'),
          ],
        ],
        repeats: [[ZO('„Säule fertig, Palme fertig, Löwe beleidigt! Läuft!“', 'grin')]],
      };
    default:
      return {
        id: 'k4.zo.nachher',
        scenes: [
          [
            ZO('„In meinem Lager steht übrigens ein neues Schild. Rund und weiß. Ich weiß gar nicht mehr, wann ich das gemalt hab!“', 'sorry'),
            ME('„Und was steht drauf?“'),
            ZO('„Immer was anderes! Ich muss echt müde gewesen sein!“', 'grin'),
          ],
          [
            ZO('„Der Fisch auf dem Türschild ist nur hinten! Damit der, der geht, auch was davon hat!“', 'grin'),
            ME('„Und wenn einer gar nicht mehr gehen will?“'),
            ZO('„Dann dreh ich’s um.“', 'soft'),
          ],
        ],
        repeats: [[ZO('„LINGS steht auf einem Podest! Mit Beleuchtung! LINGS! Das glaubt mir keiner!“', 'grin')]],
      };
  }
}

// ---------------------------------------------------------------------------
// H1
// ---------------------------------------------------------------------------

function h1Stage(s: GameState): Stage {
  switch (phase(s)) {
    case 'schild':
      return {
        id: 'k4.h1.schild',
        scenes: [
          [
            H1('„Wir haben uns hinter einer Wand versteckt, vor jemandem, der schon dahinter stand. Ich überlege noch, an welcher Stelle das schiefgegangen ist.“', 'skeptisch'),
            ME('„Und?“'),
            H1('„Ich glaube, beim Losrennen.“', 'skeptisch'),
          ],
          [
            H1('„Weißt du, was mir an ihm gefällt? Er klopft, bevor er hinter etwas schaut.“', 'froh'),
            ME('„Das ist mir gar nicht aufgefallen.“'),
            H1('„Er klopft sehr leise. Ich glaube, er möchte niemanden damit stören.“', 'froh'),
          ],
        ],
        repeats: stockDone(s) ? [[H1('„Unsere Tür hat keine Griffe mehr. Sie steht einfach da und ist offen. Ich sehe alle paar Minuten nach.“', 'froh')]] : [[H1('„Der Zollstock hat zehn Glieder. Ich möchte nicht darüber reden, wie wir das herausgefunden haben.“', 'traurig')]],
      };
    case 'leiter':
      return {
        id: 'k4.h1.leiter',
        scenes: [
          [
            H1('„Du hast damals also hier davorgesessen und gerätselt?“'),
            ME('„Stundenlang.“'),
            H1('„Ganz allein?“'),
            ME('„Damals schon.“'),
            H1('„Dann gefällt es mir heute besser.“', 'froh'),
          ],
          [
            H1('„Von vorn sieht man überhaupt nicht, wie es gemacht ist. Ich habe gründlich geschaut. Zweimal.“', 'skeptisch'),
            ME('„Und von hinten?“'),
            H1('„Hinten stecken drei Nägel, wo einer gereicht hätte. Da wollte jemand ganz sicher sein, dass vorn niemandem etwas auf den Kopf fällt.“', 'froh'),
          ],
        ],
        repeats: [[H1('„Wir warten hier. Als Besucher ist man ja darauf angewiesen, dass die anderen fertig werden.“')]],
      };
    case 'buehne':
      return {
        id: 'k4.h1.buehne',
        scenes: [
          [
            H1('„Wir üben gerade Besucher. HATZZ sagt ‚Oh!‘, und ich sage ‚Aha.‘ Danach tauschen wir.“', 'froh'),
            HZ('„AHA!“', 'froh'),
            H1('„Du bist noch bei ‚Oh‘.“', 'skeptisch'),
            HZ('„OHA!“', 'froh'),
          ],
          [
            H1('„Eine Sache beschäftigt mich. Auf dem Foto sind unsere Griffe schon gelb. Haben wir uns gestern Nacht überhaupt selbst für Gelb entschieden?“', 'skeptisch'),
            ME('„Weißt du noch, wie es dazu kam?“'),
            H1('„HATZZ wollte Gelb. Weil Gelb so schön klingt.“'),
            ME('„Dann war es HATZZ. Und nicht das Foto.“'),
            H1('„Ja. So etwas denkt sich kein Foto aus. Das beruhigt mich sehr.“', 'froh'),
          ],
        ],
        repeats: [[H1('„Wir sitzen erste Reihe Mitte. Es gibt auch nur eine Reihe. Und HATZZ sitzt nicht.“', 'froh')]],
      };
    case 'rot':
      return {
        id: 'k4.h1.rot',
        scenes: [
          [
            H1('„Bei rotem Licht sehen wir beide gleich aus. HATZZ hat mich eben gefragt, ob ich HATZZ bin.“', 'erstaunt'),
            ME('„Und was hast du gesagt?“'),
            H1('„Dass ich kurz nachsehen muss.“', 'froh'),
          ],
          [
            H1('„Man muss hier nur warten, dann kommt das Bild von allein. Ich glaube, das ist der erste Raum, in dem HATZZ freiwillig wartet.“', 'froh'),
            HZ('„Wie lange NOCH?“', 'skeptisch'),
            H1('„Acht Sekunden lang war es so.“'),
          ],
        ],
        repeats: [[H1('„Auf jedem Foto hängt ein kleines. Ich schaue immer zuerst, ob es gerade hängt.“', 'skeptisch')]],
      };
    default:
      return {
        id: 'k4.h1.nachher',
        scenes: [
          [
            H1('„Unsere Tür steht immer noch offen. Ich habe viermal nachgesehen. Beim vierten Mal bin ich einfach hindurchgegangen.“', 'froh'),
            ME('„Und wie war es?“'),
            H1('„Wie Hereinkommen. Auf beiden Seiten.“', 'froh'),
          ],
          [
            H1('„Ich habe heute ein Bonbonpapier vor eine Taschenlampe geklebt. Eine Viertelstunde später war es ein Teststrahl, und ich habe es geglaubt.“', 'erstaunt'),
            ME('„Obwohl du wusstest, wie es gemacht ist.“'),
            H1('„Beides stimmt. Ich hatte immer gedacht, man muss sich da entscheiden.“', 'froh'),
          ],
        ],
        repeats: [[H1('„Wir bleiben noch ein bisschen. Eine Tür, die offen ist, braucht am Anfang Gesellschaft.“', 'froh')]],
      };
  }
}

// ---------------------------------------------------------------------------
// HATZZ
// ---------------------------------------------------------------------------

function hatzzStage(s: GameState): Stage {
  switch (phase(s)) {
    case 'schild':
      return {
        id: 'k4.hz.schild',
        scenes: [
          [
            HZ('„Weißt du, was das BESTE am Verstecken ist? Wenn man GEFUNDEN wird!“', 'froh'),
            ME('„Du hast doch gerufen: ‚Ich bin nicht da!‘“'),
            HZ('„JA! Damit er weiß, wo er NICHT gucken muss! Und dann hat er TROTZDEM geguckt! Er ist SO GUT!“', 'froh'),
          ],
          [
            HZ('„Er hat gar kein AUGE! Und er sieht trotzdem ALLES! Ich hab eins, und ich seh immer nur das, was gerade BLINKT!“', 'erstaunt'),
            ME('„Vielleicht muss er sich deshalb mehr Mühe geben.“'),
            HZ('„Ich mach das Auge jetzt auch mal ZU! … Ich seh NICHTS! Wie MACHT er das?!“', 'erstaunt'),
          ],
        ],
        repeats: [[HZ('„Hinter dir! … Nein, da ist doch keiner. Aber es HÄTTE sein können!“', 'froh')]],
      };
    case 'leiter':
      return {
        id: 'k4.hz.leiter',
        scenes: [
          [
            HZ('„Ich bin durch den KNOPF geschwebt! Der heißt ‚Strahl senden‘! Jetzt bin ich GESENDET!“', 'froh'),
            ME('„Und wohin?“'),
            HZ('„HIERHIN!“', 'froh'),
          ],
          [
            HZ('„Wenn das hier von vorn alles aussieht wie ein BILDSCHIRM, sind wir dann jetzt IN einem Bildschirm?“', 'erstaunt'),
            N('H1 macht das Auge zu.'),
            H1('„HATZZ. Nicht heute.“'),
            HZ('„Und wer guckt dann gerade ZU?“', 'erstaunt'),
            N('Ihr schaut alle drei einen Moment lang in dieselbe Richtung. Dann schaut ihr alle drei wieder weg.'),
          ],
        ],
        repeats: [[HZ('„Ich hab dreimal auf ‚Zurücksetzen‘ gedrückt! Ich bin IMMER NOCH DA!“', 'froh')]],
      };
    case 'buehne':
      return {
        id: 'k4.hz.buehne',
        scenes: [
          [
            HZ('„Ich darf erst KLINGELN, wenn es vorbei ist! Das ist die schwerste Rolle von ALLEN!“', 'traurig'),
            ME('„Schaffst du das?“'),
            HZ('„JA! … Nein! … Wie lange dauert es denn?“', 'skeptisch'),
            H1('„Ich halte die Klingel so lange fest.“', 'froh'),
          ],
          [
            HZ('„Ich stell mich ganz nach VORN! Dann seh ich mehr!“', 'froh'),
            H1('„Und ich sehe dann nur noch dich.“', 'skeptisch'),
            HZ('„Das ist doch AUCH schön!“', 'froh'),
            N('H1 widerspricht nicht.'),
          ],
        ],
        repeats: [[HZ('„OH! … AHA! … OH! Ich kann BEIDES!“', 'froh')]],
      };
    case 'rot':
      return {
        id: 'k4.hz.rot',
        scenes: [
          [
            HZ('„ICH FLÜSTER!“', 'froh'),
            ME('„Ja. Man hört es bis in den Rückgang.“'),
            HZ('„SO LEISE BIN ICH!“', 'froh'),
          ],
          [
            HZ('„Wenn das neue Foto das alte ist, bin ich dann morgen auch von GESTERN?“', 'erstaunt'),
            H1('„Du bist immer von heute, HATZZ.“', 'froh'),
            HZ('„GUT!“', 'froh'),
          ],
        ],
        repeats: [[HZ('„Der FISCH ist immer noch in der Schale! … Nein, das ist mein SPIEGELBILD!“', 'erstaunt')]],
      };
    default:
      return {
        id: 'k4.hz.nachher',
        scenes: [
          [
            HZ('„Die Klingel kommt an unsere TÜR! Dann kann man klingeln, BEVOR man durchgeht!“', 'froh'),
            ME('„Aber sie ist doch immer offen.“'),
            HZ('„Man klingelt ja nicht, damit sie AUFGEHT! Man klingelt, damit sich drinnen einer FREUT!“', 'froh'),
            N('Darüber denkst du noch eine ganze Weile nach.'),
          ],
          [
            HZ('„Wenn morgen einer kommt, sag ich als Erstes HALLO! Und als Zweites AUCH!“', 'froh'),
            ME('„Und als Drittes?“'),
            HZ('„So weit bin ich noch NICHT!“', 'froh'),
          ],
        ],
        repeats: [[HZ('„WIR SIND OFFEN! WIR SIND OFFEN! H1, sag du auch mal!“', 'froh'), H1('„Wir sind offen.“', 'froh')]],
      };
  }
}

// ---------------------------------------------------------------------------
// N3-CR0W
// ---------------------------------------------------------------------------

function crowStage4(s: GameState): Stage {
  switch (phase(s)) {
    case 'schild':
      return {
        id: 'k4.cr.schild',
        scenes: [
          [
            CR('„Sag bitte nichts. Ich sehe nur nach dem Fernseher.“', 'zu'),
            ME('„Ist er denn kaputt?“'),
            CR('„Nein. Das ist ja das Unangenehme.“', 'trocken'),
          ],
          [
            CR('„Seite achtundachtzig: ‚Was du versteckst, trägst du doppelt.‘“', 'ruhig'),
            ME('„Und? Stimmt es?“'),
            CR('„Ich trage vierundzwanzig Bretter unter dem Mantel. Es stimmt sehr genau.“', 'trocken'),
          ],
        ],
        repeats: [[CR('„Ich komme gleich nach. Ich überlege nur noch, womit.“', 'zu')]],
      };
    case 'leiter':
      return wandDone(s)
        ? {
            id: 'k4.cr.wand',
            scenes: [
              [
                CR('„Es hängt.“', 'staunen'),
                ME('„Ja.“'),
                CR('„Ich sehe alle paar Minuten nach. Es hängt immer noch.“', 'freude'),
              ],
            ],
            repeats: [[CR('„Vorn steht KAMMER 04. Hinten steht eine Frage. Beides ist dieselbe Wand. Das gefällt mir an ihr.“', 'ruhig')]],
          }
        : {
            id: 'k4.cr.leiter',
            scenes: [
              [
                CR('„Du hast noch nicht angefangen. Das ist in Ordnung. Ich habe elf Jahre lang nicht angefangen.“', 'trocken'),
                ME('„Und wie fängt man an?“'),
                CR('„Mit einem Brett. Danach hat man schon eins.“', 'ruhig'),
              ],
              [
                ME('„Warum hast du die Rückseiten damals überhaupt bemalt?“'),
                CR('„Weil sie sonst leer gewesen wären.“', 'ruhig'),
                CR('„Und weil man auf einer Rückseite auch mal etwas fragen darf, was man vorn nicht sagt.“', 'ernst'),
              ],
            ],
            repeats: [[CR('„Gleiche Buchstaben dürfen tauschen. Vorn merkt es niemand. Hinten merkt man alles.“', 'ruhig')]],
          };
    case 'buehne':
      return {
        id: 'k4.cr.buehne',
        scenes: [
          [
            CR('„Ich habe hier vier Kurbeln. Jede dreht einen Spiegel. Welche Kurbel zu welchem Spiegel gehört, steht nirgends.“', 'trocken'),
            ME('„Und woher weißt du es dann?“'),
            CR('„Ich drehe an einer und warte ab, wer sich vorn beschwert.“', 'ernst'),
          ],
          [
            CR('„Bei mir im Archiv gibt es 4.112 Spiele. In keinem einzigen stand ich je auf einer Bühne.“', 'ruhig'),
            ME('„Hast du Lampenfieber?“'),
            CR('„Die Lampe hat Fieber. Ich habe Kurbeln.“', 'trocken'),
          ],
        ],
        repeats: [[CR('„Beim zweiten Mal weiß man, dass man es kann. Beim ersten Mal weiß man nur, dass man es will. Das reicht.“', 'ruhig')]],
      };
    case 'rot':
      return {
        id: 'k4.cr.rot',
        scenes: [
          [
            CR('„Ich lege nachher eine Karteikarte auf ein Podest. Mit der Rückseite nach oben.“', 'ernst'),
            ME('„Was steht denn darauf?“'),
            CR('„Das siehst du dann. Ich übe noch, sie nicht wieder einzustecken.“', 'zu'),
          ],
          [
            ME('„Z0TTL-77 kommt nachher zu dir, oder?“'),
            CR('„Um Mitternacht. Ich habe das zweite Kissen schon dreimal umgedreht. Beide Seiten sind gut.“', 'freude'),
            ME('„Bist du nervös?“'),
            CR('„Ich habe elf Jahre lang gegen den Computer gespielt. Der Computer hat nie Zwieback mitgebracht.“', 'trocken'),
          ],
        ],
        repeats: [[CR('„Der Fernseher zeigt immer noch seinen Namen. Darunter sind drei Punkte. Ich habe sie gegrüßt.“', 'ruhig')]],
      };
    default:
      return {
        id: 'k4.cr.nachher',
        scenes: [
          [
            CR('„Elf Jahre lang stand auf der Karte: ‚Es war niemand da, dem ich es hätte sagen können.‘ Heute Abend haben es acht Leute gelesen.“', 'staunen'),
            ME('„Dann stimmt sie jetzt nicht mehr.“'),
            CR('„Doch. Aber sie braucht einen Nachtrag.“', 'freude'),
          ],
          [
            CR('„Wir fangen gleich an. Z0TTL-77 sucht nur noch die Kappe.“', 'ruhig'),
            ME('„Die steckt doch auf dem Stift.“'),
            CR('„Ich weiß. Das sage ich nach der ersten Runde.“', 'freude'),
          ],
        ],
        repeats: [[CR('„Seite dreihundertsechzig: ‚Der Tag ist vorbei. Er war trotzdem da.‘ Ich musste heute an den Satz denken.“', 'ruhig')]],
      };
  }
}

// ---------------------------------------------------------------------------
// Questions one can ask
// ---------------------------------------------------------------------------

/** What does SDBH-R stand for? Everybody has worked it out, each a little differently. */
const name = (id: string, lines: Line[]): Topic => ({ id, label: '„Was heißt wohl SDBH-R?“', when: getroffen, lines });

const FRAGEN: Record<Wer4, Topic[]> = {
  pruefer: [...PRUEFER_FRAGEN, VORSCHLAEGE],
  r3mi: [
    {
      id: 'rm.auf',
      label: '„Warum ist dir das Aufmachen so wichtig?“',
      when: getroffen,
      lines: [
        RM('„Weil ich weiß, wie sich das anfühlt, wenn man RUFT, und keiner kommt! Wir haben doch damals auch gerufen!“', 'soft'),
        ME('„Und dann bin ich gekommen.“'),
        RM('„Ja! Und jetzt ruft da wieder einer! Und diesmal sind WIR die, zu denen man kommen kann!“', 'happy'),
        RM('„Aber dafür muss die Tür AUF sein! Sonst steht er draußen und liest einen ZETTEL!“', 'nervous'),
      ],
    },
    {
      id: 'rm.angst',
      label: '„Hast du noch Angst vor ihm?“',
      when: (s) => s.flag('k4.leiter'),
      lines: [
        RM('„Am Anfang ganz DOLL! Jetzt nur noch normal!“', 'happy'),
        ME('„Und wie viel ist normal?“'),
        RM('„Bei mir? SEHR VIEL!“', 'happy'),
        RM('„Aber er hat meine Fehler gelesen und danach DANKE gesagt. Das hat noch nie jemand gemacht. Meistens sagen sie: ‚OH.‘“', 'soft'),
      ],
    },
  ],
  vtgm: [
    {
      id: 'vt.deutsch',
      label: '„Kannst du wirklich kein Deutsch?“',
      when: (s) => getroffen(s) && !alleDa(s),
      lines: [
        VT('“Not a word.”', 'Kein Wort.', 'deadpan'),
        ME('„Schade. Ich hätte dich so gern mal ‚Eierschalensollbruchstellenverursacher‘ sagen hören.“'),
        N('V-TGMs Auge wird ganz langsam größer.'),
        VT('“That is not a word.”', 'Das ist kein Wort.', 'neutral'),
        ME('„Doch. Steht im Wörterbuch.“'),
        N('V-TGM sagt nichts mehr. Aber irgendwo hinter V-TGMs Rücken hört man sehr schnell etwas kritzeln.'),
      ],
    },
    name('vt.name', [
      VT('“Still Doing Backward Homework. Really.”', 'Macht immer noch rückwärts Hausaufgaben. Wirklich.', 'amused'),
      ME('„Meinst du, das ist es?“'),
      VT('“No. But I like it.”', 'Nein. Aber es gefällt mir.', 'deadpan'),
    ]),
    {
      id: 'vt.fehler',
      label: '„Warum wolltest du den Satz verbessern?“',
      when: fotografiert,
      lines: [
        VT('“I do not make mistakes in German. I do not speak German.”', 'Ich mache keine Fehler auf Deutsch. Ich spreche kein Deutsch.', 'deadpan'),
        ME('„V-TGM.“'),
        VT('“… I practise so that nobody hears it. And then the first thing everybody hears is the mistake.”', 'Ich übe, damit es keiner hört. Und dann hören alle als Erstes den Fehler.', 'soft'),
        ME('„Und den haben sie sich gemerkt. Jahrelang.“'),
        VT('“Yes. I am still thinking about that.”', 'Ja. Darüber denke ich noch nach.', 'soft'),
      ],
    },
  ],
  gun: [
    {
      id: 'gu.girlande',
      label: '„Wer von euch hatte die Idee mit der Girlande?“',
      when: getroffen,
      lines: [L('„ICH!“'), R('„Ich.“'), L('„Wir BEIDE! Gleichzeitig!“'), R('„Er hat sie zuerst gesagt. Ich hatte sie zuerst gedacht.“'), L('„Ich sag IMMER, was Rechts denkt! Nur LAUTER!“')],
    },
    name('gu.name', [L('„‚SUPER DOLL! BESTER! HURRA! R!‘“'), R('„Wir haben uns auf ‚Sehr Dezenter Besuch, Herr R.‘ geeinigt.“'), L('„Und was heißt das R?“'), R('„Das ist der Nachname.“')]),
  ],
  zottl: [
    {
      id: 'zo.wieviele',
      label: '„Wie viele Schilder hast du schon gemalt?“',
      when: getroffen,
      lines: [
        ZO('„Neunhundertvierzehn! Davon hängen neunhundert!“', 'grin'),
        ME('„Und die anderen vierzehn?“'),
        ZO('„Hängen auch. Aber anders.“', 'soft'),
        ME('„Ich finde, die sind die besten.“'),
        ZO('„Sag das noch mal, wenn ich’s aufschreiben kann!“', 'grin'),
      ],
    },
    name('zo.name', [ZO('„‚Schild, Das Bald Hinfällt. Rums!‘“', 'grin'), ME('„Er ist doch noch gar nicht hingefallen.“'), ZO('„Bald! Steht doch da!“', 'grin')]),
  ],
  h1: [
    name('h1.name', [
      H1('„Ich habe lange darüber nachgedacht. ‚Sachlich, Diskret, Bedächtig, Höflich.‘ Und das R steht für ‚Rund‘.“', 'skeptisch'),
      ME('„Das klingt sehr überzeugend.“'),
      H1('„Ich habe es ihm schon gesagt. Er hat ‚Fast‘ gesagt. Er hat aber auch ‚Fast‘ gesagt, als ich gehustet habe.“', 'skeptisch'),
    ]),
    {
      id: 'h1.foto',
      label: '„Glaubst du, das Foto ist echt?“',
      when: (s) => zweiteHaelfte(s) && !kreuzDone(s),
      lines: [
        H1('„Ich habe nach einem Fehler gesucht. Ich bin gut darin. Ich habe keinen gefunden.“', 'skeptisch'),
        ME('„Und jetzt?“'),
        H1('„Jetzt halte ich es für möglich, dass etwas Unmögliches ordentlich gemacht ist.“', 'erstaunt'),
        HZ('„Ich glaub es SOFORT! Dann muss ich nicht so viel NACHDENKEN!“', 'froh'),
      ],
    },
  ],
  hatzz: [
    name('hz.name', [HZ('„‚SEHR DOLLER BESUCH! HALLO!‘ Und das R hab ich nicht mehr GESCHAFFT!“', 'froh'), ME('„Dann bleibt es einfach ein R?“'), HZ('„JA! R! Das klingt wie ein ganz kleines MOTORRAD! RRRRR!“', 'froh')]),
    {
      id: 'hz.tuer',
      label: '„Warum wolltet ihr eine Tür bauen?“',
      when: getroffen,
      lines: [
        HZ('„Weil wir IMMER nur vor welchen standen! Unser ganzes LEBEN lang! Vor Türen!“', 'froh'),
        H1('„Und jedes Mal war die Frage: Dürfen wir da hinein?“', 'traurig'),
        HZ('„Und bei der hier ist die Frage: WANN KOMMST DU?“', 'froh'),
        N('H1 sieht HATZZ an, als hätte HATZZ gerade etwas aufgeschlossen.'),
      ],
    },
  ],
  crow: [
    {
      id: 'cr.draussen',
      label: '„Wie ist es, wieder draußen zu sein?“',
      when: getroffen,
      lines: [
        CR('„Heller. Und es gibt keine Pausentaste.“', 'ruhig'),
        ME('„Fehlt sie dir?“'),
        CR('„Vorhin, ja. Da haben acht Leute gleichzeitig geredet, und ich hätte gern noch einmal zurückgespult.“', 'trocken'),
        ME('„Und warum?“'),
        CR('„Weil es schön war. Beim ersten Mal ist man immer zu beschäftigt, um das zu merken.“', 'freude'),
      ],
    },
    name('cr.name', [CR('„‚Speichern. Danach Bitte Herunterfahren. Ruhe.‘“', 'trocken'), ME('„Das ist doch das, was auf deinem Automaten in Raum 3 steht.“'), CR('„Gute Sätze passen auf vieles.“', 'ruhig')]),
  ],
};

const STAGES: Record<Wer4, (s: GameState) => Stage> = {
  pruefer: prueferStage,
  r3mi: remiStage,
  vtgm: vtgmStage,
  gun: gunStage,
  zottl: zottlStage,
  h1: h1Stage,
  hatzz: hatzzStage,
  crow: crowStage4,
};

const DA = new Set(['schild', 'leiter', 'buehne', 'rot', 'foyer']);
export const stage4 = (s: GameState, wer: Wer4): Stage => (DA.has(phase(s)) ? STAGES[wer](s) : LEER);
export const topics4 = (s: GameState, wer: Wer4): Topic[] => (DA.has(phase(s)) && !(wer === 'pruefer' && vorbei(s)) ? FRAGEN[wer] : []);
