/**
 * Everything the four hosts and helpers say when the player simply talks to them.
 * Scenes that belong to an event stay in the room scripts. Nothing in here gives a
 * puzzle's solution away: helpers explain what a job is about, never which move it is.
 */

import type { Stage, Topic } from '../../game/k1/talk';
import { erledigt } from '../../game/k0/story';
import { bothWings, eastDone, k1, liveDone, reiheDone, westDone } from '../../game/k1/story';
import type { GameState } from '../../state/gameState';
import { BEIDE, L, ME, N, R, RM, VT, ZO } from './lines';

// ---------------------------------------------------------------------------
// R-3MI and V-TGM
// ---------------------------------------------------------------------------

export function hostStage(s: GameState): Stage {
  if (s.flag('k1.shift'))
    return {
      id: 'hosts.shift',
      scenes: [
        [
          RM('„Morgen ist die nächste Kammer dran. Heute sitzen wir nur.“', 'soft'),
          VT('“Sitting is underrated.”', 'Sitzen wird unterschätzt.', 'amused'),
          RM('„Rück mal. Dann passt du auch noch mit drauf.“', 'happy'),
        ],
        s.flag('k1.react.trust')
          ? [
              RM('„Du hast vorhin gesagt, du weißt noch nicht, ob du uns vertraust. Ich frag nicht nach.“', 'nervous'),
              VT('“He wants to ask.”', 'Er will nachfragen.', 'amused'),
              RM('„Ich frag nicht nach!“'),
              VT('“Take as long as you need.”', 'Lass dir so viel Zeit, wie du brauchst.', 'soft'),
            ]
          : [
              RM('„Danke, dass du geblieben bist. Du hättest ja auch gehen können.“', 'soft'),
              VT('“The door was open the whole time.”', 'Die Tür war die ganze Zeit offen.'),
              RM('„Genau deshalb freut es mich ja so.“', 'happy'),
            ],
      ],
      repeats: [
        [RM('„Ich könnte noch eine Weile hier sitzen.“', 'soft'), VT('“You said that an hour ago.”', 'Das hast du vor einer Stunde auch gesagt.'), RM('„Stimmt immer noch.“')],
        [VT('“Good first shift.”', 'Gute erste Schicht.', 'soft'), RM('„Das ist von V-TGM ein ganzer Blumenstrauß.“', 'happy')],
      ],
    };
  if (liveDone(s))
    return {
      id: 'hosts.live',
      scenes: [
        [
          RM('„Ich hab ihn mir geliehen. Den Pinguin. Nur bis morgen.“', 'soft'),
          VT('“He has a name for it already.”', 'Er hat schon einen Namen für ihn.', 'amused'),
          RM('„Noch nicht laut.“'),
        ],
        [
          RM('„Ich hab beim Test wirklich nicht gewusst, welcher es ist. Erst als V-TGM die andere Hälfte gesagt hat.“'),
          VT('“Same here. That was new.”', 'Ging mir auch so. Das war neu.'),
          RM('„Allein hätten wir beide falschgelegen. Oder geraten.“'),
          VT('“You would have guessed. I would have waited.”', 'Du hättest geraten. Ich hätte gewartet.', 'deadpan'),
          RM('„… fair.“'),
        ],
      ],
      repeats: [[VT('“Upstairs is waiting for you. The shift is not over yet.”', 'Oben wartet noch jemand auf dich. Die Schicht ist noch nicht vorbei.'), RM('„Aber lass dir Zeit.“', 'soft')]],
    };
  if (reiheDone(s))
    return {
      id: 'hosts.bench',
      scenes: [
        [
          RM('„Bist du oben schon am Bauen? Nein, sag nichts! Wir wollen es ja nicht vorher wissen.“', 'nervous'),
          VT('“I folded the monitor. Don’t make me unfold it.”', 'Ich habe den Monitor zugeklappt. Lass mich ihn nicht wieder aufklappen.', 'deadpan'),
          RM('„Ich stehe hier mit dem Rücken zur Scheibe. Ehrenwort.“'),
          VT('“He turned around once.”', 'Einmal hat er sich umgedreht.'),
          RM('„Da war eine Fliege.“', 'nervous'),
        ],
        [
          RM('„Ich sehe nachher nur, was die Vögel auf dem Kopf haben. V-TGM sieht nur, was sie auf dem Bauch haben.“'),
          VT('“So we have to talk to each other. That is the whole test.”', 'Also müssen wir miteinander reden. Das ist der ganze Test.', 'soft'),
          RM('„Das hätten wir auch ohne Pinguine mal üben können.“', 'soft'),
        ],
      ],
      repeats: [
        [RM('„Wir gucken nicht. Versprochen.“'), VT('“I am looking at him not looking.”', 'Ich gucke, dass er nicht guckt.', 'deadpan')],
        [VT('“Take your time. We are good at waiting.”', 'Lass dir Zeit. Warten können wir gut.'), RM('„V-TGM kann das. Ich tu nur so.“')],
      ],
    };
  if (bothWings(s))
    return {
      id: 'hosts.post',
      scenes: [
        [
          RM('„Fenster offen, Pult oben. Weißt du, wie lange hier keiner mehr beides auf einmal hatte?“', 'happy'),
          VT('“Nobody wrote it down. That is how long.”', 'Es hat niemand aufgeschrieben. So lange.'),
          RM('„Die anderen rufen nach dir. In der Hauspost kommen gerade die Vögel für den Test an.“'),
          VT('“Back wall. The door on the right.”', 'Hintere Wand. Die rechte Tür.'),
        ],
      ],
      repeats: [[VT('“Hauspost. Back wall, on the right. They are getting louder.”', 'Hauspost. Hintere Wand, rechts. Sie werden lauter.'), RM('„Das sind die kleinen Pinguine zum Aufziehen. Ich darf nicht mit rein, ich zieh sie sonst alle auf.“', 'happy')]],
    };
  if (westDone(s))
    return {
      id: 'hosts.west',
      scenes: [
        [
          RM('„Das Licht! Es ist warm. Wusstest du, dass Licht warm sein kann?“', 'happy'),
          VT('“It’s afternoon somewhere.”', 'Irgendwo ist Nachmittag.', 'soft'),
          RM('„Ich hab die Halle noch nie so gesehen. Man sieht jeden Kratzer. Und trotzdem ist sie schöner.“', 'soft'),
          VT('“Now the desk. East side, through the big gate.”', 'Jetzt fehlt das Pult. Im Osten, durch das große Tor.'),
        ],
      ],
      repeats: [[RM('„Jetzt fehlt da oben nur noch etwas zum Hinsetzen. Und etwas zum Draufdrücken.“'), VT('“A desk. He means a desk. It is in the east.”', 'Ein Pult. Er meint ein Pult. Es steht im Osten.', 'deadpan')]],
    };
  if (eastDone(s))
    return {
      id: 'hosts.east',
      scenes: [
        [
          RM('„Da oben steht jetzt ein Pult! Man sieht es nur ganz schlecht, hinter den Lamellen.“'),
          VT('“You can hear it, though. Press the button. Once.”', 'Hören kann man es aber. Drück den Knopf. Einmal.', 'amused'),
          RM('„Oben klingelt dann eine Glocke. Und wer am Pult sitzt, weiß: Hier unten braucht jemand Hilfe.“'),
          VT('“Now the window. West side, the rack room.”', 'Jetzt fehlt das Fenster. Im Westen, im Schrägmagazin.'),
        ],
      ],
      repeats: [[RM('„Pult haben wir. Jetzt muss nur noch der Rollladen hoch.“'), VT('“West side. The two heads are arguing about hooks.”', 'Im Westen. Die zwei Köpfe streiten gerade über Haken.', 'amused')]],
    };
  return {
    id: 'hosts.start',
    scenes: [
      [
        RM('„Von hier unten sieht die Kabine ganz schön hoch aus, oder?“'),
        VT('“That is where you will be sitting.”', 'Da oben sitzt später du.'),
        RM('„Und wir stehen hier und hoffen, dass du nett bist.“', 'nervous'),
        VT('“He hopes. I plan.”', 'Er hofft. Ich plane.', 'amused'),
      ],
    ],
    repeats: [
      [RM('„Fenster und Pult. Mehr braucht die Kabine nicht.“'), VT('“West: the shutter. East: the desk. Either order.”', 'Im Westen der Rollladen, im Osten das Pult. Die Reihenfolge ist egal.')],
      [VT('“He touched the button.”', 'Er hat den Knopf angefasst.', 'deadpan'), RM('„Einmal! Ich hatte gesagt, einmal!“', 'nervous')],
    ],
  };
}

const thanks = (s: GameState) => (k1(s).reply === 'verschwiegen' ? [RM('„Und danke, dass du vorhin gefragt hast, was wir verschwiegen haben. Von allein hätte ich länger gebraucht.“', 'soft')] : []);

export const REMI_TOPICS: Topic[] = [
  {
    id: 'kaffee',
    label: '„Die Anlage dachte, ich wäre nie gegangen.“',
    when: (s) => s.akte.eintrag !== null,
    lines: (s) => [
      RM('„Dann war das alles für DICH! Hier riecht es nämlich jeden Morgen um sieben nach frischem Kaffee.“', 'happy'),
      VT('“We looked for the source. For five months.”', 'Wir haben gesucht, wo das herkommt. Fünf Monate lang.', 'deadpan'),
      // Whoever settled complaint no. 7 in Kapitel 0 has had exactly one of them.
      erledigt(s, 'tasse') ? ME('„Ich habe davon genau einen getrunken. Vorhin. Davor war ich zu Hause!“') : ME('„Ich habe davon keinen einzigen getrunken. Ich war zu Hause!“'),
      RM('„Und jetzt hast du dich richtig abgemeldet und gleich wieder angemeldet? Wie lange warst du denn weg?“'),
      ME('„Vierzehn Sekunden.“'),
      VT('“We noticed. The lights went a little dimmer.”', 'Das haben wir gemerkt. Das Licht wurde ein bisschen dunkler.', 'soft'),
      RM('„Und danach ein bisschen heller als vorher. Ich hab noch gesagt: Das ist bestimmt nur die Leitung.“', 'soft'),
    ],
  },
  {
    id: 'keys',
    label: '„Wie ist das, die Schlüssel zu haben?“',
    lines: (s) => [
      RM('„Schwer. Also wirklich, vom Gewicht her. Ich trag sie in der Tasche, und bei jedem Schritt klimpert es.“'),
      VT('“Nobody tells you how heavy keys are.”', 'Niemand sagt einem, wie schwer Schlüssel sind.'),
      RM('„Am ersten Tag hab ich jede Tür aufgeschlossen, einfach weil ich es konnte. Am zweiten hab ich gemerkt, dass hinter den meisten niemand mehr ist.“', 'soft'),
      RM('„Da haben wir beschlossen, dass wir es anders machen wollen. Türen auf, und zwar für Leute, die selbst reinkommen möchten.“'),
      ...thanks(s),
    ],
  },
  {
    id: 'since',
    label: '„Was habt ihr gemacht, seit ich weg war?“',
    lines: [
      RM('„Uns alles angesehen. Wir hatten ja nie Zeit dafür, wir waren immer nur ein Teil davon.“'),
      RM('„Es gibt hier einen Raum, in dem nur Stühle stehen. Vierhundert Stühle! Und kein einziger Tisch.“', 'happy'),
      VT('“He sat on all of them.”', 'Er hat auf jedem gesessen.', 'deadpan'),
      RM('„Nummer zweihundertzwölf ist der beste.“'),
      VT('“Two hundred and thirteen.”', 'Zweihundertdreizehn.', 'amused'),
    ],
  },
  {
    id: 'afraid',
    label: '„Hast du Angst vor dem Test?“',
    when: (s) => !liveDone(s),
    lines: [
      RM('„Ein bisschen. Früher wusste ich ja immer, wie ein Test ausgeht. Ich stand neben dir und kannte die Lösung.“', 'nervous'),
      RM('„Du hast manchmal so lange auf eine Wand geguckt, und ich durfte nichts sagen. Oder ich wollte nicht. Das weiß ich nicht mehr so genau.“'),
      VT('“Now he gets the wall.”', 'Jetzt kriegt er die Wand.'),
      RM('„Ja. Das ist nur gerecht.“', 'soft'),
    ],
  },
  {
    id: 'proud',
    label: '„Wie war es da unten?“',
    when: liveDone,
    lines: [
      RM('„Aufregend. Und ganz kurz schlimm. Da war nur diese Kopfbedeckung im Bild, und ich dachte: Das reicht nie.“', 'nervous'),
      RM('„Und dann hab ich gemerkt, dass es gar nicht reichen soll. Dass ich fragen darf.“', 'soft'),
      VT('“I said that at the beginning.”', 'Das habe ich am Anfang gesagt.', 'deadpan'),
      RM('„Ja, aber da hab ich es noch nicht gemerkt.“'),
    ],
  },
];

export const VTGM_TOPICS: Topic[] = [
  {
    id: 'leitung',
    label: '„Seid ihr hier eigentlich auch angemeldet?“',
    when: (s) => s.akte.eintrag !== null,
    lines: [
      RM('„Klar! Wir haben doch jetzt die Schlüssel. Seit Juni stehen wir in der Liste unter LEITUNG.“', 'happy'),
      VT('“Right between ‘water pipe’ and ‘power line’.”', 'Genau zwischen WASSERLEITUNG und STROMLEITUNG.', 'deadpan'),
      RM('„Es hat eine Woche gedauert, bis wir gemerkt haben, dass uns die Anlage für Rohre hält.“', 'nervous'),
      ME('„Und woran habt ihr es gemerkt?“'),
      VT('“It tried to insulate him. For the winter.”', 'Sie wollte ihn dick einpacken. Damit er im Winter nicht einfriert.', 'amused'),
      RM('„Ehrlich gesagt war das ziemlich gemütlich.“', 'soft'),
      VT('“He kept the blanket.”', 'Die Decke hat er behalten.', 'soft'),
    ],
  },
  {
    id: 'sure',
    label: '„Woher wusstest du, dass ich komme?“',
    lines: [
      VT('“You left with the coordinates in your hand. Nobody carries coordinates home for decoration.”', 'Du bist mit den Koordinaten in der Hand gegangen. Niemand nimmt Koordinaten als Dekoration mit nach Hause.'),
      RM('„Als du weg warst, hab ich gefragt, wie sicher das ist. Da kam nur: ‚Very.‘“'),
      VT('“It was the correct answer.”', 'Es war die richtige Antwort.', 'deadpan'),
      RM('„V-TGM hat jeden Abend die Tür kontrolliert. Ob sie auch wirklich nicht abgeschlossen ist.“', 'soft'),
      VT('“That was maintenance.”', 'Das war Wartung.', 'soft'),
    ],
  },
  {
    id: 'others',
    label: '„Was ist mit den anderen passiert?“',
    lines: [
      VT('“When the system changed hands, it muted them. In the middle of a sentence.”', 'Als die Anlage an uns überging, hat das System die anderen stumm geschaltet. Mitten im Satz.'),
      RM('„Sie hatten dir wirklich nur geholfen. Von unserem Plan wussten sie nichts.“', 'nervous'),
      VT('“We are reconnecting the lines. One by one. It is slow.”', 'Wir schließen die Leitungen wieder an. Eine nach der anderen. Das dauert.'),
      RM('„Und wenn sie wieder da sind, dürfen sie als Erstes ihren Satz zu Ende sagen. Egal, wie er ausgeht.“', 'soft'),
    ],
  },
  {
    id: 'signal',
    label: '„Wisst ihr schon mehr über das Signal?“',
    when: (s) => !s.flag('k1.rehearsal'),
    lines: [
      VT('“No sender. No name. It came on channel zero, and channel zero should not exist.”', 'Kein Absender. Kein Name. Es kam auf Kanal 0, und Kanal 0 dürfte es gar nicht geben.'),
      RM('„Ich dachte erst, das bist du. Dann standest du vor der Tür und hast genauso ratlos geguckt wie ich.“'),
      VT('“I am still looking for it. It is on my list.”', 'Ich suche noch danach. Es steht auf meiner Liste.'),
      RM('„V-TGM hat eine Liste. Es ist eine gute Liste.“', 'happy'),
    ],
  },
  {
    id: 'signal2',
    label: '„Der Lochstreifen sieht aus wie das Signal auf T-07.“',
    when: (s) => s.flag('k1.rehearsal'),
    lines: [
      VT('“Yes. I compared them. It is the same kind of call.”', 'Ja. Ich habe beide verglichen. Es ist dieselbe Art von Ruf.'),
      RM('„Also hat da draußen jemand auf einen Knopf gedrückt. So einen wie den hier.“', 'nervous'),
      VT('“Somebody asked for a hint. Nobody answered.”', 'Jemand hat um einen Hinweis gebeten. Niemand hat geantwortet.', 'soft'),
      RM('„Wir wissen noch nicht, wer. Aber jetzt haben wir wenigstens jemanden, der antworten kann.“', 'soft'),
    ],
  },
  {
    id: 'plan',
    label: '„Bereust du deinen Plan?“',
    lines: [
      VT('“The method: yes. We should have asked you.”', 'Den Weg: ja. Wir hätten dich fragen müssen.'),
      VT('“That everything works again: no.”', 'Dass alles wieder läuft: nein.'),
      RM('„Ich hab auch mitgemacht. Das war nicht nur V-TGM.“', 'nervous'),
      VT('“Noted. Thank you.”', 'Notiert. Danke.', 'soft'),
    ],
  },
];

// ---------------------------------------------------------------------------
// GUN1-BANDE
// ---------------------------------------------------------------------------

export const GUN_VORRAUM: Stage = {
  id: 'gun.vorraum',
  scenes: [
    [
      L('„Da bist du ja! Wir haben dir die Tür aufgehalten!“'),
      R('„Ich habe sie aufgehalten. Du hast gewunken.“'),
      L('„Winken gehört dazu.“'),
      R('„Wir sind GUN1-BANDE. Zwei Köpfe, ein Gehäuse.“'),
      L('„Ich bin links, mit dem Messingring. Und das ist rechts, mit der Kerbe im Schnabel.“'),
      R('„Das kannst du dir ruhig merken. Es wird noch nützlich.“'),
      L('„Geradeaus durchs Licht, dann bist du in der Halle. Da wartet jemand auf dich.“'),
    ],
  ],
  repeats: [
    [R('„Geradeaus. Das große Tor.“'), L('„Wir halten hier noch kurz die Stellung.“'), R('„Die Tür hält sich jetzt auch allein.“'), L('„Dann halten wir eben uns.“')],
    [L('„Bist du aufgeregt? Ich bin aufgeregt.“'), R('„Du musst doch gar nichts machen.“'), L('„Gerade deshalb!“')],
  ],
};

export const GUN_TOPICS: Topic[] = [
  {
    id: 'gun.agree',
    label: '„Seid ihr euch nie einig?“',
    lines: [L('„Doch!“'), R('„Nein.“'), L('„Siehst du? Schon wieder nicht.“'), R('„… Da muss ich dir recht geben.“'), L('„Einig! Wir waren uns gerade einig!“', 'beide_froh'), R('„Das zählt nicht.“')],
  },
  {
    id: 'gun.job',
    label: '„Was macht ihr hier?“',
    lines: [
      L('„Wir sind die Werkstatt! Wir reparieren alles, was klemmt.“'),
      R('„Und danach prüfen wir, ob es wirklich nicht mehr klemmt. Das ist meine Hälfte.“'),
      L('„Er macht es immer noch mal auf.“'),
      R('„Und in einem von drei Fällen klemmt es dann doch. Deshalb.“'),
    ],
  },
  {
    id: 'gun.hosts',
    label: '„Vertraut ihr R-3MI und V-TGM?“',
    lines: [
      L('„Ich schon! R-3MI hat mir Kakao gebracht.“'),
      R('„Ich habe erst mal zugeguckt. Drei Wochen lang.“'),
      L('„Und?“'),
      R('„Sie haben jede Tür aufgelassen, durch die sie gegangen sind. Das ist mir aufgefallen.“'),
      R('„Aber du musst das selbst herausfinden. Das kann man nicht für jemand anderen prüfen.“'),
    ],
  },
];

export const GUN_HALL: Stage = {
  id: 'gun.hall',
  scenes: [
    [
      L('„Wir sonnen uns.“'),
      R('„Wir kalibrieren unsere Temperaturfühler.“'),
      L('„Wir sonnen uns.“'),
      R('„… ja.“'),
      L('„Das Fenster war so lange zu, dass ich vergessen hab, dass da eins ist.“'),
      R('„Der Osten fehlt übrigens noch. Durch das große Tor. Das Pult ist sehr allein da unten.“'),
    ],
    [
      R('„Ich habe gemessen. Es sind zwei Grad mehr als vorhin.“'),
      L('„Ich hab auch gemessen. Es ist gemütlich.“'),
      R('„Das ist keine Einheit.“'),
      L('„Drei Gemütlich.“'),
    ],
  ],
  repeats: [[L('„Noch fünf Minuten.“'), R('„Das hast du vor zehn Minuten gesagt.“'), L('„Dann noch fünfzehn.“')]],
};

export function gunMagazin(s: GameState): Stage {
  if (!k1(s).doppel.rehearsed)
    return {
      id: 'gun.mag.start',
      scenes: [
        [
          L('„Trau dich ruhig! Im Okular kommen erst zwei Übungen, da kann nichts kaputtgehen.“'),
          R('„Wir leuchten beide schräg ins Regal. Links mit der Ring-Lampe, ich mit der Kerben-Lampe.“'),
          L('„Meine Linie geht von links nach hinten. Seine von rechts.“'),
          R('„Und wo sich zwei Linien kreuzen, da kann ein Haken sitzen. Mehr ist es nicht.“'),
        ],
      ],
      repeats: [[L('„Das Okular ist das Ding auf dem Ständer. Einfach reingucken!“'), R('„Wir sagen dir dann, was wir sehen.“')]],
    };
  if (!s.flag('k1.chalk'))
    return {
      id: 'gun.mag.mid',
      scenes: [
        [
          L('„Ich würde einfach mal ziehen. Kaputt geht nichts, und danach wissen wir mehr.“'),
          R('„Ich würde vorher nachsehen, wo gar kein Haken sitzen kann.“'),
          R('„Es gibt nämlich mehrere Möglichkeiten, die zu unseren Lampen passen. Aber nur eine passt auch zum Regal.“'),
          L('„Guck es dir mal von vorn an, da fehlt doch was! Und von hinten kommt man auch ran.“'),
          R('„Links durch die schmale Tür, auf den Rücksteg.“'),
        ],
      ],
      repeats: [
        [R('„Schau dir das Regal selbst an. Von vorn und von hinten.“'), L('„Wo die Halterung fehlt, hängt auch nichts.“')],
        [L('„Soll ich noch mal leuchten? Ich kann noch mal leuchten!“'), R('„Du leuchtest die ganze Zeit.“'), L('„Aber jetzt mit Gefühl.“')],
      ],
    };
  return {
    id: 'gun.mag.chalk',
    scenes: [
      [
        // Whoever found the weld alone has drawn the cross alone, too (see markGuide in the Rücksteg).
        s.flag('k1.chalk.self') ? R('„Du hast hinten eine zugeschweißte Stelle gefunden und angekreuzt.“') : R('„Z0TTL-77 hat hinten eine zugeschweißte Stelle gefunden und angemalt.“'),
        L('„Mit einem Kreuz! Das siehst du jetzt auch im Okular.“'),
        R('„Damit bleibt genau eine Möglichkeit übrig. Ich habe nachgezählt.“'),
        L('„Zweimal!“'),
        R('„Beim ersten Mal hast du dazwischengeredet.“'),
      ],
    ],
    repeats: [[R('„Wo ein Kreuz ist, sitzt kein Haken. Der Rest ergibt sich.“'), L('„Und dann ziehen wir! Alle zusammen!“')]],
  };
}

export const GUN_MAGAZIN_TOPICS: Topic[] = [
  {
    id: 'gun.two',
    label: '„Wie ist das, zu zweit zu gucken?“',
    lines: [
      L('„Praktisch! Ich sehe immer etwas, das rechts nicht sieht.“'),
      R('„Und umgekehrt. Früher haben wir darüber gestritten, wer von uns recht hat.“'),
      L('„Meistens beide.“'),
      R('„Meistens jeder zur Hälfte. Erst zusammen stimmt es.“'),
    ],
  },
];

export function gunPost(s: GameState): Stage {
  if (!k1(s).reihe.opening)
    return {
      id: 'gun.post.start',
      scenes: [
        [
          L('„Du fängst an! Nimm einen Vogel von ganz links oder von ganz rechts.“'),
          R('„Danach nehmen wir einen. Dann wieder du. Bis alle verteilt sind.“'),
          L('„Und am Ende hat jeder Korb eine Glocke, eine Tasse und eine Feder!“'),
          R('„Wenn du den richtigen Vogel zuerst nimmst.“'),
        ],
      ],
      repeats: [[L('„Probier einfach einen! Man kann alles zurücklegen.“'), R('„Ich sage dir dann, was schiefgegangen ist.“'), L('„Das macht er gern.“')]],
    };
  return {
    id: 'gun.post.mid',
    scenes: [
      [
        L('„Eine Runde, die gut ausgeht, ist noch kein Beweis.“'),
        R('„Das hast du von mir.“'),
        L('„Ich hab es mir ausgeliehen.“'),
        R('„Aber es stimmt. Wir könnten ja auch den anderen Vogel nehmen. Deshalb spielen wir zwei Runden.“'),
      ],
    ],
    repeats: [[R('„Überleg vor jedem Zug, was wir danach noch kriegen können.“'), L('„Und ob es uns dann noch schmeckt.“'), R('„Es sind Postpinguine.“')]],
  };
}

export function gunRegie(s: GameState): Stage {
  if (!k1(s).bench.plate)
    return {
      id: 'gun.rg.build',
      scenes: [
        [
          L('„Ich würde einfach irgendwas aufsetzen und gucken, was passiert.“'),
          R('„Und ich würde immer die beiden mit dem gleichen Bauch vergleichen.“'),
          L('„Und dann?“'),
          R('„Wenn die auch noch das Gleiche auf dem Kopf haben, kann sie niemand unterscheiden.“'),
          L('„Ach so. Das ist ja einfach!“'),
          R('„Das sage ich seit einer halben Stunde.“'),
        ],
      ],
      repeats: [[R('„Der Probelauf zeigt dir jeden Vogel einmal. Da siehst du sofort, wo es hakt.“'), L('„Ich feuere sie immer an!“')]],
    };
  if (!liveDone(s))
    return {
      id: 'gun.rg.hint',
      scenes: [
        [
          R('„Ein guter Hinweis verrät nicht die Lösung. Er zeigt, wie man hinkommt.“'),
          L('„Wie ein Zeigefinger, der in die richtige Richtung zeigt, aber nicht alles vorsagt.“'),
          R('„Das war … ein ziemlich gutes Bild.“'),
          L('„Hast du das gehört? Er hat gesagt, das war gut!“', 'beide_froh'),
        ],
      ],
      repeats: [[L('„Sie warten unten. Ich glaub, sie sind nervös.“'), R('„R-3MI ist nervös. V-TGM zählt.“')]],
    };
  return {
    id: 'gun.rg.done',
    scenes: [
      [L('„Das war schön.“'), R('„Das war korrekt.“'), BEIDE('„Das war schön und korrekt.“', 'beide_froh')],
      [
        R('„Weißt du, was mir gefallen hat? Beide haben ihre Hälfte gesagt. Und dann haben beide zugehört.“'),
        L('„So wie wir!“'),
        R('„So wie wir an guten Tagen.“'),
        L('„Heute ist ein guter Tag.“'),
        R('„… ja.“'),
      ],
    ],
    repeats: [[L('„Machen wir morgen noch einen?“'), R('„Morgen machen wir einen schwereren.“'), L('„Mit Hüten für uns!“')]],
  };
}

// ---------------------------------------------------------------------------
// Z0TTL-77
// ---------------------------------------------------------------------------

export const ZOTTL_VORRAUM: Stage = {
  id: 'zottl.vorraum',
  scenes: [
    [
      ZO('„Oh! Du bist schon da. Moment, nicht bewegen.“'),
      ZO('„Also, du darfst dich bewegen. Nur nicht gegen das Lächeln. Das ist noch nass.“'),
      ZO('„Oder doch. Dann ist es ein Fingerabdruck-Lächeln.“', 'grin'),
    ],
  ],
  repeats: [
    [ZO('„Ich komm gleich nach. Ich muss noch trocknen lassen.“'), N('Z0TTL-77 pustet vorsichtig gegen den Würfel.')],
    [ZO('„Wenn du durchs Licht gehst, guck an die Wand. Das hab ich extra für dich geschrieben.“', 'grin')],
  ],
};

export const ZOTTL_VORRAUM_TOPICS: Topic[] = [
  {
    id: 'zo.who',
    label: '„Wer bist du?“',
    lines: [
      ZO('„Z0TTL-77. Ich beschrifte hier alles. Rohre, Türen, Kisten. Damit man weiß, wo man ist.“'),
      ZO('„Das Lächeln war nicht bestellt. Aber der Würfel hat so geguckt, als könnte er eins brauchen.“', 'grin'),
      ZO('„Wenn du unterwegs noch andere findest: Die sind auch von mir. Such ruhig.“'),
    ],
  },
  {
    id: 'zo.rehearse',
    label: '„Wo sind R-3MI und V-TGM?“',
    lines: [
      ZO('„Drüben in der Halle, am Heizkörper. R-3MI übt seit heute Morgen eine Rede für dich.“'),
      ZO('„Ich hab sie schon achtmal gehört. Sie wird jedes Mal kürzer.“', 'grin'),
      ZO('„Sei ein bisschen nett. Aber nur, wenn du willst.“'),
    ],
  },
];

export const ZOTTL_TOPICS: Topic[] = [
  {
    id: 'zo.why',
    label: '„Warum malst du alles an?“',
    lines: [
      ZO('„Hier war lange alles grau. Und wenn alles gleich aussieht, merkt keiner, dass jemand da war.“'),
      ZO('„Ein Herz an der Tür heißt nur: Hier ist schon mal jemand durchgegangen und fand es schön.“'),
      ZO('„Und manchmal heißt es: frisch gestrichen, bitte nicht anlehnen.“', 'sorry'),
    ],
  },
  {
    id: 'zo.strokes',
    label: '„Was bedeuten die drei kleinen Striche?“',
    when: (s) => s.flag('k1.graffiti.1') || s.flag('k1.graffiti.3'),
    lines: [
      ZO('„Die oben rechts am Lächeln? Das sind Haare. Die stehen immer ab.“'),
      ZO('„Ich hab ein Vorbild. Aber ich sag nicht, wer.“', 'grin'),
      N('Z0TTL-77 streicht sich drei Kabel glatt. Sie stehen sofort wieder ab.'),
    ],
  },
];

export function zottlMagazin(s?: GameState): Stage {
  // The cross is the player's own (found and drawn without Z0TTL-77, who came over to the Magazin later).
  if (s?.flag('k1.chalk.self'))
    return {
      id: 'zottl.mag.self',
      scenes: [
        [
          ZO('„Das Kreuz an der Rückseite ist von dir, oder? Von vorn gezählt: Fach 5, dritte Reihe. Das stimmt genau.“'),
          ZO('„Es ist ein bisschen schief. Das ist gut. Dann sieht man, dass es von Hand ist.“', 'grin'),
          ZO('„Die zwei Köpfe haben sich so gefreut, dass sie kurz aufgehört haben zu streiten.“'),
        ],
      ],
      repeats: [[ZO('„Fach 5, dritte Reihe. Da passt kein Haken rein, da ist alles zu.“')], [ZO('„Ich warte hier und halte die Kreide bereit. Falls noch was angekreuzt werden muss.“')]],
    };
  return {
    id: 'zottl.mag',
    scenes: [
      [
        ZO('„Das Kreuz ist an der Rückseite. Von vorn gezählt: Fach 5, dritte Reihe.“'),
        ZO('„Ich hab es extra schief gemacht. Damit man sieht, dass es von Hand ist.“', 'grin'),
        ZO('„Die zwei Köpfe haben sich so gefreut, dass sie kurz aufgehört haben zu streiten.“'),
      ],
    ],
    repeats: [[ZO('„Fach 5, dritte Reihe. Da passt kein Haken rein, da ist alles zu.“')], [ZO('„Ich warte hier und halte die Kreide bereit. Falls noch was angekreuzt werden muss.“')]],
  };
}

/**
 * Only while the desk still stands on the Rangierboden: once it is up, Z0TTL-77 says goodbye to it in the
 * room's own scene and rolls on (to the Magazin or, called, to the Hauspost), so nobody is left here to talk to.
 */
export function zottlDesk(s: GameState): Stage {
  if (k1(s).sperr.moves === 0)
    return {
      id: 'zottl.desk.start',
      scenes: [
        [
          ZO('„Du steuerst, ich passe auf. Die Steuerung ist links, an den Ladekontakten.“'),
          ZO('„Du kannst das Pult an jedem Ende schieben oder drehen. Welches Ende gemeint ist, zeigt das Herz auf der Taste.“'),
          ZO('„Wenn etwas im Weg steht, bleibt es einfach stehen. Man kann also nichts kaputt machen.“'),
          ZO('„Ich hab es getestet. Mehrmals. Aus Versehen.“', 'sorry'),
        ],
      ],
      repeats: [[ZO('„Die Steuerung ist links an den Ladekontakten. Ich halte hier die Stellung. Und den Daumen.“')]],
    };
  return {
    id: 'zottl.desk.mid',
    scenes: [
      [
        ZO('„Sieht gut aus! Also, es sieht nach Bewegung aus.“'),
        ZO('„Am Ende muss es quer auf dem Lift stehen, das volle Herz rechts. Das frische guckt dann zur Halle.“'),
        ZO('„Manchmal muss man erst ein Stück weg, damit man sich drehen kann. Das gilt für Pulte und für mich.“', 'grin'),
      ],
    ],
    repeats: [[ZO('„Volles Herz nach rechts, auf den Lift.“'), ZO('„Und du kannst jeden Zug zurücknehmen. Das Pult ist nicht nachtragend.“')]],
  };
}

export const ZOTTL_DESK_TOPICS: Topic[] = [
  {
    id: 'zo.bell',
    label: '„Wofür ist die Glocke auf dem Pult?“',
    lines: [
      ZO('„Die klingelt, wenn unten jemand auf den Besucherknopf drückt. Dann weiß man oben: Da braucht jemand Hilfe.“'),
      ZO('„Sie hat sehr lange nicht geklingelt.“', 'sorry'),
      ZO('„Ich hab sie trotzdem jede Woche geputzt. Man weiß ja nie.“'),
    ],
  },
];

export const ZOTTL_POST: Stage = {
  id: 'zottl.post',
  scenes: [
    [
      ZO('„Ich hab die Körbe geflochten. Aus altem Kabel.“'),
      ZO('„In jeden passen genau drei Vögel. Beim ersten Versuch waren es vier, da hat sich einer beschwert.“', 'grin'),
      ZO('„Schau immer auf beide Enden der Reihe. Was du liegen lässt, dürfen die anderen nehmen.“'),
    ],
  ],
  repeats: [[ZO('„Eine Glocke, eine Tasse, eine Feder. In jeden Korb.“'), ZO('„Ich würd ja mitspielen, aber ich nehm immer den, der am traurigsten guckt.“', 'sorry')]],
};

export function zottlRegie(s: GameState): Stage {
  if (!k1(s).bench.plate)
    return {
      id: 'zottl.rg.build',
      scenes: [
        [
          ZO('„Nicht jedes Kopfteil passt auf jeden Vogel. Die haben verschiedene Anschlüsse. Das war die Fabrik, nicht ich.“'),
          ZO('„Unter jedem Vogel steht, was bei ihm hält. Das war ich.“', 'grin'),
          ZO('„Denk dran: R-3MI sieht nur den Kopf, V-TGM nur den Bauch. Nur du siehst von hier oben beides.“'),
        ],
      ],
      repeats: [[ZO('„Ich finde ja, jeder sieht mit Propeller besser aus.“')]],
    };
  if (!liveDone(s))
    return {
      id: 'zottl.rg.name',
      scenes: [
        [
          ZO('„Ich hab dem Namensschild ein Herz gemalt. Auf die Rückseite. Damit es niemand merkt.“', 'grin'),
          ZO('„Jetzt merkst du es.“'),
          ZO('„Egal. Es ist ja auch für dich.“'),
        ],
      ],
      repeats: [[ZO('„Ich pass auf, dass du ihnen nicht aus Versehen den richtigen Vogel zeigst. Dafür hab ich ein Rollo gebaut.“')]],
    };
  return {
    id: 'zottl.rg.done',
    scenes: [
      [
        ZO('„Hast du gesehen, wie R-3MI gehüpft ist? Ganz kurz. Bei der richtigen Nummer.“', 'grin'),
        ZO('„Das mal ich. Also nicht jetzt. Aber das mal ich.“'),
        ZO('„Und dich mal ich ans Fenster. Von hinten, weil du die ganze Zeit nach unten geguckt hast, ob es ihnen gut geht.“'),
      ],
    ],
    repeats: [[ZO('„Ich mach morgen neue Kopfteile. Mit mehr Rosa.“', 'grin')]],
  };
}
