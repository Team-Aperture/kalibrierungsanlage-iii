/**
 * KAPITEL 3 · PLACE 3 – RAUM 1, HOSENTASCHE. A room rebuilt like the inside of an old
 * handheld, in four shades of green. Whoever comes in is green as well. On a plinth stands
 * the handheld itself: Rätsel 1, "Der Grüne Wald".
 */

import { TA } from '../../../content/rooms/k3.layout';
import { CR, H1, HZ, ME, N, VOX } from '../../../content/k1/lines';
import { BATTERY_BOX, buttonBox, PAD_BOX, STAND_BOX, TAK, TA_LIGHTING, tascheJobs, TEGG_BOX, WHEEL_BOX } from '../../../art/rooms/k3/tasche';
import { openKontrast } from '../../k3/panels';
import { marke } from '../../k3/szenen';
import type { ScriptCtx } from '../../script';
import type { PropDef } from '../types';
import { anzahl, around, box, crowSpot, eggProp, fly, gameVerbs, k3Room, kontrastDone, look, rect, spielmarken, staged, turn, withEgg } from './common';

const CROW = { x: 134, y: 92, facing: 'sw' as const };
const AT = { x: 110, y: 104 };

async function intro(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 90, y: 88, z: 20 }, rm ? 200 : 1200);
    await Promise.all([c.walkTo(74, 92), fly(c, 'h1', 62, 70, { face: 'se' }), fly(c, 'hatzz', 58, 112, { face: 'ne' })]);
    await c.say(
      N('Hinter dem ersten Bogen hört die Farbe auf. Alle bis auf eine.'),
      HZ('„Ich bin GRÜN!“', 'erstaunt'),
      H1('„Ich auch.“', 'erstaunt'),
      HZ('„Alles ist grün! DU bist grün! Sogar das SCHWARZ ist grün!“', 'froh'),
      H1('„Moment mal. Wenn wir beide gleich grün sind: Woran sieht man dann eigentlich noch, wer von uns wer ist?“', 'skeptisch'),
      HZ('„Ich bin ICH!“', 'froh'),
      H1('„Das hilft leider nur dir.“'),
    );
    turn(c, 'crow');
    c.faceActor('crow');
    await c.say(
      CR('„Vier Farben. Dunkel, weniger dunkel, fast hell und hell. Mehr gab es damals nicht.“'),
      ME('„Und das hat gereicht?“'),
      CR('„Den Rest hat man sich dazugedacht. Ich kenne Leute, die heute noch schwören, der Drache im vierten Level sei rot gewesen.“'),
      H1('„Und? War er rot?“'),
      CR('„Er war ‚weniger dunkel‘, wie alles Wichtige damals. Rot war er nur in den Köpfen. Dort allerdings sehr.“', 'trocken'),
      CR('„Das Zimmer ist nur ein Nachbau. Das Original steht hier auf dem Sockel. Es passt in eine Hosentasche. Darin ist man früher durch ganze Königreiche gelaufen. Meistens unter der Bettdecke.“', 'freude'),
      ME('„Und was ist das für ein Spiel?“'),
      CR('„‚Der Grüne Wald‘. Ein Wanderer will nach Hause. Das ist die kürzeste Geschichte im ganzen Archiv. Und es hat noch nie jemand gesagt, dass sie langweilig ist.“', 'ernst'),
      CR('„Seit dem Stromausfall steht er auf derselben Wiese. Das Problem ist das große Rad da hinten. Der Kontrast.“'),
      ME('„Stimmt. Hier sieht alles aus wie einmal zu oft gewaschen.“'),
      CR('„Und auf dem kleinen Bildschirm ist es noch schlimmer. Was man in diesem Spiel nicht sieht, das ist dort auch nicht da.“'),
      CR('„Eigentlich war das nur eine schwache Batterie. Aber dann hat es allen gefallen, und man hat es so gelassen.“'),
      H1('„‚Das ist so gewollt.‘ Das kommt mir bekannt vor.“', 'skeptisch'),
    );
    await fly(c, 'hatzz', 22, 122, { face: 'nw', speed: 110 });
    void c.panTo({ x: 20, y: 124, z: 30 }, rm ? 200 : 900);
    await c.say(
      HZ('„Da ist ein RAD! Ein ganz GROSSES! Mit RILLEN!“', 'froh'),
      H1('„HATZZ, fass das nicht an!“', 'erstaunt'),
      CR('„Doch, doch. Das darf man anfassen. Dafür ist es da.“'),
      N('HATZZ bleibt mitten in der Luft stehen.'),
      HZ('„… Ich DARF?“', 'erstaunt'),
      CR('„Ja.“'),
      HZ('„Das hat noch nie jemand zu mir gesagt.“', 'traurig'),
    );
    c.sfx('dial');
    c.scene.setPropBase('rad', TAK.wheel1);
    await c.wait(rm ? 200 : 500);
    c.sfx('dial', { rate: 1.2 });
    c.scene.setPropBase('rad', TAK.wheel0);
    void c.act('hatzz', 'freude');
    await c.wait(rm ? 200 : 600);
    await c.say(N('Es macht sehr zufriedenstellend „ratsch“. Danach ist HATZZ eine ganze Weile lang still.'), H1('„So einfach geht das also. Ich probiere das seit Jahren mit Zetteln.“', 'erstaunt'));
    // The first sign of two who are not here, officially.
    await c.say(
      N('Und weil es gerade so schön still ist, hört man es: Hinter dem Lüftungsgitter an der Decke ruft jemand etwas.'),
      VOX('LÜFTUNG', '„NOCH MAL!“'),
      ME('„Wer war das denn?“'),
      CR('„Die Lüftung.“', 'trocken'),
      ME('„Die Lüftung hat ‚noch mal‘ gesagt.“'),
      CR('„Es ist eine alte Lüftung. In dem Alter fängt man an, mit sich selbst zu reden.“', 'zu'),
    );
    c.setFlag('k3.luft');
    c.setFlag('k3.tasche');
    await c.followPlayer(rm ? 200 : 700);
  });
}

async function nachher(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    void c.panTo({ x: 112, y: 88, z: 20 }, rm ? 200 : 700);
    await Promise.all([c.walkTo(AT.x, AT.y), fly(c, 'h1', 84, 84, { face: 'se' }), fly(c, 'hatzz', 88, 118, { face: 'ne' })]);
    c.face('N');
    turn(c, 'crow');
    await c.say(
      N('Der Wanderer geht in sein kleines Haus und macht die Tür hinter sich zu. Einen Moment später geht im Fenster ein Licht an.'),
      N('Es sind nur vier Töne Grün. Und trotzdem weißt du ganz genau, welche Farbe das Licht hat.'),
      HZ('„Er ist zu HAUSE!“', 'froh'),
      ME('„Und das war es schon? Eine Tür und ein Fenster?“'),
      CR('„Mehr hat nicht draufgepasst. Das ganze Spiel ist kleiner als ein Foto von einem Brot. Und ein Viertel davon haben sie für dieses Fenster ausgegeben.“', 'freude'),
      CR('„Der Bildschirm hatte damals kein eigenes Licht. Wer nachts wissen wollte, wie es ausgeht, musste seine Lampe selbst mitbringen.“'),
      N('Rund um euch wird das Zimmer auf einmal klarer: der Boden, das Steuerkreuz, die Knöpfe. Als hätte jemand die Augen zugekniffen und wieder aufgemacht.'),
      H1('„Ist es jetzt vorbei? Das Spiel?“'),
      CR('„Es ist zu Ende gespielt. Das ist …“', 'zu'),
      N('Er sucht das richtige Wort. Es dauert länger, als es bei einem so kleinen Wort dauern müsste.'),
      CR('„Ja. Vorbei.“', 'ernst'),
      N('Er sagt es, wie man jemandem hinterherwinkt, den man gern noch dabehalten hätte. Dann greift er in die Kutte.'),
      CR('„Deine Marke. Sie ist aus Messing, sie wiegt mehr, als sie muss, und man kann nichts damit kaufen.“', 'freude'),
    );
    await marke(c, anzahl(c.state));
    c.setFlag('k3.m1');
    await c.followPlayer(rm ? 200 : 600);
  });
}

const props: PropDef[] = [
  {
    id: 'spiel',
    box: box(STAND_BOX),
    texture: () => TAK.stand,
    interact: {
      name: 'Taschenspiel',
      points: around(STAND_BOX, 10),
      hotspot: { x: 110, y: 83, z: 38 },
      reach: 13,
      verbs: gameVerbs({
        label: 'Den Grünen Wald spielen',
        done: kontrastDone,
        open: openKontrast,
        after: nachher,
        again: async (c) => c.say('Auf dem kleinen Bildschirm steht ein Haus mit einem hellen Fenster. Ab und zu geht drinnen jemand vorbei.'),
        look: 'Ein grauer Kasten, so groß wie ein Butterbrot, mit vier Pfeilen, zwei Knöpfen und einem Bildschirm in vier Grüntönen. Hinten ist mit Filzstift ein Name draufgeschrieben und wieder durchgestrichen.',
      }),
    },
  },
  {
    id: 'rad',
    box: box(WHEEL_BOX),
    texture: (s) => (kontrastDone(s) ? TAK.wheel1 : TAK.wheel0),
    interact: {
      name: 'Kontrastrad',
      points: [{ x: 18, y: 128 }, { x: 18, y: 116 }],
      hotspot: { x: 4, y: 128, z: 66 },
      reach: 14,
      verbs: () => [
        {
          id: 'use',
          label: 'Drehen',
          primary: true,
          run: async (c) => {
            c.sfx('dial');
            await c.say(N('Du drehst am Rad. Es macht „ratsch“. Das große Zimmer kümmert das nicht, das Rad gehört nur zum Nachbau.'), HZ('„Noch mal!“', 'froh'));
            c.sfx('dial', { rate: 1.2 });
          },
        },
        look(async (c) => c.say('Ein Kontrastrad, fast so groß wie du. Am echten Gerät dreht man es mit einem Daumen. Hier drinnen braucht man beide Arme und ein bisschen Anlauf.'), false),
      ],
    },
  },
  {
    id: 'kreuz',
    box: box(PAD_BOX),
    texture: () => TAK.pad,
    interact: {
      name: 'Steuerkreuz',
      points: around(PAD_BOX, 9),
      hotspot: { x: 52, y: 122, z: 12 },
      reach: 13,
      verbs: () => [look(async (c) => c.say(N('Ein Steuerkreuz, so groß wie ein Teppich. Darunter steht LAUFEN.'), ME('„Kann man da drauf hüpfen?“'), CR('„Ich habe es noch nie gemacht.“', 'zu'), N('In der Mitte ist die Farbe von zwei ziemlich kleinen Füßen blank getreten.')))],
    },
  },
  ...([0, 1] as const).map(
    (i): PropDef => ({
      id: i ? 'knopf.b' : 'knopf.a',
      box: box(buttonBox(i)),
      texture: () => (i ? TAK.a : TAK.b),
      interact: {
        name: i ? 'Knopf A' : 'Knopf B',
        points: around(buttonBox(i), 9),
        hotspot: { x: TA.buttons[i].x, y: TA.buttons[i].y, z: 14 },
        reach: 12,
        verbs: () => [i ? withEgg('tasche', say_('Ein runder Knopf mit einem A. Daneben ist noch ein Knopf. Der ist auch rund.')) : say_('Ein runder Knopf mit einem B. Auf dem Gerät von damals hieß B immer „zurück“. Hier ist es ein ganz guter Sitzplatz.')],
      },
    }),
  ),
  eggProp('tasche', TEGG_BOX, TAK.egg, around(buttonBox(1), 9), { x: TA.egg.x, y: TA.egg.y, z: 20 }),
  {
    id: 'batterien',
    box: box(BATTERY_BOX),
    texture: () => TAK.batteries,
    interact: {
      name: 'Batterien',
      points: [{ x: 188, y: 34 }, { x: 160, y: 20 }],
      hotspot: { x: 188, y: 14, z: 54 },
      reach: 13,
      verbs: () => [look(async (c) => c.say(N('Vier Batterien, jede so hoch wie eine Haustür. Auf der letzten klebt ein Zettel: „Fast leer. Reicht noch für einmal Speichern.“'), H1('„Das ist der spannendste Satz, den ich heute gelesen habe.“', 'erstaunt')))],
    },
  },
];
function say_(text: string) {
  return look(async (c) => c.say(text));
}

export const tasche = k3Room({
  id: 'tasche',
  title: 'Hosentasche',
  L: TA.L,
  W: TA.W,
  bg: TAK.bg,
  lighting: TA_LIGHTING,
  lightingKey: (s) => (kontrastDone(s) ? 'klar' : 'blass'),
  jobs: tascheJobs,
  props,
  solids: () => [rect(STAND_BOX), rect(BATTERY_BOX), rect(PAD_BOX), rect(buttonBox(0)), rect(buttonBox(1))],
  arrivals: TA.arrivals,
  exits: [{ id: 'archiv', rect: { x0: 0, y0: 68, x1: 8, y1: 92 }, approach: { x: 4, y: 80 }, to: 'archiv', arrival: 'fromTasche' }],
  doors: [{ exit: 'archiv', name: 'Zurück ins Archiv', box: [-1, TA.door.y0, 0, 1, TA.door.y1, TA.door.h], hotspot: { x: 0, y: 80, z: 44 }, look: 'Hinter dem Bogen fängt die Farbe wieder an.' }],
  ambience: () => 'none',
  status: (s) => `RAUM 1 · ${kontrastDone(s) ? 'ZU HAUSE' : 'KONTRAST ZU SCHWACH'} · ${spielmarken(s)}`,
  cast: [crowSpot(CROW)],
  onEnter: async (c) => {
    c.app.audio.music('tasche');
    const s = c.state;
    if (!s.flag('k3.tasche')) return intro(c);
    if (kontrastDone(s) && !s.flag('k3.m1')) return nachher(c);
  },
});
