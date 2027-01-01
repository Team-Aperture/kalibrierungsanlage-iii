/**
 * KAPITEL 2 · PLACE 1 – VERSCHLUSSWERKSTATT (Ebene −1). H1 and HATZZ have been hanging on
 * their rest plate since the summer. The player unscrews them, first one and then the
 * other (Rätsel 1); HATZZ finds a lever nobody ever dared to pull; and the two remember
 * the tin they hid on the roof. The bench holds the optional puzzle "Der Abdruck".
 */

import { WS } from '../../../content/rooms/k2.layout';
import { BF, H1, HZ, ME, N } from '../../../content/k1/lines';
import { bradStage, BRAD_TOPICS, H1_HALB, WAKE_TOPICS } from '../../../content/k2/talks';
import { BENCH_BOX, CRATES_BOX, DRUMS_BOX, LEVER_BOX, LOCK_BOX, PLATE_BOX, STOOL_BOX, WS_LIGHTING, WSK, werkstattJobs } from '../../../art/rooms/k2/werkstatt';
import type { GameState } from '../../../state/gameState';
import { ask, talk } from '../../k1/talk';
import { openAbdruck, openPlatte } from '../../k2/panels';
import type { ScriptCtx } from '../../script';
import type { PropDef, Verb } from '../types';
import { awake, box, doorOpen, front, k2Room, look, mangel, rect, right, say, staged, underway, type K1RoomSpec } from './common';

type Spot = NonNullable<K1RoomSpec['cast']>[number];

/** Where the player stands in the scenes around the plate. */
const TALK = { x: 138, y: 62 };
const H1_AT = { x: 102, y: 38 };
const HATZZ_AT = { x: 116, y: 72 };
const AT_LEVER = { x: 22, y: 66 };

const h1Free = (s: GameState): boolean => s.k2.platte.round === 2 || awake(s);
/** B-RADF1SH has gone up by the stairs nobody asked about, and took the plate along. */
const goneUp = (s: GameState): boolean => doorOpen(s);
/** Between waking up and the lever the two are ordinary people in this room. */
const loose = (s: GameState): boolean => !awake(s) || s.flag('k2.asleep');

const talkTo = (id: 'h1' | 'hatzz'): Verb[] => [
  {
    id: 'talk',
    label: 'Reden',
    primary: true,
    run: async (c) => {
      c.look(id);
      c.faceActor(id);
      if (id === 'hatzz') return void (await c.say(HZ('„Komm her, komm her, komm her! Guck dir den Hebel an! Er ist SO ein Hebel!“', 'froh')));
      if (awake(c.state)) return void (await c.say(H1('„HATZZ hat einen Hebel gefunden. Ich würde mich an deiner Stelle ein bisschen beeilen.“', 'skeptisch')));
      // HATZZ is still asleep on the plate. What the two say as companions is kept for later.
      await talk(c, H1_HALB, []);
    },
  },
];

const H1_SPOT: Spot = {
  id: 'h1',
  kind: 'h1',
  ...H1_AT,
  facing: 'se',
  solid: false,
  radius: 4,
  height: 46,
  when: (s) => s.flag('k2.h1wach') && h1Free(s) && loose(s),
  interact: { name: 'H1', verbs: () => talkTo('h1') },
};
const HATZZ_SPOT: Spot = {
  id: 'hatzz',
  kind: 'hatzz',
  ...AT_LEVER,
  facing: 'nw',
  solid: false,
  radius: 4,
  height: 46,
  when: (s) => s.flag('k2.hatzzwach') && awake(s) && s.flag('k2.asleep'),
  interact: { name: 'HATZZ', verbs: () => talkTo('hatzz') },
};

// ---------------------------------------------------------------- arrival

async function arrival(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  c.app.ui.chapterTitle('KAPITEL 2', 'VIER AUGEN');
  await staged(c, async () => {
    await c.wait(rm ? 600 : 2400);
    await c.panTo({ x: 140, y: 20, z: 26 }, rm ? 200 : 1100);
    await c.say(
      N('Eine Werkstatt, in der alles an seinem Platz hängt. Vor einer Blechplatte an der Wand steht jemand Rundes, Gelbes und redet leise mit zwei Schlüsseln.'),
      BF('„Also, noch mal zum Mitschreiben. Gleich wird an euch geschraubt. Das ist kein Grund, nervös zu werden. Ihr schlaft ja.“'),
      N('Einer der beiden schnarcht. Es klingt wie ein sehr kleines Türschloss.'),
      BF('„Genau so hab ich mir das vorgestellt.“', 'schmunzeln'),
    );
    await c.walkTo(TALK.x, TALK.y);
    c.faceActor('brad');
    await c.say(ME('„Hallo? B-RADF1SH?“'));
    c.actor('brad')?.play('idle');
    c.look('brad');
    await c.wait(rm ? 100 : 500);
    await c.say(
      BF('„Ach. Du bist schneller da, als ich dachte. Ich hab den Hörer gerade erst aufgelegt.“'),
      ME('„Ich bin einmal zu weit gefahren. Obenherum.“'),
      BF('„Das macht jeder beim ersten Mal. Beim zweiten Mal macht man es, weil es schön ist.“', 'schmunzeln'),
      BF('„Wir kennen uns ja schon, aber bisher immer nur durch eine Wand oder durch ein Telefon. Also, jetzt mal richtig: B-RADF1SH, Verschlussprüfer.“'),
      BF('„Obwohl. Geprüft ist alles, und verschlossen ist nichts mehr. Genau genommen bin ich gerade nur B-RADF1SH.“', 'ernst'),
      ME('„Das reicht doch.“'),
      BF('„Hm. Das sag ich mir auch. Meistens so gegen Mittag.“', 'schmunzeln'),
      ME('„Und die beiden da an der Platte?“'),
    );
    c.actor('brad')?.face('nw');
    await c.say(
      BF('„Das sind H1 und HATZZ. Zusammen H1-HATZZ, mit Bindestrich. Auf den legen sie Wert.“'),
      BF('„Bevor in der Anlage irgendjemand irgendwo hindurfte, sind die zwei durch. Durch jede Tür, jeden Gang und jedes Rätsel. Vorab-Lauf hieß das.“'),
      BF('„Und überall, wo etwas geklemmt hat, haben sie einen Zettel hingeklebt.“', 'schmunzeln'),
    );
    c.look('brad');
    await c.say(
      ME('„Dann waren sie vor mir da?“'),
      BF('„Vor allen. Wenn du damals irgendwo nicht hängen geblieben bist, dann wahrscheinlich, weil vorher die beiden dort hängen geblieben sind.“'),
      N('Daran hast du noch nie gedacht: dass es vor dir jemanden gab.'),
      ME('„Am Telefon klangen die beiden aber ziemlich wach.“'),
      BF('„Für zwei Sätze. Das war mehr als im ganzen Oktober. Danach waren sie sofort wieder weg.“'),
      BF('„Ihr letzter Auftrag war, sich an diese Platte zu hängen und auszuruhen. Nur bis zur Abnahme, hieß es. Das war im Sommer.“', 'ernst'),
      ME('„Und dann kam keine Abnahme.“'),
      BF('„Dann kam keine Abnahme. Dann kam Rost.“', 'ernst'),
      BF('„Das mit den vier Augen hab ich dir ja am Telefon erklärt. Du hast zwei, ich hab eins, und eins drücken wir zu. Zugedrückte zählen mit. Steht so in der Vorschrift, ganz klein.“', 'schmunzeln'),
    );
    await ask(c, WAKE_TOPICS, '„Zeig mir, was ich tun soll.“');
    await c.say(
      BF('„Du schraubst, und ich gucke. Oben am Deckel kannst du üben, da kann nichts passieren. Also, nichts Schlimmes. Also, mir ist dabei mal eine Schraube ins Auge gesprungen.“'),
      ME('„Oh nein. In welches?“'),
      BF('„Ich hab nur das eine. Da muss man wenigstens nicht lange überlegen.“', 'schmunzeln'),
    );
    c.setFlag('k2.intro');
    await c.followPlayer(rm ? 200 : 700);
  });
  c.actor('brad')?.face('nw');
  c.actor('brad')?.play('arbeit');
}

// ---------------------------------------------------------------- waking up

/** Falls off the plate, a hand's breadth, and then simply stays in the air. */
async function dropOff(c: ScriptCtx, spot: Spot, from: { x: number; y: number }): Promise<void> {
  const rm = c.settings.reducedMotion;
  const a = c.addActor({ ...spot, x: from.x, y: from.y, z: 20, facing: 'sw' });
  if (rm) {
    a.z = 0;
    a.drift(from.x, from.y + 14);
    return;
  }
  for (let i = 1; i <= 10; i++) {
    a.z = 20 - (i / 10) ** 2 * 26 + Math.max(0, i - 7) * 2;
    a.drift(from.x, from.y + i * 1.4);
    await c.wait(34);
  }
  a.z = 0;
  a.drift(from.x, from.y + 14);
}

async function h1Wakes(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    c.sfx('cap', { volume: 0.8 });
    c.sfx('thud', { volume: 0.4 });
    c.actor('brad')?.play('idle');
    void c.panTo({ x: 124, y: 34, z: 18 }, rm ? 200 : 700);
    await dropOff(c, H1_SPOT, { x: 116, y: 12 });
    await c.say(N('KLACK. Die Schelle springt auf. Einer der beiden Schlüssel rutscht von der Platte, fällt eine Handbreit tief und bleibt dann einfach in der Luft stehen.'), N('Ein Auge geht auf, bernsteinfarben und sehr misstrauisch.'));
    await Promise.all([c.walkTo(TALK.x, TALK.y), c.move('h1', H1_AT.x, H1_AT.y, 'se')]);
    c.look('brad', TALK);
    c.faceActor('h1');
    await c.say(
      H1('„Wie spät ist es?“', 'skeptisch'),
      BF('„November.“'),
      H1('„Das ist keine Uhrzeit.“', 'skeptisch'),
      BF('„Nein. Aber die Uhrzeit hilft dir jetzt auch nicht weiter.“'),
      H1('„Als ich das letzte Mal richtig wach war, war Sommer. Da hat jemand gesagt: ‚Hängt euch mal kurz hin.‘“', 'erstaunt'),
      BF('„Ja. Das ‚kurz‘ ist ein bisschen länger geworden.“', 'ernst'),
      H1('„Und ich habe geträumt, dass du telefonierst.“'),
      BF('„Das war kein Traum.“'),
      H1('„Dann habe ich das mit dem Schaft wirklich laut gesagt?“', 'erstaunt'),
      BF('„Laut und deutlich.“'),
      H1('„Gut. Das wollte ich schon lange mal loswerden.“', 'froh'),
    );
    await c.act('h1', 'pruefen');
    await c.say(
      N('H1 guckt B-RADF1SH an, dann die Platte, dann noch einmal B-RADF1SH. Und dann dich. Bei dir dauert es am längsten.'),
      H1('„Kapuze. Ein Zettel in der Tasche. Guckt erst und fasst dann an. Ich weiß, wer du bist. Du bist die TESTPERSON.“', 'erstaunt'),
      ME('„Woher weißt du das?“'),
      H1('„Jedes Rätsel, das du gelöst hast, haben wir vorher ausprobiert. Da fragt man sich natürlich irgendwann, für wen eigentlich.“'),
      H1('„Ich hatte dich mir größer vorgestellt. Aber die meisten Türen hier sind auch kleiner, als sie klingen.“'),
      H1('„Entschuldigung, ich bin noch gar nicht richtig wach. Ich bin H1. Die eine Hälfte von H1-HATZZ. Die andere Hälfte schnarcht.“'),
      N('Das stimmt. Man hört es bis hierher.'),
      H1('„Hat eigentlich jemand die Schrauben gezählt?“'),
      N('Ihr guckt alle drei in die Schale. Sieben liegen darin, und die achte steckt noch in der Platte, genau da, wo sie hingehört.'),
      H1('„Acht. Gut. Acht waren es vorher auch. Ihr glaubt gar nicht, wie oft hinterher eine fehlt.“', 'froh'),
      BF('„Doch.“'),
      H1('„Und jetzt bitte HATZZ. Aber vorsichtig: HATZZ wacht immer mit einem Satz auf.“'),
      ME('„Mit was für einem Satz denn?“'),
      H1('„Mit keinem, den man sagt. Mit einem, den man springt. Halt bei der letzten Schraube lieber ein bisschen Abstand.“'),
    );
    c.setFlag('k2.h1wach');
    await c.followPlayer(rm ? 200 : 600);
  });
  c.actor('brad')?.face('nw');
  c.actor('brad')?.play('arbeit');
}

async function hatzzWakes(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    if (!c.actor('h1')) c.addActor(H1_SPOT);
    c.sfx('cap', { volume: 0.8 });
    c.actor('brad')?.play('idle');
    void c.panTo({ x: 138, y: 40, z: 18 }, rm ? 200 : 600);
    await c.say(N('Die letzte Schraube fällt in die Schale. Eine Sekunde lang ist es vollkommen still. Und dann ist es das sehr lange nicht mehr.'));
    c.sfx('thud', { volume: 0.6 });
    await dropOff(c, HATZZ_SPOT, { x: 138, y: 12 });
    c.callout('hatzz', 'BIN DA!', 1600);
    void c.act('h1', 'schreck');
    void c.act('brad', 'staunen');
    if (!rm) {
      const a = c.actor('hatzz');
      if (a) a.speed = 150;
      void c.panTo({ x: 170, y: 90, z: 10 }, 700);
      await c.move('hatzz', 200, 60);
      await c.move('hatzz', 214, 132);
      c.sfx('thud', { volume: 0.9 });
      c.callout('hatzz', 'AU!', 900);
      await c.wait(420);
      if (a) a.speed = 110;
      void c.panTo({ x: 124, y: 50, z: 14 }, 800);
      await c.move('hatzz', 160, 80);
      await c.move('hatzz', HATZZ_AT.x, HATZZ_AT.y, 'se');
      if (a) a.speed = 42;
    } else c.actor('hatzz')?.teleport(HATZZ_AT.x, HATZZ_AT.y, 'se');
    await c.walkTo(TALK.x, TALK.y);
    c.look('h1', HATZZ_AT);
    c.look('brad', TALK);
    c.faceActor('hatzz');
    await c.say(
      HZ('„BIN DA! Bin wach! Nichts passiert! Die Kiste stand schon vorher so schief!“', 'froh'),
      H1('„Sie stand gerade.“', 'skeptisch'),
      HZ('„Wo ist der Knopf? Ich hab geträumt, da ist ein Knopf! Ein ganz großer!“'),
      H1('„HATZZ. Guten Morgen.“'),
      HZ('„H1! Du bist ja auch da!“', 'froh'),
      H1('„Ich hänge seit fünf Monaten neben dir.“'),
      HZ('„Und? Wie war’s?“', 'froh'),
      H1('„Ruhig. Bis eben.“'),
      N('HATZZ dreht sich einmal um sich selbst und schwebt dann direkt vor deinem Gesicht. Es ist erstaunlich, wie groß ein einzelnes Auge werden kann, wenn es sich freut.'),
      HZ('„Die TESTPERSON ist da! Wirklich da! H1, guck doch! Die echte, die aus den Akten!“', 'erstaunt'),
      H1('„Ich weiß. Wir haben uns schon vorgestellt.“'),
      HZ('„Ohne mich?!“', 'traurig'),
      H1('„Du hast geschnarcht.“'),
      HZ('„Dann mach ich das jetzt! HATZZ! Mit zwei Z, weil eins nicht gereicht hat! Und ich muss dich was fragen! Das wollte ich dich schon immer fragen, da kannte ich dich noch gar nicht!“', 'froh'),
      HZ('„In Sektor 8 gab es so einen Arm! Einen Archivarm! Hast du den gesehen?“'),
      ME('„Klar. Der stand mitten im Raum.“'),
    );
    c.look('h1', HATZZ_AT);
    c.look('hatzz', H1_AT);
    await c.say(
      N('H1 und HATZZ gucken sich an.'),
      H1('„Mitten im Raum, sagst du. Bei uns stand davor ein Regal. Von dem Arm hat man nur die Hälfte gesehen und vom Rätsel auch.“', 'erstaunt'),
      HZ('„Drei Stunden haben wir daran gesessen! DREI!“'),
      H1('„Danach haben wir einen Zettel geschrieben: ‚Bitte das Regal ein Stück zur Seite schieben.‘ Und dann waren wir im nächsten Raum und haben nie erfahren, ob ihn jemand gelesen hat.“'),
      ME('„Als ich kam, stand da kein Regal mehr.“'),
      N('Einen Moment lang sagt keiner von beiden etwas. Bei HATZZ ist das vermutlich ein Rekord.'),
      H1('„Siehst du, HATZZ.“', 'froh'),
      HZ('„Sie haben es weggeschoben! Extra für dich! Wegen UNS!“', 'froh'),
    );
    c.look('h1', TALK);
    c.look('hatzz', TALK);
    await c.say(
      BF('„So. Ihr seid frei. Und jetzt?“'),
      HZ('„Jetzt schließen wir was auf!“', 'froh'),
      BF('„Es ist nichts zu.“'),
      HZ('„Dann schließen wir was zu!“', 'froh'),
      BF('„Das würd ich lassen. Es hat sehr lange gedauert, bis hier alles offen war.“', 'ernst'),
      HZ('„… Und was machen wir dann?“', 'traurig'),
      N('Auf die Frage hat niemand eine Antwort. Man hört das Öl tropfen.'),
      BF('„Ich prüf inzwischen Scharniere.“'),
      H1('„Und? Wie ist das so?“'),
      BF('„Man gewöhnt sich dran. Sie quietschen. Das ist fast wie Antworten.“', 'schmunzeln'),
    );
    const a = c.actor('hatzz');
    if (a && !rm) a.speed = 96;
    void c.panTo({ x: 40, y: 60, z: 20 }, rm ? 200 : 900);
    await c.move('hatzz', AT_LEVER.x, AT_LEVER.y, 'nw');
    if (a) a.speed = 42;
    await c.say(
      HZ('„DA IST EIN HEBEL!“', 'froh'),
      BF('„Ja. Der war schon immer da.“'),
      HZ('„Und was macht der?“'),
      BF('„Weiß ich nicht.“'),
      HZ('„Hier hängt nicht mal ein Schild dran! Da ist der Platz für ein Schild, aber kein Schild! Kommt mal alle her! Das müsst ihr euch angucken!“', 'froh'),
      H1('„Oh nein.“', 'skeptisch'),
    );
    c.setFlag('k2.hatzzwach');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- the lever and the plan

async function pullLever(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const s = c.state;
  await staged(c, async () => {
    void c.panTo({ x: 40, y: 66, z: 18 }, rm ? 200 : 800);
    await Promise.all([c.walkTo(48, 74), c.move('h1', 44, 44, 'sw'), c.move('brad', 82, 62, 'nw')]);
    c.faceActor('hatzz');
    c.look('hatzz', { x: 48, y: 74 });
    c.look('h1', { x: AT_LEVER.x, y: AT_LEVER.y + 12 });
    c.actor('brad')?.face('sw');
    await c.say(
      HZ('„Ein Hebel ganz ohne Schild! Wisst ihr, was das heißt? Das heißt, dass es keiner weiß! KEINER!“', 'froh'),
      H1('„Er ist aber frisch geölt.“', 'skeptisch'),
      BF('„Ich öle alles. Das heißt nicht, dass ich es verstehe.“'),
      H1('„Vielleicht gibt es ja einen Grund, warum da kein Schild hängt.“', 'skeptisch'),
      HZ('„Ja! Damit man es ausprobiert!“', 'froh'),
      HZ('„Du hast uns losgemacht, also darfst du entscheiden! Soll ich? Du kannst Ja sagen, und du kannst Nein sagen. Aber bitte sag Ja.“'),
    );
    const pick = await c.choose([
      { id: 'ja', label: '„Zieh ihn!“' },
      { id: 'nein', label: '„Lieber nicht, oder?“' },
    ]);
    s.k2.hebel = pick === 'ja' ? 'ja' : 'nein';
    c.persist();
    if (s.k2.hebel === 'ja')
      await c.say(
        HZ('„Du bist ab jetzt meine Lieblingsperson!“', 'froh'),
        H1('„Ich möchte, dass im Protokoll steht, dass ich dagegen war.“', 'skeptisch'),
        BF('„Wir haben kein Protokoll.“'),
        H1('„Dann merkt es euch bitte alle.“'),
      );
    else
      await c.say(
        HZ('„… Na gut. Du hast recht. Das ist vernünftig. Dann bin ich jetzt auch mal vernünftig.“', 'traurig'),
        H1('„Danke. Das ist sehr erwachsen von dir.“', 'froh'),
        N('HATZZ lehnt sich an den Hebel, um in Ruhe vernünftig zu sein.'),
      );
    c.actor('hatzz')?.face('nw');
    await c.act('hatzz', 'druecken');
    c.setFlag('k2.hebel');
    c.sfx('switch');
    c.sfx('clank', { volume: 0.8 });
    void c.act('h1', 'schreck');
    void c.act('brad', 'schulter');
    await c.wait(rm ? 400 : 1100);
    if (s.k2.hebel === 'nein') await c.say(HZ('„Ich hab mich nur angelehnt!“', 'erstaunt'));
    await c.say(N('KLACK. Alle ziehen den Kopf ein. Auch die beiden, die gar keinen Hals haben.'));
    await c.wait(rm ? 500 : 1800);
    c.look('hatzz', { x: 48, y: 74 });
    await c.say(
      N('Es passiert nichts.'),
      HZ('„Vielleicht braucht er einen Moment.“'),
      N('Ihr gebt ihm einen Moment. Es passiert noch ein bisschen mehr nichts.'),
      H1('„Da war ein Summen. Ganz weit oben, ganz kurz.“', 'skeptisch'),
      BF('„Das ist der Aufzug. Der summt immer.“'),
      H1('„Der summt anders. … Aber gut. Ich bin seit zehn Minuten wach, ich will mich nicht gleich mit allen streiten.“'),
      HZ('„Schade! Ich hatte auf Konfetti gehofft! Oder auf eine Falltür! Irgendwas von ganz oben oder von ganz …“'),
    );
    await c.act('hatzz', 'schreck');
    await c.say(
      HZ('„OBEN! H1! Die DOSE! Wir haben die Dose vergessen!“', 'erstaunt'),
      H1('„Wir haben sie nicht vergessen. Wir haben sie versteckt. Das ist etwas anderes.“'),
      ME('„Was denn für eine Dose?“'),
      HZ('„Eine mit einem Buch drin! Oben auf dem Dach! Für alle, die sie finden!“', 'froh'),
      H1('„Man sucht sie, man findet sie, und man schreibt sich in das Buch. Dann legt man alles genau so zurück, wie es war. Für den Nächsten.“'),
      ME('„Und was hat man davon?“'),
      H1('„Man war da. Und man weiß, dass jemand anders auch da war. Mehr ist es nicht. Aber es ist erstaunlich viel, wenn man es dann in der Hand hat.“', 'froh'),
      ME('„Wer steht denn schon alles drin?“'),
      H1('„Bisher nur wir zwei. Und bei uns zählt es nicht richtig, wir wussten ja, wo sie ist.“', 'traurig'),
      HZ('„Aber du weißt es nicht! Du kannst sie finden! Dann steht endlich jemand drin, der nicht wir ist! Kommst du mit? Bitte komm mit!“', 'froh'),
      ME('„Na klar komm ich mit.“'),
      BF('„Das ist es, was sie dir zeigen wollten. HATZZ hat im Schlaf davon geredet, seit Wochen schon. Ich hab immer ‚Hose‘ verstanden.“', 'schmunzeln'),
    );
    await c.say(
      H1('„Es gibt nur ein Problem. Zum Dach geht es durch die runde Tür im Lichthof. Und die ist zu.“'),
      ME('„Zu? Ich dachte, hier ist alles offen.“'),
      BF('„Alles, was einer allein aufkriegt. Die runde Tür hat vier Gucklöcher, und da müssen vier Augen gleichzeitig hineinsehen. Zugedrückte lässt sie nicht gelten. Ich hab sie gefragt.“', 'ernst'),
      HZ('„Aber wir sind doch jetzt genug! Du hast zwei Augen, ich hab eins, und H1 hat eins! Das macht zusammen …“'),
      H1('„Vier.“'),
      HZ('„VIER!“', 'froh'),
      H1('„Ganz so einfach ist es leider nicht. Nach dem Vorab-Lauf hat jemand die Linsen aus den Gucklöchern gebaut. Und ohne Linse sieht man durch ein Guckloch nur Loch.“'),
      BF('„Die Linsen liegen im Fundbüro, auf Ebene eins. Z0TTL-77 hat sie einsortiert. Ganz ordentlich, in Schließfächer.“'),
      H1('„‚Ordentlich‘ heißt in diesem Haus: Es weiß keiner mehr, in welche.“', 'skeptisch'),
      BF('„Und ihr zwei braucht noch ein Prüfsiegel. Wer fünf Monate festgehangen hat, dreht erst mal eine Runde auf der Prüfstrecke, bevor er wieder in ein Schloss geht. Ebene null. Ist Vorschrift.“'),
      H1('„Wessen Vorschrift?“', 'skeptisch'),
      BF('„Meine.“'),
      H1('„… Dagegen kann ich nichts sagen. Es ist sogar eine gute.“', 'froh'),
      ME('„Also: das Siegel von der Prüfstrecke, die Linsen aus dem Fundbüro, dann in den Lichthof und durch die runde Tür. Und dann aufs Dach.“'),
      HZ('„Und dann die Dose!“', 'froh'),
      H1('„Ich mache eine Liste.“', 'froh'),
      ME('„Kommst du nicht mit, B-RADF1SH?“'),
      BF('„Ich hab hier noch was zu ölen. Geht ihr mal vor. Ich find euch schon.“', 'schmunzeln'),
    );
    void c.move('brad', WS.brad.atBench.x, WS.brad.atBench.y, 'sw').then(() => c.actor('brad')?.play('hook'));
    c.setFlag('k2.lever');
    c.setFlag('k2.asleep', false);
    await c.followPlayer(rm ? 200 : 700);
  });
}

/** What the two were hiding the whole time without knowing it. They have other things on their minds. */
async function readPlate(c: ScriptCtx): Promise<void> {
  const first = !c.state.flag('k2.gelesen');
  await c.say(N('Da, wo die beiden gehangen haben, ist der Lack noch so weiß wie am ersten Tag. Und dort steht etwas, das man vorher nicht lesen konnte, weil zwei Schlüssel davorhingen.'), N('H1-HATZZ. Und darunter, in Rot: WEGBEGLEITUNG.'));
  if (!first) return;
  await c.say(
    ME('„Hey, hier steht ja etwas! Guckt mal, genau da, wo ihr die ganze Zeit gehangen habt! Da steht …“'),
    HZ('„… dass H1 schnarcht! Das hat man bestimmt bis in die Platte gehört!“', 'froh'),
    H1('„Ich? Du hast geschnarcht! Ich habe höchstens etwas lauter geatmet, damit ich dich nicht höre.“', 'erstaunt'),
    HZ('„Zurückgeschnarcht hast du!“', 'froh'),
    H1('„‚Zurückgeschnarcht‘ ist kein Wort.“', 'skeptisch'),
    HZ('„Doch! Du machst es ja!“'),
    BF('„Du wartest gerade auf eine Lücke, oder? Es kommt keine. Ich kenn das.“', 'schmunzeln'),
    N('Du nimmst dir vor, es ihnen später zu sagen. In Ruhe. Falls es die bei den beiden gibt.'),
  );
  c.setFlag('k2.gelesen');
}

// ---------------------------------------------------------------- the bench

async function useBench(c: ScriptCtx): Promise<void> {
  const here = !!c.actor('brad');
  if (!c.state.flag('k2.gips')) {
    if (here) {
      c.look('brad');
      await c.say(
        ME('„Was sind das für Abdrücke?“'),
        BF('„Alte. Von Schlüsseln, die einer mal in den Gips gedrückt hat, damit man sie nachmachen kann. Der Gips weiß noch genau, wie sie ausgesehen haben. Ich nicht.“'),
        BF('„Falls du mal gucken magst, welcher Schlüssel zu welchem Abdruck gehört: nur zu. Es eilt nicht. Es eilt seit Jahren nicht.“', 'schmunzeln'),
      );
    } else await c.say(N('In einer Kiste mit Gips stecken drei alte Schlüsselabdrücke. Daneben liegt ein Zettel in B-RADF1SHs Schrift: „Wer Lust hat, darf.“'));
    c.setFlag('k2.gips');
  }
  if (!(await openAbdruck(c))) return;
  await staged(c, async () => {
    if (here) {
      c.look('brad');
      c.faceActor('brad');
      await c.say(
        BF('„Mhm. Passt. Alle drei.“'),
        BF('„Warte mal. Ich hab da was für dich.“'),
        N('B-RADF1SH kramt unter der Werkbank und legt dir dann einen Schlüssel in die Hand, an dem noch gar nichts dran ist. Kein Zacken, keine Nummer.'),
        ME('„Und wo passt der?“'),
        BF('„Nirgends. Das ist ein Rohling. Der kann noch alles werden.“', 'schmunzeln'),
        H1('„Wirklich alles?“', 'erstaunt'),
        BF('„Fast. Kein Löffel.“'),
        HZ('„Ich war auch mal ein Rohling! Das war schön! Man wusste noch überhaupt nichts und war trotzdem überall dabei!“', 'froh'),
        H1('„Bei dir hat sich daran nicht so viel geändert.“', 'froh'),
      );
    } else
      await c.say(
        N('Unter dem letzten Abdruck klemmt noch ein kleiner Zettel: „Passt. Der Rohling daneben ist für dich. Er passt nirgends. Der kann noch alles werden. B.“'),
        H1('„‚Passt‘ und ‚passt nirgends‘ auf demselben Zettel. Das ist fast schon ein Gedicht.“', 'froh'),
      );
    c.give('rohling');
  });
}

// ---------------------------------------------------------------- hinges

/** The hinge wall: [seconds, pitch]. The last one is the little tune the penguins sing. */
const TUNES: Array<Array<[number, number]>> = [
  [
    [0, 0.5],
    [0.3, 0.56],
    [0.6, 0.63],
    [0.9, 0.67],
    [1.2, 0.75],
    [1.5, 0.84],
    [1.8, 0.94],
    [2.1, 1],
  ],
  [
    [0, 1],
    [0.22, 0.75],
    [0.44, 1],
    [0.66, 0.75],
    [0.9, 0.5],
  ],
  [
    [0, 0.75],
    [0.18, 0.94],
    [0.42, 0.84],
    [0.6, 0.7],
    [0.86, 0.75],
  ],
];
let tune = 0;

async function hinges(c: ScriptCtx): Promise<void> {
  const n = tune++ % TUNES.length;
  let t = 0;
  for (const [at, rate] of TUNES[n]) {
    await c.wait((at - t) * 1000);
    t = at;
    c.sfx('bell', { volume: 0.5, rate });
  }
  await c.wait(300);
  await c.say(['Du klappst die Scharniere der Reihe nach auf und zu. Es ist eine Tonleiter. Jemand hat zwölf Scharniere so lange geölt oder eben nicht geölt, bis sie gestimmt waren.', 'Unten rechts, oben links, unten rechts. Es klingt ungefähr wie ein Feierabend.', 'Diesmal kommt etwas heraus, das du kennst: die kleine Melodie, die GUN1-BANDE immer pfeift. Du hast nur nicht gewusst, dass man sie auch quietschen kann.'][n]);
  if (n === 0 && c.actor('brad')) await c.say(BF('„Das vierte von links klemmt noch ein bisschen. Da fehlt ein halber Ton oder ein ganzer Tropfen.“', 'schmunzeln'));
  if (n === 1 && c.actor('hatzz')) await c.say(HZ('„Noch mal! Noch mal! Diesmal alle gleichzeitig!“', 'froh'), H1('„Dafür sind Türen erfunden worden: damit so etwas nicht gleichzeitig passiert.“', 'skeptisch'));
}

// ---------------------------------------------------------------- props

const props: PropDef[] = [
  {
    id: 'plate',
    box: box(PLATE_BOX),
    // Once the plate has gone up the stairs, the wall shows where it hung (as the look text says).
    texture: (s) => (goneUp(s) ? WSK.plateGone : awake(s) ? WSK.plate0 : h1Free(s) ? WSK.plate1 : WSK.plate2),
    interact: {
      name: 'Ruheplatte',
      points: [
        { x: 118, y: 20 },
        { x: 134, y: 20 },
      ],
      hotspot: { x: 127, y: 2, z: 74 },
      verbs: (ctx) => {
        const s = ctx.state;
        if (goneUp(s)) return [say('Vier Schraubenlöcher und ein helles Rechteck an der Wand. Die Platte ist weg. Und B-RADF1SH auch.')];
        if (awake(s)) return [look(readPlate)];
        return [
          {
            id: 'use',
            label: 'Aufschrauben',
            primary: true,
            run: async (c) => {
              const first = c.state.k2.platte.round < 2;
              if (!(await openPlatte(c))) return;
              if (first) await h1Wakes(c);
              else await hatzzWakes(c);
            },
          },
          look(
            async (c) =>
              c.say(
                ...(h1Free(c.state)
                  ? ['Auf der Platte hängt nur noch HATZZ, von zwölf Schrauben gehalten, und schnarcht zufrieden.']
                  : ['Eine cremeweiße Blechplatte mit abgeplatzten Ecken. Zwei Schlüssel hängen über Kreuz darauf, mit roten Schellen festgeschraubt.', 'In ihren Köpfen sitzt je ein geschlossenes Auge. Das eine zuckt manchmal ein bisschen.']),
              ),
            false,
          ),
        ];
      },
    },
  },
  {
    id: 'lever',
    box: box(LEVER_BOX),
    texture: (s) => (s.flag('k2.hebel') ? WSK.leverDown : WSK.leverUp),
    interact: {
      name: 'Hebel',
      points: [
        { x: 26, y: 44 },
        { x: 26, y: 80 },
      ],
      hotspot: { x: 4, y: 53, z: 58 },
      reach: 14,
      verbs: (ctx) => {
        const s = ctx.state;
        // On the roof everybody has learnt what it switched on.
        if (s.flag('k2.da')) return [say('Der Hebel ist unten, und inzwischen weißt du, was er einschaltet. An dem Rahmen hängt immer noch kein Schild. Du wüsstest jetzt, was draufstehen müsste.')];
        if (underway(s)) return [say('Der Hebel ist unten. An dem Rahmen für das Schild hängt immer noch kein Schild. Du horchst. Es passiert weiterhin nichts, und zwar sehr gründlich.')];
        const lk = look(async (c) => c.say('Ein großer Hebel mit rotem Griff und gelb-schwarzen Streifen. Darüber ist ein Rahmen für ein Schild, aber das Schild fehlt. Er glänzt, so gut ist er geölt.'), !s.flag('k2.hatzzwach'));
        return s.flag('k2.hatzzwach')
          ? [{ id: 'use', label: 'Hingehen', primary: true, run: pullLever }, lk]
          : [
              lk,
              {
                id: 'use',
                label: 'Ziehen',
                run: async (c) => c.say(BF('„Den lass lieber. Ich weiß nicht, was der macht, und ich bin hier der Experte.“'), ME('„Und wenn man ihn doch mal zieht?“'), BF('„Dann wissen wir es beide. Das ist mir ein bisschen zu viel Wissen für einen Abend.“', 'schmunzeln')),
              },
            ];
      },
    },
  },
  {
    id: 'calendar',
    box: box([-2, WS.calendar.y0, WS.calendar.z0, 0, WS.calendar.y1, WS.calendar.z1]),
    texture: null,
    embedded: true,
    interact: { name: 'Wandkalender', points: [{ x: 16, y: 24 }], hotspot: { x: 0, y: 20, z: 70 }, reach: 12, verbs: () => [look((c) => mangel(c, 'kalender'))] },
  },
  {
    id: 'drawings',
    box: box([-2, WS.drawings.y0, WS.drawings.z0, 0, WS.drawings.y1, WS.drawings.z1]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Zeichnungen',
      points: [{ x: 16, y: 98 }],
      hotspot: { x: 0, y: 97, z: 74 },
      verbs: () => [say('Drei Zeichnungen übereinander. In der Mitte, auf blauem Papier, das Vierfach-Schloss: JEDER RING HAT GENAU EIN VON ALLEM.', 'Links daneben eine Skizze: „Erste Idee. War zu klug.“ Und rechts noch eine: „Zweite Idee. Siehe erste.“')],
    },
  },
  {
    id: 'door',
    box: box([-2, WS.door.y0, 0, 0, WS.door.y1, WS.door.h]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Tür',
      points: [{ x: 14, y: 148 }],
      hotspot: { x: 0, y: 148, z: 52 },
      reach: 14,
      verbs: () => [
        look(async (c) => {
          await c.say('Eine ganz normale Tür. Kein Schild, keine Streifen, kein Schloss. In diesem Haus fällt das fast schon auf.');
          if (c.state.flag('k2.hebel')) await c.say('Durch den Spalt unter der Tür kommt ein schmaler Streifen Licht. Warm und gelb. Vorhin war der noch nicht da.');
        }),
        {
          id: 'use',
          label: 'Öffnen',
          run: async (c) => {
            const t = BRAD_TOPICS.find((x) => x.id === 'bf.tuer')!;
            if (c.actor('brad') && t.when!(c.state) && !c.state.flag('talk.ask.bf.tuer')) {
              c.look('brad');
              await c.say(...(typeof t.lines === 'function' ? t.lines(c.state) : t.lines));
              c.setFlag('talk.ask.bf.tuer');
              return;
            }
            await c.say('Am Griff hängt ein Zettel: „FRISCH GEÖLT. BITTE EINE STUNDE NICHT ANFASSEN.“ Du riechst daran. Die Stunde ist noch nicht um.');
          },
        },
      ],
    },
  },
  {
    id: 'tools',
    box: box([WS.tools.x0, -2, WS.tools.z0, WS.tools.x1, 0, WS.tools.z1]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Werkzeugwand',
      points: [
        { x: 185, y: 16 },
        { x: 196, y: 26 },
      ],
      hotspot: { x: 185, y: 0, z: 76 },
      reach: 14,
      verbs: () => [say('Drei Schraubenschlüssel, alle drei genau gleich groß. Daneben ein roter Umriss in Form eines Hakens. Der Haken selbst fehlt: Der Prüfhaken ist im Einsatz. Er ist immer im Einsatz.', 'Ganz rechts hängt ein Hammer mit einem Zettel daran: NUR WENN ICH NICHT DA BIN. Er sieht vollkommen unbenutzt aus.')],
    },
  },
  {
    id: 'hinges',
    box: box([WS.hinges.x0, -2, WS.hinges.z0, WS.hinges.x1, 0, WS.hinges.z1]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Scharnierwand',
      points: [{ x: 238, y: 18 }],
      hotspot: { x: 239, y: 0, z: 76 },
      reach: 14,
      verbs: () => [
        { id: 'use', label: 'Ausprobieren', primary: true, run: hinges },
        look(async (c) => c.say('Zwölf Scharniere auf einem Brett, von groß und brummig bis klein und schrill. Darüber steht QUIETSCHT. Es ist nicht klar, ob das eine Warnung ist oder eine Sammlung.'), false),
      ],
    },
  },
  {
    id: 'bench',
    box: box(BENCH_BOX),
    texture: () => WSK.bench,
    interact: {
      name: 'Werkbank',
      points: [
        { x: 160, y: 88 },
        { x: 164, y: 132 },
        { x: 197, y: 110 },
      ],
      hotspot: { x: 172, y: 110, z: 30 },
      verbs: (ctx) => {
        const s = ctx.state;
        const paper = goneUp(s) ? ['Mitten darauf liegt ein Zettel: „BIN KURZ OBEN.“ Wo genau oben, steht nicht dabei.'] : [];
        const lk = look(async (c) => c.say('Eine Werkbank mit Schraubstock, roter Lampe und einem Kasten voll Gips. In den Gips sind alte Schlüssel gedrückt worden. Die Ringe von mindestens vierzig Teetassen erzählen den Rest.', ...paper), !underway(s) || s.k2.abdruck.solved);
        if (s.k2.abdruck.solved) return [lk];
        return [
          underway(s)
            ? { id: 'use', label: 'Abdrücke vergleichen', primary: true, run: useBench }
            : { id: 'use', label: 'Abdrücke vergleichen', run: async (c: ScriptCtx) => c.say(BF('„Die Abdrücke zeig ich dir nachher. Erst die beiden, dann der Gips.“')) },
          lk,
        ];
      },
    },
  },
  {
    id: 'lock',
    box: box(LOCK_BOX),
    texture: () => WSK.lock,
    interact: {
      name: 'Vierfach-Schloss',
      points: [
        { x: 198, y: 72 },
        { x: 232, y: 106 },
        { x: 232, y: 38 },
      ],
      hotspot: { x: 232, y: 72, z: 24 },
      verbs: () => [
        look(async (c) => {
          await c.say('Das Vierfach-Schloss. Beim letzten Mal hast du davorgestanden und gerätselt. Jetzt liegt es ausgebaut auf einer Palette, vier Ringe, und jeder hat genau ein von allem.');
          if (c.actor('brad')) await c.say(BF('„Die Tür dazu steht ja offen. Da hab ich es in den Ruhestand versetzt. Es war sehr gut in seinem Beruf.“', 'ernst'));
        }),
      ],
    },
  },
  {
    id: 'drums',
    box: box(DRUMS_BOX),
    texture: () => WSK.drums,
    interact: { name: 'Ölfässer', points: right(DRUMS_BOX, 10), hotspot: { x: 30, y: 171, z: 30 }, reach: 14, verbs: () => [say('Zwei Ölfässer. Auf dem roten steht GUTES ÖL. Auf dem grauen steht AUCH GUTES ÖL.')] },
  },
  {
    id: 'crates',
    box: box(CRATES_BOX),
    texture: () => WSK.crates,
    interact: {
      name: 'Kisten',
      points: [
        { x: 218, y: 156 },
        { x: 246, y: 132 },
      ],
      hotspot: { x: 245, y: 157, z: 36 },
      verbs: () => [
        look(async (c) => {
          c.sfx('cap', { volume: 0.6 });
          await c.say('Zwei Kisten mit der Aufschrift KLACK. Du schüttelst die obere ganz vorsichtig. Klack.');
          if (awake(c.state)) await c.say('Die obere steht ein bisschen schief. Das war sie vorher nicht, da kann HATZZ sagen, was HATZZ will.');
        }),
      ],
    },
  },
  {
    id: 'stool',
    box: box(STOOL_BOX),
    texture: () => WSK.stool,
    interact: { name: 'Hocker', points: front(STOOL_BOX, 8), hotspot: { x: 140, y: 134, z: 18 }, verbs: () => [say('Ein Hocker mit einer Kuhle genau in der Mitte. Hier hat jemand jahrelang gründlich nachgedacht.')] },
  },
];

export const werkstatt = k2Room({
  id: 'werkstatt',
  title: 'Werkstatt',
  L: WS.L,
  W: WS.W,
  bg: WSK.bg,
  lighting: WS_LIGHTING,
  jobs: werkstattJobs,
  props,
  solids: () => [rect(BENCH_BOX), rect(LOCK_BOX), rect(DRUMS_BOX), rect(CRATES_BOX), rect(STOOL_BOX)],
  arrivals: WS.arrivals,
  exits: [],
  status: (s) => `EBENE −1 · WERKSTATT · RUHEPLATTE: ${goneUp(s) ? 'NICHT GEFUNDEN' : awake(s) ? 'FREI' : h1Free(s) ? '1 SCHLÜSSEL' : '2 SCHLÜSSEL'}`,
  cast: [
    {
      id: 'brad',
      kind: 'brad',
      ...WS.brad.atPlate,
      facing: 'nw',
      radius: 8,
      height: 30,
      when: (s) => !goneUp(s),
      at: (s) => (underway(s) ? { ...WS.brad.atBench, facing: 'sw' } : null),
      interact: {
        name: 'B-RADF1SH',
        verbs: () => [
          {
            id: 'talk',
            label: 'Reden',
            primary: true,
            run: async (c) => {
              const a = c.actor('brad');
              const back = { f: a?.facing, act: a?.currentAction };
              a?.play('idle');
              c.look('brad');
              c.faceActor('brad');
              await talk(c, bradStage(c.state), [...WAKE_TOPICS, ...BRAD_TOPICS]);
              if (a && back.f) a.face(back.f);
              if (a && back.act) a.play(back.act);
            },
          },
        ],
      },
    },
    H1_SPOT,
    HATZZ_SPOT,
  ],
  setup: (c) => {
    c.actor('brad')?.play(underway(c.state) ? 'hook' : 'arbeit');
    return {};
  },
  onEnter: async (c) => {
    const s = c.state;
    // Every scene that a reload has cut short is played again from its beginning.
    if (!s.flag('k2.intro')) await arrival(c);
    else if (h1Free(s) && !s.flag('k2.h1wach')) await h1Wakes(c);
    else if (awake(s) && !s.flag('k2.hatzzwach')) await hatzzWakes(c);
  },
});

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
werkstatt.guests = ['h1', 'hatzz'];
