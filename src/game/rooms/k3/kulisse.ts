/**
 * KAPITEL 3 · PLACE 6 – RAUM 4, KULISSE. A stage with a painted sea, a plywood inn and a
 * moon on a hook. The director's desk has nine brass plates with nine verbs: Rätsel 4,
 * "Knut in der Flaute", in which every verb works exactly once.
 */

import { KU } from '../../../content/rooms/k3.layout';
import { zottlStage3, zottlTopics3 } from '../../../content/k3/talks';
import { CR, H1, HZ, ME, N, VOX, ZO } from '../../../content/k1/lines';
import { BOAT_BOX, KCHAIRS_BOX, KDESK_BOX, KEGG_BOX, KPROPS_BOX, KUK, KU_LIGHTING, kulisseJobs, LANTERN_BOX, TAVERN_BOX, WAVES_BOX } from '../../../art/rooms/k3/kulisse';
import { openVerben } from '../../k3/panels';
import { marke } from '../../k3/szenen';
import type { ScriptCtx } from '../../script';
import type { PropDef } from '../types';
import { anzahl, around, box, crowSpot, eggProp, fly, gameVerbs, k3Room, look, rect, right, say, spielmarken, staged, turn, verbenDone, visitorSpot, withEgg, zottlInKulisse } from './common';

const CROW = { x: 180, y: 136, facing: 'sw' as const };
const AT_DESK = { x: 144, y: 170 };
/** Next to the waves, brush in hand. Turned to the audience, as one does on a stage. */
const MALER = { x: 208, y: 98, facing: 'sw' as const };

async function intro(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 150, y: 70, z: 30 }, rm ? 200 : 2000);
    await Promise.all([c.walkTo(108, 122), fly(c, 'h1', 88, 108, { face: 'ne' }), fly(c, 'hatzz', 92, 142, { face: 'ne' })]);
    c.face('N');
    await c.say(
      N('Hinter dem vierten Bogen ist Nacht. Es gibt einen Sternenhimmel, ein Meer und ein Wirtshaus. Und alles steht auf Rollen.'),
      ME('„Ist das ein Theater?“'),
      CR('„Ein Abenteuerspiel. Damals dachte man: Wenn man nur genug Kulissen malt, kommt die Geschichte von ganz allein. Es hat erstaunlich oft geklappt.“'),
    );
    await fly(c, 'hatzz', 240, 92, { face: 'ne', speed: 120 });
    await c.say(HZ('„Das MEER ist aus HOLZ!“', 'froh'));
    c.sfx('slat', { volume: 0.5 });
    c.scene.setPropBase('wellen', KUK.waves1);
    await c.wait(rm ? 150 : 420);
    c.scene.setPropBase('wellen', KUK.waves);
    await c.say(
      N('Die Wellen quietschen wie Möwen. Vielleicht ist das sogar Absicht.'),
      H1('„Der Mond hängt an einem Haken. Und der Haken hängt an einer einzigen Schraube.“', 'skeptisch'),
      HZ('„SCHRAUBE!“', 'froh'),
      H1('„Ich sage ja gar nichts. Ich stelle mich nur nicht darunter.“'),
    );
    await nassesMeer(c);
    void c.panTo({ x: 146, y: 136, z: 18 }, rm ? 200 : 1100);
    c.faceActor('crow');
    turn(c, 'crow');
    c.actor('zottl')?.face(MALER.facing);
    await Promise.all([fly(c, 'hatzz', 104, 150, { face: 'ne' })]);
    await c.say(
      CR('„Das Stück heißt ‚Knut in der Flaute‘. Knut will zur See fahren. Aber seit hundert Jahren weht kein Wind mehr. Das ist schon die ganze Handlung. Der Rest sind Gegenstände.“'),
      ME('„Und wo ist Knut jetzt?“'),
      CR('„Bei sich zu Hause im Flur. Er wollte gerade los, als der Strom ausfiel. Er steht seitdem mit der Mütze auf dem Kopf vor der eigenen Tür.“'),
      N('Einen Augenblick lang sagt keiner etwas. Es ist ein sehr nachvollziehbares Bild.'),
      CR('„Am Regiepult gibt es neun Verben. Nimm, gib, öffne, rede mit und so weiter. Mehr hatte man nicht. Im Alltag braucht man auch selten mehr.“', 'trocken'),
      HZ('„Welches ist das BESTE? DRÜCKE! Es ist DRÜCKE!“', 'froh'),
      CR('„Es gibt nur einen Haken. Die Sicherung ist schwach geworden. Jedes Verb hält noch genau einmal. Danach ist es weg, bis der Akt vorbei ist.“', 'ernst'),
      H1('„Dann muss man sich also gut überlegen, wofür man es ausgibt.“'),
      N('N3-CR0W klappt langsam sein Buch zu.'),
      CR('„Dafür braucht der hier zweihundert Seiten.“', 'staunen'),
      H1('„Entschuldigung.“', 'erstaunt'),
      CR('„Nein, nein. Ich bin nur beeindruckt.“', 'freude'),
      CR('„Das Lösungsheft liegt am Pult. Es kennt für fast alles zwei oder drei Wege. Es ist von vor dem Stromausfall. Es weiß nicht, dass man sich nur noch einen davon leisten kann.“', 'trocken'),
      HZ('„Ein Heft, in dem die LÖSUNG steht? Ist das nicht GESCHUMMELT?“', 'erstaunt'),
      CR('„Das Heft kostete früher extra. Wer dafür bezahlt hat, hat nicht geschummelt. Der hat investiert.“', 'trocken'),
      ZO('„Dann lass ich euch mal spielen! Ich mal ganz leise weiter!“', 'grin'),
    );
    c.actor('zottl')?.face(MALER.facing);
    c.setFlag('k3.zottl');
    c.setFlag('k3.kulisse');
    await c.followPlayer(rm ? 200 : 700);
  });
}

/** Somebody found a door without a sign on it and had to see it from the inside. */
async function nassesMeer(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  if (!c.actor('zottl')) c.addActor({ id: 'zottl', kind: 'zottl', x: 276, y: 100, facing: 'sw', radius: 6, guest: true });
  void c.panTo({ x: 190, y: 100, z: 22 }, rm ? 200 : 900);
  void Promise.all([c.walkTo(132, 118), fly(c, 'h1', 112, 104, { face: 'se' })]);
  c.callout('zottl', 'VORSICHT!', 1500);
  const da = c.move('zottl', MALER.x, MALER.y, MALER.facing);
  await c.say(ZO('„VORSICHT! Das Meer ist noch NASS!“', 'grin'), H1('„Das ist beim Meer meistens so.“', 'skeptisch'));
  await da;
  for (const id of ['h1', 'hatzz']) c.look(id, MALER);
  c.actor('crow')?.face('se');
  c.faceActor('zottl');
  await c.say(
    N('Hinter den Wellen ist Z0TTL-77 hervorgerollt, den dicken gelben Stift in der Hand und einen Farbeimer im Schlepptau.'),
    ME('„Z0TTL-77? Wie kommst du denn hierher?“'),
    ZO('„Durch die Bühnentür, da hinten! Da stand überhaupt nichts dran! Kein ‚Privat‘, kein ‚Drücken‘, gar nichts! So was muss ich mir von innen angucken!“', 'grin'),
    CR('„Die Tür war schon immer offen.“', 'trocken'),
    ZO('„Aber es stand nicht DRAN!“', 'sorry'),
    N('N3-CR0W sieht Z0TTL-77 lange an.'),
    CR('„Ich glaube, das ist das Klügste, was heute jemand gesagt hat. Und heute ist ein starker Tag.“', 'staunen'),
    CR('„Und in der Zwischenzeit hast du … das Meer gestrichen?“'),
    ZO('„Bloß die erste Welle! Die hat so blass geguckt, da konnte ich nicht einfach vorbeirollen!“', 'sorry'),
    CR('„Die Wellen stehen im Verzeichnis unter ‚ausgeblichen, mit Würde‘.“', 'zu'),
    ZO('„Jetzt hat sie Würde UND Farbe!“', 'grin'),
    N('N3-CR0W sieht sich die Welle an. Er braucht dafür eine Weile. Dann holt er eine Karteikarte heraus und streicht das erste Wort durch.'),
    ZO('„Moment mal. Hast DU die ganzen Schilder hier gemalt? Das K von KULISSE ist das schönste K, das ich je gesehen hab!“', 'grin'),
    CR('„Man muss beim zweiten Strich kurz die Luft anhalten.“', 'staunen'),
    ZO('„Das mach ich AUCH! Ich mach das ganz genau SO!“', 'grin'),
    H1('„Ich glaube, da haben sich gerade zwei gefunden.“', 'froh'),
    ZO('„Da hat man jahrelang einen Brieffreund im Haus, und man hat sich nur noch nie geschrieben!“', 'grin'),
  );
}

async function nachher(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    void c.panTo({ x: 212, y: 66, z: 26 }, rm ? 200 : 1300);
    c.app.ambience('wind');
    const zo = !!c.actor('zottl');
    await Promise.all([c.walkTo(172, 116), c.move('crow', 196, 112, 'ne'), fly(c, 'h1', 140, 96, { face: 'ne' }), fly(c, 'hatzz', 222, 92, { face: 'ne' }), ...(zo ? [c.move('zottl', 262, 106, 'sw')] : [])]);
    c.face('NE');
    await c.say(
      N('Unter der Falltür pfeift es, dann pustet es, und dann fliegt sie auf. Hundert Jahre alter Wind saust einmal durch das Wirtshaus und zur Tür hinaus.'),
      N('Und auf der Bühne fangen die Wellen an, sich zu bewegen. Das geflickte Segel macht „plopp“ und wird rund.'),
      VOX('LÜFTUNG', '„Das ZIEHT ja hier!“'),
      H1('„Jetzt beschwert sich die Lüftung über den Wind.“', 'skeptisch'),
      CR('„Sie ist empfindlich.“', 'trocken'),
      HZ('„Das MEER geht! Es geht WIRKLICH!“', 'froh'),
      ...(zo ? [ZO('„Und es färbt fast gar nicht AB!“', 'grin')] : []),
      CR('„Und jetzt fährt er los.“', 'freude'),
    );
    for (const id of ['h1', 'hatzz', 'crow']) turn(c, id);
    c.faceActor('crow');
    await c.say(
      N('Auf dem kleinen Bildschirm am Pult steht Knut im Boot. Er steuert mit dem Löffel, und er hat noch nie so glücklich ausgesehen. Er hat auch noch nie woanders gestanden als in Räumen.'),
      ME('„Wohin fährt er denn?“'),
      CR('„Das verrät das Spiel nicht. Da steht nur: ENDE. Und dahinter ein Fragezeichen.“'),
      ...(zo ? [ZO('„Aber ein SCHÖNES! Guck mal, der Punkt ist ganz rund! Da hat sich einer richtig Zeit gelassen!“', 'grin')] : []),
      ME('„Gab es keinen zweiten Teil?“'),
      CR('„Es war einer geplant. Sie sind bis zum Namen auf dem Boot gekommen: Flaute zwei. Das Fragezeichen ist das Letzte, was sie noch geschafft haben.“', 'ernst'),
      CR('„Ich habe es in der Akte unter ‚Mängel‘ geführt.“', 'zu'),
      H1('„Mit Mängeln kenne ich mich aus. Das ist keiner.“'),
      CR('„Nicht?“'),
      H1('„Ein Fragezeichen heißt ja nur, dass noch jemand fragt.“', 'froh'),
      HZ('„Wie auf unserem ABZEICHEN! Da sind sogar DREI drauf!“', 'froh'),
      N('N3-CR0W guckt den beiden sehr lange nach, obwohl sie direkt vor ihm schweben.'),
      CR('„Ich glaube, ich streiche das mit dem Mangel.“', 'staunen'),
      CR('„Hier. Nummer vier.“', 'freude'),
    );
    await marke(c, anzahl(c.state));
    c.setFlag('k3.luft');
    c.setFlag('k3.m4');
    await c.followPlayer(rm ? 200 : 700);
  });
  void c.move('zottl', MALER.x, MALER.y, MALER.facing);
}

const props: PropDef[] = [
  {
    id: 'spiel',
    box: box(KDESK_BOX),
    texture: () => KUK.desk,
    interact: {
      name: 'Regiepult',
      points: [AT_DESK, ...around(KDESK_BOX, 10)],
      hotspot: { x: 144, y: 149, z: 34 },
      reach: 14,
      verbs: gameVerbs({
        label: 'Knut in der Flaute spielen',
        done: verbenDone,
        open: openVerben,
        after: nachher,
        again: async (c) => c.say('Auf dem kleinen Bildschirm segelt Knut. Links ist Meer, rechts ist Meer, und in der Mitte steht: ENDE?'),
        look: 'Ein Regiepult mit neun Messingschildern und neun Knöpfen. GIB, NIMM, BENUTZE, ÖFFNE, SCHLIESSE, DRÜCKE, ZIEHE, SCHAU AN, REDE MIT. Der Knopf bei ZIEHE ist am blanksten.',
      }),
    },
  },
  {
    id: 'wirtshaus',
    box: box(TAVERN_BOX),
    texture: () => KUK.tavern,
    tall: true,
    interact: { name: 'Wirtshaus „Zur Flaute“', points: [{ x: 96, y: 102 }, { x: 124, y: 102 }], hotspot: { x: 124, y: 20, z: 60 }, reach: 16, verbs: () => [say('ZUR FLAUTE. Ein Wirtshaus aus Sperrholz, nur vorne bemalt. Hinten stützt ein Besenstiel die ganze Gemütlichkeit.')] },
  },
  { id: 'wellen', box: box(WAVES_BOX), texture: () => KUK.waves },
  {
    id: 'boot',
    box: box(BOAT_BOX),
    texture: () => KUK.boat,
    interact: {
      name: 'Boot',
      points: [{ x: 232, y: 96 }, { x: 210, y: 96 }],
      hotspot: { x: 233, y: 55, z: 44 },
      reach: 16,
      verbs: () => [withEgg('kulisse', say('Ein Ruderboot mit Mast. Das Segel ist mit einem Diskettenaufkleber geflickt. Am Heck, hinter den Wellen, steht FLAUTE II. Von FLAUTE I hängt nur noch ein Foto an der Wand. Es zeigt Wasser.'))],
    },
  },
  eggProp('kulisse', KEGG_BOX, KUK.egg, [{ x: 246, y: 96 }, { x: 226, y: 96 }], { x: KU.egg.x, y: KU.egg.y, z: 34 }),
  { id: 'laterne', box: box(LANTERN_BOX), texture: () => KUK.lantern },
  {
    id: 'stuehle',
    box: box(KCHAIRS_BOX),
    texture: () => KUK.chairs,
    interact: {
      name: 'Zuschauerplätze',
      points: [{ x: 235, y: 132 }, { x: 186, y: 158 }, { x: 235, y: 179 }],
      hotspot: { x: 235, y: 156, z: 24 },
      reach: 14,
      verbs: () => [look(async (c) => c.say(N('Sechs Klappsitze. Über einer Lehne hängt eine Papierkrone. Auf dem Zettel daran steht: „Für den, der zuerst auf die Lösung kommt.“'), HZ('„Und auf den anderen fünf?“'), CR('„Da saßen die, die hinterher gesagt haben, sie hätten es auch gewusst.“', 'trocken')))],
    },
  },
  {
    id: 'requisiten',
    box: box(KPROPS_BOX),
    texture: () => KUK.props,
    interact: {
      name: 'Requisitenkiste',
      points: [...right(KPROPS_BOX, 9), { x: 32, y: 155 }],
      hotspot: { x: 32, y: 173, z: 28 },
      reach: 13,
      verbs: () => [
        look(async (c) => {
          c.sfx('bump', { volume: 0.4 });
          await c.say(N('REQUISITE. Eine Flasche, eine Säge aus Pappe und ein Hering aus Gummi. Der Hering quietscht.'), ME('„Wofür braucht man denn einen Gummihering?“'), CR('„Für eine Angel. Für einen Strommast. Für einen zweiten Gummihering. Man weiß es immer erst hinterher.“', 'trocken'));
        }),
      ],
    },
  },
];

const S = KU.stage;
export const kulisse = k3Room({
  id: 'kulisse',
  title: 'Kulisse',
  L: KU.L,
  W: KU.W,
  bg: KUK.bg,
  lighting: KU_LIGHTING,
  jobs: kulisseJobs,
  props,
  // The stage belongs to the play: nobody walks over it.
  solids: () => [{ x0: S.x0, y0: 0, x1: S.x1, y1: S.y1 + 2 }, { x0: KU.steps.x0, y0: S.y1, x1: KU.steps.x1, y1: KU.steps.y1 }, rect(KDESK_BOX), rect(KCHAIRS_BOX), rect(KPROPS_BOX)],
  arrivals: KU.arrivals,
  exits: [{ id: 'archiv', rect: { x0: 0, y0: 124, x1: 8, y1: 148 }, approach: { x: 4, y: 136 }, to: 'archiv', arrival: 'fromKulisse' }],
  doors: [{ exit: 'archiv', name: 'Zurück ins Archiv', box: [-1, KU.door.y0, 0, 1, KU.door.y1, KU.door.h], hotspot: { x: 0, y: 136, z: 46 }, look: 'Der Ausgang. Darüber steht ganz klein: „Abgang links“.' }],
  ambience: (s) => (verbenDone(s) ? 'wind' : 'none'),
  status: (s) => `RAUM 4 · ${verbenDone(s) ? 'WIND: JA' : 'WINDSTILLE'} · ${spielmarken(s)}`,
  cast: [crowSpot(CROW), visitorSpot('zottl', MALER, zottlInKulisse, zottlStage3, zottlTopics3)],
  setup: (c) => {
    let t = 0;
    let k = 0;
    return {
      update: (dt) => {
        if (!verbenDone(c.state) || c.settings.reducedMotion) return;
        t += dt;
        if (t < 0.7) return;
        t = 0;
        k = 1 - k;
        c.scene.setPropBase('wellen', k ? KUK.waves1 : KUK.waves);
      },
    };
  },
  onEnter: async (c) => {
    c.app.audio.music('kulisse');
    const s = c.state;
    if (!s.flag('k3.kulisse')) return intro(c);
    if (verbenDone(s) && !s.flag('k3.m4')) return nachher(c);
  },
});

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
kulisse.guests = ['zottl'];
