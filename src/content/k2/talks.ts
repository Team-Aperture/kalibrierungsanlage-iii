/**
 * Everything the cast of Kapitel 2 says when the player simply talks to them. Scenes that
 * belong to an event stay in the room scripts.
 *
 * Voices: H1 (amber) looks twice and finishes every sentence. HATZZ (mint) is already at
 * the next one. B-RADF1SH takes his time. Jokes are spoken out loud, nobody has to guess
 * them, and nothing in here gives the solution of a puzzle away.
 */

import { MAENGEL } from '../../state/k2';
import type { KeyId } from '../../game/k2/companions';
import type { Stage, Topic } from '../../game/k1/talk';
import { dawn, doorOpen, gathered, hasLenses, hasSeal, level, remiOut, signed, underway, upstairs } from '../../game/k2/story';
import type { GameState } from '../../state/gameState';
import { BEIDE, BF, H1, H2, HZ, L, ME, N, R, RM, VT, ZO } from '../k1/lines';
import { MANGEL_NAME, MANGEL_PLACE } from './maengel';
import { hutGefunden } from '../../game/k2/hut';
import { HUT_BRAD, HUT_GUN, HUT_H1, HUT_HATZZ, HUT_REMI, HUT_VERGESSEN, HUT_VTGM, HUT_WORT, HUT_ZOTTL } from './hut';

const ZAHL = ['null', 'einer', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben'];
/** „a, b und c“ */
const list = (w: string[]): string => (w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} und ${w[w.length - 1]}`);

// ---------------------------------------------------------------------------
// H1
// ---------------------------------------------------------------------------

function h1Stage(s: GameState): Stage {
  if (dawn(s))
    return {
      id: 'h1.morgen',
      scenes: [
        [
          H1('„Ich habe das Schild jetzt dreimal gelesen. Da steht wirklich Wegbegleitung.“'),
          HZ('„Und beim vierten Mal?“'),
          H1('„Beim vierten Mal prüfe ich es nicht mehr. Da lese ich es einfach nur gern.“', 'froh'),
        ],
        [
          H1('„Die Sonne ist heute um sieben Uhr einundvierzig aufgegangen. In B-RADF1SHs Kalender steht sieben Uhr vierzig.“', 'skeptisch'),
          HZ('„Schreibst du einen Zettel?“'),
          H1('„… Nein. Heute lasse ich das der Sonne mal durchgehen.“', 'froh'),
        ],
      ],
      repeats: [
        [H1('„Wenn du irgendwohin gehst, und du willst nicht allein gehen: Wir sind da. Das ist jetzt offiziell. Es steht auf einem Schild.“', 'froh')],
        [H1('„HATZZ hat dem Bus gewinkt. Ohne Hände. Ich habe zugesehen und kann dir trotzdem nicht erklären, wie.“', 'froh')],
      ],
    };
  // What belongs to the roof and to the platform is only said there: the lift still runs, and one can go down again.
  if (upstairs(s) && s.room === 'dach')
    return {
      id: 'h1.dach',
      scenes: [
        [
          H1('„Ich vergesse jedes Mal, wie weit man von hier gucken kann. Drinnen denkt man irgendwann, die Welt hört an der nächsten Wand auf.“'),
          ME('„Und hier oben?“'),
          H1('„Hier oben hört sie überhaupt nicht auf. Das ist schön, aber man kann es sehr schlecht prüfen.“', 'froh'),
        ],
        signed(s)
          ? [
              H1('„Jetzt steht jemand drin, den wir nicht selbst hineingeschrieben haben.“', 'froh'),
              HZ('„Wir hatten vorher zwei Einträge! Einen von H1 und einen von mir!“'),
              H1('„Und wir haben beide jedes Mal so getan, als wären wir überrascht.“'),
            ]
          : [
              H1('„Die Dose ist noch da. Ich habe geguckt, aber nur aus dem Augenwinkel, damit ich nichts verrate.“'),
              HZ('„Du guckst da die ganze Zeit hin!“'),
              H1('„Ich gucke daneben. Mit Absicht.“'),
            ],
      ],
      repeats: signed(s)
        ? [[H1('„Bleib ruhig noch ein bisschen. Vor uns hat hier oben noch nie jemand gesessen, ohne etwas zu suchen.“')]]
        : [[H1('„Wo die Dose steckt, sage ich nicht. Ich sage nur so viel: Wenn man ganz oben auf einem Dach steht und trotzdem warme Luft an den Füßen hat, ist man ziemlich nah dran.“')]],
    };
  if (gathered(s) && !upstairs(s) && s.room === 'lichthof')
    return {
      id: 'h1.buehne',
      scenes: [
        [
          H1('„Zwei Plätze, sieben Leute und vier Eigenheiten. Ich habe schon angefangen zu rechnen, aber HATZZ redet immer dazwischen.“', 'skeptisch'),
          HZ('„Drei! Achtzehn! Blau!“', 'froh'),
          H1('„Siehst du.“'),
        ],
        [
          H1('„Darf ich dich etwas bitten? Lass mich nicht mit GUN1-BANDE allein. Die beiden gucken mich an, als wäre ich der letzte Zwieback in der Packung.“'),
          L('„Wir gucken nur!“'),
          R('„Wir gucken. Und wir haben einen Beutel dabei.“'),
          H1('„Das meine ich.“', 'erstaunt'),
        ],
      ],
      repeats: [[H1('„An der Lastenbühne steht MAX. 2 PERSONEN. Ich habe nachgezählt. Wir sind mehr.“')]],
    };
  if (gathered(s) || upstairs(s)) return h1Back;
  if (s.room === 'lichthof') {
    if (doorOpen(s))
      return remiOut(s)
        ? { id: 'h1.wartet', scenes: [[H1('„Hast du das gesehen? Wir haben nichts aufgeschlossen. Wir haben nur ‚drei‘ gesagt.“', 'erstaunt'), HZ('„Und er ist einfach mitgekommen!“', 'froh'), H1('„Ich muss darüber nachdenken. Es hat sich nämlich genauso angefühlt.“', 'froh')]], repeats: [[H1('„Hinter der runden Tür steht die Lastenbühne. Nach dir. Ich gucke von hinten, ob alle dabei sind.“')]] }
        : {
            id: 'h1.remi',
            scenes: [
              [
                H1('„Da war er wieder. Ich zähle seit heute Abend mit. Das war Runde vierundfünfzig.“', 'skeptisch'),
                HZ('„Vielleicht macht es ihm Spaß!“'),
                H1('„Er hat ‚Ich steig gleich aus‘ gerufen und ist dabei einen Schritt nach hinten gegangen. So sieht Spaß nicht aus.“'),
              ],
            ],
            repeats: [[H1('„Stell dich mal mit uns an den Aufzug. Ich glaube, ich habe eine Idee. Das passiert mir selten vor HATZZ.“')]],
          };
    if (level(s))
      return {
        id: 'h1.tuer',
        scenes: [
          [
            H1('„Diese Tür war beim Vorab-Lauf unsere letzte. Alles andere hatten wir durch. Dann standen wir hier und hatten zwei Augen zu wenig.“'),
            HZ('„B-RADF1SH ist extra hochgekommen! Da waren es schon drei!“'),
            H1('„Und weil dann immer noch ein Loch frei war, ist er zwischen den beiden letzten hin- und hergelaufen. So schnell er konnte. Die Tür hat es leider gemerkt.“'),
            HZ('„Das war das einzige Mal, dass ich ihn hab RENNEN sehen!“', 'froh'),
            ME('„Und wie seid ihr dann aufs Dach gekommen?“'),
            H1('„Am letzten Abend stand sie einfach offen. Daran hing ein Zettel: ‚Oben wird etwas sehr Großes angeschlossen. Die Tür drückt so lange alle vier Augen zu.‘“'),
            ME('„Etwas Großes?“'),
            HZ('„Mehr stand nicht drauf! Nur noch: ‚Das merkt ihr dann schon!‘“', 'froh'),
          ],
        ],
        repeats: [
          hasSeal(s) && hasLenses(s)
            ? [H1('„Wir haben das Siegel, wir haben die Linsen, und wir haben vier Augen. Ich habe es zweimal durchgezählt. Von mir aus kann es losgehen.“', 'froh')]
            : hasSeal(s)
              ? [H1('„Das Siegel haben wir. Es fehlen noch die vier Linsen. Die hat Z0TTL-77 im Fundbüro, eine Ebene tiefer.“')]
              : hasLenses(s)
                ? [H1('„Die Linsen haben wir. Es fehlt das Prüfsiegel. Dafür müssen HATZZ und ich auf die Prüfstrecke, das ist Ebene null.“')]
                : [H1('„Uns fehlen das Prüfsiegel und die vier Linsen. Das eine gibt es auf Ebene null, das andere auf Ebene eins. Man könnte sagen: Wir sind ein bisschen zu früh hier oben.“')],
        ],
      };
    return {
      id: 'h1.leuchter',
      scenes: [
        [
          H1('„Siehst du die Zettel? An jedem Ding hängt sein Gewicht. Das hat jemand gewogen und dann aufgeschrieben.“', 'erstaunt'),
          ME('„Und das ist ungewöhnlich?“'),
          H1('„In diesem Haus? Normalerweise steht da: ‚Finde es heraus.‘ Ich bin richtig gerührt.“', 'froh'),
        ],
        [
          HZ('„Ich finde, der sieht auch schief schön aus!“'),
          H1('„Er hängt genau vor der einzigen Tür, durch die wir müssen.“', 'skeptisch'),
          HZ('„Schön im Weg!“', 'froh'),
        ],
      ],
      repeats: [[H1('„Die Winde zieht ihn erst hoch, wenn alle Balken gerade hängen. Das finde ich vernünftig. Ich würde mich auch nicht schief hochziehen lassen.“')]],
    };
  }
  if (s.room === 'vorablauf')
    return hasSeal(s)
      ? {
          id: 'h1.strecke2',
          scenes: [
            [
              H1('„Ich habe nachgesehen, was die Maschine alles sagen kann. Es gibt ‚Geht noch‘, ‚Geht so‘ und ‚Geht nicht mehr‘.“'),
              ME('„Dann war das ja die beste Note.“'),
              H1('„Ja. Ich wollte es nur einmal laut hören.“', 'froh'),
            ],
          ],
          repeats: [[H1('„Von mir aus können wir weiter. Ich gucke nur noch einmal, ob ich etwas vergessen habe. … Nein. Ich gucke immer noch einmal.“')]],
        }
      : {
          id: 'h1.strecke',
          scenes: [
            [
              H1('„Das Pult hat nur einen Griff für uns beide. Ich fahre so, wie du drückst, und HATZZ fährt spiegelverkehrt.“'),
              ME('„Ist das Absicht?“'),
              H1('„Es war ein vertauschtes Kabel. Wir haben es gemeldet, und zurück kam: ‚Das ist so gewollt.‘ Seitdem ist es Absicht.“', 'skeptisch'),
            ],
            [
              H1('„Beim Vorab-Lauf standen wir auf der anderen Seite vom Pult. Wir haben gesteuert, und auf der Strecke fuhren zwei Bohnerwachsdosen.“'),
              HZ('„Die waren aber auch gut!“'),
              H1('„Ich gebe ungern zu, dass wir uns an ihnen messen müssen.“'),
            ],
          ],
          repeats: [[H1('„Lass dir Zeit. Wir fahren nicht gegen die Uhr. Wir fahren höchstens gegen die Wand.“')]],
        };
  if (s.room === 'fundbuero')
    return hasLenses(s)
      ? {
          id: 'h1.fach2',
          scenes: [
            [
              H1('„Hast du es gehört, als ich mein Fach aufgeschlossen habe? Dieses kleine Klack?“'),
              ME('„Ja, laut und deutlich.“'),
              H1('„Ich hatte vergessen, wie es von innen klingt.“', 'froh'),
            ],
          ],
          repeats: [[H1('„Zwölf Fächer offen, und nichts ist mehr drin. Ich muss dreimal hinsehen, um das schön zu finden. Aber beim dritten Mal geht es.“')]],
        }
      : {
          id: 'h1.fach',
          scenes: [
            [
              H1('„Zwölf Fächer, und die Schlüssel dazu liegen in den Fächern. Das hat jemand mit sehr viel Ordnungssinn gemacht und mit sehr wenig Weitblick.“', 'skeptisch'),
              ZO('„Danke!“', 'grin'),
              H1('„… Das war nur zur Hälfte ein Lob.“'),
              ZO('„Die Hälfte nehm ich!“', 'grin'),
            ],
            [
              H1('„Weißt du, woran man merkt, dass ein Schlüssel nervös ist? Er zählt seine Zacken.“'),
              ME('„Und? Sind noch alle da?“'),
              H1('„Ja. Seit dem ersten Tag. Ich zähle trotzdem immer noch einmal nach.“', 'froh'),
              HZ('„Bei mir auch! Glaub ich! Ich hab vorher nie gezählt!“', 'froh'),
            ],
          ],
          repeats: [[H1('„Ich schließe auf, was immer du willst. Such dir nur vorher gut aus, was.“')]],
        };
  // Once the round door is open the plate has gone up the stairs with B-RADF1SH: nothing here to look small any more.
  if (s.room === 'werkstatt' && !doorOpen(s))
    return {
      id: 'h1.werkstatt',
      scenes: [
        [
          H1('„Von hier sieht die Platte viel kleiner aus. Als wir daran hingen, war sie ungefähr so groß wie die Welt.“'),
          HZ('„Und so gemütlich!“'),
          H1('„Du hast das alles auch verschlafen.“', 'froh'),
        ],
      ],
      repeats: [[H1('„B-RADF1SH hat seine Schrauben nach Größe sortiert. Ich könnte hier wohnen.“', 'froh')]],
    };
  return h1Way;
}

const h1Way: Stage = {
  id: 'h1.unterwegs',
  scenes: [
    [
      H1('„Falls du dich fragst, warum ich immer hinter dir bin: Von hinten sieht man, was einem aus der Tasche fällt.“'),
      ME('„Ist mir schon etwas herausgefallen?“'),
      H1('„Noch nicht. Aber ich bin vorbereitet.“'),
    ],
  ],
  repeats: [[H1('„Prüfstrecke, Fundbüro, Lichthof. Drei Orte, dann das Dach. Ich habe mir eine Liste gemacht. Sie ist sehr kurz, und ich lese sie trotzdem gern.“', 'froh')]],
};

/** Everybody else is waiting at the platform or on the roof, and the three have gone off through the house once more. */
const h1Back: Stage = {
  id: 'h1.zurueck',
  scenes: [
    [
      H1('„Oben warten jetzt alle auf uns. Ich habe trotzdem nichts dagegen, hier noch einmal nachzusehen. Ich sehe ohnehin alles zweimal nach.“'),
      ME('„Und wenn es ihnen zu lange dauert?“'),
      H1('„Dann zählt R-3MI durch, ob noch alle da sind, und kommt auf drei zu wenig. Das beschäftigt ihn eine ganze Weile.“', 'froh'),
    ],
  ],
  repeats: [[H1('„Sieh dich ruhig um. Ich merke mir so lange, wo es wieder nach oben geht. Das ist in diesem Haus nicht selbstverständlich.“')]],
};

const H1_TOPICS: Topic[] = [
  HUT_H1,
  {
    id: 'h1.schrauben',
    label: '„Warum sammelst du Schrauben?“',
    lines: [
      H1('„Weil jede Schraube irgendwo fehlt. Wenn ich eine finde, weiß ich: In diesem Haus wackelt gerade etwas. Ich weiß nur noch nicht, was.“'),
      ME('„Und findest du es heraus?“'),
      H1('„Meistens. Siebenundfünfzig von einundsechzig habe ich wieder untergebracht. Die anderen vier trage ich bei mir, falls ihnen noch einfällt, wo sie hingehören.“', 'froh'),
      HZ('„Eine davon ist von mir!“'),
      H1('„HATZZ, bitte. Das erzählen wir nicht jedem.“', 'erstaunt'),
    ],
  },
  {
    id: 'h1.erste',
    label: '„Wie war das, als ihr die Ersten wart?“',
    lines: [
      H1('„Still. Man stellt sich vor, dass man als Erster alles zuerst sieht. Das stimmt auch. Aber vor allem ist noch niemand da, den man fragen kann.“'),
      HZ('„Wir haben trotzdem gefragt!“'),
      H1('„Sehr viel sogar. Und jedes Mal, wenn wir irgendwo gefragt haben, wohin es geht, hing dort am nächsten Tag ein Schild.“'),
      ME('„Dann sind die ganzen Schilder von euch?“'),
      H1('„Nein, die sind von den Leuten, die sie aufgehängt haben. Von uns sind nur die Stellen, an denen vorher keins war.“', 'froh'),
    ],
  },
  {
    id: 'h1.takt',
    label: '„Welches Rätsel war für euch das schwerste?“',
    lines: [
      H1('„Eins, bei dem stand: ‚Dazwischen liegt genau ein Takt.‘ Ich habe das so verstanden, dass die beiden direkt nebeneinander sind.“'),
      HZ('„Und ich hab gesagt, dazwischen heißt dazwischen!“'),
      H1('„Danach haben wir einen Abend lang nicht miteinander gesprochen.“'),
      HZ('„Zehn Minuten!“'),
      H1('„Es hat sich angefühlt wie ein Abend.“', 'traurig'),
      ME('„Und wer hatte recht?“'),
      H1('„Am nächsten Tag wurde der Satz geändert. Ich würde sagen: beide.“', 'froh'),
    ],
  },
  {
    id: 'h1.festhaengen',
    label: '„War es schlimm, so lange festzuhängen?“',
    lines: [
      H1('„Am Anfang habe ich die Tage gezählt. Dann habe ich gemerkt, dass HATZZ auch zählt, nur lauter und in einer anderen Reihenfolge.“'),
      HZ('„Eins, zwei, ganz viele!“', 'froh'),
      H1('„Schlimm war es nicht. Es gab nur sehr lange nichts zu prüfen, und dabei kommt man auf Gedanken.“'),
      ME('„Auf was für welche?“'),
      H1('„Ob ein Schlüssel noch ein Schlüssel ist, wenn es kein Schloss mehr dazu gibt. Aber sag HATZZ nichts davon.“', 'traurig'),
      HZ('„Ich bin direkt neben dir!“'),
      H1('„Ja. Das war auch die ganze Zeit schon das Problem.“'),
    ],
  },
  {
    id: 'h1.maengel',
    label: '„Was steht auf der Mängelliste?“',
    when: (s) => s.k2.maengel.length > 0 && s.k2.maengel.length < MAENGEL.length && !upstairs(s),
    again: true,
    lines: (s) => {
      const left = MAENGEL.filter((m) => !s.k2.maengel.includes(m));
      const floors = [...new Set(left.map((m) => MANGEL_PLACE[m]))];
      return [
        H1(`„Bis jetzt: ${list(MAENGEL.filter((m) => s.k2.maengel.includes(m)).map((m) => MANGEL_NAME[m]))}.“`),
        // The places are written in the accusative: both sentences need them after „zeigt auf“.
        H1(left.length === 1 ? `„Es fehlt noch einer. Mein Gefühl zeigt auf ${floors[0]}.“` : `„Mein Gefühl sagt, dass es noch ${ZAHL[left.length]} sind. Und mein Gefühl zeigt auf: ${list(floors)}.“`),
        HZ('„Und meins zeigt auf den Aufzug! Aber das macht es immer!“', 'froh'),
      ];
    },
  },
  {
    id: 'h1.signal',
    label: '„Habt ihr auf Kanal 0 nach mir gerufen?“',
    when: (s) => level(s) || hasSeal(s) || hasLenses(s),
    lines: [
      H1('„Kanal 0? Nein. Wir haben geschlafen. HATZZ hat zwar im Schlaf gemorst, aber immer nur ‚Hunger‘.“'),
      HZ('„Schlüssel haben gar keinen Hunger! Das war ja das Schlimme an dem Traum!“', 'erstaunt'),
      H1('„Erzähl mal. Wie klingt es?“'),
      ME('„Sechs Sekunden lang, und immer gleich. Genau das Geräusch, das der HINWEIS-Knopf macht.“'),
      H1('„Immer gleich, sagst du? Dann hat da niemand Angst. Wer Angst hat, wird schneller. Da hat jemand sehr viel Geduld.“', 'skeptisch'),
      N('Das ist ein beruhigender Gedanke. Ungefähr vier Sekunden lang.'),
    ],
  },
];

// ---------------------------------------------------------------------------
// HATZZ
// ---------------------------------------------------------------------------

function hatzzStage(s: GameState): Stage {
  if (dawn(s))
    return {
      id: 'hz.morgen',
      scenes: [
        [
          HZ('„Der Hebel war für das Schild! Ich hab das große Schild angemacht!“', 'froh'),
          H1('„Du wusstest nicht, wofür er ist.“'),
          HZ('„Nein! Und stell dir vor, ich hätte ihn nicht gezogen! Dann wüssten wir es immer noch nicht!“', 'froh'),
          H1('„… Ich suche seit einer Stunde nach dem Fehler in diesem Satz.“', 'skeptisch'),
        ],
        [
          HZ('„Weißt du, was auch schön ist? Wenn man jemanden irgendwohin begleitet, muss man danach zurück. Und dann ist man noch mal unterwegs!“', 'froh'),
          ME('„Und wenn man wieder zu Hause ist?“'),
          HZ('„Dann hängt da eine Platte, und auf der Platte steht unser Name! Und diesmal OHNE Schrauben!“', 'froh'),
          H1('„Das mit den Schrauben habe ich mir schriftlich geben lassen.“', 'froh'),
        ],
      ],
      repeats: [[HZ('„Wo gehen wir als Nächstes hin? Egal! Ich komm mit!“', 'froh')], [HZ('„Ich mach das Schild ab jetzt jeden Abend an! Und morgens mach ich es aus! Und mittags guck ich, ob es noch geht!“', 'froh')]],
    };
  if (upstairs(s) && s.room === 'dach')
    return {
      id: 'hz.dach',
      scenes: [
        [
          HZ('„Himmel! Richtiger! Nicht so ein gemalter!“', 'froh'),
          H1('„Den gemalten mochtest du auch.“'),
          HZ('„Ich mag ja auch beide! Aber der hier macht Wind!“', 'froh'),
        ],
        signed(s)
          ? [HZ('„Du stehst drin! In unserem Buch! Auf derselben Seite wie wir! Das ist fast, als wärst du beim Vorab-Lauf dabei gewesen!“', 'froh'), ME('„Ich glaube, das war ich auch. Nur ein bisschen später.“'), HZ('„Ja! Du warst der Nachab-Lauf!“', 'froh')]
          : [HZ('„Soll ich dir verraten, wo die Dose ist? Ich verrat es dir! Sie ist unter dem …“'), H1('„HATZZ.“', 'skeptisch'), HZ('„… Himmel! Unter dem Himmel ist sie!“', 'froh'), H1('„Gut gerettet.“')],
      ],
      repeats: signed(s) ? [[HZ('„Wir warten jetzt auf die Sonne! Ich kann sehr gut warten! Ist sie schon da? Und jetzt?“')]] : [[HZ('„Du bist noch ganz kalt! Also, bei der Dose! Dir selbst ist hoffentlich warm!“')]],
    };
  if (gathered(s) && !upstairs(s) && s.room === 'lichthof')
    return {
      id: 'hz.buehne',
      scenes: [
        [
          HZ('„Alle kommen mit! Alle! Früher waren wir hier oben immer nur zu zweit!“', 'froh'),
          H1('„Und jetzt sind wir so viele, dass wir ausrechnen müssen, wer zuerst darf.“'),
          HZ('„Das ist das schönste Problem, das wir je hatten!“', 'froh'),
        ],
        [
          HZ('„An der Bühne ist ein roter Knopf. Hast du den gesehen? Der ist sehr rot.“'),
          H1('„Darunter steht NOTHALT.“', 'skeptisch'),
          HZ('„Ich drück ihn nicht! Also, wenn einer guckt. Und wenn keiner guckt … dann weiß ich es ehrlich gesagt nicht.“'),
        ],
      ],
      repeats: [[HZ('„R-3MI hat gesagt, er macht bei allem mit, was ich vorhabe! Bei allem! Ich hab noch gar nichts vor, aber gleich!“', 'froh')]],
    };
  if (gathered(s) || upstairs(s)) return hzBack;
  if (s.room === 'lichthof') {
    if (doorOpen(s))
      return remiOut(s)
        ? { id: 'hz.wartet', scenes: [[HZ('„Er ist ausgestiegen! Mit uns! Auf drei!“', 'froh'), H1('„Ich habe bis drei gezählt. Du bist bei zwei gesprungen.“'), HZ('„Deshalb hat es ja geklappt! Es war ein Mittelwert!“', 'froh')]], repeats: [[HZ('„Zum Dach geht es durch das Runde! Los, los, los!“', 'froh')]] }
        : { id: 'hz.remi', scenes: [[HZ('„R-3MI ist schon wieder vorbeigefahren! Er hat gewinkt!“', 'froh'), H1('„Er hat sich festgehalten. Mit der einen Hand. Mit der anderen auch.“', 'skeptisch'), HZ('„… Oh. Dann war das gar kein Winken.“', 'traurig')]], repeats: [[HZ('„Wir könnten ihn abholen! Am Aufzug! Komm mal mit hin!“')]] };
    if (level(s))
      return {
        id: 'hz.tuer',
        scenes: [
          [
            HZ('„Weißt du, was ich an der Tür mag? Man kriegt sie nicht allein auf! Nie! Egal, wie schlau man ist!“', 'froh'),
            H1('„Die meisten finden das unpraktisch.“'),
            HZ('„Die meisten haben ja auch keinen H1!“', 'froh'),
            H1('„…“', 'froh'),
          ],
        ],
        repeats: [
          hasSeal(s) && hasLenses(s)
            ? [HZ('„Wir haben alles! Los! Tür! Jetzt! Bitte!“', 'froh')]
            : hasSeal(s)
              ? [HZ('„Die Linsen fehlen noch! Ohne die sieht man durch die Löcher nur Loch! Die sind im Fundbüro, bei Z0TTL-77!“')]
              : hasLenses(s)
                ? [HZ('„Uns fehlt noch das Siegel! Wir müssen auf die Prüfstrecke! Ich will sowieso noch mal hin, da ist es so schön eckig!“')]
                : [HZ('„Wir brauchen noch das Siegel und die Linsen! Prüfstrecke und Fundbüro! Oder andersrum! Such du aus!“')],
        ],
      };
    return {
      id: 'hz.leuchter',
      scenes: [
        [
          HZ('„Das ist alles verloren gegangen und dann nie abgeholt worden! Und jetzt ist es ein Leuchter!“', 'froh'),
          H1('„Die Taucherglocke vermisst bis heute jemand.“'),
          HZ('„Das ist ein Taucherhelm!“'),
          H1('„Dann vermisst ihn vielleicht deshalb keiner. Ich habe es falsch auf den Zettel geschrieben.“', 'erstaunt'),
        ],
      ],
      repeats: [[HZ('„Häng doch einfach mal irgendwas irgendwohin! Man sieht dann ja, ob es schief ist! Das ist das Tolle an schief!“', 'froh')]],
    };
  }
  if (s.room === 'vorablauf')
    return hasSeal(s)
      ? { id: 'hz.strecke2', scenes: [[HZ('„Geht noch! Hat die Maschine gesagt! Wir gehen noch!“', 'froh'), H1('„Es ist die Standardantwort. Sie hat das auch zu der Pflanze gesagt.“'), HZ('„Und die Pflanze lebt! Na also!“', 'froh')]], repeats: [[HZ('„Noch mal fahren? Nein? Schade! Später? Vielleicht später!“')]] }
      : {
          id: 'hz.strecke',
          scenes: [
            [
              HZ('„Ich fahr spiegelverkehrt, aber von mir aus gesehen fährt ja H1 spiegelverkehrt!“'),
              H1('„Das ist richtig, und es hilft uns überhaupt nicht.“', 'skeptisch'),
              HZ('„Aber es ist richtig!“', 'froh'),
            ],
            [
              HZ('„Wenn ich gegen eine Wand fahre, ist das nicht schlimm! Ich warte dann einfach, und H1 kann aufholen!“'),
              H1('„Dass du einmal freiwillig irgendwo wartest, hätte ich gern schriftlich.“', 'erstaunt'),
              HZ('„Schreib es auf! Ich unterschreib sofort! Ich warte nur nicht so lange, bis du fertig bist!“', 'froh'),
            ],
          ],
          repeats: [[HZ('„Drück irgendwas! Irgendwas passiert immer! Das ist das Beste an Pulten!“', 'froh')]],
        };
  if (s.room === 'fundbuero')
    return hasLenses(s)
      ? { id: 'hz.fach2', scenes: [[HZ('„Wir haben aufgeschlossen! Richtig! Mit Umdrehen!“', 'froh'), HZ('„Und wenn man will, kann man jetzt alles wieder zumachen, und dann … Nein. Offen ist schöner. Aber einmal war toll.“', 'froh'), H1('„Du hast bei jedem Fach laut ‚Klack‘ gerufen, HATZZ. Die Fächer machen das schon selbst.“'), HZ('„Aber nicht so FRÖHLICH!“', 'froh')]], repeats: [[hutGefunden(s) ? HZ('„Da oben im Regal ist jetzt Platz! Bei den fröhlichen Sachen! Da könnte man sich mal hinlegen! Also, ohne Hut!“', 'froh') : HZ('„Wem gehören eigentlich die Hüte da oben im Regal? Darf man die mal aufsetzen? Guck da mal nach! Bitte!“', 'froh')]] }
      : {
          id: 'hz.fach',
          scenes: [
            [
              HZ('„Such mir ein großes Fach aus! Oder ein schweres! Oder das, wo keiner hinwill!“', 'froh'),
              H1('„Such HATZZ das richtige aus. Wenn es geht.“'),
              HZ('„Das ist bestimmt auch gut!“', 'froh'),
            ],
          ],
          repeats: [[HZ('„Ich schließ was auf! Ich schließ heute wirklich was auf! Ich weiß noch nicht, was, aber ich freu mich schon!“', 'froh')]],
        };
  if (s.room === 'werkstatt')
    return {
      id: 'hz.werkstatt',
      scenes: [
        [
          HZ('„Der Hebel ist immer noch unten! Meinst du, da kommt noch was?“'),
          H1('„Es ist seit einer ganzen Weile nichts gekommen.“'),
          HZ('„Dann wird es was Großes! Große Sachen brauchen immer länger!“', 'froh'),
        ],
      ],
      repeats: [[HZ('„Soll ich ihn wieder hochmachen? Nur mal gucken? Nein? Na gut!“')]],
    };
  return hzWay;
}

const hzWay: Stage = {
  id: 'hz.unterwegs',
  scenes: [
    [
      HZ('„Ich freu mich so! Wir zeigen jemandem die Dose! Seit dem Vorab-Lauf freu ich mich darauf, und da kannten wir dich noch gar nicht!“', 'froh'),
      ME('„Auf wen hast du dich denn dann gefreut?“'),
      HZ('„Na, auf dich! Ich wusste nur noch nicht, dass du das bist!“', 'froh'),
    ],
  ],
  repeats: [[HZ('„Aufzug oder Aufzug? Ich nehm Aufzug!“', 'froh')]],
};

const hzBack: Stage = {
  id: 'hz.zurueck',
  scenes: [
    [
      HZ('„Oben warten alle auf uns! Und wir sind einfach noch mal los! Das ist das Beste am Warten: wenn es die anderen machen!“', 'froh'),
      H1('„Wir sehen nur kurz etwas nach, HATZZ.“'),
      HZ('„Ja! Kurz! Und danach noch mal kurz woanders!“', 'froh'),
    ],
  ],
  repeats: [[HZ('„Ich hab oben gesagt, wir sind gleich wieder da! Ich hab nicht gesagt, wie lang gleich ist!“', 'froh')]],
};

const HATZZ_TOPICS: Topic[] = [
  HUT_VERGESSEN,
  HUT_HATZZ,
  {
    id: 'hz.knopf',
    label: '„Drückst du wirklich jeden Knopf?“',
    lines: [
      HZ('„Natürlich! Ein Knopf, den keiner drückt, ist doch traurig! Der wartet sein ganzes Leben auf einen Finger!“'),
      H1('„Auf einem stand NICHT DRÜCKEN.“', 'skeptisch'),
      HZ('„Das hatte jemand anders geschrieben! Nicht der Knopf!“'),
      ME('„Und was ist dann passiert?“'),
      H1('„In drei Sektoren ist das Licht ausgegangen. Danach haben sie eine Klappe über den Knopf gebaut.“'),
      HZ('„Eine Klappe mit einem Griff! Jetzt kann man da sogar zweimal was machen!“', 'froh'),
    ],
  },
  {
    id: 'hz.traum',
    label: '„Was hast du die ganze Zeit geträumt?“',
    lines: [
      HZ('„Von einer Tür! Einer riesigen! Und ich pass genau hinein, und ich dreh mich, und sie geht auf, und dahinter ist … noch eine Tür! Die war noch schöner!“', 'froh'),
      H1('„Das hat HATZZ mir im Schlaf erzählt. Siebenmal.“'),
      ME('„Und was war hinter der zweiten?“'),
      HZ('„Da bin ich aufgewacht, und du warst da! Das zählt auch!“', 'froh'),
    ],
  },
  {
    id: 'hz.protokoll',
    label: '„Habt ihr mal etwas geschafft, ohne zu wissen, wie?“',
    lines: [
      HZ('„Ja! Da gab es eine Strecke, und wir hatten keine Ahnung, also haben wir einfach alles durchprobiert! Alles!“', 'froh'),
      H1('„Ich habe eine Liste geführt. Sie war länger als die Strecke.“'),
      HZ('„Und hinterher hat uns jemand den Knopf gezeigt, auf dem PROTOKOLL steht! Da stand alles drin! Die ganze Zeit!“'),
      ME('„Wart ihr sauer?“'),
      H1('„Wir haben einen Zettel geschrieben: ‚Da ist ein Knopf, den sieht man nicht.‘ Und dann haben sie ihn größer gemacht.“'),
      ME('„Ich hab ihn sofort gesehen. Ich wusste nicht, dass ich mich dafür bei jemandem bedanken kann.“'),
      HZ('„Kannst du! Bei uns!“', 'froh'),
      ME('„Danke.“'),
      H1('„… Bitte. Das hat noch nie jemand gesagt. Also, es wusste ja auch keiner.“', 'froh'),
    ],
  },
  {
    id: 'hz.streit',
    label: '„Streitet ihr euch eigentlich oft?“',
    lines: [
      HZ('„Andauernd! Das ist ja das Gute!“', 'froh'),
      H1('„Wer von uns allein etwas prüft, findet immer nur die Hälfte.“'),
      HZ('„Ich find die lustige Hälfte!“', 'froh'),
      H1('„Und ich die kaputte. Wenn HATZZ sagt: ‚Das ist super!‘, und ich sage: ‚Das ist gefährlich‘, dann haben wir meistens beide recht.“'),
      HZ('„Und dann wird es repariert und ist danach nur noch super!“', 'froh'),
    ],
  },
  {
    id: 'hz.strich',
    label: '„Warum schreibt ihr euch mit Bindestrich?“',
    lines: [
      HZ('„Weil der das Wichtigste ist! Ohne den wären wir nur zwei Schlüssel!“'),
      H1('„Mit ihm sind wir zwei Schlüssel, die sich nicht aus den Augen verlieren. Wenn jeder nur ein Auge hat, ist das wichtig.“'),
      H2('„Der Bindestrich sind wir beide.“', 'froh'),
      ME('„Habt ihr das gerade gleichzeitig gesagt?“'),
      H1('„Das üben wir nicht. Das passiert einfach.“', 'froh'),
    ],
  },
];

export function keyTalk(s: GameState, id: KeyId): { stage: Stage; topics: Topic[] } {
  return id === 'h1' ? { stage: h1Stage(s), topics: H1_TOPICS } : { stage: hatzzStage(s), topics: HATZZ_TOPICS };
}

/** H1 is off the plate and HATZZ still hangs on it, asleep: here nobody answers for HATZZ. */
export const H1_HALB: Stage = {
  id: 'h1.halb',
  scenes: [
    [
      H1('„HATZZ schläft noch. Hörst du das? So klingt es, wenn HATZZ nichts vorhat.“'),
      ME('„Ist das selten?“'),
      H1('„Ich höre es zum ersten Mal. Schraub bitte weiter, bevor ich mich daran gewöhne.“'),
    ],
  ],
  repeats: [[H1('„Ich zähle von hier aus mit: jede Schraube, die in die Schale fällt. Bis jetzt fehlt keine.“')]],
};

// ---------------------------------------------------------------------------
// B-RADF1SH
// ---------------------------------------------------------------------------

export function bradStage(s: GameState): Stage {
  if (dawn(s))
    return {
      id: 'bf.morgen',
      scenes: [
        [
          BF('„All die Jahre hab ich geguckt, ob etwas zu ist. Heute hab ich zum ersten Mal geguckt, wie es aussieht, wenn alles offen ist.“', 'schmunzeln'),
          ME('„Und?“'),
          BF('„Hell. Viel heller, als ich dachte.“', 'schmunzeln'),
        ],
      ],
      repeats: [[BF('„Ich geh gleich wieder runter. Über die Treppe. Falls jemand mitwill: Da passen mehr als zwei drauf.“', 'schmunzeln')]],
    };
  if (upstairs(s))
    return {
      id: 'bf.dach',
      scenes: [
        [
          BF('„Tee?“'),
          ME('„Du hast Tee dabei?“'),
          BF('„Ich hab auf der Treppe eine Pause gemacht. Und dann noch eine. Der Tee war fertig, da war von euch noch keiner zu sehen.“', 'schmunzeln'),
          ME('„Wie lange stehst du denn schon hier?“'),
          BF('„Zwei Kannen.“'),
        ],
      ],
      repeats: [[BF('„Lass dir von den beiden die Dose zeigen. Sie haben in jedem Brief davon geschrieben. In dem, den sie mir geschickt haben. Es war nur einer.“', 'schmunzeln')]],
    };
  if (underway(s))
    return {
      id: hasSeal(s) && !s.flag('talk.bf.siegel.0') ? 'bf.siegel' : 'bf.unterwegs',
      scenes:
        hasSeal(s) && !s.flag('talk.bf.siegel.0')
          ? [
              [
                HZ('„Wir haben das Siegel! Wir gehen noch! Steht drauf!“', 'froh'),
                N('B-RADF1SH nimmt die Plakette, hält sie ganz dicht vors Auge, dann ganz weit weg, und gibt sie zurück.'),
                BF('„Mhm. Passt.“'),
                H1('„Er hat ‚passt‘ gesagt. Ich kenne ihn seit Jahren. ‚Passt‘ ist bei ihm ungefähr ein Feuerwerk.“', 'erstaunt'),
                BF('„Passt ist viel.“', 'schmunzeln'),
              ],
            ]
          : [
              [
                BF('„Schon zurück? Habt ihr was vergessen?“'),
                HZ('„Nein! Wir wollten nur mal gucken, ob du noch da bist!“'),
                BF('„Bin ich.“'),
                HZ('„Super! Dann können wir ja wieder los!“', 'froh'),
                BF('„… Das hat mir jetzt richtig gutgetan. Ich weiß gar nicht, warum.“', 'schmunzeln'),
              ],
            ],
      repeats: [
        [BF('„Prüfstrecke für das Siegel. Fundbüro für die Linsen. Danach Lichthof. Und unterwegs nicht hetzen lassen. Außer von HATZZ, dagegen kann man nichts machen.“')],
        [BF('„Ich öle noch die unteren Scharniere. Die oberen beschweren sich lauter, aber die unteren tragen mehr.“')],
      ],
    };
  // Both are off the plate, and HATZZ is calling from the lever. (The plate's round stays at 2 after the second sitting.)
  if (s.k2.platte.solved)
    return {
      id: 'bf.frei',
      scenes: [
        [
          BF('„So. Beide draußen. Fünf Monate lang war es hier unten ruhig. Das ist jetzt wohl vorbei.“', 'schmunzeln'),
          ME('„HATZZ ruft die ganze Zeit vom Hebel herüber.“'),
          BF('„Mhm. Geh ruhig hin. Von allein hört das nicht auf.“'),
        ],
      ],
      repeats: [[BF('„Geh ruhig rüber zum Hebel. Ich komm nach. Ich leg nur vorher die Schrauben weg, nach Größe.“')]],
    };
  if (s.k2.platte.round === 2)
    return {
      id: 'bf.halb',
      scenes: [
        [
          BF('„Eins ist draußen, eins noch drin. Bei HATZZ sind es zwölf Schrauben. Vier mehr als bei H1.“'),
          H1('„Das war damals so eine Entscheidung. HATZZ hat bei der ersten Anprobe schon versucht, sich wieder loszuschrauben.“'),
          N('Aus der Schelle kommt ein leises Schnarchen. Es klingt zufrieden.'),
        ],
      ],
      repeats: [[BF('„Du schraubst, ich gucke. Und H1 guckt, ob ich richtig gucke.“', 'schmunzeln')]],
    };
  return {
    id: 'bf.vorher',
    scenes: [
      [
        BF('„Fang ruhig mit dem Deckel an. Der ist nur zum Üben, dahinter ist nichts. Also, dahinter ist ein zweiter Deckel.“'),
        ME('„Und dahinter?“'),
        BF('„Auch zum Üben.“', 'schmunzeln'),
      ],
    ],
    repeats: [
      [BF('„Immer eine Schraube über die andere. Die übersprungene fällt raus. Am Ende bleibt eine einzige, und die gehört in das rote Loch. Dann springt die Schelle auf.“')],
      [BF('„Wenn du dich verschraubst, nimmst du es zurück. Ich hab da mal einen ganzen Mittwoch lang nur zurückgenommen.“', 'schmunzeln')],
    ],
  };
}

/** Questions on arrival; whoever does not ask them at once can still do so until both are free. */
export const WAKE_TOPICS: Topic[] = [
  {
    id: 'bf.warum',
    label: '„Warum hat sie so lange niemand losgemacht?“',
    when: (s) => !s.k2.platte.solved,
    lines: [
      BF('„Versucht hab ich es. Jeden Montag. Montag ist hier Schraubentag.“'),
      BF('„Aber mit einem Auge kann man entweder gucken, wo man schraubt, oder gucken, ob was verrutscht. Ich hab mich jedes Mal für das Falsche entschieden.“', 'ernst'),
      ME('„Und oben Bescheid sagen? R-3MI und V-TGM sind doch seit dem Sommer wieder da.“'),
      BF('„Die Leitung war tot. Und hochfahren wollte ich nicht. Stell dir vor, die zwei wachen auf, und es ist keiner da.“', 'ernst'),
      N('Er sagt das so nebenbei, wie andere Leute das Wetter erwähnen. Fünf Monate lang hat B-RADF1SH hier unten gewartet, damit die beiden nicht allein aufwachen.'),
    ],
  },
  {
    id: 'bf.schlimm',
    label: '„Tut ihnen das weh, so festzuhängen?“',
    when: (s) => !s.k2.platte.solved,
    lines: [
      BF('„Nein. Einem Schlüssel tut so was nicht weh. Es ist ihm höchstens peinlich.“'),
      ME('„Und den beiden?“'),
      BF('„H1 ist es peinlich. HATZZ ist gar nichts peinlich. HATZZ langweilt sich, und glaub mir: Das ist für alle Beteiligten schlimmer.“', 'schmunzeln'),
    ],
  },
  {
    id: 'bf.vorablauf',
    label: '„Was heißt das eigentlich, Vorab-Lauf?“',
    when: (s) => !s.k2.platte.solved,
    lines: [
      BF('„Vorab heißt: vor allen anderen. Lauf heißt: Sie sind hauptsächlich gerannt. Also, HATZZ. H1 ist hinterher und hat aufgeschrieben, was dabei umgefallen ist.“', 'schmunzeln'),
      ME('„Und wenn sie etwas nicht herausbekommen haben?“'),
      BF('„Dann haben sie es laut gesagt. Dafür braucht man Mut. Die meisten nicken und gehen weiter und denken, es liegt an ihnen.“'),
      BF('„Nach jedem Zettel ist irgendwo ein Schild größer geworden. Oder ein Knopf. Oder ein Satz einfacher.“'),
      ME('„Bei mir war fast alles zu verstehen.“'),
      BF('„Mhm. Das meine ich.“', 'schmunzeln'),
    ],
  },
];

export const BRAD_TOPICS: Topic[] = [
  HUT_BRAD,
  {
    id: 'bf.schluessel',
    label: '„Warum hast du drei gleiche Schraubenschlüssel?“',
    when: (s) => !upstairs(s),
    lines: [
      BF('„Einen zum Benutzen. Einen, falls ich den ersten verlege.“'),
      ME('„Und den dritten?“'),
      BF('„Falls ich mich frage, wo der zweite ist.“', 'schmunzeln'),
      ME('„Und wo sind die anderen Größen?“'),
      BF('„Brauch ich nicht. In diesem Haus passt alles auf dieselbe Größe, vom Keller bis zum Dach. Das ist das Einzige hier, worauf ich mich blind verlassen würde.“'),
    ],
  },
  {
    id: 'bf.offen',
    label: '„Fehlt es dir, dass Türen zu sind?“',
    lines: [
      BF('„Nein.“'),
      // He is asked this at the workbench and on the roof: no oil can in the sentence.
      N('Er sagt eine Weile nichts mehr. Du denkst schon, das war die ganze Antwort.'),
      BF('„Weißt du, die Leute glauben immer, ich hätte gern zugeschlossen. Hab ich nie. Ich hab gern geprüft, ob es wieder aufgeht.“', 'ernst'),
      ME('„Das ist ein ziemlich großer Unterschied.“'),
      BF('„Mhm. Er hat nur auf keinem Schild gestanden.“', 'schmunzeln'),
    ],
  },
  {
    id: 'bf.hebel',
    label: '„Was macht der Hebel da an der Wand?“',
    when: (s) => !underway(s),
    lines: [
      BF('„Weiß ich nicht.“'),
      ME('„Aber du hast ihn doch frisch geölt.“'),
      BF('„Ja. Falls es irgendwann mal einer weiß, soll er nicht quietschen.“'),
      ME('„Und du hast ihn nie gezogen? Nicht ein einziges Mal?“'),
      BF('„Ich bin hier der Experte. Deshalb zieh ich ihn nicht.“', 'schmunzeln'),
    ],
  },
  {
    id: 'bf.nachhebel',
    label: '„Ist wegen des Hebels noch etwas passiert?“',
    when: (s) => underway(s) && !upstairs(s),
    lines: [
      BF('„Nichts. Ich hab überall hingehorcht. Kein Wasser, kein Rauch, keine Beschwerden.“'),
      BF('„Nur unter der Tür da drüben kommt auf einmal Licht durch. So gelbliches. Der Mond, nehm ich an.“', 'ernst'),
      H1('„Durch eine Tür im Keller?“', 'skeptisch'),
      BF('„Dann ist es ein sehr ehrgeiziger Mond.“', 'schmunzeln'),
    ],
  },
  {
    id: 'bf.tuer',
    label: '„Wohin geht eigentlich diese Tür?“',
    when: (s) => underway(s) && !upstairs(s),
    lines: (s) => {
      s.setFlag('k2.treppe');
      return [
        ME('„Wohin geht eigentlich diese Tür da? Die ganz normale?“'),
        BF('„Nach oben.“'),
        ME('„Aha.“'),
        N('Du wartest, ob noch etwas kommt. Es kommt nichts mehr. B-RADF1SH findet, die Frage ist beantwortet.'),
        HZ('„Kommt ihr? Wir wollen doch nach oben! Da kommt gerade eine Kabine!“'),
      ];
    },
  },
  {
    id: 'bf.kanal',
    label: '„Weißt du inzwischen, wer auf Kanal 0 gerufen hat?“',
    lines: [
      BF('„Nein. Ich hab die Leitung geprüft, vom einen Ende bis dahin, wo sie in die Wand geht.“'),
      ME('„Und?“'),
      BF('„Sie ist in Ordnung.“', 'ernst'),
      ME('„Das ist doch gut.“'),
      BF('„Hm. Dann hat wirklich jemand gerufen. Bei einer kaputten Leitung hätt ich besser geschlafen.“', 'ernst'),
    ],
  },
  {
    id: 'bf.kennen',
    label: '„Woher kennst du H1 und HATZZ?“',
    lines: [
      BF('„Vom Vorab-Lauf. Ich hab die Schlösser gebaut, und die beiden sind gekommen und haben sie ausprobiert.“'),
      BF('„Bei meinem ersten hat H1 gesagt: ‚Sehr durchdacht.‘ Und HATZZ hat gesagt: ‚Ich hab’s kaputt gemacht.‘ In derselben Sekunde.“', 'schmunzeln'),
      ME('„Und was hast du gemacht?“'),
      BF('„Ein besseres gebaut. Das haben sie auch kaputt gemacht. So sind wir Freunde geworden.“', 'schmunzeln'),
    ],
  },
];

// ---------------------------------------------------------------------------
// Fundbüro
// ---------------------------------------------------------------------------

export function zottlStage(s: GameState): Stage {
  if (dawn(s))
    return { id: 'zo.morgen', scenes: [[ZO('„Ich hab den Sonnenaufgang gerade in die Liste eingetragen. Unter ‚Gefunden‘.“', 'grin'), ME('„Und wenn ihn jemand abholen will?“'), ZO('„Dann sag ich: Ist schon weg. Kommt aber morgen wieder rein.“', 'grin')]], repeats: [[ZO('„Von hier oben ist die ganze Anlage ziemlich grau. Das ist kein Vorwurf. Das ist ein Plan.“', 'grin')]] };
  if (upstairs(s))
    return { id: 'zo.dach', scenes: [[ZO('„Es ist das erste Mal, dass ich ein Fundbüro zugemacht habe, weil alles gefunden war.“', 'grin'), ZO('„Ich hab das Schild umgedreht. Auf der Rückseite stand: ‚Bin gleich zurück‘. Das passt ja auch immer.“'), ME('„Und wenn jetzt noch jemand etwas sucht?“'), hutGefunden(s) ? ZO('„Dann liegt da ein Zettel: ‚Falls es ein Hut war: Bitte nach oben gucken.‘“', 'grin') : ZO('„Dann hab ich drei Hüte hingelegt. Mit einem Zettel: ‚Falls es ein Hut war.‘“', 'grin')]], repeats: [[ZO('„Diese Lüftungsrohre hätten gern Herzen. Ich spür so was.“', 'grin')]] };
  if (gathered(s))
    return { id: 'zo.buehne', scenes: [[ZO('„Ich dekorier auf der Fahrt auch nichts. Versprochen. Außer jemand fragt.“', 'grin'), L('„Ich frage!“'), VT('“Nobody is asking.”', 'Niemand fragt.', 'deadpan')]], repeats: [[ZO('„Ich warte gern. Warten kann man im Fundbüro sehr gut lernen, das liegt da überall herum.“')]] };
  if (hasLenses(s))
    return {
      id: 'zo.linsen',
      scenes: [
        [
          ZO('„Zwölf Fächer, alle offen, alle leer. Weißt du, was das für ein Fundbüro ist?“'),
          ME('„Ein arbeitsloses?“'),
          ZO('„Eins, das einen richtig guten Tag hatte.“', 'grin'),
        ],
        [
          H1('„Und was macht ein Fundbüro, wenn niemand mehr etwas sucht?“', 'traurig'),
          ZO('„Dann hab ich endlich Zeit für die, die gar nichts verloren haben. Die kommen auch. Die setzen sich auf die Stühle und erzählen ein bisschen.“'),
          H1('„Und das ist auch Arbeit?“'),
          ZO('„Das ist der gute Teil von der Arbeit.“', 'grin'),
          N('H1 sagt nichts dazu. Man sieht aber, dass sich H1 das merkt.'),
        ],
      ],
      repeats: [[ZO('„Linsen gibt es nur gegen Unterschrift. Du hast nicht unterschrieben. Ich hab ein Herz für dich gemalt, das gilt.“', 'grin')]],
    };
  return {
    id: 'zo.fund',
    scenes: [
      [
        ZO('„Ich mach hier nur die Vertretung. Die Stelle war ausgeschrieben, und dann hat jemand die Ausschreibung verloren.“'),
        ME('„Und wie hast du davon erfahren?“'),
        ZO('„Sie wurde hier abgegeben.“', 'grin'),
      ],
      [
        ZO('„Nach Farbe sortieren kann jeder. Ich sortiere nach Traurigkeit. Dann stehen die nebeneinander, die sich verstehen.“'),
        ME('„Und was ist am traurigsten?“'),
        ZO('„Einzelne Handschuhe. Die wissen ja genau, dass es noch einen gibt.“', 'sorry'),
      ],
    ],
    repeats: [
      [ZO('„Die Schließfächer sind gleich da drüben an der Wand. Nimm erst den kleinen Übungsschrank, da kann nichts schiefgehen. Da sind nur Handschuhe drin.“')],
      [ZO('„Eine Schere hätte ich da. Eine Brille auch. Und einen Dudelsack, aber der ist oben bei den glücklichen Sachen.“', 'grin')],
    ],
  };
}

/** Away from the counter there is only one thing left to ask. */
export const ZOTTL_TOPICS: Topic[] = [HUT_ZOTTL];
export const ZOTTL_FUND_TOPICS: Topic[] = [
  HUT_ZOTTL,
  {
    id: 'zo.weggeschlossen',
    label: '„Warum hast du die Linsen weggeschlossen?“',
    when: (s) => !hasLenses(s),
    lines: [
      ZO('„Weil sie so geguckt haben. Vier Linsen, und alle immer in meine Richtung. Da kann man nicht in Ruhe frühstücken.“', 'sorry'),
      ME('„Und warum in vier verschiedene Fächer?“'),
      ZO('„Damit sie sich nicht gegenseitig angucken. Das hätte ja nie aufgehört.“'),
      H1('„Das ist beinahe vernünftig. Ich finde nur die Stelle nicht, an der es aufhört.“', 'skeptisch'),
    ],
  },
  {
    id: 'zo.schluessel',
    label: '„Und die Schlüssel zu den Fächern liegen in den Fächern?“',
    when: (s) => !hasLenses(s),
    lines: [
      ZO('„Ordentlich, oder? Jeder Schlüssel hat ein eigenes Zuhause.“', 'grin'),
      ME('„Und wie kommt man da wieder ran?“'),
      ZO('„Das hab ich mich beim letzten Fach auch gefragt. Da war es aber schon zu.“', 'sorry'),
      ZO('„Ich hab dann in jedes Fenster einen Zettel geklebt. Jetzt weiß man wenigstens, was man nicht hat.“'),
    ],
  },
  {
    id: 'zo.regal',
    label: '„Warum sitzt GUN1-BANDE im Regal?“',
    when: (s) => !gathered(s),
    lines: [
      ZO('„Die beiden haben sich selbst abgegeben. Fundort: hier. Zustand: lebhaft.“', 'grin'),
      L('„Wir haben sogar eine Nummer!“'),
      R('„Wir haben einen Pfandzettel.“'),
      L('„Mit einer Nummer!“'),
      ZO('„Ich hab ihnen die mittlere Etage gegeben. Oben sind die glücklichen Sachen, unten die traurigen. In der Mitte sitzt, wer beides kann.“'),
    ],
  },
  {
    id: 'zo.schild',
    label: '„Weißt du, dass über dir FUNDBÜOR steht?“',
    when: (s) => s.k2.maengel.includes('schild'),
    lines: [
      ZO('„Klar. Das hab ich doch selbst gemalt.“', 'grin'),
      ME('„Und warum hast du es nicht verbessert?“'),
      ZO('„Weil jeder, der reinkommt, kurz hochguckt und sich freut, dass er etwas gefunden hat. In einem Fundbüro ist das ein guter Anfang.“', 'grin'),
      H1('„… Ich ziehe meine Meldung zurück.“', 'erstaunt'),
    ],
  },
];

export function gunStage(s: GameState): Stage {
  if (dawn(s))
    return { id: 'gun2.morgen', scenes: [[L('„Die Sonne hat mich zuerst angeguckt!“'), R('„Sie hat uns gleichzeitig angeguckt. Es ist eine sehr große Sonne.“'), L('„Aber ich hab zuerst zurückgeguckt!“'), R('„… Das kann sein. Ich hab geblinzelt.“')]], repeats: [[BEIDE('„Guten Morgen!“', 'beide_froh'), R('„Das haben wir gleichzeitig gesagt.“'), L('„Ich war einen Hauch früher.“')]] };
  if (upstairs(s))
    return { id: 'gun2.dach', scenes: [[L('„Hier oben glänzt ja alles!“'), R('„Das ist Raureif.“'), L('„Kann man den mitnehmen?“'), R('„Man kann. Aber man kommt nur mit Wasser an.“')]], repeats: [[R('„Pinguine fühlen sich auf Dächern wohl. Das steht in keinem Buch.“'), L('„Ich schreib es gerade rein!“')]] };
  if (gathered(s))
    return { id: 'gun2.buehne', scenes: [[L('„Wir dürfen nicht allein mit H1 fahren. Das ist nicht gerecht.“'), R('„Es ist gerecht. Es ist nur nicht nett.“'), L('„Ich wollte H1 doch bloß mal polieren!“'), R('„Mit dem Beutel?“'), L('„… Danach.“')]], repeats: [[R('„Links möchte zuerst fahren. Rechts möchte sicher fahren. Du siehst das Problem.“')]] };
  return {
    id: 'gun2.fund',
    scenes: [
      [
        L('„Psst. Wir sind verloren gegangen.“'),
        R('„Wir sind abgegeben worden. Das ist etwas anderes.“'),
        ME('„Von wem denn?“'),
        R('„Von uns.“'),
        L('„Wir sind reingekommen und haben gesagt: ‚Hier sind zwei Pinguine, vermisst die jemand?‘“'),
        R('„Dann haben wir uns umgesehen, und dann hat Z0TTL-77 gesagt: ‚Ich trag euch mal ein.‘“'),
        BEIDE('„Das Regal hat eine Heizung!“', 'beide_froh'),
      ],
      [
        L('„Auf unserem Zettel steht, was wir wert sind! Lies mal vor!“'),
        ME('„Da steht: ‚Wert: unbekannt‘.“'),
        L('„Weil er so hoch ist!“'),
        R('„Das kann ich leider nicht widerlegen.“'),
      ],
    ],
    repeats: [
      [L('„Kannst du ein Stück zur Seite gehen? Du stehst vor H1, und H1 glänzt so schön.“'), R('„Wir gucken nur.“'), L('„Noch.“')],
      [R('„Nach einem Jahr gehört man dem Finder. Wir haben uns selbst gefunden.“'), L('„Dann gehören wir uns! Das ist ja super!“')],
    ],
  };
}

export const GUN_TOPICS: Topic[] = [HUT_GUN];
export const GUN_FUND_TOPICS: Topic[] = [
  HUT_GUN,
  {
    id: 'gun2.glanz',
    label: '„Was gefällt euch hier am besten?“',
    lines: [
      L('„H1! H1 glänzt wie ein Löffel!“'),
      H1('„Ich möchte nicht wie ein Löffel glänzen.“', 'erstaunt'),
      R('„Wie ein sehr guter Löffel.“'),
      H1('„Auch dann nicht.“', 'skeptisch'),
      HZ('„Und ich?“'),
      L('„Du glänzt auch, aber du bewegst dich so viel. Das ist anstrengend zu sammeln.“'),
    ],
  },
  {
    id: 'gun2.remi',
    label: '„Habt ihr R-3MI gesehen?“',
    when: (s) => !remiOut(s),
    lines: [
      L('„Klar! Im Aufzug! Er kommt alle paar Minuten vorbei und winkt!“'),
      R('„Er winkt nicht. Er hält sich fest. Mit einer Hand hat es nicht mehr gereicht, da hat er die andere dazugenommen.“'),
      L('„Dann hat er mit dem Ellenbogen gewinkt!“'),
      R('„… Das hab ich auch gesehen. Das war ein Winken.“'),
    ],
  },
  {
    id: 'gun2.pinguine',
    label: '„Was macht ihr, wenn euch keiner abholt?“',
    when: (s) => !gathered(s),
    lines: [
      R('„Dann werden wir versteigert.“'),
      L('„Und wir bieten mit!“'),
      R('„Links bietet gegen Rechts. Wir haben das ausgerechnet. Es wird sehr teuer.“'),
      L('„Aber wir gewinnen auf jeden Fall!“'),
    ],
  },
];

export function vtgmStage(s: GameState): Stage {
  if (dawn(s))
    return {
      id: 'vt2.morgen',
      scenes: [
        [
          VT('“I used to switch off everything I could find. To save energy.”', 'Früher habe ich alles ausgeschaltet, was ich finden konnte. Um Strom zu sparen.', 'soft'),
          ME('„Und jetzt?“'),
          VT('“Now I would like to waste a little.”', 'Jetzt möchte ich gern ein bisschen verschwenden.', 'amused'),
        ],
      ],
      repeats: [[VT('“He is explaining the sunrise to the penguins. They have questions.”', 'Er erklärt den Pinguinen gerade den Sonnenaufgang. Sie haben Fragen.', 'amused')]],
    };
  if (upstairs(s))
    return { id: 'vt2.dach', scenes: [[VT('“There were stairs.”', 'Es gab eine Treppe.', 'deadpan'), ME('„Ja.“'), VT('“I have managed this building for years. There were stairs.”', 'Ich leite dieses Haus seit Jahren. Es gab eine Treppe.', 'deadpan'), ME('„Bist du sauer?“'), VT('“I am adding it to the list of things I did not ask.”', 'Ich setze es auf die Liste der Dinge, nach denen ich nicht gefragt habe.', 'soft')]], repeats: [[VT('“The tea is good. Do not tell the fish I said that. He will say it fits.”', 'Der Tee ist gut. Sag dem Fisch nicht, dass ich das gesagt habe. Er sagt sonst nur: Passt.', 'amused')]] };
  if (gathered(s))
    return {
      id: 'vt2.buehne',
      scenes: [
        [
          VT('“I have made a list of who should not be alone with whom.”', 'Ich habe eine Liste gemacht, wer mit wem nicht allein sein sollte.'),
          ME('„Ist sie lang?“'),
          VT('“Four lines. I am proud of everybody.”', 'Vier Zeilen. Ich bin auf alle stolz.', 'amused'),
        ],
      ],
      repeats: [[VT('“You crank, I crank. That is how it works now. I like it.”', 'Mal kurbelst du, mal kurble ich. So läuft das jetzt. Mir gefällt das.', 'soft')]],
    };
  if (remiOut(s))
    return {
      id: 'vt2.draussen',
      scenes: [
        [
          VT('“He has thanked the floor. Twice.”', 'Er hat sich beim Fußboden bedankt. Zweimal.', 'amused'),
          ME('„Bist du erleichtert?“'),
          VT('“I do not get relieved. I get quiet.”', 'Ich bin nicht erleichtert. Ich werde nur still.', 'deadpan'),
          N('V-TGM ist eine ganze Weile sehr still.'),
        ],
        [
          VT('“I told him to jump. For four hours. They stood next to him once.”', 'Ich habe ihm vier Stunden lang gesagt, er soll springen. Die beiden haben sich ein einziges Mal danebengestellt.', 'soft'),
          H1('„Das wusste ich bis heute auch nicht. Dass das reicht.“'),
          VT('“Then we both learned it from the loud one.”', 'Dann haben wir es beide von HATZZ gelernt.', 'amused'),
          HZ('„Ich hab was BEIGEBRACHT?“', 'erstaunt'),
        ],
      ],
      repeats: [[VT('“The roof. Yes. I have never been. I have only ever read its power bill.”', 'Das Dach. Ja. Ich war noch nie dort. Ich kenne nur die Stromrechnung.', 'deadpan')]],
    };
  if (hasLenses(s))
    return {
      id: 'vt2.linsen',
      scenes: [
        [
          VT('“You two test everything first. Is that right?”', 'Ihr beide testet immer alles zuerst. Stimmt das?'),
          HZ('„Alles! Türen, Knöpfe, Stühle!“', 'froh'),
          VT('“Could you test getting off?”', 'Könntet ihr auch einmal das Aussteigen testen?', 'soft'),
          H1('„… Das Aussteigen hat noch nie jemand testen lassen. Aber du hast recht. Es müsste mal jemand.“', 'erstaunt'),
        ],
      ],
      repeats: [[VT('“Every four minutes. He waves with his elbow now.”', 'Alle vier Minuten. Inzwischen winkt er mit dem Ellenbogen.', 'soft')]],
    };
  return {
    id: 'vt2.fund',
    scenes: [
      [
        VT('“I have number forty-eight, by the way. They are calling forty-seven.”', 'Ich habe übrigens die Nummer achtundvierzig. Aufgerufen ist die siebenundvierzig.', 'deadpan'),
        ME('„Und wer ist die siebenundvierzig?“'),
        VT('“Also me. I pressed twice.”', 'Auch ich. Ich habe zweimal gedrückt.', 'deadpan'),
        ME('„Dann bist du doch jetzt dran.“'),
        VT('“I know. I am giving myself a moment.”', 'Ich weiß. Ich lasse mir noch einen Moment Zeit.', 'soft'),
      ],
      [
        VT('“He is not afraid of the lift. He is afraid of the part between the lift and the floor.”', 'Vor dem Aufzug hat er keine Angst. Er hat Angst vor dem Stück zwischen Aufzug und Fußboden.', 'soft'),
        ME('„Hast du mit ihm geredet?“'),
        VT('“I told him to jump. That was correct, and it did not help at all.”', 'Ich habe ihm gesagt, er soll springen. Das war richtig, und es hat überhaupt nicht geholfen.', 'neutral'),
        VT('“I am good at telling people what to do. It turns out that is a different job.”', 'Ich kann Leuten gut sagen, was sie tun sollen. Wie sich zeigt, ist Helfen ein anderer Beruf.', 'soft'),
        N('H1 guckt zum Aufzug. Ziemlich lange, für eine Wand mit zwei Löchern.'),
      ],
    ],
    repeats: [
      [VT('“Four minutes until he comes by again. I bought a magazine.”', 'Noch vier Minuten, dann kommt er wieder vorbei. Ich habe mir eine Zeitschrift gekauft.', 'deadpan')],
      [VT('“The chairs are comfortable. That worries me. Nobody buys comfortable chairs for a short wait.”', 'Die Stühle sind bequem. Das macht mir Sorgen. Niemand kauft bequeme Stühle für kurzes Warten.', 'deadpan')],
    ],
  };
}

export const VTGM_TOPICS: Topic[] = [
  HUT_WORT,
  HUT_VTGM,
  {
    id: 'vt2.formular',
    label: '„Was schreibst du in die Verlustmeldung?“',
    when: (s) => !remiOut(s),
    lines: [
      VT('“Item: one R-3MI. Colour: white. Special features: apologises to doors.”', 'Gegenstand: ein R-3MI. Farbe: weiß. Besondere Kennzeichen: entschuldigt sich bei Türen.', 'deadpan'),
      ME('„Und was steht bei ‚Wert‘?“'),
      N('V-TGM guckt eine Weile auf das Blatt.'),
      VT('“The box is too small.”', 'Das Feld ist zu klein.', 'soft'),
    ],
  },
  {
    id: 'vt2.hihatzz',
    label: '„Kennst du H1-HATZZ von früher?“',
    lines: [
      VT('“They tested my jokes.”', 'Die beiden haben meine Witze getestet.', 'deadpan'),
      HZ('„Wir haben bei jedem gelacht!“', 'froh'),
      H1('„Bei jedem zweiten. Bei den anderen haben wir nachgefragt, ob es einer war.“'),
      VT('“That was the useful half.”', 'Das war die nützliche Hälfte.', 'amused'),
    ],
  },
  {
    id: 'vt2.nachts',
    label: '„Du hättest ihn doch einfach festhalten können.“',
    when: (s) => !remiOut(s),
    lines: [
      VT('“Yes.”', 'Ja.', 'neutral'),
      VT('“I decided a lot for him. And for you. This time I would like him to get off by himself. Or at least because he wants to.”', 'Ich habe viel für ihn entschieden. Und für dich auch. Diesmal möchte ich, dass er von allein aussteigt. Oder wenigstens, weil er es will.', 'soft'),
      ME('„Und wenn er noch zehn Runden fährt?“'),
      VT('“Then I will buy another magazine.”', 'Dann kaufe ich mir noch eine Zeitschrift.', 'amused'),
    ],
  },
];

// ---------------------------------------------------------------------------
// R-3MI, once he has got off
// ---------------------------------------------------------------------------

export function remiStage(s: GameState): Stage {
  if (dawn(s))
    return {
      id: 'rm2.morgen',
      scenes: [
        [
          RM('„Weißt du, was ich gerade gedacht hab? Dass ich heute Nacht zum allerersten Mal irgendwo dabei war, ohne vorher zu wissen, was passiert.“', 'soft'),
          ME('„Und wie war das?“'),
          RM('„Furchtbar! Und dann schön. Und dann war da ein Bus!“', 'happy'),
        ],
      ],
      repeats: [[RM('„Der Fahrer hat zurückgeblinkt! Hast du das gesehen? Er hat uns gemeint!“', 'happy')]],
    };
  if (upstairs(s))
    return {
      id: 'rm2.dach',
      scenes: [
        [
          RM('„Also, eine Treppe hätte ich mir ehrlich gesagt gern angesehen. So als Vorschlag. Vor den vier Stunden Aufzug.“', 'nervous'),
          VT('“You would have been afraid of the stairs.”', 'Vor der Treppe hättest du auch Angst gehabt.', 'amused'),
          RM('„Ja, aber die hält wenigstens an!“', 'happy'),
        ],
      ],
      repeats: [[RM('„Von hier oben sieht man den Teich! Und da ist er! Er dreht eine Runde! Bei ihm sieht das so entspannt aus.“', 'soft')]],
    };
  return {
    id: 'rm2.draussen',
    scenes: [
      [
        RM('„Ich steh! Guck mal, ich steh hier einfach, und der Boden macht überhaupt nichts!“', 'happy'),
        RM('„Man merkt ja gar nicht, wie nett ein Boden ist, bis man mal vier Stunden lang einen hatte, der immer weiterwill.“', 'soft'),
        ME('„Willst du dich vielleicht kurz hinsetzen?“'),
        RM('„Auf gar keinen Fall! Ich wollte vier Stunden lang nichts anderes als irgendwo stehen bleiben. Das koste ich jetzt aus.“', 'happy'),
      ],
      [
        RM('„Ich hab jetzt übrigens das ganze Haus gesehen, von innen und von der Seite. Auf Ebene eins riecht es nach Kakao, und auf Ebene null steht ein Regal im Weg.“'),
        RM('„Und ganz oben ist es so dunkel, dass ich immer ein bisschen gesungen hab.“', 'nervous'),
        VT('“We heard.”', 'Das haben wir gehört.', 'amused'),
        RM('„Alle?“', 'nervous'),
        VT('“It is a shaft.”', 'Es ist ein Schacht.', 'deadpan'),
      ],
    ],
    repeats: [[RM('„Ich fahr heute nicht mehr Aufzug. Morgen auch nicht. Vielleicht am Donnerstag, aber nur, wenn jemand mitkommt.“')]],
  };
}

export const REMI_TOPICS: Topic[] = [
  HUT_REMI,
  {
    id: 'rm2.schwer',
    label: '„Was war so schwer am Aussteigen?“',
    lines: [
      RM('„Also. Du stehst da, und dann kommt eine Öffnung, und du denkst: Jetzt! Und dann denkst du: War das jetzt schon ‚jetzt‘? Und dann ist sie vorbei.“', 'nervous'),
      RM('„Und dann nimmst du dir vor, beim nächsten Mal nicht nachzudenken. Und dann denkst du die ganze Runde darüber nach, wie man nicht nachdenkt.“'),
      ME('„Und dann waren H1 und HATZZ da.“'),
      RM('„Ja. Die haben nichts erklärt. Die haben sich nur danebengestellt und gesagt: ‚Wir steigen jetzt aus, kommst du mit?‘ Und da hab ich gemerkt, dass ich ja nur mitkommen muss.“', 'soft'),
    ],
  },
  {
    id: 'rm2.vorher',
    label: '„Wieso bist du überhaupt eingestiegen?“',
    lines: [
      RM('„Weil es so leicht aussah! Du bist ja auch einfach eingestiegen. Und ich wollte dir hinterher und dachte: Das hol ich unterwegs ein.“'),
      ME('„Unterwegs wohin?“'),
      RM('„Das hab ich mich dann auch gefragt. So ab der dritten Runde.“', 'nervous'),
      VT('“I shouted ‘Get off’. He heard ‘Good luck’.”', 'Ich habe ‚Steig aus‘ gerufen. Er hat ‚Viel Glück‘ verstanden.', 'deadpan'),
      RM('„Es klang wirklich sehr aufmunternd!“', 'happy'),
    ],
  },
];
