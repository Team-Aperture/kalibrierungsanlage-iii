/**
 * What the four from the main building say in Kapitel 3 when the player simply talks to them:
 * R-3MI, V-TGM, GUN1-BANDE and Z0TTL-77. They come over one after the other in the course of
 * the day. In a game that was saved before they did, they turn up later, and every
 * conversation in here still makes sense. Scenes that belong to an event stay with the event.
 *
 * Voices: R-3MI is afraid of everything and comes along anyway. V-TGM needs one sentence for
 * what takes others five. Links shouts, Rechts says it properly. Z0TTL-77 reads the world as
 * a collection of signs, some of which are still missing.
 */

import type { Stage, Topic } from '../../game/k1/talk';
import { abend, besuch, enthuellt, fuenfOffen, gruftDone, gunInHalle, mikroDone, passwortDone, verbenDone, vierOffen, vorbei, zottlDa } from '../../game/k3/story';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { CR, L, ME, N, R, RM, VT, ZO } from '../k1/lines';

// ---------------------------------------------------------------------------
// R-3MI
// ---------------------------------------------------------------------------

const REGAL: Line[] = [
  RM('„Das ist ja RIESIG hier! Und alles ist beschriftet! Guck mal: ‚Knöpfe, rund‘, ‚Knöpfe, fast rund‘, ‚Knöpfe, Streitfälle‘!“', 'happy'),
  ME('„Gefällt es dir?“'),
  RM('„Ich hab eben ein Regal umarmt. Ganz kurz. Es hat keiner gesehen.“', 'soft'),
];

export function remiStage3(s: GameState): Stage {
  // In the arcade he only ever stands next to the dark cabinet: from the moment the chain is off until somebody has won it.
  if (s.room === 'spielhalle')
    return {
      id: 'rm3.dunkel',
      scenes: [
        [
          RM('„Ich steh hier nur, damit ich WEISS, wo er ist! Solange ich ihn sehe, kann er nicht HINTER mir sein!“', 'nervous'),
          ME('„Es ist ein Automat. Er hat keine Beine.“'),
          RM('„Das AUGE da drin hat auch keine! Und es kommt TROTZDEM!“', 'nervous'),
        ],
      ],
      repeats: [[RM('„Spiel ruhig! Ich guck zu! Aber nur mit dem HALBEN Auge! Das ganze trau ich mich nicht!“', 'nervous')]],
    };
  if (vorbei(s))
    return {
      id: 'rm3.nachher',
      scenes: [
        [
          RM('„Weißt du noch, wie wir dich in KA-II gerufen haben? Und jetzt ruft da wieder jemand. Nur dass wir es diesmal alle zusammen gehört haben.“', 'soft'),
          ME('„Und wir haben geantwortet.“'),
          RM('„Ja. Das fühlt sich viel besser an als ein Formular.“', 'happy'),
        ],
        [
          RM('„L-UX hat noch mal angerufen! Von sich AUS! Er hat gesagt: ‚Sechs Fenster.‘ Und dann: ‚Gutes Licht.‘“', 'happy'),
          ME('„Das ist für ihn richtig viel.“'),
          RM('„Das sind VIER WÖRTER! Ich hab ihn gefragt, ob er sich hinlegen muss!“', 'happy'),
        ],
        [
          RM('„T-FLON14 weiß es jetzt auch! Ich hab durchgerufen, dass hier noch viertausendeinhundertsechs Spiele liegen, die keiner fertig gespielt hat!“', 'happy'),
          ME('„Und was kam zurück?“'),
          RM('„Erst mal: ‚Mhm.‘ Und dann ganz lange nichts. Und dann: ‚Eine Station nach der anderen.‘“', 'soft'),
          ME('„Das klingt machbar.“'),
          RM('„Bei IHR klingt alles machbar! Ich hab es mir ganz oben auf die Liste geschrieben! Und danach hab ich den REST der Liste durchgestrichen!“', 'happy'),
        ],
      ],
      repeats: [[RM('„Das Brot ist übrigens wirklich archiviert. Fach B, dritte Reihe. Es hat jetzt eine Nummer. Ich hab ihm Tschüss gesagt.“', 'soft')]],
    };
  if (abend(s))
    return {
      id: 'rm3.abend',
      scenes: [
        [
          RM('„Es blinkt! Es blinkt genau wie bei uns damals! Soll ich ein Protokoll holen? Ich hol ein Protokoll! Nein! Ich bleib hier!“', 'nervous'),
          VT('“Good choice.”', 'Gute Entscheidung.', 'deadpan'),
          RM('„Danke!“', 'happy'),
        ],
      ],
      repeats: [[RM('„Geh du vor! Ich steh direkt hinter dir! Also, ein Stück hinter dir! In Sichtweite!“', 'nervous')]],
    };
  // The password is found: from here on the two of them play, and everybody else is the audience.
  if (passwortDone(s))
    return {
      id: 'rm3.duo',
      scenes: [
        [
          RM('„Ich bin jetzt PUBLIKUM! Aber ich hab gar kein Formular dafür! Darf man denn einfach so ZUGUCKEN?“', 'nervous'),
          VT('“There is no form for it. I looked.”', 'Dafür gibt es kein Formular. Ich habe nachgesehen.', 'deadpan'),
          RM('„KEINS? Dann guck ich eben OHNE zu! Das hab ich noch NIE gemacht!“', 'happy'),
        ],
      ],
      repeats: [[RM('„Spielt ruhig weiter! Ich guck zu! Und wenn es spannend wird, guck ich kurz WEG! Aber nur kurz!“', 'nervous')]],
    };
  if (enthuellt(s))
    return {
      id: 'rm3.heft',
      scenes: [
        [
          RM('„Früher musste man sich den Spielstand AUFSCHREIBEN? Mit der Hand? Und wenn man sich verschrieben hat, war alles weg?“', 'nervous'),
          CR('„Es hat den Charakter gebildet.“', 'trocken'),
          RM('„Ich hätte jetzt SO viel Charakter!“', 'nervous'),
        ],
        [
          RM('„Ich guck nur GANZ kurz hin! Nein, ich guck weg! Doch, ich guck hin! Merkt so ein Passwort eigentlich, wenn man es anguckt?“', 'nervous'),
          VT('“It is a password. It cannot see you.”', 'Es ist ein Passwort. Es kann dich nicht sehen.', 'deadpan'),
          RM('„Das beruhigt mich jetzt WIRKLICH!“', 'soft'),
        ],
      ],
      repeats: [[RM('„Ich drück euch die Daumen! Ich hab keine Daumen! Ich drück euch was anderes!“', 'happy')]],
    };
  if (gunInHalle(s))
    return {
      id: 'rm3.hub4',
      scenes: [
        [
          RM('„GUN1-BANDE haben gefragt, ob ich mit Verstecken spiele! Ich hab gesagt: Ich versteck mich schon den ganzen TAG!“', 'happy'),
          L('„Er ist richtig GUT!“'),
          R('„Er stand direkt neben uns und hat gesagt: ‚Ich bin nicht da.‘“'),
          RM('„Und? Habt ihr mich gefunden?“', 'happy'),
          R('„Nein.“'),
        ],
      ],
      repeats: [[RM('„Geht ihr jetzt zu dem Tuch? Ich geh mit! Aber ich geh auf der Seite, die näher an der Tür ist!“', 'nervous')]],
    };
  if (fuenfOffen(s))
    return {
      id: 'rm3.hub3',
      scenes: [
        [
          RM('„Er hat das ganz allein abgestaubt. Jeden Tag. Und wir haben ihm immer nur Kabel geschickt.“', 'soft'),
          ME('„Ihr wusstet ja nicht, dass er hier wohnt.“'),
          RM('„Wir hätten fragen können. Das ist komischerweise fast immer die Antwort.“', 'soft'),
        ],
      ],
      repeats: [[RM('„Ich such noch mein Brot. Nur um mich zu verabschieden.“')]],
    };
  if (vierOffen(s))
    return {
      id: 'rm3.hub2',
      scenes: [
        ...(besuch(s) ? [] : [REGAL]),
        // Once the chain is off he has come running, and has heard all of it.
        s.flag('k3.dunkel.auf')
          ? [
              RM('„Geht ihr wieder in Raum 3? Der Automat hinten links ist jetzt OFFEN! Ich hab’s GEHÖRT! Die ganze KETTE!“', 'nervous'),
              ME('„Du musst nicht hinsehen.“'),
              RM('„Ich seh aber IMMER hin! Erst seh ich hin, und DANN mach ich das Auge zu! Das ist die falsche REIHENFOLGE!“', 'nervous'),
            ]
          : [
              RM('„Geht ihr in Raum 3? Da, wo der … wo das … wo V-TGM ist?“', 'nervous'),
              ME('„Ja, da müssen wir hin.“'),
              RM('„Der Automat hinten links ist VERSCHLOSSEN. Und das ist GUT so. Und wenn ihr ihn aufmacht, dann ruft mich NICHT!“', 'nervous'),
              RM('„Oder ruft mich vorher! Damit ich Nein sagen kann!“', 'nervous'),
            ],
        [
          RM('„Ich lese gerade meine vierhundertzwölf Formulare nach. Auf Nummer dreihundertsieben steht: ‚Hiermit frage ich an, ob Nummer dreihundertsechs angekommen ist.‘“', 'nervous'),
          ME('„Und was steht auf dreihundertacht?“'),
          RM('„… Frag bitte nicht.“', 'nervous'),
        ],
      ],
      repeats: [[RM('„Ich bleib hier und passe auf den Zwieback auf. Irgendjemand muss es ja tun.“', 'happy')]],
    };
  if (s.room === 'gruft')
    return gruftDone(s)
      ? {
          id: 'rm3.gruft2',
          scenes: [
            [
              RM('„Ich hab dem Schleim Tschüss gesagt. Ganz leise. Damit es keiner hört.“', 'soft'),
              VT('“I heard it.”', 'Ich habe es gehört.', 'deadpan'),
              RM('„V-TGM hört ALLES!“', 'nervous'),
            ],
          ],
          repeats: [[RM('„Geht ihr schon mal vor! Ich komm gleich nach! Ich wink nur noch mal kurz!“', 'happy')]],
        }
      : {
          id: 'rm3.gruft',
          scenes: [
            [
              RM('„Ich steh hier ganz normal! Dass das direkt neben dem Ausgang ist, ist reiner ZUFALL!“', 'nervous'),
              ME('„R-3MI. Die Monster sind aus Pappe.“'),
              RM('„Aus PAPPE? Dann können die sich ja umdrehen, ohne dass man es HÖRT!“', 'nervous'),
            ],
            [
              RM('„Weißt du, was ich an dem Spiel schön finde? Erst gibt es Streit, und hinterher stehen alle wieder auf und laufen zusammen weiter.“', 'soft'),
              ME('„So müsste das immer sein.“'),
              RM('„Ja! Nur ohne die ORGEL!“', 'happy'),
            ],
          ],
          repeats: [[RM('„Sag Bescheid, bevor jemand das Wort sagt! Nein! Sag es mir NICHT! Ich weiß nicht, was schlimmer ist!“', 'nervous')]],
        };
  return {
    id: 'rm3.hub1',
    scenes: [
      REGAL,
      [
        RM('„Er ist nett, oder? Ich hab ihm mitten in seinen schönsten Satz geschrien, und er hat sich BEDANKT!“', 'soft'),
        ME('„Ich glaub, er bekommt nicht so oft Besuch.“'),
        RM('„Dann bleiben wir heute einfach hier! Ich hab sowieso nichts vor!“', 'happy'),
        VT('“He had seven things planned. He crossed them out.”', 'Er hatte sieben Sachen vor. Er hat sie durchgestrichen.', 'soft'),
      ],
    ],
    repeats: [[RM('„Geht ruhig spielen! Ich zähl so lange die Schubladen! Das ist für mich AUCH spielen!“', 'happy')]],
  };
}

const REMI_TOPICS: Topic[] = [
  {
    id: 'rm3.lux',
    label: '„Wer ist noch mal dieser L-UX?“',
    when: (s) => s.flag('k3.zwei'),
    lines: [
      RM('„L-UX sitzt in Sektor 3 vor lauter Bildschirmen und guckt! Das ist sein BERUF!“', 'happy'),
      ME('„Stimmt. Zu mir hat er damals gesagt: ‚Du schaust viel.‘“'),
      RM('„Das ist bei ihm ein KOMPLIMENT! Zu mir hat er gesagt: ‚Du schaust nicht. Du erschrickst.‘“', 'nervous'),
      ME('„Und? Hat er recht?“'),
      RM('„Er hat IMMER recht! Das ist ja das Unheimliche!“', 'nervous'),
    ],
  },
  {
    id: 'rm3.satz',
    label: '„Haben die anderen ihre Sätze auch zu Ende gesagt?“',
    when: (s) => s.flag('k3.zwei'),
    lines: [
      RM('„ALLE! Ich hab mitgeschrieben! F-RØ5CHI hatte aufgehört bei: ‚Bei mir sperrt si …‘ Und heute früh kam der Rest: ‚… gar nix mehr! Habts ihr g’gossen?‘“', 'happy'),
      ME('„Und? Habt ihr?“'),
      RM('„Jeden TAG! Ich hab den Pflanzen sogar vorgelesen!“', 'happy'),
      RM('„T-FLON14 war bei ‚Station für Stat …‘ stehen geblieben. Dann kam: ‚… ion.‘ Dann kam lange nichts. Und dann: ‚Mhm.‘“', 'soft'),
      ME('„Und FAX-N?“'),
      RM('„Der hatte gesagt: ‚Das bin diesmal nicht …‘ Und jetzt sagt er: ‚… ich. Großes Ehrenwort.‘ Und dabei hat man ihn GRINSEN gehört!“', 'nervous'),
      ME('„Bei ASP-1024 war der Satz doch schon fertig, oder?“'),
      RM('„Ja! ‚Das ist kein Test.‘ Ich hab trotzdem gefragt, ob noch was fehlt! Und dann kam: ‚Moin.‘“', 'happy'),
      RM('„Aber der schönste ist von AGN-H3R! Damals: ‚Archivzugriff …‘ Und heute: ‚… abgelehnt. Mit Durchschlag.‘ Mit DURCHSCHLAG! Ich hab mich fast setzen müssen!“', 'happy'),
    ],
  },
  {
    id: 'rm3.brot',
    label: '„Hast du dein Brot schon gefunden?“',
    when: (s) => vierOffen(s) && !vorbei(s),
    lines: [
      RM('„Fast! Ich bin schon bei ‚Brett‘! Das kommt kurz davor!“', 'happy'),
      ME('„Und was machst du, wenn du es findest?“'),
      RM('„Das weiß ich noch nicht! Was sagt man denn da, nach so langer Zeit?“', 'nervous'),
      ME('„‚Hallo, Brot‘?“'),
      RM('„Das ist GUT! Das schreib ich mir auf!“', 'happy'),
    ],
  },
  {
    id: 'rm3.schreck',
    label: '„Wie oft hast du dich heute schon erschreckt?“',
    when: besuch,
    lines: [
      RM('„Viermal! Am Absperrband, in der Gruft, noch mal in der Gruft, und einmal, weil ich gerade KEINE Angst hatte und dachte: Da STIMMT doch was nicht!“', 'nervous'),
      ME('„Und jetzt gerade?“'),
      RM('„Jetzt gerade geht’s. Aber sag es nicht so laut! Sonst HÖRT es das!“', 'soft'),
    ],
  },
];
export const remiTopics3 = (s: GameState): Topic[] => (abend(s) && !s.flag('k3.gesendet') ? [] : REMI_TOPICS);

// ---------------------------------------------------------------------------
// V-TGM
// ---------------------------------------------------------------------------

export function vtgmStage3(s: GameState): Stage {
  if (vorbei(s))
    return {
      id: 'vt3.nachher',
      scenes: [
        [
          VT('“Channel zero has an answer now.”', 'Kanal null hat jetzt eine Antwort.', 'soft'),
          ME('„Glaubst du, da kommt noch was?“'),
          VT('“Three dots mean somebody is thinking. I respect that.”', 'Drei Punkte bedeuten, dass jemand nachdenkt. Davor habe ich Respekt.', 'soft'),
        ],
        ...(besuch(s)
          ? [
              [
                ME('„Und? Welches deutsche Wort lernst du als Nächstes?“'),
                VT('“R-3MI suggested ‘Formularkasten’. We are negotiating.”', 'R-3MI hat ‚Formularkasten‘ vorgeschlagen. Wir verhandeln noch.', 'deadpan'),
                RM('„Das ist ein sehr SCHÖNES Wort!“', 'happy'),
              ],
            ]
          : []),
      ],
      repeats: [[VT('“I am going to update the manual. Page eighty-nine: Knock back.”', 'Ich werde die Anleitung ergänzen. Seite neunundachtzig: Zurückklopfen.', 'amused')]],
    };
  if (abend(s))
    return {
      id: 'vt3.abend',
      scenes: [
        [
          VT('“It is the same signal. It has not changed. We have.”', 'Es ist dasselbe Signal. Es hat sich nicht verändert. Wir schon.', 'neutral'),
          RM('„Ich hab diesmal gar nichts fallen lassen!“', 'happy'),
          VT('“That is what I mean.”', 'Das meine ich.', 'amused'),
        ],
      ],
      repeats: [[VT('“The television. Go.”', 'Der Fernseher. Los.', 'neutral')]],
    };
  if (s.room === 'spielhalle')
    return s.k3.dunkel.solved
      ? {
          id: 'vt3.dunkel2',
          scenes: [
            [
              VT('“It says thank you now. It never said thank you before.”', 'Es sagt jetzt Danke. Das hat es vorher nie gesagt.', 'soft'),
              ME('„Es ist ja auch nie jemand bis zu ihm gegangen.“'),
              VT('“No. We only tested the first corner. R-3MI screamed at the first corner.”', 'Nein. Wir haben nur bis zur ersten Ecke getestet. An der ersten Ecke hat R-3MI geschrien.', 'deadpan'),
            ],
          ],
          repeats: [[VT('“I am leaving a night light next to it.”', 'Ich stelle ihm ein Nachtlicht hin.', 'soft')]],
        }
      : {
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
  if (passwortDone(s))
    return {
      id: 'vt3.duo',
      scenes: [
        [
          VT('“He stands on the right. He kept the left side free for eleven years.”', 'Er steht rechts. Die linke Seite hat er elf Jahre lang frei gehalten.', 'neutral'),
          ME('„Und jetzt?“'),
          VT('“Now it is yours. I would go back there.”', 'Jetzt gehört sie dir. Ich würde wieder hingehen.', 'soft'),
        ],
      ],
      repeats: [[VT('“We are the audience. We are good at it.”', 'Wir sind das Publikum. Wir können das gut.', 'deadpan')]],
    };
  if (enthuellt(s))
    return {
      id: 'vt3.heft',
      scenes: [
        [
          VT('“A password that contains everything you did. That is good design.”', 'Ein Passwort, in dem alles steckt, was man getan hat. Das ist gut gestaltet.', 'neutral'),
          RM('„Unser Passwort ist ‚Passwort‘!“', 'happy'),
          VT('“It was.”', 'War es.', 'deadpan'),
        ],
        [
          ME('„Hast du einen Tipp für das Heft?“'),
          VT('“ASP-1024 told me once: Change one thing at a time. Then you know what it was.”', 'ASP-1024 hat mir mal gesagt: Ändere immer nur eine Sache. Dann weißt du, woran es lag.', 'neutral'),
          ME('„Und das hilft?“'),
          VT('“Always. Except with R-3MI. There it is usually everything.”', 'Immer. Außer bei R-3MI. Da liegt es meistens an allem.', 'amused'),
        ],
      ],
      repeats: [[VT('“Compare two lines that are almost the same. The rest is patience.”', 'Vergleich zwei Zeilen, die fast gleich sind. Der Rest ist Geduld.', 'neutral')]],
    };
  if (fuenfOffen(s) || vierOffen(s))
    return {
      id: 'vt3.hub3',
      scenes: [
        [
          VT('“He says he does not play. His left sleeve is worn out exactly at joystick height.”', 'Er sagt, er spielt nicht. Sein linker Ärmel ist genau auf Knüppelhöhe durchgescheuert.', 'deadpan'),
          ME('„Hast du ihn darauf angesprochen?“'),
          VT('“No. I offered him a needle and thread.”', 'Nein. Ich habe ihm Nadel und Faden angeboten.', 'soft'),
        ],
      ],
      repeats: [[VT('“We will wait here. It is a good place for waiting.”', 'Wir warten hier. Es ist ein guter Ort zum Warten.', 'soft')]],
    };
  if (s.room === 'gruft')
    return gruftDone(s)
      ? {
          id: 'vt3.gruft2',
          scenes: [
            [
              VT('“The slime waved. I waved back. Do not tell R-3MI.”', 'Der Schleim hat gewunken. Ich habe zurückgewunken. Sag es R-3MI nicht.', 'soft'),
              ME('„Warum denn nicht?“'),
              VT('“He thinks he was the only one. It makes him happy.”', 'Er denkt, er war der Einzige. Das macht ihn glücklich.', 'soft'),
            ],
          ],
          repeats: [[VT('“After you.”', 'Nach dir.', 'neutral')]],
        }
      : {
          id: 'vt3.gruft',
          scenes: [
            [
              VT('“The organ is a tape recorder. The thunder is a metal sheet. The darkness is real.”', 'Die Orgel ist ein Kassettenrekorder. Der Donner ist ein Blech. Die Dunkelheit ist echt.', 'neutral'),
              ME('„Dir gefällt es hier, oder?“'),
              VT('“I asked him for the blueprints.”', 'Ich habe ihn nach den Bauplänen gefragt.', 'amused'),
            ],
            [
              ME('„Hast du eigentlich gar keine Angst?“'),
              VT('“R-3MI is afraid for both of us. It saves time.”', 'R-3MI hat Angst für uns beide. Das spart Zeit.', 'deadpan'),
              RM('„Ich mach das GERN!“', 'nervous'),
            ],
          ],
          repeats: [[VT('“I will not say it again. It would lose its value.”', 'Ich sage es nicht noch einmal. Sonst verliert es an Wert.', 'deadpan')]],
        };
  return {
    id: 'vt3.hub1',
    scenes: [
      [
        VT('“He sorted the cables by mood.”', 'Er hat die Kabel nach Stimmung sortiert.', 'amused'),
        ME('„Nach STIMMUNG?“'),
        VT('“‘Tangled’. ‘Very tangled’. ‘Do not ask’.”', '‚Verknotet‘. ‚Sehr verknotet‘. ‚Nicht fragen‘.', 'deadpan'),
      ],
      [
        VT('“One armchair. One cup. One pair of slippers.”', 'Ein Sessel. Eine Tasse. Ein Paar Hausschuhe.', 'neutral'),
        ME('„Er wohnt hier eben ganz allein.“'),
        VT('“Yes. I noticed.”', 'Ja. Das ist mir aufgefallen.', 'soft'),
        N('V-TGM schreibt etwas auf einen kleinen Zettel. Es sieht aus wie eine Einkaufsliste.'),
      ],
    ],
    repeats: [[VT('“Go and play. We are busy being guests.”', 'Geht spielen. Wir sind damit beschäftigt, Besuch zu sein.', 'amused')]],
  };
}

const VTGM_TOPICS: Topic[] = [
  {
    id: 'vt3.deutsch',
    label: '„Sag noch mal was auf Deutsch!“',
    when: (s) => besuch(s) && !vorbei(s),
    lines: [
      VT('“No.”', 'Nein.', 'deadpan'),
      ME('„Nur ein einziges Wort!“'),
      VT('“You have already heard the best one.”', 'Du hast das beste schon gehört.', 'amused'),
      ME('„Gibt es denn noch eins?“'),
      VT('“Maybe. It is not time for it yet.”', 'Vielleicht. Es ist noch nicht so weit.', 'soft'),
    ],
  },
  {
    id: 'vt3.licht',
    label: '„Warum magst du es eigentlich so dunkel?“',
    lines: [
      VT('“In the dark, people stand closer together.”', 'Im Dunkeln stehen alle näher beieinander.', 'soft'),
      ME('„Das ist aber ein schöner Grund.“'),
      VT('“Also, R-3MI is easier to find. You just listen.”', 'Außerdem findet man R-3MI dann leichter. Man muss nur hinhören.', 'deadpan'),
    ],
  },
  {
    id: 'vt3.lux',
    label: '„Was schreibt L-UX denn da jeden Abend auf?“',
    when: (s) => s.flag('k3.zwei'),
    lines: [
      VT('“One word for every light. For this window it was ‘On’. Every evening, for years.”', 'Ein Wort für jedes Licht. Bei diesem Fenster war es ‚An‘. Jeden Abend, seit Jahren.', 'neutral'),
      ME('„Und gestern? Da hat es ja geblinkt.“'),
      VT('“Yesterday he wrote: ‘On. Off. On. Off.’ Until the page was full.”', 'Gestern hat er geschrieben: ‚An. Aus. An. Aus.‘ Bis das Blatt voll war.', 'amused'),
      ME('„Und dann?“'),
      VT('“Then he turned the page. He is very professional.”', 'Dann hat er umgeblättert. Er ist sehr professionell.', 'deadpan'),
    ],
  },
];
export const vtgmTopics3 = (s: GameState): Topic[] => (abend(s) && !s.flag('k3.gesendet') ? [] : VTGM_TOPICS);

// ---------------------------------------------------------------------------
// GUN1-BANDE
// ---------------------------------------------------------------------------

export function gunStage3(s: GameState): Stage {
  if (vorbei(s))
    return {
      id: 'gun3.nachher',
      scenes: [
        [
          L('„Ich hab gegen Onkel Krähe gewonnen!“'),
          R('„Man kann bei dem Spiel nicht gegeneinander gewinnen.“'),
          L('„Dann haben wir MITEINANDER gewonnen! Und ich ein bisschen mehr!“'),
        ],
        [
          R('„Er hat uns gefragt, ob wir morgen wiederkommen.“'),
          L('„GEFRAGT! Sonst lässt er immer nur die Klappe offen!“'),
          ME('„Und was habt ihr gesagt?“'),
          L('„Dass wir es uns ÜBERLEGEN!“'),
          R('„Wir haben beide sofort Ja gesagt.“'),
        ],
      ],
      repeats: [[R('„Wir bleiben noch. Morgen ist auch noch ein Tag.“'), L('„Und heute ist auch noch einer!“')]],
    };
  if (abend(s) || s.flag('k3.danach'))
    return {
      id: 'gun3.abend',
      scenes: [
        [
          L('„Onkel Krähe hat GELACHT! Hast du das gehört?“'),
          ...(gunInHalle(s)
            ? [R('„Wir standen direkt daneben. Erst dachten wir, da ist etwas kaputt.“'), L('„Und dann haben wir gemerkt: Da ist etwas GANZ!“')]
            : [R('„Wir haben es bis in die Lüftung gehört. Erst dachten wir, da ist etwas kaputt.“'), L('„Und dann haben wir gemerkt: Da ist etwas GANZ!“')]),
        ],
        [L('„Der Fernseher glänzt!“'), R('„Er blinkt. Glänzen ist, wenn es von außen kommt.“'), L('„Dann blinkt er sehr glänzend!“')],
      ],
      repeats: [[R('„Alle gehen zum Fenster. Wir gehen mit.“'), L('„Ich geh VOR!“')]],
    };
  if (passwortDone(s))
    return {
      id: 'gun3.duo',
      scenes: [
        [
          L('„Wir sind PUBLIKUM! Ich klatsche bei JEDEM Tor!“'),
          R('„Er klatscht auch, wenn gar keins aufgeht. Ich klatsche nur, wenn eins aufgeht. So weiß man wenigstens, woran man ist.“'),
          L('„ZUGABE!“'),
          R('„Sie haben noch gar nicht aufgehört.“'),
        ],
      ],
      repeats: [[R('„Spielt weiter. Wir sagen nichts vor.“'), L('„Ich sag NICHTS! Aber ich WEISS was!“'), R('„Er weiß nichts. Aber das sagt er wirklich nicht.“')]],
    };
  if (enthuellt(s))
    return {
      id: 'gun3.heft',
      scenes: [
        [L('„Ich weiß das Passwort! Es heißt ‚BITTE‘!“'), R('„Das haben wir probiert. Es heißt nicht ‚Bitte‘.“'), L('„Dann heißt es ‚BITTE BITTE‘!“')],
        [
          L('„Wenn ihr fertig seid, sind WIR dran! Ich stehe links!“'),
          R('„Und ich rechts. Das mussten wir nicht auslosen.“'),
          ME('„Und wenn einer von euch keine Lust mehr hat?“'),
          R('„Dann schläft er ein bisschen, und der andere spielt leiser.“'),
          L('„Ich spiel dann FAST leiser!“'),
        ],
      ],
      repeats: [[R('„Lasst euch Zeit. Wir sind gute Zuschauer.“'), L('„Ich bin der BESTE! Ich schau am LAUTESTEN zu!“')]],
    };
  if (s.room === 'mikro' && !gunInHalle(s))
    return mikroDone(s)
      ? {
          id: 'gun3.mikro2',
          scenes: [[L('„Vier Sekunden! Und noch mal vier Sekunden! Das sind schon … ganz viele Sekunden!“'), R('„Acht.“'), L('„ACHT!“')]],
          repeats: [[R('„Geh ruhig schon mal zu ihm. Er wartet nicht gern allein. Er sagt nur, dass er es gern macht.“')]],
        }
      : {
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
  return {
    id: 'gun3.hub',
    scenes: [
      [
        L('„Wir waren hier noch nie durch die TÜR drin!“'),
        R('„Von der Lüftung aus sieht die Halle viel kleiner aus.“'),
        L('„Und Onkel Krähe viel RUNDER!“'),
        R('„Das sagst du ihm bitte nicht.“'),
        L('„Hab ich schon!“'),
      ],
      [
        ME('„Habt ihr das mit dem Tuch gewusst?“'),
        R('„Er staubt es jeden Morgen ab. Dann sind wir da oben immer ganz leise.“'),
        L('„Ich bin FAST ganz leise!“'),
        R('„Einmal hat er hochgeguckt und gesagt: ‚Die Lüftung ist heute aber gut erzogen.‘ Da wussten wir, dass er es weiß.“'),
      ],
    ],
    repeats: [[L('„Habt ihr alle fünf Marken? Ich hatte auch mal eine! Ich hab sie VERSCHLUCKT!“'), R('„Es war ein Knopf.“')]],
  };
}

const GUN_TOPICS: Topic[] = [
  {
    id: 'gun3.luft',
    label: '„Wart ihr das heute die ganze Zeit in der Lüftung?“',
    lines: [
      L('„NEIN! … Doch.“'),
      R('„Er hat ‚noch mal‘ gerufen. Ich habe gesagt: ‚Man hört dich.‘ Da hat er noch lauter gerufen, damit man ihn besser hört.“'),
      L('„Es hat so schön RATSCH gemacht! Da kann man doch nicht STILL sein!“'),
    ],
  },
  {
    id: 'gun3.hockey',
    label: '„Wie steht es eigentlich beim Air-Hockey?“',
    lines: [
      L('„Wir FÜHREN!“'),
      R('„Es steht unentschieden. Seit sechs Jahren. Er gleicht immer aus, bevor er schlafen geht.“'),
      ME('„Warum denn das?“'),
      R('„Er sagt, sonst kommen wir vielleicht nicht wieder.“'),
      ME('„Und? Würdet ihr dann nicht mehr kommen?“'),
      L('„DOCH! Aber das sagen wir ihm NICHT!“'),
    ],
  },
];
export const gunTopics3 = (s: GameState): Topic[] => (abend(s) && !s.flag('k3.gesendet') ? [] : GUN_TOPICS);

// ---------------------------------------------------------------------------
// Z0TTL-77
// ---------------------------------------------------------------------------

export function zottlStage3(s: GameState): Stage {
  if (vorbei(s))
    return {
      id: 'zo3.nachher',
      scenes: [
        [
          ZO('„Ich hab ihm ein neues Schild für die Außentür gemalt. ‚OFFEN‘. Ganz schlicht.“', 'grin'),
          ME('„Nur ‚offen‘?“'),
          ZO('„In vier Farben, mit Kometen, einer Orgel und einem kleinen Wels.“', 'sorry'),
          ZO('„Schlicht für MEINE Verhältnisse.“', 'grin'),
        ],
      ],
      repeats: [[ZO('„Wenn SPIELER 3 mal vorbeikommt, braucht der auch ein Schild. Ich lass vorsichtshalber eins frei.“', 'grin')]],
    };
  if (s.room === 'kulisse')
    return verbenDone(s)
      ? {
          id: 'zo3.kulisse2',
          scenes: [
            [
              ZO('„Es fährt! Ich streich das Meer, und dann FÄHRT da einer drauf!“', 'grin'),
              ME('„Und? Färbt es ab?“'),
              ZO('„Ein bisschen. Knut hat jetzt einen blauen Löffel. Ich finde, der steht ihm.“', 'sorry'),
            ],
          ],
          repeats: [[ZO('„Ich mach hier noch den Rand fertig. Ein Meer ohne Rand läuft ja aus!“', 'grin')]],
        }
      : {
          id: 'zo3.kulisse',
          scenes: [
            [
              ZO('„Psst, ich bin gar nicht da! Ich mal nur die Wellen nach. Drei fehlen noch!“', 'grin'),
              ME('„Wo hast du denn das Blau her?“'),
              ZO('„Auf der Dose steht ‚Blau, fast‘. Ich hab umgerührt. Jetzt ist es ‚Blau, endlich‘!“', 'grin'),
            ],
            [
              ZO('„Neun Schilder, und auf jedem steht, was man tun soll! Und dann TUT das Spiel das! Weißt du, was passiert, wenn ICH ‚Nicht anfassen‘ schreibe?“', 'grin'),
              ME('„Alle fassen es an.“'),
              ZO('„ALLE! Sogar ich! Ich wollte nur gucken, ob es schon trocken ist!“', 'sorry'),
            ],
          ],
          repeats: [[ZO('„Vorsicht bei der zweiten Welle von links. Die ist noch ganz frisch.“', 'sorry')]],
        };
  if (abend(s) || s.flag('k3.danach'))
    return zottlDa(s)
      ? {
          id: 'zo3.abend2',
          scenes: [
            [
              ZO('„Da drüben blinkt’s! Soll ich ein Schild dranmachen? ‚Blinkt‘?“', 'grin'),
              ME('„Ich glaub, das sieht man auch so.“'),
              ZO('„Das sagen immer alle. Und dann kommt doch wieder einer und fragt: ‚Blinkt das?‘“', 'grin'),
            ],
          ],
          repeats: [[ZO('„Geh ruhig schon gucken, ich komm nach! Ich muss nur kurz den Pinsel auswaschen!“', 'grin')]],
        }
      : {
          id: 'zo3.abend',
          scenes: [
            [
              ZO('„Ich war noch nie in Flügel C! Und weißt du, was das Verrückte ist? Hier ist schon alles beschriftet! Ich hab fast geweint!“', 'grin'),
              ME('„Ist das denn schlimm für dich?“'),
              ZO('„Schlimm? Ich hab das Gefühl, ich hab einen Brieffreund, und wir haben uns nur noch nie geschrieben!“', 'grin'),
            ],
          ],
          repeats: [[ZO('„Da drüben am Fenster blinkt’s! Geh gucken, ich komm nach!“')]],
        };
  if (passwortDone(s))
    return {
      id: 'zo3.duo',
      scenes: [
        [
          ZO('„Das Schild ist fertig! ‚PUBLIKUM‘! Mit Rahmen! Jetzt mal ich noch ein zweites: ‚BITTE NICHT VORSAGEN‘!“', 'grin'),
          ME('„Sagt denn jemand vor?“'),
          ZO('„Noch nicht. Aber Links holt schon die ganze Zeit Luft.“', 'sorry'),
        ],
      ],
      repeats: [[ZO('„Spiel ruhig weiter! Ich mal solange ganz leise. Das hab ich heute am Meer geübt!“', 'grin')]],
    };
  if (enthuellt(s))
    return {
      id: 'zo3.heft',
      scenes: [
        [
          ZO('„Weißt du, was mich an Passwörtern fertigmacht? Man darf sie nirgends DRANSCHREIBEN!“', 'sorry'),
          ME('„Das ist ja gerade der Sinn.“'),
          ZO('„Ein Schild, das keiner lesen darf! Wer denkt sich denn so was AUS?“', 'grin'),
        ],
      ],
      repeats: [[ZO('„Hast du das ZU ZWEIT da oben gesehen? Das ist von HAND gemalt! Von HAND!“', 'grin')]],
    };
  return {
    id: 'zo3.hub',
    scenes: [
      [
        ZO('„Hier ist ALLES beschriftet! Sogar die Leiter! Da steht ‚Leiter‘ dran!“', 'grin'),
        ME('„Dann gibt es für dich ja gar nichts mehr zu tun.“'),
        ZO('„Doch! Ich fahr rum und LESE! Weißt du, wie schön das ist, wenn man es mal nicht selber schreiben musste?“', 'grin'),
      ],
      [
        ZO('„Hast du gesehen, wie er das R malt? Da ist unten so ein kleiner Schwung dran. Den macht er, ohne dass er es merkt!“', 'grin'),
        ME('„Hast du es ihm gesagt?“'),
        ZO('„Bloß nicht! Dann merkt er’s ja! Und dann ist der Schwung WEG!“', 'sorry'),
      ],
      [
        ZO('„Er hat mich seinen kleinsten Pinsel halten lassen! Zwei Haare breit! Mit dem malt er die i-Punkte!“', 'grin'),
        ME('„Und? Hast du damit was gemalt?“'),
        ZO('„Ich hab mich nicht getraut. Ich hab mir den Punkt nur GEDACHT. Er war sehr rund.“', 'sorry'),
      ],
    ],
    repeats: [[ZO('„Ich bin erst bei Regal zwei. Verrat mir nicht, wie es ausgeht!“', 'grin')]],
  };
}

const ZOTTL_TOPICS: Topic[] = [
  {
    id: 'zo3.k',
    label: '„Was ist an dem K von KULISSE so besonders?“',
    when: zottlDa,
    lines: [
      ZO('„Guck’s dir doch an! Der Strich ist GERADE! Und die zwei schrägen treffen sich genau da, wo sie sollen! Bei mir treffen die sich immer erst beim nächsten Buchstaben!“', 'grin'),
      ME('„Das ist mir noch nie aufgefallen.“'),
      ZO('„Das ist ja das Gute! Ein richtig gutes K merkt man gar nicht. Man liest einfach drüber weg.“', 'grin'),
    ],
  },
  {
    id: 'zo3.tuer',
    label: '„Und da war wirklich eine Tür ohne Schild?“',
    when: zottlDa,
    lines: [
      ZO('„Eine GANZE Tür! Hinten am Gebäude! Ich bin dreimal dran vorbeigerollt! Nichts! Nicht mal ‚Tür‘!“', 'grin'),
      ME('„Und dann bist du einfach reingegangen?“'),
      ZO('„Ich hab erst noch ‚Tür‘ drangeschrieben. Damit der Nächste Bescheid weiß.“', 'sorry'),
    ],
  },
  {
    id: 'zo3.bitte',
    label: '„Was schreibst du eigentlich am liebsten?“',
    lines: [
      ZO('„‚Bitte‘! Das passt auf jedes Schild, und alle werden sofort viel netter!“', 'grin'),
      ME('„Auf deinen Schildern steht aber meistens ‚Nicht‘.“'),
      ZO('„Ja! Aber immer mit ‚Bitte‘ DAVOR!“', 'grin'),
    ],
  },
  {
    id: 'zo3.farbe',
    label: '„Welche Farben hast du eigentlich dabei?“',
    lines: [ZO('„Gelb, Rot und Weiß ich nicht mehr!“', 'grin'), ME('„Weiß?“'), ZO('„Nee. ‚Weiß ich nicht mehr.‘ So hab ich die genannt. Ich glaub, es ist Grün.“', 'sorry')],
  },
];
export const zottlTopics3 = (s: GameState): Topic[] => (abend(s) && !s.flag('k3.gesendet') ? [] : ZOTTL_TOPICS);
