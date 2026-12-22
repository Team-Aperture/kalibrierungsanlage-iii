/**
 * Everything the cast of Kapitel 3 says when the player simply talks to them. Scenes that
 * belong to an event stay with the event.
 *
 * Voices: N3-CR0W is calm and exact and says funny things without moving a feather. His
 * thoughts about time and patience are written for this game. H1 looks twice, HATZZ is
 * already at the next sentence. Nothing in here gives the solution of a puzzle away.
 */

import type { KeyId } from '../../game/k2/companions';
import type { Stage, Topic } from '../../game/k1/talk';
import { abend, enthuellt, fuenfOffen, gesendet, gruftDone, kontrastDone, metCrow, mikroDone, passwortDone, springDone, verbenDone, vierOffen, vorbei, zwei } from '../../game/k3/story';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { CR, H1, HZ, L, ME, N, R, RM, VT, ZO } from '../k1/lines';
import { HUT_CROW, HUT_H1_ARCHIV, HUT_HATZZ_ARCHIV } from '../k2/hut';
import { eierLines } from './eier';

// ---------------------------------------------------------------------------
// N3-CR0W
// ---------------------------------------------------------------------------

const PAGES: Line[][] = [
  [CR('„Seite neunzig: ‚Ärgere dich nicht über den Regen. Er meint dich nicht.‘“'), ME('„Hier drinnen regnet es doch gar nicht.“'), CR('„Deshalb klappt es heute auch so gut.“', 'trocken')],
  [CR('„Seite siebzehn: ‚Du hast nicht zu wenig Zeit. Du hast nur zu viele offene Spielstände.‘“'), ME('„Steht das wirklich da?“'), CR('„Sinngemäß. Der zweite Satz ist von mir.“', 'trocken')],
  [CR('„Seite zweihundertvier: ‚Tu heute das, was vor dir liegt. Das andere liegt morgen auch noch da.‘“'), H1('„Das klingt nach einem sehr aufgeräumten Menschen.“'), CR('„Es klingt nach einem mit einem sehr vollen Tisch.“', 'trocken')],
  [CR('„Seite dreihundertdrei: ‚Wer verloren hat, weiß mehr als vorher. Wer gewonnen hat, weiß nur, dass er gewonnen hat.‘“'), HZ('„Dann weiß ich SEHR viel!“', 'froh')],
];

export function crowStage(s: GameState): Stage {
  const room = s.room;
  if (vorbei(s))
    return {
      id: 'cr.nachher',
      scenes: [
        [
          CR('„Ich habe übrigens einen zweiten Sessel bestellt. Per Rohrpost. Er passt nicht in die Rohrpost. Ich habe ihn trotzdem bestellt.“', 'freude'),
          ME('„Und wenn er stecken bleibt?“'),
          CR('„Dann steht auf der Tafel links: ‚Sessel anschieben‘.“'),
        ],
        [
          CR('„SPIELER 3 hat noch nichts geschrieben. Die drei Punkte sind aber noch da.“'),
          ME('„Vielleicht weiß da jemand nicht, wie man anfängt.“'),
          CR('„Ja. Das kenne ich. Ich lasse das Gerät einfach an.“', 'ernst'),
        ],
      ],
      repeats: [[CR('„Noch eine Runde?“', 'freude'), ME('„Immer.“')], [CR('„Komm wieder. Du musst auch nicht klopfen. Aber ich würde mich freuen, wenn du es tust.“', 'freude')]],
    };
  if (abend(s) && !gesendet(s))
    return {
      id: 'cr.abend',
      scenes: [[CR('„Gestern habe ich den ganzen Abend allein davorgesessen. Es ist merkwürdig. Es ist dasselbe Blinken, aber es kommt mir heute nicht so laut vor.“', 'ernst'), ME('„Wir sind ja auch mehr.“'), CR('„Ja. Vermutlich wird es dadurch leiser. Man lernt nie aus.“')]],
      repeats: [[CR('„Der Fernseher steht am Fenster. Ich komme mit. Ich möchte diesmal nicht wieder nur mitschreiben.“')]],
    };
  if (room === 'tasche')
    return kontrastDone(s)
      ? {
          id: 'cr.tasche2',
          scenes: [
            [
              CR('„Siehst du das kleine Fenster? Da brennt jetzt wieder Licht. Ich gehe abends manchmal noch mal rein und gucke nach.“'),
              HZ('„Ob er noch da ist?“'),
              CR('„Ob es noch brennt.“', 'freude'),
            ],
          ],
          repeats: [[CR('„Vier Farben, ein Haus, ein Fenster. Man braucht erstaunlich wenig, damit jemand zu Hause ist.“', 'ernst')], ...PAGES.slice(0, 1)],
        }
      : {
          id: 'cr.tasche',
          scenes: [
            [
              CR('„Früher hat man das Gerät schräg gegen das Licht gehalten, um überhaupt etwas zu sehen. Es gab Leute, die sind dafür quer durch den Bus gerutscht.“'),
              ME('„Und dann?“'),
              CR('„Dann kam ein Tunnel. Der Tunnel war der schwerste Gegner von allen.“', 'trocken'),
            ],
            [
              CR('„Auf dem Rad steht KONTRAST. Mehr Kontrast heißt: Du siehst mehr. Es heißt aber auch: Da ist mehr, was dir im Weg steht.“'),
              H1('„Dann ist es manchmal besser, etwas nicht zu sehen?“', 'skeptisch'),
              CR('„In diesem Spiel ja. Sonst muss man da vorsichtig sein.“', 'trocken'),
            ],
          ],
          repeats: [[CR('„Der Wanderer wartet auf dem Sockel. Er wartet sehr geduldig. Er hat aber auch nur vier Farben, um ungeduldig auszusehen.“')]],
        };
  if (room === 'gruft')
    return gruftDone(s)
      ? {
          id: 'cr.gruft2',
          scenes: [
            [
              CR('„Der Schleim war immer mein Liebling. Er hat zwei Herzen, keinen Plan und die beste Laune im ganzen Spiel.“'),
              HZ('„Wie ICH!“', 'froh'),
              N('H1 und N3-CR0W gucken sich an und sagen beide nichts.'),
            ],
          ],
          repeats: [[CR('„Keiner liegt mehr. Ich kann mich an keinen Abend erinnern, an dem hier so viele Leute standen. Auch wenn es nur Pappe ist.“', 'freude')]],
        }
      : {
          id: 'cr.gruft',
          scenes: [
            [
              CR('„Als ich klein war, dachte ich, so eine Gruft sei gruselig.“'),
              N('Draußen rollt der Donner. N3-CR0W hebt kurz die Kreide, als wollte er sich bei jemandem entschuldigen.'),
              CR('„Heute denke ich: Da hat sich jemand sehr viel Mühe mit den Kerzen gegeben.“', 'freude'),
            ],
            [
              ME('„Woher weiß man, vor wem sich ein Monster erschreckt?“'),
              CR('„Das steht unten auf dem Spielplan. Es ist ein Kreis. Jeder hat vor jemandem Angst, und jeder macht jemandem Angst.“'),
              H1('„Das ist bei Türen und Schlüsseln ganz ähnlich.“'),
            ],
          ],
          repeats: [[CR('„Der Spielplan liegt auf dem Steintisch. Du kannst jederzeit von vorn anfangen. Die Monster nehmen es dir nicht übel, die freuen sich über Besuch.“')]],
        };
  if (room === 'spielhalle')
    return springDone(s)
      ? {
          id: 'cr.halle2',
          scenes: [
            [
              CR('„Er sitzt immer noch da. Ich habe zweimal nachgesehen.“', 'staunen'),
              ME('„Vielleicht war er einfach müde.“'),
              CR('„Er läuft seit fast vierzig Jahren. Ich hätte ihn früher mal fragen können.“', 'ernst'),
            ],
          ],
          repeats: [[CR('„Er sitzt an der Flagge und lässt die Beine baumeln. Ich möchte ungern stören.“', 'freude')], ...PAGES.slice(3)],
        }
      : {
          id: 'cr.halle',
          scenes: [
            [
              ME('„Mal ehrlich. N3C, das bist doch du.“'),
              CR('„Es gibt sehr viele Leute, deren Name mit N, 3 und C anfängt.“', 'zu'),
              H1('„Ich kenne genau einen.“', 'skeptisch'),
              CR('„Dann solltest du mehr unter Leute gehen.“', 'trocken'),
              N('Er hört selbst, wie das klingt.'),
              CR('„… Das nehme ich zurück.“', 'staunen'),
            ],
            [
              CR('„Man kann Springinsfeld nicht lenken. Man kann ihm nur ein Trampolin hinstellen und hoffen. Ich finde, das ist als Beschreibung vom Leben gar nicht so schlecht.“'),
              ME('„Steht das auch in deinem Buch?“'),
              CR('„Nein, da stehen keine Trampoline drin. Das ist die größte Schwäche von dem Buch.“', 'trocken'),
            ],
          ],
          repeats: [[CR('„Drück ruhig auf START, auch wenn du nicht sicher bist. Er fällt nur aus dem Bild. Er kommt auf der anderen Seite wieder rein und ist kein bisschen böse.“')]],
        };
  if (room === 'kulisse')
    return verbenDone(s)
      ? {
          id: 'cr.kulisse2',
          scenes: [
            [
              CR('„Ich habe das Fragezeichen in der Akte stehen lassen. Ich habe nur das Wort ‚Mangel‘ davor gestrichen.“', 'freude'),
              H1('„Und was steht jetzt davor?“'),
              CR('„Nichts. Es steht da jetzt ganz allein. Es sieht sehr zufrieden aus.“'),
            ],
          ],
          repeats: [[CR('„Hörst du den Wind? Das ist ein Ventilator hinter der Leinwand. Ich weiß das. Und trotzdem halte ich jedes Mal meine Kapuze fest.“', 'freude')]],
        }
      : {
          id: 'cr.kulisse',
          scenes: [
            [
              CR('„Das Schöne an dieser Sorte Spiel ist: Man kann nichts falsch machen. Man kann nur sehr lange nichts richtig machen.“', 'trocken'),
              ME('„Und das hat Leuten gefallen?“'),
              CR('„Man saß zu dritt davor und hat geraten. Einer wusste immer etwas. Meistens das Falsche, aber mit sehr viel Überzeugung.“', 'freude'),
            ],
            [
              HZ('„REDE MIT FASS! Hast du schon REDE MIT FASS probiert?“', 'froh'),
              CR('„Das Fass ist ein guter Zuhörer. Empfehlen kann ich auch die Kommode.“', 'trocken'),
              H1('„Ich bin nicht sicher, dass das für die Sicherung gut ist.“'),
              CR('„Unsinn kostet nichts. Nur wenn wirklich etwas passiert, ist das Verb danach weg.“'),
            ],
          ],
          repeats: [[CR('„Das Regiepult steht vor der Bühne. Neun Verben, und jedes hält noch genau einmal. Ich habe schon Tage erlebt, an denen ich weniger hatte.“')]],
        };
  if (room === 'mikro')
    return mikroDone(s)
      ? { id: 'cr.mikro2', scenes: [[CR('„Ruhig, nicht? Man merkt erst, wie laut etwas war, wenn es aufhört.“'), L('„WAS?“'), R('„Er sagt, es ist jetzt ruhig.“'), L('„ACH SO!“')]], repeats: [[CR('„Ich gehe gleich zurück in die Halle. Da steht noch etwas, das ich seit Jahren abstaube.“', 'ernst')]] }
      : {
          id: 'cr.mikro',
          scenes: [
            [
              CR('„Ich bin ehrlich: Das hier ist nicht meine Generation. Ich lese ja sogar die Anleitung, bevor ich das Radio anmache.“'),
              HZ('„Es gibt eine ANLEITUNG?“', 'erstaunt'),
              CR('„Für das Radio schon. Hierfür nicht. Hier gibt es nur Ausrufezeichen.“', 'trocken'),
            ],
            [
              CR('„Der Trick ist: Alle tun so, als hätte man keine Zeit. Man hat aber welche. Die Zündschnur ist seit dem Stromausfall nur noch Dekoration.“'),
              H1('„Dann kann man also in Ruhe die Hausregeln lesen?“'),
              CR('„Man kann sie sogar zweimal lesen. Das wäre dann allerdings ein neuer Rekord für diesen Raum.“', 'trocken'),
            ],
          ],
          repeats: [[CR('„Du musst nur auf den großen Knopf. Mit beiden Füßen, wenn du magst. Es ist der einzige Raum, in dem ich das erlaube.“')]],
        };
  // In the hall.
  if (passwortDone(s)) return { id: 'cr.sitzt', scenes: [[CR('„Ich stehe hier und halte einen Knüppel fest. Ich mache das sehr ruhig. Ich hoffe, man sieht nicht, wie ruhig.“', 'staunen'), ME('„Man sieht es ein bisschen.“'), CR('„Das ist in Ordnung.“', 'freude')]], repeats: [[CR('„Du links, ich rechts. Ich bin so weit.“', 'freude')]] };
  if (enthuellt(s))
    return {
      id: 'cr.heft',
      scenes: [
        [
          CR('„Ich habe das Heft damals auf dem Bauch liegend vollgeschrieben. Nachts, mit Taschenlampe. Man sieht es an der Schrift.“'),
          ME('„Weil sie so wackelt?“'),
          CR('„Weil sie bergauf geht.“', 'freude'),
        ],
      ],
      repeats: [[CR('„Raum, Herzen, Federn. Das musste alles in ein paar Buchstaben passen. Wer immer sich das ausgedacht hat, hatte eine Regel dafür. Und eine Regel findet man wieder.“')]],
    };
  if (mikroDone(s)) return { id: 'cr.fuenf', scenes: [[CR('„Du hast alle fünf. Ich habe es klimpern hören, als du reingekommen bist.“', 'ernst'), ME('„Dann können wir jetzt unter das Tuch gucken?“'), CR('„Ja. Man könnte das jetzt.“', 'zu'), N('Er bewegt sich nicht vom Fleck. Es sieht aus, als bräuchte er dafür jemanden, der vorgeht.')]], repeats: [[CR('„Das Tuch hängt da noch. Geh ruhig schon mal hin. Ich komme nach.“', 'zu')]] };
  if (fuenfOffen(s)) return { id: 'cr.hub3', scenes: [[CR('„Raum 5. Nimm dir etwas Ruhe mit hinein, drinnen gibt es keine.“', 'trocken'), H1('„Sollten wir uns anschnallen?“'), CR('„Es würde nichts nützen. Aber es schadet auch nicht.“')]], repeats: [[CR('„Ein Spiel noch. Links hinten, unter der Fünf. Du hörst es ja.“')], ...PAGES] };
  if (vierOffen(s))
    return {
      id: 'cr.hub2',
      scenes: [
        [
          CR('„So viele Leute waren hier zuletzt … Ich müsste nachschlagen. Und ich müsste vorher das Buch suchen, in dem es steht.“', 'staunen'),
          ME('„Ist es dir zu viel?“'),
          N('Er guckt in die Halle. R-3MI sucht zwischen den Regalen nach einem belegten Brot.'),
          CR('„Nein. Es ist nur ungewohnt. Ich habe heute schon dreimal ‚wir‘ gesagt.“', 'freude'),
        ],
      ],
      repeats: [[CR('„Raum 3 und Raum 4. Ich bin da, wo gerade jemand spielt. Das ist eine Berufskrankheit.“')], ...PAGES],
    };
  return {
    id: 'cr.hub1',
    scenes: [
      [
        CR('„Falls du dich fragst, wo du anfangen sollst: Nummer 1 ist leiser. Nummer 2 hat eine Orgel.“'),
        HZ('„ORGEL!“', 'froh'),
        CR('„Ich hatte mir gedacht, dass das die Entscheidung erleichtert.“', 'trocken'),
      ],
      [
        ME('„Wohnst du hier eigentlich ganz allein?“'),
        CR('„Allein würde ich nicht sagen. Ich habe ungefähr viertausend Spiele, dreihundert Bücher und eine Topfpflanze.“'),
        HZ('„Extraleben!“', 'froh'),
        CR('„Ihr habt sie kennengelernt. Das freut mich. Sie bekommt so selten Besuch.“', 'freude'),
      ],
    ],
    repeats: zwei(s) ? [[CR('„Zwei Stück. Komm, zeig mal her.“', 'freude')]] : [[CR('„Raum 1 und Raum 2, gleich da drüben. Ich komme mit, sobald du losgehst.“')], ...PAGES],
  };
}

const CROW_TOPICS: Topic[] = [
  {
    id: 'cr.name',
    label: '„Totenbeschwörer – wie wird man das?“',
    lines: [
      CR('„Man findet ein Spiel, das keiner mehr spielt. Man pustet hinein. Man steckt es ein. Und dann wartet man, ob etwas passiert.“'),
      ME('„Das ist alles?“'),
      CR('„Beim vierhundertsten Mal ist es immer noch schön, wenn das Bild kommt. Ich sage dann jedes Mal ‚Steh auf und wandle‘. Aber leise. Sonst wird es albern.“', 'trocken'),
      HZ('„Und die KUTTE?“'),
      CR('„Die ist gegen den Staub.“', 'trocken'),
      N('Es gibt in der ganzen Halle keinen Staub.'),
    ],
  },
  {
    id: 'cr.buch',
    label: '„Was ist das für ein Buch, das du immer dabeihast?“',
    lines: [
      CR('„‚Gleichmut für jeden Tag‘. Eine Seite pro Tag, dreihundertfünfundsechzig Stück. Und eine Seite für Schaltjahre, auf der steht: ‚Geschenkt.‘“'),
      ME('„Und das liest du jeden Morgen?“'),
      CR('„Seit elf Jahren. Man sollte meinen, dass ich es inzwischen auswendig kann.“'),
      H1('„Und? Kannst du?“'),
      CR('„Auswendig schon. Ich übe jetzt noch, es zu glauben.“', 'ernst'),
      N('Er sagt das ganz ohne Mitleid mit sich. Es ist einfach nur eine Bestandsaufnahme.'),
    ],
  },
  {
    id: 'cr.tafel',
    label: '„Hilft das mit der Tafel wirklich?“',
    when: (s) => s.flag('k3.zwei'),
    lines: [
      CR('„Meistens. Wenn mich etwas ärgert, gehe ich hin und überlege, auf welche Seite es gehört. Bis ich mich entschieden habe, ist der Kaffee durch und der Ärger oft auch.“'),
      ME('„Und wenn es links steht? Bei den Dingen, die du ändern kannst?“'),
      CR('„Dann habe ich leider keine Ausrede mehr.“', 'trocken'),
      ME('„Links stehen aber nur zwei Sachen.“'),
      CR('„‚Blumen gießen‘ und ‚Staub‘. Ja.“', 'zu'),
      N('Er guckt die linke Seite ein bisschen länger an, als man für zwei Zeilen braucht.'),
    ],
  },
  {
    id: 'cr.gamer',
    label: '„Und du spielst wirklich nie?“',
    when: (s) => zwei(s) && !s.flag('k3.tuch'),
    lines: [
      CR('„Ich prüfe. Ich reinige. Ich teste, ob die Knöpfe noch gehen.“', 'zu'),
      ME('„Wie testet man das denn?“'),
      CR('„Man drückt sie.“'),
      ME('„In einer bestimmten Reihenfolge?“'),
      CR('„Gelegentlich.“', 'zu'),
      H1('„Und dabei ist dann zufällig ein Spiel an?“', 'skeptisch'),
      CR('„Sonst weiß man ja nicht, ob der Ton geht.“', 'trocken'),
    ],
  },
  {
    id: 'cr.signal',
    label: '„Hast du Angst vor dem Signal?“',
    when: (s) => kontrastDone(s) || gruftDone(s),
    lines: [
      CR('„Vor dem Blinken? Nein. Ich habe eine Stunde lang nachgesehen, ob ich welche habe. Aber da war nur Neugier. Die sieht im Dunkeln fast genauso aus.“'),
      ME('„Bei mir war es mitten in der Küche. Ich hab die Haferflocken verschüttet.“'),
      CR('„Das ist eine angemessene Reaktion.“', 'trocken'),
      CR('„Was mich stört, ist etwas anderes. Es ist immer dasselbe Muster. Wer immer gleich ruft, der hat entweder sehr viel Geduld …“', 'ernst'),
      ME('„… oder?“'),
      CR('„Oder nur diesen einen Knopf.“', 'ernst'),
    ],
  },
  {
    id: 'cr.nochmal',
    label: '„Wie fühlst du dich jetzt?“',
    when: vorbei,
    lines: [
      CR('„Müde. Und ein bisschen albern. Und mir tut der Daumen weh.“'),
      ME('„Klingt nach einem guten Tag.“'),
      CR('„Ja. So klang das früher immer.“', 'freude'),
      CR('„Ich habe die ganze Zeit gedacht, ich hebe mir das letzte Bild auf. Dabei habe ich nur den Abend aufgehoben, an dem wir es spielen.“', 'ernst'),
      CR('„Das war eine gute Entscheidung. Nur keine besonders durchdachte.“', 'trocken'),
    ],
  },
];

const EIER_TOPIC = (n: number): Topic => ({
  id: n === 7 ? 'cr.eier.alle' : 'cr.eier',
  label: n === 7 ? '„Ich hab alle sieben Eier gefunden!“' : '„Was hat es mit den bemalten Eiern auf sich?“',
  when: (s) => s.k3.eier.length > 0,
  lines: (s) => eierLines(s.k3.eier.length),
});

export const crowTopics = (s: GameState): Topic[] => (abend(s) && !gesendet(s) ? [] : [EIER_TOPIC(s.k3.eier.length), HUT_CROW, ...CROW_TOPICS]);

/** What can be asked in the break, when HATZZ has looked under the cloth. */
export const PAUSE_TOPICS: Topic[] = [
  {
    id: 'cr.pause.wer',
    label: '„Mit wem hast du ihn früher gespielt?“',
    lines: [
      CR('„Mit allen. Es war nie jemand Bestimmtes. Es war einfach immer jemand gerade da.“'),
      CR('„Einer hat sich links hingestellt, der Nächste hat zugeguckt, und nach einer Viertelstunde hat man getauscht. Den Namen hat man meistens erst hinterher gefragt.“', 'freude'),
      CR('„Dann haben sie Flügel C geschlossen. Vorübergehend. Und danach war niemand mehr gerade da.“', 'ernst'),
      HZ('„Das ist aber TRAURIG!“', 'traurig'),
      CR('„Nein. Traurig war es nicht. Es war nur ein bisschen ruhig.“', 'zu'),
    ],
  },
  {
    id: 'cr.pause.allein',
    label: '„Kann man ihn nicht auch allein spielen?“',
    lines: [
      CR('„Ich habe es versucht. Rechte Hand rechter Knüppel, linke Hand linker Knüppel.“'),
      RM('„Und? Ging das?“'),
      CR('„Ich habe mich dabei selbst angerempelt und mich dann bei mir entschuldigt.“', 'trocken'),
      VT('“That is efficient.”', 'Das ist effizient.', 'deadpan'),
      CR('„Es ist vor allem ein Zeichen, dass man mal wieder unter Leute sollte.“', 'staunen'),
    ],
  },
  {
    id: 'cr.pause.tuch',
    label: '„Und warum liegt ein Tuch drauf?“',
    lines: [
      CR('„Damit er nicht einstaubt.“', 'zu'),
      H1('„Hier staubt doch nichts ein. Du putzt jeden Tag.“', 'skeptisch'),
      CR('„Dann damit ich nicht jeden Morgen hinsehe.“', 'ernst'),
      N('Das hat er wohl selbst nicht sagen wollen. Er nimmt schnell einen Schluck aus der Tasse, die er vorhin abgestellt hat. Sie ist leer.'),
    ],
  },
];

// ---------------------------------------------------------------------------
// H1
// ---------------------------------------------------------------------------

function h1Stage3(s: GameState): Stage {
  const room = s.room;
  if (vorbei(s))
    return {
      id: 'h13.nachher',
      scenes: [
        [
          H1('„Zwei Tage, zwei Orte, und beide Male war am Ende eine Tür offen, die vorher zu war. Und nur eine davon haben wir selbst aufgemacht.“'),
          HZ('„Wir werden immer BESSER!“', 'froh'),
          H1('„Ja. Ich glaube, darum geht es bei Wegbegleitung.“', 'froh'),
        ],
      ],
      repeats: [[H1('„Wir haben die Außentür nicht wieder abgeschlossen. Ich habe zweimal geprüft, dass sie offen ist. So herum habe ich das noch nie gemacht.“', 'froh')]],
    };
  if (abend(s)) return { id: 'h13.abend', scenes: [[H1('„Es blinkt genauso wie heute früh. Nur dass man es von hier drinnen gar nicht unheimlich findet. Von hier sieht es eher aus wie jemand, der winkt.“'), HZ('„HALLO!“', 'froh'), H1('„So ähnlich, ja.“', 'froh')]], repeats: [[H1('„Komm, wir gehen zum Fernseher. Ich habe da so einen Gedanken. Er hat mit Klopfen zu tun.“')]] };
  if (room === 'fluegelc')
    return metCrow(s)
      ? { id: 'h13.flur2', scenes: [[H1('„Die Tücher könnte man eigentlich mal abnehmen.“'), HZ('„Und als GESPENSTER benutzen!“', 'froh'), H1('„Oder waschen. Ich wollte ‚waschen‘ sagen.“')]], repeats: [[H1('„Drinnen ist es gemütlicher als hier draußen. Das hätte ich heute früh nicht gedacht.“')]] }
      : { id: 'h13.flur', scenes: [[H1('„Weißt du, was mir auffällt? Es gibt hier Fußspuren im Staub. Aber nur vom Sofa bis zur Tür. Und immer hin und zurück.“', 'skeptisch'), HZ('„Vielleicht wohnt hier ein SOFA!“', 'froh'), H1('„Das wäre meine zweite Vermutung.“')]], repeats: [[H1('„BITTE KLOPFEN. Ich finde, da kann man nichts falsch machen. Man muss es nur tun.“')]] };
  if (room === 'tasche') return { id: 'h13.tasche', scenes: [[H1('„Ich habe mich eben im Bildschirm gespiegelt und mich erst nicht erkannt. Dann habe ich gewartet, wer von uns zuerst etwas umwirft.“'), HZ('„Und?“'), H1('„Du warst es.“'), HZ('„Dann bist du H1!“', 'froh')]], repeats: [[H1('„Vier Farben. Eigentlich sehr übersichtlich. Man müsste nur die Schrauben wiederfinden.“')]] };
  if (room === 'gruft') return { id: 'h13.gruft', scenes: [[H1('„Die Kerzen sind aus Plastik, das Gemäuer ist aus Pappe, und im Sarg liegt eine Decke mit Autos darauf.“'), ME('„Dann ist es ja gar nicht gruselig.“'), H1('„Nein. Aber sag das bitte nicht zu laut. Ich glaube, die Gruft gibt sich große Mühe.“', 'froh'), N('Draußen donnert es. Es klingt geschmeichelt.')]], repeats: [[H1('„Der steinerne Ritter hat einen Papierhut auf. Ich habe beschlossen, dass er das weiß und trägt wie ein Mann von Welt.“')]] };
  if (room === 'spielhalle') return { id: 'h13.halle', scenes: [[H1('„Auf dem Air-Hockey-Tisch schwebt ein Puck. Ich habe eben unter ihm durchgeguckt. Da ist nichts.“', 'erstaunt'), HZ('„Bei UNS ist da auch nichts!“', 'froh'), H1('„… Das stimmt. So habe ich das noch nie gesehen.“')]], repeats: [[H1('„Der Automat hinten links hat ein Vorhängeschloss. Ich sage das ganz ohne Hintergedanken. Es ist nur ein sehr schönes Vorhängeschloss.“')]] };
  if (room === 'kulisse') return { id: 'h13.kulisse', scenes: [[H1('„Der Mond hängt an zwei Fäden und einem Haken. Und am Haken fehlt eine Unterlegscheibe.“', 'skeptisch'), HZ('„Hast du eine dabei?“'), H1('„Ich habe vier dabei. Aber dann müsste ich zugeben, dass ich gern am Mond schrauben würde.“', 'froh')]], repeats: [[H1('„Ein Verb pro Stück, und danach ist es weg. Da überlegt man sich jeden Satz zweimal. Ich mag das Spiel.“', 'froh')]] };
  if (room === 'mikro') return { id: 'h13.mikro', scenes: [[H1('„Ich habe jetzt vier Schilder gelesen, und auf allen vieren war ein Ausrufezeichen.“', 'erstaunt'), HZ('„Ich bin zu HAUSE!“', 'froh'), H1('„Ich warte dann solange im Schuh.“')]], repeats: [[H1('„Lies die Hausregeln von oben nach unten. Wenn etwas schiefgeht, liegt es meistens an der, die man schon auswendig zu können glaubt.“')]] };
  if (enthuellt(s))
    return {
      id: 'h13.heft',
      scenes: [
        [
          H1('„Eine Liste mit alten Einträgen, und hinter jedem steckt dieselbe Regel. Das ist wie eine Mängelliste, nur dass man diesmal das sucht, was stimmt.“', 'froh'),
          ME('„Hast du schon eine Idee?“'),
          H1('„Ich würde mir eine Spalte nach der anderen vornehmen. Und Zeilen suchen, die sich nur an einer Stelle unterscheiden.“'),
        ],
      ],
      repeats: [[H1('„Lass dir Zeit. Der Automat wartet schon so lange, auf eine Viertelstunde kommt es ihm nicht an.“')]],
    };
  if (fuenfOffen(s)) return { id: 'h13.hub3', scenes: [[H1('„Er hat ‚später‘ gesagt. Beim Vorab-Lauf haben wir auch oft ‚später‘ gesagt. Meistens hieß das: Ich trau mich gerade nicht.“', 'traurig'), ME('„Und was hat geholfen?“'), H1('„Dass HATZZ schon drin war.“', 'froh')]], repeats: [[H1('„Raum 5 ist der letzte. Von hier aus klingt es, als würde jemand eine Schublade voller Wecker ausschütten.“')]] };
  if (vierOffen(s)) return { id: 'h13.hub2', scenes: [[H1('„Hast du seine Regale gesehen? Nach Größe sortiert, dann nach Jahr, dann nach Farbe. Und am Ende steht eins quer, weil es sonst traurig wäre. Das hat er extra dazugeschrieben.“', 'froh'), HZ('„Du MAGST ihn!“', 'froh'), H1('„Ich mag das Regal.“')]], repeats: [[H1('„Raum 3 und Raum 4. Ich habe mir gemerkt, wo der Ausgang ist. Bei beiden. Man weiß ja nie.“')]] };
  return {
    id: 'h13.hub1',
    scenes: [
      [
        H1('„Er sagt ‚Archivare spielen nicht‘. Aber der Teppich vor den Automaten ist an genau einer Stelle durchgetreten.“', 'skeptisch'),
        HZ('„Vielleicht tanzt er da!“'),
        H1('„Auch das wäre eine Information.“', 'froh'),
      ],
      [
        H1('„Fragen, ob jemand mitkommen möchte: Das hatte ich mir einfacher vorgestellt. Man muss vorher ja erst mal wissen, was jemanden festhält.“'),
        ME('„Bei euch waren es Schrauben.“'),
        H1('„Ja. Schrauben sind sehr ehrlich. Man sieht sofort, wie viele es sind.“'),
      ],
    ],
    repeats: [[H1('„Hosentasche oder Gruft. Ich bin für die Hosentasche. Da passt wenigstens nichts Großes hinein.“')]],
  };
}

const H1_TOPICS3: Topic[] = [
  HUT_H1_ARCHIV,
  {
    id: 'h13.cache',
    label: '„Er hat einen Zwischenspeicher. Ist das wie eure Dose?“',
    when: (s) => s.flag('k3.cache'),
    lines: [
      H1('„Das habe ich mir auch überlegt. Er sagt: Man legt etwas hinein, und später holt es jemand anders wieder heraus.“'),
      HZ('„Das IST eine Dose!“', 'froh'),
      H1('„Seine ist nur eckiger. Und sie steht nicht auf dem Dach.“'),
      ME('„Vielleicht gibt es davon überall welche.“'),
      N('H1 und HATZZ gucken sich an. Man kann richtig sehen, wie dieser Gedanke einmal hin- und wieder zurückgeht.'),
      HZ('„ÜBERALL.“', 'erstaunt'),
    ],
  },
  {
    id: 'h13.vorbei',
    label: '„Hast du manchmal Angst, dass etwas vorbei ist?“',
    when: (s) => s.flag('k3.vier') && !vorbei(s),
    lines: [
      H1('„Früher schon. Beim Vorab-Lauf habe ich vor der letzten Tür eine Stunde lang die Scharniere geprüft. Es waren zwei Scharniere.“'),
      HZ('„Ich hab gedacht, sie sind KAPUTT!“'),
      H1('„Sie waren tadellos. Ich wollte nur nicht, dass es die letzte ist.“', 'traurig'),
      ME('„Und dann?“'),
      H1('„Dann haben wir sie aufgemacht, und dahinter war ein Dach. Und du. Also, noch nicht gleich du. Aber später.“', 'froh'),
    ],
  },
];

// ---------------------------------------------------------------------------
// HATZZ
// ---------------------------------------------------------------------------

function hatzzStage3(s: GameState): Stage {
  const room = s.room;
  if (vorbei(s)) return { id: 'hz3.nachher', scenes: [[HZ('„Ich steh auf der Tafel UND in der Rekordliste! Das ist der beste Tag seit GESTERN!“', 'froh'), H1('„Gestern hast du noch gesagt, es ist der beste Tag aller Zeiten.“'), HZ('„War er ja auch! Bis heute!“', 'froh')]], repeats: [[HZ('„Spieler 3! Spieler 3! Komm raus! Wir haben ZWIEBACK!“', 'froh')]] };
  if (abend(s)) return { id: 'hz3.abend', scenes: [[HZ('„Es BLINKT! Da ist jemand! Los, komm, komm, komm!“', 'froh'), H1('„HATZZ, wir gehen da ganz ruhig hin.“'), HZ('„Ja! Ganz ruhig! Aber SCHNELL ruhig!“', 'froh')]], repeats: [[HZ('„Fernseher! Fenster! Da! JETZT!“', 'froh')]] };
  if (room === 'fluegelc')
    return metCrow(s)
      ? { id: 'hz3.flur2', scenes: [[HZ('„Ich hab die Pflanze noch mal besucht! Es geht ihr gut!“', 'froh'), ME('„Das war vor zehn Minuten.“'), HZ('„In zehn Minuten kann viel passieren! Hab ich in Raum 5 gelernt!“')]], repeats: [[HZ('„Hallo, Extraleben! Tschüss, Extraleben!“', 'froh')]] }
      : { id: 'hz3.flur', scenes: [[HZ('„Unter jedem Tuch ist was! Und man weiß nicht, was! Das ist wie GEBURTSTAG!“', 'froh'), H1('„Das ist ein Sofa, HATZZ. Man sieht es an der Form.“'), HZ('„Ein GEBURTSTAGSSOFA!“', 'froh')]], repeats: [[HZ('„Klopf klopf klopf! Darf ich? Nein? Du? Gut! Dann du! Aber BALD!“', 'froh')]] };
  if (room === 'tasche') return { id: 'hz3.tasche', scenes: [[HZ('„Ich hab an dem Rad gedreht! Und er hat gesagt, das DARF man!“', 'froh'), H1('„Seitdem ist HATZZ sehr still. Das macht mir ein bisschen Sorgen.“', 'skeptisch'), HZ('„Ich GENIESSE es!“', 'froh')]], repeats: [[HZ('„Grün! Dunkelgrün! Hellgrün! Und GRÜN! Das sind schon vier!“', 'froh')]] };
  if (room === 'gruft') return { id: 'hz3.gruft', scenes: [[HZ('„Pass auf! Ich sag jetzt ganz leise … gruft.“'), N('Der Donner macht ganz leise „bumm“.'), HZ('„Er kann auch LEISE!“', 'froh'), H1('„Bitte sag ihm nicht, dass er das üben soll.“')]], repeats: [[HZ('„G! R! U! F! … Ich sag’s nicht. Ich sag’s nicht. Ich hab’s nicht gesagt.“', 'froh')]] };
  if (room === 'spielhalle') return { id: 'hz3.halle', scenes: [[HZ('„Beim WELS 2 muss man gar nichts machen! Man guckt zu, wie der Wels schwimmt! Ich hab acht Millionen Punkte!“', 'froh'), ME('„Wofür denn?“'), HZ('„Fürs GUCKEN!“', 'froh')]], repeats: [[HZ('„Platz sechs! Von allen, die jemals hier waren! Also von ZWEI!“', 'froh')]] };
  if (room === 'kulisse') return { id: 'hz3.kulisse', scenes: [[HZ('„Ich weiß, welches Verb noch fehlt! KUSCHELE!“', 'froh'), H1('„Womit denn?“'), HZ('„Mit dem FASS!“', 'froh')]], repeats: [[HZ('„BENUTZE ALLES MIT ALLEM! Das ist meine Strategie!“', 'froh')]] };
  if (room === 'mikro') return { id: 'hz3.mikro', scenes: [[HZ('„JA! NEIN! LINKS! FERTIG! NOCH MAL!“', 'froh'), H1('„HATZZ hat gerade noch gar nicht angefangen.“'), HZ('„Ich hab mich WARM gemacht!“', 'froh')]], repeats: [[HZ('„LOS! Da steht LOS drauf! Das ist der beste Knopf, den es GIBT!“', 'froh')]] };
  if (enthuellt(s)) return { id: 'hz3.heft', scenes: [[HZ('„Vielleicht heißt das Passwort PASSWORT!“', 'froh'), H1('„So viele Kästchen sind da gar nicht.“'), HZ('„Dann heißt es PASSW!“', 'froh')]], repeats: [[HZ('„Ich hab schon mal geraten! KKKKK! War falsch! Aber es hat sich RICHTIG angefühlt!“', 'froh')]] };
  if (fuenfOffen(s)) return { id: 'hz3.hub3', scenes: [[HZ('„Er war gar nicht böse, dass ich unter dem Tuch war.“'), ME('„Dachtest du das?“'), HZ('„Ich denk das immer erst hinterher. Aber dann denk ich’s SEHR.“', 'traurig'), H1('„Ich glaube, er war froh, HATZZ. Manchmal muss jemand kurz drunter gucken.“', 'froh')]], repeats: [[HZ('„Raum FÜNF! Da SCHEPPERT es! Ich mag Scheppern!“', 'froh')]] };
  if (vierOffen(s)) return { id: 'hz3.hub2', scenes: [[HZ('„Ich hab auf der Tafel nachgeguckt! Links steht ‚Blumen gießen‘ und ‚Staub‘! Und rechts steh ICH! Unterstrichen!“', 'froh'), H1('„Rechts stehen die Dinge, die er nicht ändern kann.“'), HZ('„Ja! Ich bin UNVERÄNDERLICH!“', 'froh')]], repeats: [[HZ('„Neonlicht oder Sägespäne? Neonlicht oder Sägespäne? BEIDES!“', 'froh')]] };
  return {
    id: 'hz3.hub1',
    scenes: [
      [
        HZ('„Fünf Räume! In einem ist es grün, in einem donnert es, und bei drei weiß man es noch NICHT! Ich weiß gar nicht, worauf ich mich zuerst freuen soll!“', 'froh'),
        H1('„Eins nach dem anderen.“'),
        HZ('„Ich freu mich GLEICHZEITIG! Das geht!“', 'froh'),
      ],
    ],
    repeats: [[HZ('„Er pustet in Spiele rein, und dann LEBEN sie! Ich hab’s auch probiert! Beim Regal! Es hat sich nicht bewegt!“', 'froh')]],
  };
}

const HATZZ_TOPICS3: Topic[] = [
  HUT_HATZZ_ARCHIV,
  {
    id: 'hz3.rekord',
    label: '„Wie bist du auf Platz sechs gekommen?“',
    when: (s) => s.flag('k3.halle'),
    lines: [
      HZ('„Ich bin vorgeflogen! Und da stand START! Und da hab ich gedrückt! Und dann war es schon vorbei!“', 'froh'),
      H1('„Wie viele Punkte waren es denn?“'),
      HZ('„ZWEI!“', 'froh'),
      ME('„Zwei? Und das reicht für Platz sechs?“'),
      HZ('„Auf Platz sieben ist N3C mit einem! Das war bestimmt sein erster Versuch!“', 'erstaunt'),
      N('Das ist eine sehr alte Liste. Und jemand hat seinen ersten Versuch darauf stehen lassen.'),
    ],
  },
  {
    id: 'hz3.rat',
    label: '„Hast du einen Tipp für mich, HATZZ?“',
    when: (s) => !springDone(s) || !verbenDone(s) || !mikroDone(s),
    lines: [
      HZ('„JA! DRÜCK DRAUF!“', 'froh'),
      ME('„Worauf denn?“'),
      HZ('„Egal! Hinterher weiß man MEHR!“', 'froh'),
      H1('„Hinterher weiß man vor allem, wo H1 den Zettel hingeklebt hatte, auf dem ‚Bitte nicht drücken‘ stand.“', 'skeptisch'),
      ME('„Ich drück einfach auf ‚Hilfe holen‘, wenn ich nicht weiterkomme.“'),
      HZ('„Auch DRÜCKEN! Siehst du!“', 'froh'),
    ],
  },
];

export function keyTalk3(s: GameState, id: KeyId): { stage: Stage; topics: Topic[] } {
  return id === 'h1' ? { stage: h1Stage3(s), topics: H1_TOPICS3 } : { stage: hatzzStage3(s), topics: HATZZ_TOPICS3 };
}

// ---------------------------------------------------------------------------
// Visitors
// ---------------------------------------------------------------------------

export function remiStage3(s: GameState): Stage {
  if (vorbei(s)) return { id: 'rm3.nachher', scenes: [[RM('„Weißt du noch, wie wir dich in KA-II gerufen haben? Und jetzt ruft da wieder jemand. Nur dass wir es diesmal alle zusammen gehört haben.“', 'soft'), ME('„Und wir haben geantwortet.“'), RM('„Ja. Das fühlt sich viel besser an als ein Formular.“', 'happy')]], repeats: [[RM('„Das Brot ist übrigens wirklich archiviert. Fach B, dritte Reihe. Es hat jetzt eine Nummer. Ich hab ihm Tschüss gesagt.“', 'soft')]] };
  if (abend(s)) return { id: 'rm3.abend', scenes: [[RM('„Es blinkt! Es blinkt genau wie bei uns damals! Soll ich ein Protokoll holen? Ich hol ein Protokoll! Nein! Ich bleib hier!“', 'nervous'), VT('“Good choice.”', 'Gute Entscheidung.', 'deadpan'), RM('„Danke!“', 'happy')]], repeats: [[RM('„Geh du vor! Ich steh direkt hinter dir! Also, ein Stück hinter dir! In Sichtweite!“', 'nervous')]] };
  if (enthuellt(s)) return { id: 'rm3.heft', scenes: [[RM('„Früher musste man sich den Spielstand AUFSCHREIBEN? Mit der Hand? Und wenn man sich verschrieben hat, war alles weg?“', 'nervous'), CR('„Es hat den Charakter gebildet.“', 'trocken'), RM('„Ich hätte jetzt SO viel Charakter!“', 'nervous')]], repeats: [[RM('„Ich drück euch die Daumen! Ich hab keine Daumen! Ich drück euch was anderes!“', 'happy')]] };
  if (fuenfOffen(s)) return { id: 'rm3.hub3', scenes: [[RM('„Er hat das ganz allein abgestaubt. Jeden Tag. Und wir haben ihm immer nur Kabel geschickt.“', 'soft'), ME('„Ihr wusstet ja nicht, dass er hier wohnt.“'), RM('„Wir hätten fragen können. Das ist komischerweise fast immer die Antwort.“', 'soft')]], repeats: [[RM('„Ich such noch mein Brot. Nur um mich zu verabschieden.“')]] };
  return {
    id: 'rm3.hub2',
    scenes: [
      [
        RM('„Das ist ja RIESIG hier! Und alles ist beschriftet! Guck mal: ‚Knöpfe, rund‘, ‚Knöpfe, fast rund‘, ‚Knöpfe, Streitfälle‘!“', 'happy'),
        ME('„Gefällt es dir?“'),
        RM('„Ich hab eben ein Regal umarmt. Ganz kurz. Es hat keiner gesehen.“', 'soft'),
      ],
      [
        RM('„Geht ihr in Raum 3? Da, wo der … wo das … wo V-TGM ist?“', 'nervous'),
        ME('„Ja, da müssen wir hin.“'),
        RM('„Der Automat hinten links ist VERSCHLOSSEN. Und das ist GUT so. Und wenn ihr ihn aufmacht, dann ruft mich NICHT!“', 'nervous'),
        RM('„Oder ruft mich vorher! Damit ich Nein sagen kann!“', 'nervous'),
      ],
    ],
    repeats: [[RM('„Ich bleib hier und passe auf den Zwieback auf. Irgendjemand muss es ja tun.“', 'happy')]],
  };
}

export function vtgmStage3(s: GameState): Stage {
  if (vorbei(s)) return { id: 'vt3.nachher', scenes: [[VT('“Channel zero has an answer now.”', 'Kanal null hat jetzt eine Antwort.', 'soft'), ME('„Glaubst du, da kommt noch was?“'), VT('“Three dots mean somebody is thinking. I respect that.”', 'Drei Punkte bedeuten, dass jemand nachdenkt. Davor habe ich Respekt.', 'soft')]], repeats: [[VT('“I am going to update the manual. Page eighty-nine: Knock back.”', 'Ich werde die Anleitung ergänzen. Seite neunundachtzig: Zurückklopfen.', 'amused')]] };
  if (abend(s)) return { id: 'vt3.abend', scenes: [[VT('“It is the same signal. It has not changed. We have.”', 'Es ist dasselbe Signal. Es hat sich nicht verändert. Wir schon.', 'neutral'), RM('„Ich hab diesmal gar nichts fallen lassen!“', 'happy'), VT('“That is what I mean.”', 'Das meine ich.', 'amused')]], repeats: [[VT('“The television. Go.”', 'Der Fernseher. Los.', 'neutral')]] };
  if (s.room === 'spielhalle') {
    if (s.k3.dunkel.solved) return { id: 'vt3.dunkel2', scenes: [[VT('“It says thank you now. It never said thank you before.”', 'Es sagt jetzt Danke. Das hat es vorher nie gesagt.', 'soft'), ME('„Es ist ja auch nie jemand bis zu ihm gegangen.“'), VT('“No. We only tested the first corner. R-3MI screamed at the first corner.”', 'Nein. Wir haben nur bis zur ersten Ecke getestet. An der ersten Ecke hat R-3MI geschrien.', 'deadpan')]], repeats: [[VT('“I am leaving a night light next to it.”', 'Ich stelle ihm ein Nachtlicht hin.', 'soft')]] };
    return {
      id: 'vt3.dunkel',
      scenes: [
        [
          VT('“This is DUNKELPROTOKOLL. We made it in one summer.”', 'Das ist DUNKELPROTOKOLL. Wir haben es in einem Sommer gebaut.', 'neutral'),
          ME('„Und warum ist es nie erschienen?“'),
          VT('“The first test player asked for the lights to be turned on. In the building.”', 'Die erste Person, die es getestet hat, wollte, dass jemand Licht macht. Im ganzen Gebäude.', 'deadpan'),
          VT('“I thought it was charming.”', 'Ich fand es charmant.', 'soft'),
        ],
      ],
      repeats: [[VT('“You do not have to play it. But it would be happy.”', 'Du musst es nicht spielen. Aber es würde sich freuen.', 'soft')]],
    };
  }
  if (enthuellt(s)) return { id: 'vt3.heft', scenes: [[VT('“A password that contains everything you did. That is good design.”', 'Ein Passwort, in dem alles steckt, was man getan hat. Das ist gut gestaltet.', 'neutral'), RM('„Unser Passwort ist ‚Passwort‘!“', 'happy'), VT('“It was.”', 'War es.', 'deadpan')]], repeats: [[VT('“Compare two lines that are almost the same. The rest is patience.”', 'Vergleich zwei Zeilen, die fast gleich sind. Der Rest ist Geduld.', 'neutral')]] };
  return { id: 'vt3.hub3', scenes: [[VT('“He says he does not play. His left sleeve is worn out exactly at joystick height.”', 'Er sagt, er spielt nicht. Sein linker Ärmel ist genau auf Knüppelhöhe durchgescheuert.', 'deadpan'), ME('„Hast du ihn darauf angesprochen?“'), VT('“No. I offered him a needle and thread.”', 'Nein. Ich habe ihm Nadel und Faden angeboten.', 'soft')]], repeats: [[VT('“We will wait here. It is a good place for waiting.”', 'Wir warten hier. Es ist ein guter Ort zum Warten.', 'soft')]] };
}

export function gunStage3(s: GameState): Stage {
  if (vorbei(s)) return { id: 'gun3.nachher', scenes: [[L('„Ich hab gegen Onkel Krähe gewonnen!“'), R('„Man kann bei dem Spiel nicht gegeneinander gewinnen.“'), L('„Dann haben wir MITEINANDER gewonnen! Und ich ein bisschen mehr!“')]], repeats: [[R('„Wir bleiben noch. Morgen ist auch noch ein Tag.“'), L('„Und heute ist auch noch einer!“')]] };
  if (s.room === 'mikro' && mikroDone(s)) return { id: 'gun3.mikro2', scenes: [[L('„Vier Sekunden! Und noch mal vier Sekunden! Das sind schon … ganz viele Sekunden!“'), R('„Acht.“'), L('„ACHT!“')]], repeats: [[R('„Geh ruhig schon mal zu ihm. Er wartet nicht gern allein. Er sagt nur, dass er es gern macht.“')]] };
  if (s.room === 'mikro')
    return {
      id: 'gun3.mikro',
      scenes: [
        [
          L('„Wir kennen den Raum in- und auswendig! Du musst nur SCHNELL sein!“'),
          R('„Du musst nur lesen, was da steht.“'),
          L('„SCHNELL lesen!“'),
          R('„Ich mache meistens das eine und Links das andere. Zusammen sind wir dann ungefähr richtig.“'),
        ],
        [
          ME('„Seit wann kommt ihr eigentlich hierher?“'),
          L('„Seit IMMER!“'),
          R('„Seit wir mal in der Lüftung falsch abgebogen sind. Da saß er und hat gelesen. Er hat nicht mal hochgeguckt. Er hat nur gesagt: ‚Füße abtreten.‘“'),
          L('„Seitdem ist er unser Onkel!“'),
        ],
      ],
      repeats: [[L('„LOS! Da steht LOS! Also LOS!“'), R('„Er meint: Wenn du so weit bist.“')]],
    };
  return { id: 'gun3.abend', scenes: [[L('„Onkel Krähe hat GELACHT! Hast du das gehört?“'), R('„Wir haben es bis in die Lüftung gehört. Erst dachten wir, da ist etwas kaputt.“'), L('„Und dann haben wir gemerkt: Da ist etwas GANZ!“')], [L('„Der Fernseher glänzt!“'), R('„Er blinkt. Glänzen ist, wenn es von außen kommt.“'), L('„Dann blinkt er sehr glänzend!“')]], repeats: [[R('„Alle gehen zum Fenster. Wir gehen mit.“'), L('„Ich geh VOR!“')]] };
}

export function zottlStage3(s: GameState): Stage {
  if (vorbei(s)) return { id: 'zo3.nachher', scenes: [[ZO('„Ich hab ihm ein neues Schild für die Außentür gemalt. ‚OFFEN‘. Ganz schlicht.“', 'grin'), ME('„Nur ‚offen‘?“'), ZO('„In vier Farben, mit Kometen, einer Orgel und einem kleinen Wels.“', 'sorry'), ZO('„Schlicht für MEINE Verhältnisse.“', 'grin')]], repeats: [[ZO('„Wenn SPIELER 3 mal vorbeikommt, braucht der auch ein Schild. Ich lass vorsichtshalber eins frei.“', 'grin')]] };
  return { id: 'zo3.abend', scenes: [[ZO('„Ich war noch nie in Flügel C! Und weißt du, was das Verrückte ist? Hier ist schon alles beschriftet! Ich hab fast geweint!“', 'grin'), ME('„Ist das denn schlimm für dich?“'), ZO('„Schlimm? Ich hab das Gefühl, ich hab einen Brieffreund, und wir haben uns nur noch nie geschrieben!“', 'grin')]], repeats: [[ZO('„Da drüben am Fenster blinkt’s! Geh gucken, ich komm nach!“')]] };
}
