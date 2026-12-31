/**
 * The three hats in the lost-property office. A „Zylinder“ is a tall hat, and it is also the
 * part of a lock that a key goes into. Optional: whoever has a good look at the shelf finds them.
 */

import type { Topic } from '../../game/k1/talk';
import { hutAuf, hutGefunden } from '../../game/k2/hut';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { BF, CR, H1, HZ, L, ME, N, R, RM, VT, ZO } from '../k1/lines';

// ---------------------------------------------------------------------------
// The scene at the shelf. `here`: the others have not left for the roof yet.
// ---------------------------------------------------------------------------

export const FUND = {
  entdeckt: (here: boolean): Line[] => [
    HZ('„Da oben! Da liegen sie ja immer noch! Die HÜTE! H1, das sind drei Stück!“', 'froh'),
    ME('„Das sind Hüte? Ich hab gedacht, das sind Teller.“'),
    H1('„Sie sind sehr flach. Vielleicht hat sich mal jemand draufgesetzt.“', 'skeptisch'),
    ...(here
      ? [
          ZO('„Nein, die gehören so! Das sind Klappzylinder! Die klappt man zusammen, damit sie im Schrank keinen Platz wegnehmen.“', 'grin'),
          HZ('„Dürfen wir die haben? Dürfen wir? Nur ganz kurz aufsetzen? Also, für immer?“', 'froh'),
          ZO('„Laut Liste liegen die hier seit zwei Jahren. Und was ein Jahr lang keiner abholt, bekommt, wer sich am meisten darüber freut. Paragraf eins.“'),
        ]
      : [N('Vor den Hüten steht ein Kärtchen in Z0TTL-77s Schrift: „Klappzylinder, drei Stück. Paragraf eins: Was ein Jahr lang keiner abholt, bekommt, wer sich am meisten darüber freut.“')]),
    HZ('„ICH! Ich freu mich! Guck mal, WIE ich mich freu! H1, freu dich auch, wir brauchen zwei!“', 'froh'),
    H1('„Ich freue mich.“'),
    here ? ZO('„War das schon alles?“') : HZ('„War das schon alles?“', 'erstaunt'),
    H1('„Innen ist es mehr.“', 'froh'),
    here ? ZO('„Das gilt.“', 'grin') : HZ('„Das gilt!“', 'froh'),
    N('Du stellst dich auf die Zehenspitzen und holst die Hüte herunter. Sie sind schwarz, ganz weich und ungefähr so dick wie ein Pfannkuchen.'),
    ...(here ? [L('„Moment mal! Wir haben die ganze Zeit unter einem Hut gewohnt?“'), R('„Unter dreien.“')] : []),
  ],
  flach: [
    HZ('„Und? Steht er mir?“', 'froh'),
    H1('„Er ist sehr flach, HATZZ.“'),
    HZ('„Ich bin ja auch flach! Wir passen perfekt zusammen!“', 'froh'),
    ME('„Da ist ein kleiner Knopf an der Krempe.“'),
    H1('„Nicht drü…“', 'erstaunt'),
  ],
  hoch: [
    N('Es macht Klack. Und dann macht es noch elfmal Klack.'),
    HZ('„WIE HOCH BIN ICH?“', 'froh'),
    ME('„Sehr.“'),
    HZ('„Kann ich das Dach sehen?“'),
    H1('„Du bist immer noch hier unten, HATZZ. Nur der Hut ist oben.“'),
    HZ('„Dann sieht eben der HUT das Dach! Und hinterher erzählt er es mir!“', 'froh'),
    H1('„Weißt du eigentlich, wie das heißt, was du da aufhast? Zylinder. Und so heißt auch das Stück vom Schloss, in das der Schlüssel hineinkommt.“'),
    HZ('„Dann steckt jetzt zum allerersten Mal der Zylinder auf dem SCHLÜSSEL! Genau andersrum!“', 'froh'),
    N('H1 denkt darüber nach. Lange. Man kann fast sehen, wie sich da drin etwas umdreht.'),
    H1('„… Gib mir bitte auch einen.“', 'froh'),
  ],
  vorsicht: [N('H1 drückt den Knopf so vorsichtig, wie man einen Knopf nur drücken kann. Dem Hut ist das egal.')],
  schief: [
    N('Er wächst und wächst. Und ganz oben, kurz vor dem Ende, verlässt ihn der Mut, und er knickt um.'),
    H1('„Sitzt er gerade?“'),
    ME('„Unten schon.“'),
  ],
  wortspiel: [
    VT('“H1. HATZZ. With hats.”', 'H1. HATZZ. Mit Hüten.', 'deadpan'),
    ME('„Ja. Und?“'),
    VT('“Say it in English. High hats.”', 'Sag es mal auf Englisch: High Hats. Das heißt hohe Hüte.', 'amused'),
    ME('„H1 … HATZZ … Oh NEIN.“'),
    VT('“I have been waiting for this for years.”', 'Darauf habe ich jahrelang gewartet.', 'amused'),
  ],
  dritter: (here: boolean): Line[] => [
    HZ('„Und der dritte ist für den WELS! Der guckt immer so nett durchs Fenster, wenn wir unten vorbeifahren, und er hat nie was auf!“', 'froh'),
    ...(here
      ? [ZO('„Freut der sich denn auch? Denk an Paragraf eins.“'), H1('„Bei einem Wels ist das schwer zu sagen.“', 'skeptisch'), ZO('„Dann trag ich ein: Freude vermutlich vorhanden.“', 'grin')]
      : [H1('„Und wenn er sich gar nicht freut? Paragraf eins ist da sehr eindeutig.“', 'skeptisch'), HZ('„Dann freu ich mich für ihn mit! Ich hab noch welche übrig!“', 'froh')]),
    H1('„Falls dir die Hüte irgendwann zu hoch werden, sag einfach Bescheid. Dann klappen wir sie wieder zusammen.“'),
    HZ('„Aber nur KURZ!“', 'froh'),
  ],
};

// ---------------------------------------------------------------------------
// On and off again
// ---------------------------------------------------------------------------

export const AB: Line[][] = [
  [HZ('„Och. Na gut. Aber wirklich nur kurz!“', 'traurig'), H1('„Ehrlich gesagt bin ich ganz froh. Ich wollte schon länger nachsehen, ob mein Kopf noch da ist.“')],
  [H1('„Einmal zusammenklappen, bitte. Achtung, es klackt.“'), HZ('„Ich zähl mit! Rückwärts! Zwölf, elf, neun!“', 'froh')],
];
export const AUF: Line[][] = [
  [HZ('„KLACK! Da sind wir wieder!“', 'froh'), H1('„Ich habe in der Zwischenzeit nachgemessen. Er ist kein Stück kürzer geworden.“')],
  [H1('„Von mir aus gern. Ich hatte mich gerade daran gewöhnt, dass es oben immer weitergeht.“', 'froh'), HZ('„Alle mal zurücktreten! Auch die Decke!“', 'froh')],
];

// ---------------------------------------------------------------------------
// What everybody says about it, as long as the hats are worn
// ---------------------------------------------------------------------------

const topic = (id: string, label: string, lines: Line[], when: (s: GameState) => boolean = hutAuf): Topic => ({ id, label, when, lines });

export const HUT_H1 = topic('h1.hut', '„Kippt dir der Hut nicht um?“', [
  H1('„Nur das letzte Stück. Ich habe darüber nachgedacht, ob mich das stört.“'),
  ME('„Und?“'),
  H1('„Ein Hut, der ganz oben umknickt, guckt immer nach, wo er herkommt. Das finde ich eigentlich sehr vernünftig.“', 'froh'),
  HZ('„Er guckt DICH an, H1!“'),
  H1('„Ja. Das ist mir auch schon aufgefallen. Ich tue so, als würde ich es nicht merken.“', 'erstaunt'),
]);

export const HUT_HATZZ = topic('hz.hut', '„Wie ist die Luft da oben?“', [
  HZ('„Weiß ich doch nicht! Ich bin ja hier unten! Aber der Hut sagt: super!“', 'froh'),
  H1('„Der Hut hat nichts gesagt, HATZZ.“'),
  HZ('„Nicht laut!“'),
  ME('„Und was sagt er sonst noch so?“'),
  HZ('„Dass er noch nie so weit rumgekommen ist! Vorher lag er ja immer nur!“', 'froh'),
]);

/** In Kapitel 3 the hats have already got used to the two of them. */
export const HUT_H1_ARCHIV = topic('h1.hut3', '„Ist dir der Hut hier drin nicht im Weg?“', [
  H1('„Doch. Ich bin heute schon an vier Decken gestoßen. Eine davon war nur gemalt.“'),
  ME('„Und du behältst ihn trotzdem auf?“'),
  H1('„Ich hing selbst sehr lange irgendwo herum, bis mich jemand heruntergeholt hat. Da legt man einen Hut nicht einfach wieder ins Regal.“', 'froh'),
  HZ('„Und außerdem ist er SCHICK!“', 'froh'),
  H1('„Und außerdem ist er schick.“'),
]);

export const HUT_HATZZ_ARCHIV = topic('hz.hut3', '„Wie gefällt es deinem Hut im Archiv?“', [
  HZ('„Super! Er hat sich schon ein eigenes Spiel ausgedacht! Es heißt: Wo ist die Decke?“', 'froh'),
  H1('„HATZZ verliert dabei jedes Mal.“'),
  HZ('„Ja! Und jedes Mal woanders!“', 'froh'),
  ME('„Und wie gewinnt man?“'),
  HZ('„Das wissen wir noch nicht! Aber wir finden es bestimmt mit dem Kopf raus!“', 'froh'),
]);

/**
 * For those who have been on the roof already and never looked up at the shelf. The question can
 * be asked on every floor, so the way to the hats is told from wherever the three stand.
 */
export const HUT_VERGESSEN: Topic = {
  id: 'hz.vergessen',
  label: '„Haben wir irgendwas vergessen?“',
  when: (s) => s.flag('k2.schluss') && !hutGefunden(s),
  lines: (s) => {
    const wo = s.room === 'fundbuero' ? 'Da oben im Regal, bei den fröhlichen Sachen!' : `${s.room === 'dach' ? 'Unten im' : 'Im'} Fundbüro, im Regal, ganz oben bei den fröhlichen Sachen!`;
    const bitte = s.room === 'fundbuero' ? 'Guck da mal nach!' : s.room === 'dach' ? 'Können wir noch mal runter? Die Lastenbühne fährt doch auch nach unten!' : 'Können wir da noch mal hin? Der Aufzug fährt doch sowieso!';
    return [
      HZ(`„JA! Die Hüte! ${wo} Ich hab die ganze Nacht an die gedacht!“`, 'froh'),
      H1('„Das kann ich bestätigen. HATZZ hat im Stehen geschlafen und ‚Hut‘ gesagt.“'),
      HZ(`„${bitte} Bitte! Es dauert auch gar nicht lange! Also, vielleicht doch!“`, 'froh'),
    ];
  },
};

export const HUT_REMI = topic('rm2.hut', '„Fällt dir an den beiden etwas auf?“', [
  RM('„An wem? … OH! Das sind ja H1 und HATZZ! Ich hab gedacht, das wären Säulen!“', 'happy'),
  RM('„Ich hab mich vorhin sogar kurz angelehnt. Eine von den Säulen hat dann ‚Bitte sehr‘ gesagt.“', 'nervous'),
  H1('„Du sahst müde aus.“'),
  RM('„Das ist die netteste Säule, an der ich je gelehnt hab.“', 'soft'),
]);

export const HUT_VTGM = topic('vt2.hut', '„Was hältst du von den Hüten?“', [
  VT('“Practical. I can see them coming from two floors away.”', 'Praktisch. Ich sehe sie schon zwei Stockwerke vorher kommen.', 'deadpan'),
  ME('„Durch die Decke?“'),
  VT('“Up the lift shaft. The hats arrived first. The two of them came later.”', 'Durch den Aufzugschacht. Zuerst waren die Hüte da. Die beiden kamen später.', 'amused'),
  HZ('„Wir haben die Hüte vorgeschickt! Zum Gucken!“', 'froh'),
  VT('“They were very quiet guests.”', 'Es waren sehr ruhige Gäste.', 'deadpan'),
]);

/** Only if V-TGM was not in the room when the hats were found. */
export const HUT_WORT: Topic = topic('vt2.wort', '„Du guckst so. Ist was mit den Hüten?“', FUND.wortspiel, (s) => hutAuf(s) && !s.flag('k2.hut.wort'));

export const HUT_ZOTTL = topic('zo.hut', '„Passen die beiden so noch durch die Türen?“', [
  ZO('„Hab ich dran gedacht! Ich hab an jede Tür ein Schild gehängt: VORSICHT, HUT.“', 'grin'),
  ME('„Ich hab aber gar keins gesehen.“'),
  ZO('„Kannst du auch nicht. Die hängen ja ganz oben. Da, wo der Hut ist.“', 'grin'),
  H1('„Das ist wirklich mitgedacht.“', 'froh'),
]);

export const HUT_GUN = topic('gun2.hut', '„Wollt ihr auch so einen Hut?“', [
  L('„JA!“'),
  R('„Wir bräuchten zwei. Oder einen sehr breiten.“'),
  L('„Einen BREITEN! Da passen wir beide drunter!“'),
  R('„Aber dann ist es darunter dunkel, und ich seh dich nicht mehr.“'),
  N('Links überlegt. Das passiert so selten, dass Rechts kurz nachguckt, ob alles in Ordnung ist.'),
  L('„… Dann keinen.“'),
]);

export const HUT_BRAD = topic('bf.hut', '„Was sagst du zu den Hüten?“', [
  N('B-RADF1SH guckt H1 an. Dann guckt er höher. Und dann noch ein ganzes Stück höher.'),
  BF('„Mhm. Passt.“', 'schmunzeln'),
  H1('„Er hat schon wieder ‚passt‘ gesagt!“', 'erstaunt'),
  BF('„Der Hut passt. Er passt bloß nicht mehr durch die Tür.“', 'schmunzeln'),
  HZ('„Dann machen wir die Tür eben höher! Hast du eine Säge?“', 'froh'),
  BF('„Nein.“', 'ernst'),
  N('Das stimmt nicht. Man sieht es ihm an.'),
]);

export const HUT_CROW = topic('cr.hut', '„Stören dich die Hüte?“', [
  CR('„Im Buch steht: ‚Miss einen Menschen nicht an seinem Hut.‘“'),
  ME('„Steht das wirklich da drin?“'),
  CR('„Nein. Aber es fehlt dort.“'),
  HZ('„Willst du auch mal? Man muss nur auf den Knopf drücken!“', 'froh'),
  CR('„Ich trage bereits einen Umhang. Wer Umhang und Zylinder trägt, dem glaubt man gar nichts mehr.“'),
]);

/** The shelf afterwards. */
export const REGAL_LEER = 'Ganz oben, bei den glücklichen Sachen, wo die drei Hüte lagen, steht jetzt ein Kärtchen: ABGEHOLT. FREUDE: SEHR GROSS. (UND INNEN NOCH MEHR.)';
