/**
 * KAPITEL 3 · PLACE 7 – RAUM 5, MIKRO. Everything at once: stacks of televisions, a shoe as
 * long as a sofa, a spoon longer than a door. GUN1-BANDE have been coming here through the
 * air duct for years. The big button starts Rätsel 5, "Mikrochaos".
 */

import { MI } from '../../../content/rooms/k3.layout';
import { CR, H1, HZ, L, ME, N, R } from '../../../content/k1/lines';
import { gunStage3, gunTopics3 } from '../../../content/k3/talks';
import { BUTTON_BOX, MEGG_BOX, MIK, mikroJobs, MI_LIGHTING, SHOE_BOX, SPOON_BOX, TINY_BOX, TOWER1_BOX, TOWER2_BOX } from '../../../art/rooms/k3/mikro';
import { openMikro } from '../../k3/panels';
import { marke } from '../../k3/szenen';
import type { ScriptCtx } from '../../script';
import type { PropDef } from '../types';
import { abend, anzahl, around, box, crowSpot, eggProp, fly, front, fuenfOffen, gameVerbs, gunInHalle, k3Room, look, mikroDone, rect, say, spielmarken, staged, visitorSpot, withEgg } from './common';

const CROW = { x: 66, y: 62, facing: 'sw' as const };
const GUN = { x: 176, y: 92, facing: 'sw' as const };

async function intro(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 116, y: 80, z: 24 }, rm ? 200 : 1300);
    await Promise.all([c.walkTo(92, 108), fly(c, 'h1', 70, 96, { face: 'se' }), fly(c, 'hatzz', 104, 136, { face: 'ne', speed: 120 })]);
    c.sfx('blip');
    await c.say(N('Hinter dem fünften Bogen passiert alles gleichzeitig. Elf Fernseher, ein riesiger Schuh, ein riesiger Löffel und mittendrin zwei Pinguine, die durcheinanderreden.'));
    c.look('gun', { x: 92, y: 108 });
    c.callout('gun', 'ONKEL KRÄHE!', 1500);
    void c.act('gun', 'pop');
    await c.say(
      L('„ONKEL KRÄHE!“'),
      R('„Guten Tag, Onkel Krähe.“'),
      CR('„Links. Rechts.“', 'freude'),
      N('Er nickt den beiden einzeln zu. Man sieht, dass das hier so üblich ist.'),
      ME('„Ihr kennt euch?“'),
      L('„Wir wohnen hier FAST!“'),
      R('„Wir kommen durch die Lüftung. Er lässt uns immer eine Klappe offen.“'),
      CR('„Die Klappe klemmt.“', 'zu'),
      R('„Sie klemmt offen.“'),
      CR('„Das ist richtig.“', 'trocken'),
      ME('„Und warum habt ihr nie erzählt, dass in Flügel C jemand wohnt?“'),
      R('„Es hat keiner gefragt.“'),
      L('„Das sagt man jetzt SO!“'),
      H1('„Ich fürchte, damit haben sie recht.“', 'skeptisch'),
    );
    await c.say(
      CR('„Das hier ist die jüngste Generation. Irgendwann hatte niemand mehr Zeit für lange Spiele. Also hat man lauter ganz kurze gemacht. Vier Sekunden, und schon kommt das nächste.“'),
      HZ('„Das hat jemand für MICH gemacht!“', 'erstaunt'),
      H1('„Ich brauche schon für ‚Guten Morgen‘ länger.“'),
      CR('„Dieses hängt übrigens auch. Es hängt nur schneller als die anderen.“', 'trocken'),
      ME('„Und was ist kaputt?“'),
      // What the board does: within a round the rules only pile up; the last round starts without ANDERSHERUM and gets it back.
      CR('„Die Hausregeln. Bei jedem Stromstoß ist eine dazugekommen. In einer Runde geht keine wieder weg. Nur zwischen zwei Runden fällt manchmal eine heraus. Sie kommt zuverlässig wieder.“'),
      CR('„Rot ist jetzt heiß. Wer schläft, darf nicht geweckt werden. Und bei ‚links‘ bin ich mir selbst nicht mehr sicher.“'),
      CR('„Dafür ist die Uhr stehen geblieben. Man hat also zum ersten Mal in der Geschichte dieses Raumes Zeit zum Nachdenken.“', 'freude'),
      L('„NACHDENKEN? Das ist ein MIKROSPIEL!“'),
      R('„Dann ist es heute eben ein Mikrospiel für Leute, die gern nachdenken.“'),
      HZ('„Und wo geht es LOS?“'),
      N('In der Mitte vom Raum ist ein Knopf, so groß wie ein Hocker. Darauf steht: LOS.'),
      HZ('„… Ich liebe diesen Raum.“', 'froh'),
    );
    c.setFlag('k3.mikro');
    await c.followPlayer(rm ? 200 : 600);
  });
}

async function nachher(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 128, y: 92, z: 22 }, rm ? 200 : 600);
    await Promise.all([c.walkTo(112, 134), fly(c, 'h1', 88, 122, { face: 'ne' }), fly(c, 'hatzz', 146, 138, { face: 'nw' }), c.move('crow', 92, 84, 'se'), c.move('gun', 162, 108, 'sw')]);
    c.sfx('win8');
    void c.act('gun', 'pop');
    void c.act('hatzz', 'freude');
    await c.say(
      N('Auf allen elf Fernsehern steht gleichzeitig: GESCHAFFT! Dann gehen sie einer nach dem anderen auf Zimmerlautstärke.'),
      L('„NOCH MAL!“'),
      R('„Wir haben doch gerade erst.“'),
      L('„Ja, EBEN! Deshalb weiß ich ja, dass es gut war!“'),
      N('N3-CR0W steht ganz still.'),
      CR('„Links hat soeben mein gesamtes Fachgebiet zusammengefasst.“', 'staunen'),
      H1('„Mir ist auch etwas aufgefallen. Das waren jetzt zwanzig Spiele, und alle zwanzig sind schon vorbei. Und hier ist überhaupt keiner traurig.“'),
      CR('„Sie sind zu kurz, um traurig zu sein.“'),
      H1('„Oder man hat nur nicht genug Zeit, sich vorher davor zu fürchten.“', 'skeptisch'),
      N('Darauf sagt N3-CR0W nichts. Aber er holt seinen Stift heraus, guckt ihn an und steckt ihn wieder ein.'),
      L('„Onkel Krähe? Spielst du jetzt den mit dem Tuch?“'),
      R('„So was fragt man doch nicht.“'),
      L('„Ich frag ja nur, weil ich den anderen Knüppel haben will!“'),
      CR('„Der andere Knüppel …“', 'zu'),
      N('Er sieht zu dir herüber. Und dann sehr schnell zu dem großen Löffel.'),
      CR('„Hier ist deine fünfte Marke. Das sind alle. Wir sehen uns in der Halle. Ich muss vorher noch etwas … abstauben.“', 'zu'),
    );
    await marke(c, anzahl(c.state));
    // From this flag on he belongs in the hall, but he leaves on foot: he stays until his walk to the arch has ended.
    c.scene.keepActor('crow');
    c.setFlag('k3.m5');
    void c.move('crow', 14, 90, 'nw').then(() => c.removeActor('crow'));
    await c.say(R('„Er hat gerade zum ersten Mal nicht Nein gesagt.“'), L('„Ich hab’s GEHÖRT!“'), R('„Ich sage es ja auch nur, damit es jemand gesagt hat.“'));
    await c.followPlayer(rm ? 200 : 600);
  });
}

const props: PropDef[] = [
  {
    id: 'spiel',
    box: box(BUTTON_BOX),
    texture: () => MIK.button,
    interact: {
      name: 'Großer Knopf',
      points: around(BUTTON_BOX, 10),
      hotspot: { x: MI.button.x, y: MI.button.y, z: 24 },
      reach: 14,
      verbs: gameVerbs({
        label: 'LOS!',
        done: mikroDone,
        open: openMikro,
        after: nachher,
        again: async (c) => (c.sfx('win8'), c.say(N('Du drückst auf LOS. Alle Fernseher rufen kurz „HURRA!“ und gucken dann wieder unbeteiligt.'), HZ('„NOCH MAL!“', 'froh'))),
        look: 'Ein roter Knopf, so groß wie ein Hocker. LOS steht darauf. Man könnte sich davorstellen und lange überlegen, ob man soll. HATZZ hat das nicht getan.',
      }),
    },
  },
  { id: 'turm1', box: box(TOWER1_BOX), texture: () => MIK.t1, tall: true, interact: { name: 'Fernsehturm', points: front(TOWER1_BOX, 10), hotspot: { x: 66, y: 26, z: 60 }, reach: 15, verbs: () => [say('Ein Turm aus Fernsehern. Auf jedem läuft etwas anderes, und auf jedem steht ein Ausrufezeichen. Der oberste zeigt den Wetterbericht. Auch mit Ausrufezeichen.')] } },
  { id: 'turm2', box: box(TOWER2_BOX), texture: () => MIK.t2, tall: true, interact: { name: 'Zweiter Fernsehturm', points: front(TOWER2_BOX, 10), hotspot: { x: 152, y: 28, z: 50 }, reach: 15, verbs: () => [say('Auf einem Bildschirm zählt jemand rückwärts von drei. Bei null fängt es wieder bei drei an. Es wirkt nicht, als würde es ihn stören.')] } },
  {
    id: 'schuh',
    box: box(SHOE_BOX),
    texture: () => MIK.shoe,
    interact: { name: 'Riesenschuh', points: [{ x: 221, y: 56 }, { x: 188, y: 34 }], hotspot: { x: 221, y: 33, z: 44 }, reach: 14, verbs: () => [withEgg('mikro', look(async (c) => c.say(N('Ein Schnürschuh, so lang wie ein Sofa. Er ist sehr ordentlich zugebunden.'), ME('„Wo ist denn der zweite?“'), c.actor('gun') ? R('„Wir fragen uns eher, wo der Fuß ist.“') : H1('„Ich frage mich eher, wo der Fuß ist.“', 'skeptisch'))))] },
  },
  eggProp('mikro', MEGG_BOX, MIK.egg, [{ x: 221, y: 56 }, { x: 188, y: 34 }], { x: MI.egg.x, y: MI.egg.y, z: 42 }),
  {
    id: 'stuehlchen',
    box: box(TINY_BOX),
    texture: () => MIK.tiny,
    interact: { name: 'Winziger Stuhl', points: around(TINY_BOX, 9), hotspot: { x: 70, y: 146, z: 18 }, reach: 12, verbs: () => [look(async (c) => c.say(N('Ein Stuhl für jemanden, der elf Zentimeter groß ist. Darauf steht ein winziges Schild: RESERVIERT.'), HZ('„Für WEN?“', 'froh'), c.actor('crow') ? CR('„Das ist noch offen. Aber ich finde es höflich, vorbereitet zu sein.“', 'trocken') : H1('„Das steht nicht dabei. Aber das Schild ist frisch abgestaubt. Da rechnet jemand mit Besuch.“')))] },
  },
  {
    id: 'loeffel',
    box: box(SPOON_BOX),
    texture: () => MIK.spoon,
    interact: { name: 'Riesenlöffel', points: around(SPOON_BOX, 8), hotspot: { x: 193, y: 160, z: 16 }, reach: 12, verbs: () => [say('Ein Löffel, der länger ist als die Tür hoch. Er muss also schon hier gewesen sein, bevor es die Tür gab.')] },
  },
  {
    id: 'uhr',
    box: { x0: 0, y0: MI.clock.y - MI.clock.r, z0: MI.clock.z - MI.clock.r, x1: 1, y1: MI.clock.y + MI.clock.r, z1: MI.clock.z + MI.clock.r },
    texture: null,
    embedded: true,
    interact: { name: 'Stehende Uhr', points: [{ x: 16, y: 146 }], hotspot: { x: 0, y: MI.clock.y, z: MI.clock.z + 26 }, reach: 15, verbs: () => [say('ZEIT: 4. Die Uhr ist stehen geblieben. Seitdem dauert hier jede Sekunde so lange, wie man sie braucht.')] },
  },
];

export const mikro = k3Room({
  id: 'mikro',
  title: 'Mikro',
  L: MI.L,
  W: MI.W,
  bg: MIK.bg,
  lighting: MI_LIGHTING,
  jobs: mikroJobs,
  props,
  solids: () => [rect(TOWER1_BOX), rect(TOWER2_BOX), rect(SHOE_BOX), rect(BUTTON_BOX), rect(TINY_BOX), rect(SPOON_BOX)],
  arrivals: MI.arrivals,
  exits: [{ id: 'archiv', rect: { x0: 0, y0: 78, x1: 8, y1: 102 }, approach: { x: 4, y: 90 }, to: 'archiv', arrival: 'fromMikro' }],
  doors: [{ exit: 'archiv', name: 'Zurück ins Archiv', box: [-1, MI.door.y0, 0, 1, MI.door.y1, MI.door.h], hotspot: { x: 0, y: 90, z: 46 }, look: 'Hinter dem Bogen passiert immer nur eine Sache auf einmal.' }],
  ambience: () => 'none',
  status: (s) => `RAUM 5 · ${mikroDone(s) ? 'ZIMMERLAUTSTÄRKE' : 'ALLES GLEICHZEITIG!'} · ${spielmarken(s)}`,
  cast: [crowSpot(CROW, (s) => fuenfOffen(s) && !s.flag('k3.m5')), visitorSpot('gun', GUN, (s) => fuenfOffen(s) && !gunInHalle(s) && !abend(s), gunStage3, gunTopics3)],
  onEnter: async (c) => {
    c.app.audio.music('mikro');
    const s = c.state;
    if (!s.flag('k3.mikro')) return intro(c);
    if (mikroDone(s) && !s.flag('k3.m5')) return nachher(c);
  },
});
