/**
 * KNUT IN DER FLAUTE, the point-and-click adventure of Raum 4. For a hundred years there has
 * been no wind in Nebelhafen. Everything Knut can say, see and break is written here.
 *
 * Nothing in here is a dead end by accident: `WHY` says what is still missing, `NOTHING`
 * answers everything that does not do anything (and therefore costs no verb).
 */

import type { Verb } from '../../game/puzzles/k3/verben';

export const VERB_NAME: Record<Verb, string> = {
  gib: 'Gib', nimm: 'Nimm', benutze: 'Benutze', oeffne: 'Öffne', schliesse: 'Schließe', druecke: 'Drücke', ziehe: 'Ziehe', schau: 'Schau an', rede: 'Rede mit',
};

/** Accusative and dative, and what a look at it (without any verb) tells you. */
export const THING: Record<string, { den: string; dem: string; look: string }> = {
  // Flur
  tuer: { den: 'die Haustür', dem: 'der Haustür', look: 'Knuts Haustür. Abgeschlossen. Den Schlüssel hat er gut versteckt, und zwar leider vor sich selbst.' },
  matte: { den: 'die Fußmatte', dem: 'der Fußmatte', look: 'Eine Fußmatte mit der Aufschrift „ABER NICHT DRUNTERGUCKEN“.' },
  schublade: { den: 'die Schublade', dem: 'der Schublade', look: 'Die Schublade klemmt. Man müsste daran ziehen, und zwar mit Gefühl. Oder ohne.' },
  schluessel: { den: 'den Schlüssel', dem: 'dem Schlüssel', look: 'Ein Schlüssel. Er sieht aus, als wüsste er, wofür er da ist.' },
  loeffel: { den: 'den Löffel', dem: 'dem Löffel', look: 'Ein Löffel aus gutem Stahl. In den richtigen Händen ist das ein Hebel.' },
  // Hafen
  faehrmann: { den: 'den Fährmann', dem: 'dem Fährmann', look: 'Der Fährmann. Er hat eine Mütze über den Augen und fährt nur mit Licht. Steht jedenfalls auf der Mütze.' },
  glocke: { den: 'die Glocke', dem: 'der Glocke', look: 'Eine Glocke mit einem Strick daran. „NUR IM NOTFALL ZIEHEN“, steht da, und kleiner: „oder wenn er wieder schläft“.' },
  kiste: { den: 'die Fischkiste', dem: 'der Fischkiste', look: 'Eine Fischkiste mit Deckel. Der Geruch hat keinen Deckel.' },
  laterne: { den: 'die Laterne', dem: 'der Laterne', look: 'Eine Hafenlaterne. Sie ist aus. An der Seite hat sie einen Druckknopf, sehr modern.' },
  moewe: { den: 'die Möwe', dem: 'der Möwe', look: 'Eine Möwe. Sie sitzt da, als hätte sie Miete bezahlt.' },
  tau: { den: 'das Tau', dem: 'dem Tau', look: 'Das Tau hält die Fähre fest. Der Fährmann bindet es selbst los, sobald man mit ihm redet und alles hat, was er braucht.' },
  brot: { den: 'das Brot', dem: 'dem Brot', look: 'Knuts Abendbrot. Beide Hälften.' },
  // Zur Flaute
  wirt: { den: 'den Wirt', dem: 'dem Wirt', look: 'Der Wirt poliert ein Glas. Er steht so, dass man auf keinen Fall an den Haken hinter ihm kommt.' },
  papagei: { den: 'den Papagei', dem: 'dem Papagei', look: 'Der Papagei passt auf. Bei jeder Bewegung ruft er: „DIEB! DIEB!“ Die Käfigtür ist nur angelehnt.' },
  bild: { den: 'das Gemälde', dem: 'dem Gemälde', look: 'Ein Gemälde von genau diesem Raum. Aus der Ferne sieht man nicht viel. Man müsste es richtig anschauen.' },
  fenster: { den: 'das Fenster', dem: 'dem Fenster', look: 'Das Fenster steht offen. Es kommt aber nichts herein, es ist ja Flaute.' },
  schrank: { den: 'den Schrank', dem: 'dem Schrank', look: 'Durch die Ritzen vom Schrank schimmert Licht. Es bewegt sich.' },
  haken: { den: 'den Schlüssel am Haken', dem: 'dem Schlüssel am Haken', look: 'Am Haken hinter der Theke hängt ein Schlüssel. Auf dem Anhänger steht „NICHT DER KELLER“.' },
  fass: { den: 'das Fass', dem: 'dem Fass', look: 'Ein Fass. Es steht da wie jemand, der etwas verdeckt.' },
  falltuer: { den: 'die Falltür', dem: 'der Falltür', look: 'Eine Falltür mit einem Vorhängeschloss. Darunter pfeift es leise.' },
  zwieback: { den: 'den Zwieback', dem: 'dem Zwieback', look: 'Schiffszwieback. Er war schon auf drei Weltmeeren und ist danach nicht weicher geworden.' },
};

/**
 * The same thing once the scene has moved on: `thing` → the fact that changes it, and what a look tells
 * from then on. Looking is free, so it must never describe what is no longer there.
 */
export const LOOK_NOW: Record<string, [fact: string, look: string]> = {
  // Flur
  schublade: ['lade.offen', 'Die Schublade steht offen. Geklemmt hat sie nur, solange keiner richtig gezogen hat.'],
  // Hafen
  faehrmann: ['wach', 'Der Fährmann ist wach. Er fährt nur mit Licht. Steht jedenfalls auf der Mütze.'],
  laterne: ['an', 'Eine Hafenlaterne. Sie brennt. Der Druckknopf an der Seite hat seine Arbeit getan.'],
  // Zur Flaute
  papagei: ['still', 'Der Papagei gibt Ruhe. Was Knut jetzt auch anstellt: „DIEB!“ ruft hier keiner mehr.'],
  bild: ['gesehen', 'Ein Gemälde von genau diesem Raum. Aus der Nähe sieht man: Links im Boden ist eine Falltür, und das Fass steht ein Stück weiter rechts.'],
  fenster: ['fenster.zu', 'Das Fenster ist zu. Es kommt nichts mehr herein, und es kann auch nichts mehr hinaus.'],
  schrank: ['licht', 'Der Schrank steht offen und ist dunkel. Die Glühwürmchen sitzen jetzt auf Knuts Mütze.'],
  fass: ['fass.weg', 'Das Fass steht jetzt ein Stück daneben. Es verdeckt nichts mehr.'],
  falltuer: ['schloss.auf', 'Eine Falltür. Das Schloss ist auf. Darunter pfeift es leise.'],
};

/** What happens when something really happens: `scene:verb:thing[:item]`. */
export const DEED: Record<string, string> = {
  'flur:ziehe:matte': 'Knut zieht die Matte weg. Darunter liegt der Schlüssel! Innen. Damit ihn draußen keiner findet.',
  'flur:nimm:matte': 'Knut nimmt die Matte unter den Arm. Darunter lag der Schlüssel! Nur: „Nimm“ ist jetzt verbraucht.',
  'flur:ziehe:schublade': 'Ruck! Die Schublade ist offen, und Knut hat einen Löffel. „Ziehe“ hat er dafür jetzt nicht mehr.',
  'flur:nimm:schluessel': 'Knut hat den Schlüssel. Er ist noch warm von der Matte.',
  'flur:benutze:tuer:schluessel': 'Klack! Die Tür geht auf. Draußen liegt Nebelhafen: Nacht, Mond, und seit hundert Jahren kein Wind.',
  'flur:benutze:matte:loeffel': 'Knut hebelt die Matte mit dem Löffel hoch. Darunter liegt der Schlüssel! „Benutze“ ist damit allerdings weg.',
  'hafen:oeffne:kiste': 'Der Deckel geht auf. Die Möwe macht ein Geräusch, das nur Möwen machen, und zieht um. In die Kiste.',
  'hafen:gib:moewe:brot': 'Die Möwe nimmt das Brot und beide Hälften gleichzeitig. Dann fliegt sie weg, ohne sich zu bedanken.',
  'hafen:rede:moewe': 'Knut erklärt der Möwe ruhig und sachlich, dass das ihre letzte Laterne war. Sie geht. Er ist selbst ganz überrascht.',
  'hafen:nimm:laterne': 'Knut nimmt die Laterne vom Pfahl. Sie ist schwerer, als sie aussieht, wie fast alles im Hafen.',
  'hafen:druecke:laterne': 'Klick! Die Laterne brennt. Der Hafen sieht sofort zehn Jahre jünger aus.',
  'hafen:ziehe:glocke': 'DONG! Der Fährmann ist wach. Zwei Straßen weiter ist außerdem jemand anders wach.',
  'hafen:druecke:faehrmann': 'Knut drückt dem Fährmann auf die Nase. Es macht „Möp“, und der Fährmann ist wach.',
  'hafen:gib:faehrmann:laterne': '„Na also, Licht!“, sagt der Fährmann. „Dann musst du nur noch sagen, wohin.“',
  'hafen:gib:faehrmann:brot': 'Der Fährmann isst das Brot, sagt „Danke“ und bleibt sitzen. Schön für ihn. „Gib“ ist jetzt weg.',
  'hafen:ziehe:tau': 'Knut zieht das Tau stramm. Die Fähre liegt jetzt sehr ordentlich da. Weg will sie davon nicht. „Ziehe“ ist verbraucht.',
  'hafen:rede:faehrmann': '„Einmal rüber, bitte.“ – „Einmal rüber“, sagt der Fährmann, und das ist für hier schon ein langes Gespräch. Die Fähre legt ab!',
  'flaute:schau:bild': 'Aus der Nähe sieht man es genau: Auf dem Gemälde steht das Fass woanders. Und da, wo es heute steht, ist eine Falltür!',
  'flaute:schau:papagei': 'Knut schaut den Papagei an. Der Papagei schaut Knut an. Nach zwei Minuten schaut der Papagei weg und sagt nichts mehr. Er ist beleidigt.',
  'flaute:gib:papagei:zwieback': 'Der Papagei beißt in den Zwieback. Damit ist er bis übermorgen beschäftigt.',
  // The picture keeps the parrot in his cage, turned to the wall, whatever has silenced him: so do these two.
  'flaute:schliesse:papagei': 'Knut macht die Käfigtür richtig zu. „Gute Nacht“, sagt der Papagei und dreht sich zur Wand.',
  'flaute:oeffne:papagei': 'Knut macht die Käfigtür weit auf. Der Papagei sieht die offene Tür an, dann Knut. Wer bewacht schon etwas, das offen steht? Er dreht sich zur Wand und sagt nichts mehr.',
  'flaute:schau:wirt': 'Knut schaut den Wirt so lange an, bis der fragt, ob er etwas im Gesicht hat. Er geht nachsehen.',
  'flaute:rede:wirt': 'Knut erzählt dem Wirt vom Wetter. Es ist Flaute. Es war Flaute. Der Wirt muss plötzlich dringend in die Küche.',
  'flaute:gib:wirt:zwieback': 'Der Wirt probiert den Zwieback und geht dann seine Zähne suchen.',
  'flaute:schliesse:fenster': 'Knut schließt das Fenster. Jetzt kommt nicht nur nichts herein, es kann auch nichts mehr hinaus.',
  'flaute:druecke:fenster': 'Knut drückt gegen das Fenster, bis es zufällt. Zu ist zu.',
  'flaute:oeffne:schrank': 'Glühwürmchen! Der ganze Schrank ist voll. Zwölf setzen sich auf Knuts Mütze. Jetzt hat er Licht.',
  'flaute:benutze:schrank:loeffel': 'Knut hebelt den Schrank mit dem Löffel auf. Glühwürmchen! Zwölf setzen sich auf seine Mütze. „Benutze“ ist dafür weg.',
  'flaute:druecke:fass': 'Knut drückt gegen das Fass, und es rollt beiseite. Darunter: eine Falltür, genau wie auf dem Bild!',
  'flaute:ziehe:fass': 'Knut zieht am Fass, bis es nachgibt. Darunter: eine Falltür! „Ziehe“ ist dafür jetzt weg.',
  'flaute:benutze:fass:loeffel': 'Knut hebelt das Fass mit dem Löffel weg. Darunter: eine Falltür! „Benutze“ ist dafür jetzt weg.',
  'flaute:nimm:haken': 'Keiner schaut, keiner ruft. Knut nimmt den Schlüssel vom Haken und pfeift dabei ganz unauffällig.',
  'flaute:benutze:falltuer:schluessel': 'Der Schlüssel, der nicht für den Keller ist, passt in den Keller. Das Schloss springt auf.',
  'flaute:ziehe:falltuer': 'Knut zieht die Falltür hoch. Unten sitzt der WIND. Er hat hundert Jahre lang auf jemanden gewartet, der nachschaut, und jetzt will er nach Hause.',
  'flaute:oeffne:falltuer': 'Knut öffnet die Falltür. Unten sitzt der WIND. Er hat hundert Jahre lang auf jemanden gewartet, der nachschaut, und jetzt will er nach Hause.',
};

/** The deed exists, but something is missing: `scene:fact` → what stands in the way. */
export const WHY: Record<string, string> = {
  'hafen:moewe.weg': 'Auf der Laterne sitzt die Möwe. Sie schaut Knut an, als hätte er gerade nach ihrem Ausweis gefragt.',
  'hafen:wach': 'Der Fährmann schnarcht. So wird das nichts, er muss erst wach werden.',
  'hafen:an': '„Eine Laterne ohne Licht“, sagt der Fährmann. „So eine hab ich selber.“ Sie muss erst brennen.',
  'hafen:laterne.dort': '„Ohne Licht leg ich nicht ab“, sagt der Fährmann. „Steht doch auf der Mütze.“',
  'flaute:wirt.weg': 'Der Wirt steht genau vor dem Haken und poliert. So kommt man da nicht dran.',
  'flaute:still': 'Knut streckt die Hand aus. „DIEB! DIEB!“, ruft der Papagei. Knut tut so, als hätte er sich gestreckt.',
  'flaute:fenster.zu': 'Knut macht den Schrank einen Spalt auf. Da drin sind Glühwürmchen! Bei offenem Fenster wären die sofort weg. Er macht schnell wieder zu.',
  'flaute:gesehen': 'Das ist ein ganz normales Fass. Warum sollte Knut es wegschieben? Dafür müsste er erst einen Grund sehen.',
  'flaute:schloss.auf': 'An der Falltür hängt ein Vorhängeschloss. Erst das, dann die Tür.',
  'flaute:licht': 'Knut hebt die Falltür einen Fingerbreit an. Da unten ist es stockdunkel. Ohne Licht geht er da nicht runter, er ist ja nicht mutig, nur neugierig.',
};
export const DONE = ['Das ist schon erledigt.', 'Das hat Knut schon hinter sich.', 'Noch mal? Nein. Einmal hat gereicht.'];

/** Nothing happens, but at least somebody says something about it. `verb:thing[:item]`. */
export const NOTHING: Record<string, string> = {
  'nimm:tuer': 'Wenn Knut die Tür mitnimmt, ist sie immer noch abgeschlossen. Nur dann woanders.',
  'ziehe:tuer': 'Abgeschlossen bleibt abgeschlossen, auch in die andere Richtung.',
  'benutze:tuer': 'Womit denn? Mit guten Worten hat er es schon probiert.',
  'benutze:tuer:loeffel': 'Der Löffel ist zu groß für das Schloss. Und zu stolz.',
  'nimm:schublade': 'Die ganze Schublade? Da passt ja dann nichts mehr rein.',
  'benutze:schublade': 'Knut benutzt die Schublade schon. Als Schublade.',
  'benutze:schublade:schluessel': 'Die Schublade hat kein Schloss. Sie klemmt einfach aus Charakter.',
  'benutze:schublade:loeffel': 'Der Löffel kam da gerade erst raus. Der will nicht zurück.',
  'benutze:matte': 'Knut tritt sich die Füße ab. Man soll ja ordentlich sein, auch in der Not.',
  'benutze:matte:schluessel': 'Knut legt den Schlüssel wieder unter die Matte. Dann fällt ihm ein, dass er da gerade herkam.',
  'nimm:faehrmann': 'Der ist zu schwer. Und irgendwer müsste dann ja trotzdem fahren.',
  'nimm:glocke': 'Dann würde im Notfall keiner mehr wissen, dass einer ist.',
  'nimm:kiste': 'Knut hebt die Kiste an. Dann riecht er, was drin ist, und stellt sie ganz langsam wieder hin.',
  'nimm:moewe': 'Niemand nimmt eine Möwe. Eine Möwe nimmt dich.',
  'nimm:tau': 'Das Tau hängt an der Fähre. Die Fähre hängt am Tau. Knut hängt am Leben und lässt beides, wo es ist.',
  'nimm:brot': 'Das hat er doch schon. Mehr Brot gibt der Hafen nicht her.',
  'oeffne:faehrmann': 'Er öffnet nicht mal die Augen.',
  'oeffne:glocke': 'Eine Glocke ist unten schon offen. Darum klingt sie ja.',
  'oeffne:laterne': 'Das Türchen klemmt. Aber daneben ist ein Druckknopf!',
  'oeffne:moewe': 'Die Möwe öffnet selbst. Den Schnabel. Es wird laut.',
  'oeffne:tau': 'Knoten macht nur der Fährmann auf. Das ist sein Beruf und sein ganzer Stolz.',
  'oeffne:brot': 'Es ist belegt. Mit Käse. Also mit der Erinnerung an Käse.',
  'druecke:glocke': 'Knut drückt gegen die Glocke. Sie schwingt lautlos zurück und ihm gegen die Stirn.',
  'druecke:kiste': 'Knut drückt den Deckel fest zu. Der Geruch drückt zurück.',
  'druecke:moewe': 'Mutig. Knut lässt es dann doch.',
  'druecke:tau': 'Ein Tau kann man nicht drücken. Es weicht seelisch aus.',
  'druecke:brot': 'Jetzt ist es ein Fladenbrot.',
  'ziehe:faehrmann': 'Knut zieht am Ärmel. Der Fährmann dreht sich um und murmelt etwas von Dienstschluss.',
  'ziehe:kiste': 'Die Kiste bewegt sich ein Stück. Die Möwe bewegt sich kein Stück.',
  'ziehe:laterne': 'Sie hängt fest am Pfahl. Man müsste sie nehmen, nicht zerren.',
  'ziehe:moewe': 'Knut hat zehn Finger und möchte, dass das so bleibt.',
  'ziehe:brot': 'Es wird dadurch nicht länger.',
  'gib:glocke': 'Die Glocke hat alles, was sie braucht.',
  'gib:kiste': 'In der Kiste ist schon genug, das niemand mehr will.',
  'gib:laterne': 'Die Laterne möchte nur eins: dass jemand ihren Knopf drückt.',
  'gib:tau': 'Das Tau nimmt nichts an. Es ist im Dienst.',
  'gib:moewe:laterne': 'Damit sie wieder draufsitzt? Nein.',
  'rede:glocke': '„Na, Glocke?“ Sie schweigt. Man müsste ziehen.',
  'rede:kiste': 'Knut redet mit den Fischen. Es ist ein sehr einseitiges Gespräch, aber ein friedliches.',
  'rede:laterne': 'Die Laterne ist gerade nicht erleuchtet.',
  'rede:tau': 'Knut bespricht mit dem Tau die Lage. Es ist gespannt.',
  'rede:brot': '„Du bist als Nächstes dran“, sagt Knut. Das Brot bleibt gefasst.',
  'nimm:wirt': 'Der Wirt lässt sich nicht nehmen. Der Wirt nimmt. Zwei fünfzig.',
  'nimm:papagei': 'Der Papagei hat drei Berufe und einen Schnabel. Er bleibt.',
  'nimm:bild': 'Es hängt da seit hundert Jahren. Dahinter wäre die Tapete noch neu, das fällt auf.',
  'nimm:fenster': 'Dann wäre da ein Loch. Also genau das, was jetzt auch da ist.',
  'nimm:schrank': 'Er passt nicht in die Hosentasche. Knut hat es an der Tür gemessen.',
  'nimm:fass': 'Knut umarmt das Fass. Es ist zu dick, aber es war nett gemeint.',
  'nimm:falltuer': 'Türen nimmt man nicht mit. Das hat er im Flur gelernt.',
  'nimm:zwieback': 'Hat er schon. Einer reicht für ein Leben.',
  'nimm:loeffel': 'Hat er schon, seit heute Morgen. Es war ein langer Tag.',
  'nimm:schluessel': 'Den hat er doch schon in der Hand.',
  'oeffne:wirt': 'Der Wirt ist schon ganz offen. Er sagt jedem, was es kostet.',
  'oeffne:bild': 'Dahinter ist kein Tresor. Schade, das hätte Stil gehabt.',
  'oeffne:fenster': 'Es ist doch schon offen. Vielleicht wäre das Gegenteil eine Idee.',
  'oeffne:haken': 'Ein Haken ist von Natur aus halb offen.',
  'oeffne:fass': 'Der Zapfhahn fehlt. Der Wirt hat ihn versteckt, weil alle immer dasselbe versuchen.',
  'oeffne:zwieback': 'Knut hat kein Werkzeug, das dafür hart genug wäre.',
  'oeffne:loeffel': 'Ein Löffel hat keine Tür.',
  'oeffne:schluessel': 'Umgekehrt. Es geht umgekehrt.',
  'schliesse:wirt': 'Der Wirt schließt erst um zwei.',
  'schliesse:bild': 'Knut macht die Augen zu. Das Bild ist weg. Knut macht sie wieder auf. Kunst!',
  'schliesse:schrank': 'Der ist zu. Aber es ist schön, dass Knut noch mal nachgesehen hat.',
  'schliesse:haken': 'Knut kann den Haken zubiegen. Will er aber nicht, da hängt ja sein Schlüssel.',
  'schliesse:fass': 'Das Fass ist verschlossen. Auch menschlich.',
  'schliesse:falltuer': 'Sie ist zu. Genau das ist ja das Problem.',
  'schliesse:zwieback': 'Mit diesem Zwieback könnte man etwas schließen. Eine Schleuse zum Beispiel.',
  'schliesse:loeffel': 'Der Löffel bleibt offen für alles.',
  'schliesse:schluessel': 'Schließen kann der Schlüssel selbst. Dafür muss man ihn benutzen.',
  'druecke:wirt': 'Knut umarmt den Wirt. Der Wirt ist gerührt, bleibt aber stehen.',
  'druecke:papagei': 'Der Papagei ist keine Taste. Er hat es noch nie jemandem durchgehen lassen.',
  'druecke:bild': 'Kein Geheimgang. Nur jetzt ein Fingerabdruck.',
  'druecke:schrank': 'Knut drückt. Innen summt es kurz empört.',
  'druecke:haken': 'Der Haken steckt fest in der Wand. Der Schlüssel klimpert.',
  'druecke:falltuer': 'Drücken hilft nicht. Knut steht ja schon drauf.',
  'druecke:zwieback': 'Der Zwieback gibt nicht nach. Er hat noch nie nachgegeben.',
  'druecke:loeffel': 'Es gibt Leute, die Löffel mit dem Willen verbiegen. Knut ist keiner davon.',
  'druecke:schluessel': 'Knut drückt den Schlüssel ganz fest. Jetzt hat er einen Abdruck in der Hand.',
  'ziehe:wirt': 'Knut zieht den Wirt am Ärmel. „Wir haben Selbstbedienung“, sagt der Wirt und bleibt stehen.',
  'ziehe:papagei': 'Knut zieht dem Papagei keine Feder aus. Er hat Grundsätze.',
  'ziehe:bild': 'Knut rückt das Bild gerade. Jetzt ist der Rest vom Raum schief.',
  'ziehe:fenster': 'Es klemmt am oberen Rand. Ziehen macht es nur noch offener.',
  'ziehe:schrank': 'Die Tür geht nach außen auf, der Schrank aber nicht.',
  'ziehe:haken': 'Der Haken hält. Der hat schon ganz andere Mäntel getragen.',
  'ziehe:zwieback': 'Unentschieden.',
  'ziehe:loeffel': 'Knut zieht den Löffel aus der Tasche. Dann steckt er ihn wieder ein. Es fühlt sich gut an.',
  'ziehe:schluessel': 'Knut zieht am Schlüssel. Er hält still und lässt es über sich ergehen.',
  'schau:fenster': 'Nebel, Mond, Hafen. Schön. Aber dafür lohnt sich kein ganzes Verb.',
  'schau:schrank': 'Es schimmert durch die Ritzen, und es bewegt sich. Mehr sieht man von außen nicht.',
  'schau:haken': 'Ein Schlüssel an einem Haken. Man müsste ihn nehmen.',
  'schau:fass': 'Ein Fass von vorn. Von hinten vermutlich auch.',
  'schau:falltuer': 'Holz, Eisen, Vorhängeschloss. Und darunter pfeift jemand. Oder etwas.',
  'schau:zwieback': 'Der Zwieback schaut zurück.',
  'schau:loeffel': 'Knut sieht sich im Löffel. Kopfüber. Es steht ihm.',
  'schau:schluessel': '„NICHT DER KELLER“. Wer schreibt so etwas auf einen Schlüssel, der nicht für den Keller ist?',
  'rede:papagei': '„DIEB!“, sagt der Papagei. „Ich hab doch noch gar nichts gemacht“, sagt Knut. „NOCH!“, sagt der Papagei.',
  'rede:bild': '„Schönes Bild.“ Das Bild hängt einfach weiter.',
  'rede:fenster': 'Knut ruft „Hallo?“ aus dem Fenster. Der Hafen ruft „Ruhe!“ zurück.',
  'rede:schrank': '„Wer ist da drin?“ Es summt. Das kann alles heißen.',
  'rede:haken': 'Am Haken bleibt man leicht hängen, wenn man mit ihm redet. Knut geht lieber weiter.',
  'rede:fass': 'Das Fass hört gut zu. Es hat allerdings einen hohlen Humor.',
  'rede:falltuer': '„Ist da jemand?“ – „Huuuu“, macht es von unten. Es klingt nicht böse, nur alt.',
  'rede:zwieback': 'Der Zwieback bleibt hart.',
  'rede:loeffel': 'Knut fragt den Löffel, wie er mal werden will, wenn er groß ist. „Kelle“, denkt der Löffel.',
  'rede:schluessel': 'Der Schlüssel sagt nichts. Der Anhänger redet schon genug.',
  'gib:bild': 'Das Bild hat schon einen Rahmen.',
  'gib:fenster': 'Aus dem Fenster geben? Das heißt „werfen“, und dafür gibt es hier kein Verb.',
  'gib:schrank': 'Der Schrank ist schon belegt. Es summt.',
  'gib:haken': 'Da hängt schon etwas.',
  'gib:fass': 'In das Fass passt nichts mehr rein, und raus kommt auch nichts.',
  'gib:falltuer': 'Unter der Falltür pfeift es höflich ablehnend.',
  'gib:papagei:loeffel': 'Der Papagei prüft den Löffel und gibt ihn zurück. Man sieht: Er hätte lieber etwas zu knabbern.',
  'gib:papagei:schluessel': 'Dann hätte der Papagei den Keller. Das will nicht mal der Papagei.',
  'gib:wirt:loeffel': '„Hab ich selber“, sagt der Wirt und zeigt auf vierzig Löffel.',
  'gib:wirt:schluessel': 'Dem Wirt den Schlüssel zurückgeben, den man ihm gerade abgenommen hat? Knut ist ehrlich, aber nicht so.',
  'benutze:wirt': 'Mit wem oder was?',
  'benutze:wirt:loeffel': 'Knut hält den Löffel hoch. „Suppe gibt’s erst morgen“, sagt der Wirt.',
  'benutze:papagei': 'Der Papagei wird nicht benutzt. Der Papagei benutzt andere.',
  'benutze:papagei:loeffel': 'Knut klopft mit dem Löffel an den Käfig. „HEREIN!“, ruft der Papagei.',
  'benutze:papagei:zwieback': 'Benutzen kann man das nicht nennen. Aber geben könnte man ihn ihm!',
  'benutze:bild': 'Man benutzt Bilder, indem man sie anschaut.',
  'benutze:bild:loeffel': 'Der Löffel hebelt das Bild ein bisschen hoch. Dahinter: Tapete.',
  'benutze:fenster': 'Womit? Es ist ja offen.',
  'benutze:fenster:loeffel': 'Knut löffelt etwas Nebel. Schmeckt nach nichts, aber sehr viel davon.',
  'benutze:schrank': 'Mit bloßen Händen? Dafür gibt es ein anderes Verb.',
  'benutze:schrank:schluessel': 'Der Schrank hat kein Schloss. Der Schlüssel ist fast ein bisschen enttäuscht.',
  'benutze:schrank:zwieback': 'Knut klopft mit dem Zwieback an. Jetzt hat der Schrank eine Delle. Der Zwieback nicht.',
  'benutze:haken': 'Der Haken wird schon benutzt.',
  'benutze:haken:loeffel': 'Knut angelt mit dem Löffel nach dem Schlüssel. „DIEB!“, ruft der Papagei, und der Wirt schaut kurz auf.',
  'benutze:fass': 'Knut trommelt ein bisschen auf dem Fass. Klingt voll. Oder leer. Schwer zu sagen.',
  'benutze:fass:zwieback': 'Fass gegen Zwieback. Knut hätte auf das Fass gesetzt und verloren.',
  'benutze:fass:schluessel': 'Ein Fass hat kein Schlüsselloch.',
  'benutze:falltuer': 'Da hängt ein Schloss. Man bräuchte etwas, das hineinpasst.',
  'benutze:falltuer:loeffel': 'Der Löffel verbiegt sich, das Schloss nicht.',
  'benutze:falltuer:zwieback': 'Der Zwieback würde die Falltür schaffen. Aber dann ist der Boden kaputt, und der Wirt kommt.',
};

/**
 * Answers from `NOTHING` that describe the scene as it starts (an open window, a lantern that is out,
 * a parrot on guard). Once one of these facts holds they no longer fit and are left out: then the
 * answer from `NOTHING_NOW` is given, or else the next plainer one.
 */
export const NOTHING_UNTIL: Record<string, string[]> = {
  // Hafen
  'oeffne:faehrmann': ['wach'],
  'rede:glocke': ['wach'],
  'druecke:kiste': ['kiste.offen'],
  'ziehe:laterne': ['hat.laterne'],
  'oeffne:laterne': ['an'],
  'gib:laterne': ['an'],
  'rede:laterne': ['an'],
  // Zur Flaute
  'rede:papagei': ['still'],
  'gib:papagei:loeffel': ['still'],
  'benutze:papagei:loeffel': ['still'],
  'benutze:papagei:zwieback': ['still'],
  'benutze:haken:loeffel': ['still', 'wirt.weg'],
  'nimm:fenster': ['fenster.zu'],
  'oeffne:fenster': ['fenster.zu'],
  'ziehe:fenster': ['fenster.zu'],
  'rede:fenster': ['fenster.zu'],
  'benutze:fenster': ['fenster.zu'],
  'benutze:fenster:loeffel': ['fenster.zu'],
  'schliesse:schrank': ['licht'],
  'druecke:schrank': ['licht'],
  'schau:schrank': ['licht'],
  'rede:schrank': ['licht'],
  'gib:schrank': ['licht'],
  'benutze:schrank': ['licht'],
  'schau:falltuer': ['schloss.auf'],
  'benutze:falltuer': ['schloss.auf'],
};
/**
 * Lines for „Benutze“ with bare hands that ask what with, or point to another verb. Once something
 * from the bag is named they are no answer: then the plain answer of the verb is given.
 */
export const WITHOUT_ITEM = ['benutze:tuer', 'benutze:wirt', 'benutze:fenster', 'benutze:schrank', 'benutze:falltuer'];
/** Where the plain answer of the verb would be wrong as well („Das ist schon zu“ about an open cupboard). */
export const NOTHING_NOW: Record<string, string> = {
  'oeffne:fenster': 'Knut hat es gerade erst zubekommen. Es bleibt zu.',
  'schliesse:schrank': 'Der Schrank ist leer. Die Glühwürmchen sind auf Knuts Mütze umgezogen. Da gibt es nichts mehr einzuschließen.',
};

/** When there is nothing better to say. */
export const SHRUG: Record<Verb, string[]> = {
  gib: ['Das will hier niemand haben.', 'Kein Bedarf, danke.'],
  nimm: ['Das bleibt besser, wo es ist.', 'Knut nimmt schon genug mit nach Hause.'],
  benutze: ['Das passt nicht zusammen.', 'Es ergibt sich nichts daraus. Aber es sah entschlossen aus.'],
  oeffne: ['Das geht nicht auf.', 'Da gibt es nichts zu öffnen.'],
  schliesse: ['Das ist schon zu, so gut es eben geht.', 'Da gibt es nichts zu schließen.'],
  druecke: ['Knut drückt. Es drückt nicht zurück.', 'Es passiert nichts, aber es passiert sehr überzeugend nichts.'],
  ziehe: ['Es rührt sich nicht.', 'Knut zieht. Es zieht sich hin.'],
  schau: ['Mehr ist da nicht zu sehen.', 'Es sieht genauso aus wie vorher, nur jetzt genauer.'],
  rede: ['Es antwortet nicht.', 'Ein gutes Gespräch sieht anders aus.'],
};

/**
 * The hint booklet that came in the box. For every act it lists what Knut has to get done
 * (the fact that the step brings about) and every way the game ever knew of doing it, verbs
 * in capitals. It was printed before the blackout: it does not know that each verb only
 * works once now. With it nothing has to be tried blind; which verb goes where is the puzzle.
 */
export const HEFT_SEITE = ['LÖSUNGSHEFT · SEITE 3', 'LÖSUNGSHEFT · SEITE 7', 'LÖSUNGSHEFT · SEITE 12'];
export const HEFT: Record<string, Array<{ fact: string; text: string }>> = {
  flur: [
    { fact: 'matte.weg', text: 'Die Fußmatte muss weg: ZIEHE daran, oder NIMM sie, oder BENUTZE den Löffel. (Der Löffel liegt in der Schublade, und die geht nur mit ZIEHE auf.)' },
    { fact: 'hat.schluessel', text: 'Den Schlüssel aufheben: NIMM ihn.' },
    { fact: 'tuer.offen', text: 'Die Haustür aufschließen: BENUTZE den Schlüssel mit der Tür.' },
  ],
  hafen: [
    { fact: 'moewe.weg', text: 'Die Möwe von der Laterne weglocken: ÖFFNE die Fischkiste, oder GIB ihr das Brot, oder REDE mit ihr.' },
    { fact: 'hat.laterne', text: 'Die Laterne vom Pfahl holen: NIMM sie.' },
    { fact: 'an', text: 'Die Laterne anmachen: DRÜCKE den Knopf an der Laterne.' },
    { fact: 'wach', text: 'Den Fährmann wecken: ZIEHE an der Glocke, oder DRÜCKE den Fährmann.' },
    { fact: 'laterne.dort', text: 'Dem Fährmann die brennende Laterne bringen: GIB sie ihm.' },
    { fact: 'faehre.los', text: 'Dem Fährmann sagen, wohin es geht: REDE mit ihm.' },
  ],
  flaute: [
    { fact: 'gesehen', text: 'Herausfinden, wo es in den Keller geht: SCHAU das Gemälde an.' },
    { fact: 'wirt.weg', text: 'Den Wirt aus der Stube bekommen: REDE mit ihm, oder SCHAU ihn an, oder GIB ihm den Zwieback.' },
    { fact: 'still', text: 'Den Papagei zum Schweigen bringen: GIB ihm den Zwieback, oder SCHAU ihn an, oder SCHLIESSE den Käfig, oder ÖFFNE den Käfig.' },
    { fact: 'hat.schluessel', text: 'Den Schlüssel vom Haken holen, sobald keiner guckt und keiner ruft: NIMM ihn.' },
    { fact: 'fenster.zu', text: 'Das Fenster zumachen, bevor der Schrank aufgeht: SCHLIESSE es, oder DRÜCKE es zu.' },
    { fact: 'licht', text: 'Licht aus dem Schrank holen: ÖFFNE ihn, oder BENUTZE den Löffel.' },
    { fact: 'fass.weg', text: 'Das Fass beiseiteschaffen: DRÜCKE es, oder ZIEHE daran, oder BENUTZE den Löffel.' },
    { fact: 'schloss.auf', text: 'Das Schloss an der Falltür aufbekommen: BENUTZE den Schlüssel mit der Falltür.' },
    { fact: 'unten', text: 'Die Falltür aufmachen, aber nur mit Licht: ZIEHE sie auf, oder ÖFFNE sie.' },
  ],
};
/** How the booklet spells each verb. */
export const HEFT_VERB: Record<Verb, string> = { gib: 'GIB', nimm: 'NIMM', benutze: 'BENUTZE', oeffne: 'ÖFFNE', schliesse: 'SCHLIESSE', druecke: 'DRÜCKE', ziehe: 'ZIEHE', schau: 'SCHAU', rede: 'REDE' };

export const SCENE_TITLE = ['1. AKT · KNUTS FLUR', '2. AKT · DER HAFEN', '3. AKT · ZUR FLAUTE'];
export const SCENE_GOAL = [
  'Bring Knut aus dem Haus: Die Tür muss auf.',
  'Bring den Fährmann dazu, Knut über das Wasser zu fahren.',
  'In diesem Wirtshaus soll seit hundert Jahren der Wind eingesperrt sein. Finde den Weg in den Keller!',
];
