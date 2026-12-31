/**
 * Three short stops in the archive hall, one after the first, the third and the fifth game:
 * the index cards, the book one must not read ahead in, and somebody who practises.
 */

import { CR, H1, HZ, L, ME, N, R, RM, VT, ZO } from '../../content/k1/lines';
import type { Line } from '../../ui/dialogue';
import { fly, staged, turn } from '../k2/crew';
import type { ScriptCtx } from '../script';
import { besuch, gruftDone, kontrastDone, zottlInHalle } from './story';

/** Where R-3MI and V-TGM stand in the hall when nothing in particular is going on. */
export const RM_HUB = { x: 168, y: 182, facing: 'se' as const };
export const VT_HUB = { x: 130, y: 176, facing: 'se' as const };

/** How many games there are, and how many of them somebody has seen to the end. */
export const KARTEN = 'viertausendeinhundertzwölf';

export async function einsSzene(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    const da = besuch(c.state);
    c.actor('crow')?.teleport(84, 124, 'se');
    c.actor('r3mi')?.teleport(154, 128, 'sw');
    c.actor('vtgm')?.teleport(134, 182, 'ne');
    await Promise.all([c.walkTo(130, 136), fly(c, 'h1', da ? 112 : 126, da ? 98 : 106, { face: 'sw' }), fly(c, 'hatzz', 104, 160, { face: 'nw' })]);
    void c.panTo({ x: da ? 116 : 104, y: 132, z: 18 }, rm ? 200 : 800);
    c.faceActor('crow');
    turn(c, 'crow');
    await c.say(
      CR('„Eins. Einen Moment, das muss ich eintragen.“', 'freude'),
      N('Er zieht eine Karteikarte aus der Kutte. Sie ist an den Rändern so weich wie ein altes Taschentuch.'),
      CR('„Jedes Spiel hat hier so eine Karte. Titel, Zustand, Bemerkungen. Und ganz unten: ‚Zu Ende gespielt, Ja oder Nein.‘“'),
      ...(da
        ? [
            RM('„Das ist ja ein FORMULAR! Ein richtiges FORMULAR! Mit zwei KÄSTCHEN!“', 'happy'),
            N('R-3MI wird ganz feucht ums Auge.'),
            CR('„Stimmt etwas nicht?“', 'staunen'),
            VT('“He is fine. He likes boxes.”', 'Ihm geht es gut. Er mag Kästchen.', 'deadpan'),
          ]
        : [
            H1('„Das ist ja ein richtiges Formular. Das müsste R-3MI sehen. Der würde weinen vor Glück.“', 'froh'),
            CR('„Wer?“'),
            H1('„Das erklärt sich von selbst, sobald er durch die Tür kommt.“'),
          ]),
      HZ('„Und wie viele Karten haben ein JA?“', 'froh'),
      CR('„Das ist eine statistische Frage.“', 'zu'),
      H1('„HATZZ meint eine Zahl.“', 'skeptisch'),
      CR('„Null.“', 'zu'),
      ME('„Null von wie vielen?“'),
      CR(`„Von ${KARTEN}.“`, 'zu'),
      N('HATZZ versucht, sich das vorzustellen, und muss zwischendurch zweimal blinzeln.'),
      ...(da ? [RM('„Dann sind das ja viertausendeinhundertzwölf OFFENE VORGÄNGE!“', 'nervous')] : []),
      CR('„Ich bringe sie wieder zum Laufen. Ich sehe mir das erste Bild an. Dann mache ich sie vorsichtig aus und stelle sie zurück. Mehr ist in meiner Stelle nicht vorgesehen.“'),
      ME('„Und wer kreuzt dann das ‚Ja‘ an?“'),
      CR('„Das Feld ist nicht von mir. Die Karten schickt das andere Archiv, das große drüben in Sektor 8. AGN-H3R. Ich habe es immer für Verzierung gehalten.“', 'trocken'),
      ME('„AGN-H3R kenne ich! Da heißt es am Ende immer: ‚Ist vollständig.‘“'),
      CR('„Einmal im Jahr kommt mit der Rohrpost ein Brief, dass es keine Verzierung ist.“'),
      ME('„Und was schreibst du zurück?“'),
      CR('„Ich dachte, es wäre eine Feststellung.“', 'zu'),
      N('Er setzt den Stift an. Er setzt ihn wieder ab. Und dann hält er ihn dir hin.'),
      CR('„Du hast es gespielt. Dann solltest du es auch ankreuzen.“', 'ernst'),
    );
    const pick = await c.choose([
      { id: 'kreuz', label: 'Ein sehr ordentliches Kreuz machen' },
      { id: 'gesicht', label: 'Dem Kreuz ein lachendes Gesicht malen' },
      { id: 'hatzz', label: 'HATZZ darf das Kreuz machen' },
    ]);
    const cross: Record<string, Line[]> = {
      kreuz: [
        N('Du machst ein Kreuz. Gerade, sauber und genau in der Mitte.'),
        CR('„Das ist ein archivwürdiges Kreuz.“', 'staunen'),
        H1('„Man sieht sofort, dass es ein Kreuz ist. Das können nicht viele.“', 'froh'),
      ],
      gesicht: [
        N('Das Kreuz bekommt zwei Augen und einen Mund. Es sieht ein bisschen überrascht aus, freut sich aber.'),
        CR('„Das ist so nicht vorgesehen.“', 'staunen'),
        ME('„Soll ich es wieder wegmachen?“'),
        CR('„Auf gar keinen Fall.“', 'freude'),
      ],
      hatzz: [
        N('HATZZ nimmt den Stift, holt aus und macht ein Kreuz. Es ist sehr groß. Es geht auf der Rückseite weiter.'),
        HZ('„FERTIG!“', 'froh'),
        CR('„Das zählt als Ja. Streng genommen zählt es vermutlich für mehrere Spiele.“', 'trocken'),
      ],
    };
    if (pick !== 'kreuz') c.setFlag(`k3.kreuz.${pick}`);
    c.sfx('paper', { volume: 0.6 });
    await c.say(
      ...cross[pick],
      N('Er pustet die Tinte trocken. Danach guckt er die Karte noch eine ganze Weile an.'),
      CR(`„Eins von ${KARTEN}.“`, 'ernst'),
      H1('„An unserer Platte haben wir Striche gemacht, für jeden Tag einen. Vor dem ersten Strich war es einfach nur eine Wand. Danach hat man wenigstens gewusst, wo man ist.“'),
      CR('„Und wann habt ihr damit aufgehört?“'),
      HZ('„Als jemand KAM!“', 'froh'),
      N('Er steckt die Karte zurück in die Kutte. Aber diesmal in die Tasche ganz vorn.'),
      CR(`„In Raum ${kontrastDone(c.state) ? 2 : 1} hängt übrigens noch eins. Ich erwähne das nur. Als Archivar.“`, 'freude'),
      // Only once the crypt is played is the room that is left the green one. (The two are in the hall as soon
      // as somebody has looked into the crypt, played or not: then the room he names is the dark one they know.)
      ...(da && gruftDone(c.state)
        ? [
            RM('„Ist es da AUCH so finster?“', 'nervous'),
            CR('„Nein. Da ist es grün.“'),
            RM('„Grün ist GUT! Aber wir warten trotzdem hier! Falls jemand das Regal umar… bewachen muss!“', 'happy'),
          ]
        : da
          ? [
              RM('„Raum 2? Das ist doch der mit dem WORT! Da waren wir doch schon!“', 'nervous'),
              CR('„Da wart ihr. Gespielt hat dort noch niemand.“', 'trocken'),
              RM('„Dann kommen wir eben noch mal mit! Aber diesmal steh ich gleich neben der TÜR!“', 'nervous'),
            ]
          : []),
    );
    c.setFlag('k3.eins');
    await c.followPlayer(rm ? 200 : 700);
  });
  void c.move('r3mi', RM_HUB.x, RM_HUB.y, RM_HUB.facing);
  void c.move('vtgm', VT_HUB.x, VT_HUB.y, VT_HUB.facing);
}

export async function dreiSzene(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.actor('crow')?.teleport(152, 128, 'sw');
    c.actor('r3mi')?.teleport(166, 174, 'nw');
    await Promise.all([c.walkTo(134, 146), fly(c, 'h1', 106, 136, { face: 'se' }), fly(c, 'hatzz', 104, 156, { face: 'ne' })]);
    void c.panTo({ x: 146, y: 146, z: 18 }, rm ? 200 : 800);
    c.faceActor('r3mi');
    for (const id of ['h1', 'hatzz', 'crow']) c.look(id, { x: 166, y: 174 });
    await c.say(
      RM('„Da seid ihr ja wieder! Ich hab was angestellt! In dem Stapel da lag noch mal genau dein Buch, und ich hab reingeguckt! Und dann hab ich VORGEBLÄTTERT!“', 'nervous'),
      CR('„Das ist das Zweitexemplar. Für Tage, an denen eine Seite nicht reicht. Bis wohin denn?“'),
      RM('„Bis nächsten Donnerstag!“', 'nervous'),
      ME('„Und das darf man nicht?“'),
      CR('„Es gibt für jeden Tag genau eine Seite. Die von morgen ist morgen dran. Das ist eigentlich schon das ganze Buch.“'),
      RM('„Aber ich muss doch wissen, was KOMMT! Ich blättere immer vor! Ich hab mir schon letzten Dienstag Sorgen um heute gemacht!“', 'nervous'),
      CR('„Und? Haben sie gepasst?“', 'staunen'),
      N('R-3MI geht die Liste im Kopf noch einmal durch. Man hört dabei ein kleines Relais klicken.'),
      RM('„… Nein. Ich hatte Überschwemmung, Kurzschluss und Wespen. Dass ihr mir vom Frühstück weglauft, stand überhaupt nicht drauf! Und dass mein Brot wieder auftaucht, auch nicht!“', 'soft'),
      CR('„Dann hast du dich am Dienstag um einen Tag gesorgt, den es gar nicht gab. Und den, den es gibt, hast du ohne Vorbereitung geschafft.“', 'ernst'),
      RM('„Dann hab ich ja … ganz viele Sorgen ÜBRIG! Wo tut man die denn jetzt hin?“', 'nervous'),
      CR('„Wir sind ein Archiv.“', 'trocken'),
      RM('„Man kann die hier ABGEBEN?“', 'happy'),
      CR('„Regal vier, ganz unten. Gleich neben deinem Brot.“', 'freude'),
      HZ('„Ich hab auch eine! Was ist, wenn es irgendwann keinen Zwieback mehr gibt?“', 'traurig'),
      N('Alle denken einen Moment lang darüber nach. Es wird davon nicht besser.'),
      CR('„Die nehmen wir auch.“', 'ernst'),
      CR('„Und du? Das Regal ist groß.“'),
    );
    const pick = await c.choose([
      { id: 'herd', label: '„Dass ich zu Hause den Herd angelassen habe.“' },
      { id: 'signal', label: '„Dass da jemand ruft, und wir kommen zu spät.“' },
      { id: 'keine', label: '„Ich hab gerade gar keine.“' },
    ]);
    const answer: Record<string, Line[]> = {
      herd: [
        H1('„Und? Hast du?“', 'skeptisch'),
        ME('„Nein. Ich hab vor dem Losgehen dreimal nachgesehen.“'),
        CR('„Dann gehört sie schon sehr lange hierher.“', 'freude'),
        RM('„Dreimal ist gut! Ich mach fünfmal!“', 'happy'),
      ],
      signal: [
        N('N3-CR0W schüttelt langsam den Kopf.'),
        CR('„Die nehme ich nicht. Die ist heute Abend dran. Und sie gehört auch nicht ins Regal, sondern an die Tafel. Links.“', 'ernst'),
        ME('„Links steht das, was man ändern kann.“'),
        CR('„Eben.“', 'freude'),
      ],
      keine: [
        CR('„Das trage ich ein. Das kommt hier nicht oft vor.“', 'staunen'),
        RM('„Du kannst eine von MIR haben! Ich hab noch eine mit Glatteis!“', 'happy'),
        ME('„Das ist lieb. Aber die ist im Regal besser aufgehoben.“'),
      ],
    };
    await c.say(
      ...answer[pick],
      RM('„Und was mach ich jetzt? So ganz ohne?“', 'soft'),
      CR('„Du könntest die Seite von heute lesen. Und danach das Buch zumachen.“'),
      N('R-3MI blättert zurück, von Donnerstag bis heute. Es dauert ein bisschen. Dann liest er sehr langsam vor.'),
      RM('„‚Wer durch die Tür kommt, kannst du dir nicht aussuchen …‘ Moment mal. Das bin ja ICH! Ich bin durch die Tür gekommen! Ich steh in einem BUCH!“', 'happy'),
      CR('„Das ist das Gute daran. Man steht öfter drin, als man denkt.“', 'freude'),
      H1('„Und die Tafel? Muss da jetzt noch jemand dazu?“'),
      CR('„Ich habe unter HATZZ noch Platz gelassen. Man weiß ja nie, wie so ein Tag weitergeht.“', 'trocken'),
      HZ('„Ich steh OBEN!“', 'froh'),
    );
    c.setFlag('k3.drei');
    await c.followPlayer(rm ? 200 : 700);
  });
}

export async function fuenfSzene(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    const zottl = zottlInHalle(c.state);
    c.actor('crow')?.teleport(217, 157, 'ne');
    c.actor('r3mi')?.teleport(66, 164, 'se');
    c.actor('zottl')?.teleport(110, 178, 'ne');
    await Promise.all([c.walkTo(52, 182), fly(c, 'h1', 46, 154, { face: 'se' }), fly(c, 'hatzz', 34, 200, { face: 'se' })]);
    c.scene.player.faceTowards(206, 150);
    c.scene.actor('r3mi')?.faceTowards(206, 150);
    c.scene.actor('zottl')?.faceTowards(206, 150);
    await c.panTo({ x: 200, y: 146, z: 26 }, rm ? 200 : 1500);
    await c.say(
      N('N3-CR0W steht vor dem roten Tuch und staubt ab. Er tut das sehr gründlich, und zwar immer an derselben Stelle.'),
      RM('„Psst! Das macht er schon die ganze Zeit! Ich hab mitgezählt! Elfmal dieselbe Ecke!“', 'nervous'),
      H1('„Vielleicht ist sie besonders staubig.“'),
      ME('„Hier gibt es keinen Staub.“'),
      H1('„Ich weiß. Ich wollte nett sein.“'),
      N('Jetzt legt er den Lappen weg. Er stellt sich rechts vor das Tuch, hebt beide Flügel und hält etwas fest, das gar nicht da ist.'),
      N('Er drückt dreimal auf Luft. Er nickt. Dann rutscht er ein kleines Stück nach rechts, damit links jemand Platz hätte.'),
    );
    await c.panTo({ x: 60, y: 176, z: 20 }, rm ? 200 : 1300);
    c.faceActor('r3mi');
    await c.say(
      N('HATZZ holt Luft. H1 ist schneller.'),
      H1('„Nicht jetzt, HATZZ.“'),
      RM('„Er ÜBT! Das kenn ich! Das hab ich auch gemacht, bevor du gestern gekommen bist! An der Heizung!“', 'happy'),
      ME('„Ich weiß. Ich hab dich gehört.“'),
      RM('„… Und es ist trotzdem gut ausgegangen.“', 'soft'),
      ME('„Ja. Ist es.“'),
      H1('„Dann würde ich vorschlagen: Wir gehen noch mal raus. Und dann kommen wir ein bisschen lauter wieder rein.“'),
      ...(zottl ? [ZO('„Ich kann uns ein Schild malen! ‚ACHTUNG, LAUT‘!“', 'grin'), H1('„Ein Schild hört man nicht.“', 'skeptisch'), ZO('„Dieses schon.“', 'grin')] : []),
      N('Das ist einer von den Plänen, bei denen sofort alle mitmachen.'),
    );
    await Promise.all([c.walkTo(20, 185), fly(c, 'h1', 26, 168, { face: 'nw' }), fly(c, 'hatzz', 24, 202, { face: 'nw' })]);
    await c.wait(rm ? 200 : 900);
    for (let i = 0; i < 4; i++) {
      c.sfx('step', { volume: 1, rate: 0.8 + i * 0.08 });
      await c.wait(rm ? 60 : 170);
    }
    void c.panTo({ x: 176, y: 152, z: 24 }, rm ? 200 : 1300);
    // Loud is something these two can do without practising.
    if (!c.actor('gun')) c.addActor({ id: 'gun', kind: 'gun', x: 16, y: 178, facing: 'se', radius: 6, guest: true });
    void Promise.all([
      c.walkTo(154, 166),
      fly(c, 'h1', 146, 140, { face: 'se' }),
      fly(c, 'hatzz', 120, 190, { face: 'ne' }),
      c.move('r3mi', 120, 164, 'se'),
      c.move('gun', 146, 188, 'ne'),
      ...(zottl ? [c.move('zottl', 202, 196, 'ne')] : []),
      ...(c.actor('vtgm') ? [c.move('vtgm', 100, 158, 'se')] : []),
    ]);
    await c.say(
      HZ('„WIR SIND WIEDER DA! WIR KOMMEN GERADE ERST REIN! WIR HABEN GAR NICHTS GESEHEN!“', 'froh'),
      L('„Und WIR sind AUCH da! Und wir haben AUCH nichts gesehen!“'),
      R('„Ich habe etwas gesehen. Aber ich sage nicht, was.“'),
      N('Als du wieder hinsiehst, hat N3-CR0W den Lappen in der Hand.'),
    );
    c.look('crow', { x: 154, y: 166 });
    for (const id of ['h1', 'hatzz', 'r3mi', 'gun', 'zottl']) c.look(id, { x: 217, y: 157 });
    c.faceActor('crow');
    await c.say(
      CR('„Ach. Ihr seid es. Ich habe gerade … abgestaubt.“', 'zu'),
      ME('„Es ist sehr sauber geworden.“'),
      RM('„Ja! Vor allem die eine ECKE!“', 'happy'),
      H1('„R-3MI.“', 'skeptisch'),
      RM('„’tschuldigung!“', 'nervous'),
      N('N3-CR0W guckt von einem zum anderen. Dann faltet er den Lappen zusammen, einmal, zweimal, dreimal, bis er so klein ist wie eine Spielmarke.'),
      CR('„Ich glaube, da ist jetzt kein Staub mehr.“', 'ernst'),
    );
    c.setFlag('k3.fuenf');
    await c.followPlayer(rm ? 200 : 700);
  });
  void c.move('r3mi', RM_HUB.x, RM_HUB.y, RM_HUB.facing);
  void c.move('gun', GUN_HUB.x, GUN_HUB.y, GUN_HUB.facing);
  if (c.actor('zottl')) void c.move('zottl', ZO_HUB.x, ZO_HUB.y, ZO_HUB.facing);
}
export const GUN_HUB = { x: 232, y: 178, facing: 'ne' as const };
/** Beside the pile of books, not in the doorway: a finger on Z0TTL-77 would take the door. */
export const ZO_HUB = { x: 324, y: 100, facing: 'ne' as const };

/** In the evening the card of the cabinet for two gets its cross as well; he makes it himself. */
export function karteAmAbend(c: ScriptCtx): Line[] {
  const s = c.state;
  return [
    N('Danach holt er eine Karteikarte heraus. ZU ZWEIT steht oben. Unten ist noch ein Feld frei.'),
    s.flag('k3.kreuz.gesicht')
      ? N('Diesmal macht er das Kreuz selbst. Es wird ein bisschen schief. Dann überlegt er und malt ihm noch zwei Augen und einen Mund.')
      : s.flag('k3.kreuz.hatzz')
        ? N('Diesmal macht er das Kreuz selbst. Er sieht kurz zu HATZZ. Und dann macht er es so groß, dass es auf der Rückseite weitergeht.')
        : N('Diesmal macht er das Kreuz selbst. Es wird ein bisschen schief. Er lässt es genau so.'),
    CR(`„Sechs von ${KARTEN}.“`, 'freude'),
    H1('„Dann fehlen ja nur noch viertausendeinhundertsechs.“', 'skeptisch'),
    CR('„Ja. Ist das nicht schön?“', 'freude'),
  ];
}

/** … and then it goes where somebody has been waiting for it, one letter a year. */
export async function karteAbschicken(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  void c.panTo({ x: 80, y: 60, z: 26 }, rm ? 200 : 1100);
  await c.move('crow', POST.x, POST.y, 'ne');
  c.sfx('hatch', { volume: 0.6 });
  await c.wait(rm ? 150 : 450);
  c.sfx('whir', { volume: 0.7 });
  await c.say(
    N('Dann rollt er die Karte zusammen, steckt sie in die Rohrpost und drückt den Hebel. Es macht „fupp“.'),
    CR('„Für AGN-H3R. Seit elf Jahren kommt jedes Jahr dieselbe Frage: ob in dem Feld irgendwann noch etwas steht.“', 'ernst'),
    RM('„Er hat ein FORMULAR ausgefüllt! Und ABGESCHICKT! Und das ganz FREIWILLIG!“', 'happy'),
  );
}
/** In front of the pneumatic post. */
export const POST = { x: 88, y: 20 };
