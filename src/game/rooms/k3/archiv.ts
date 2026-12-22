/**
 * KAPITEL 3 · PLACE 2 – ARCHIVHALLE. The hub: five arches, a board with two lists, one
 * armchair, a television that is not plugged in, and something large under a red cloth.
 */

import { AR } from '../../../content/rooms/k3.layout';
import { CR, H1, HZ, ME, N } from '../../../content/k1/lines';
import { gunStage3, remiStage3, vtgmStage3, zottlStage3 } from '../../../content/k3/talks';
import { ABENCH_BOX, AEGG_BOX, archivJobs, ARK, AR_GATE, AR_LIGHTING, ASHELF_BOX, blindBox, BOOKS_BOX, CACHE_BOX, CHAIR_BOX, DUO_BOX, LAMP_BOX, TV_BOX } from '../../../art/rooms/k3/archiv';
import type { GameState } from '../../../state/gameState';
import { GABEN, type Gabe } from '../../../state/k3';
import type { ActorKind } from '../../../art/actors';
import { talk, type Stage } from '../../k1/talk';
import { abschluss, GABE_NAME } from '../../k3/rekord';
import { antworten, CROW_HUB, CROW_TV, danach, GUN_HUB, passwortAuf, RM_HUB, RM_TV, schluss, SEAT2, spielen, treffen, tuchSzene, vierSzene, VT_HUB, VT_TV, ZO_HUB, zweiSzene } from '../../k3/szenen';
import { dreiSzene, einsSzene, fuenfSzene } from '../../k3/zwischen';
import type { ScriptCtx } from '../../script';
import type { ExitDef, PropDef, Verb } from '../types';
import { abend, box, crowSpot, duoDone, eggProp, enthuellt, fuenfOffen, gesendet, gruftDone, k3Room, kontrastDone, look, metCrow, mikroDone, passwortDone, rect, spielmarken, springDone, verbenDone, vier, vierOffen, vorbei, vtgmInHalle, zwei, turn, type CrowPlace, type Spot } from './common';

const crowAt = (s: GameState): CrowPlace => {
  if (vorbei(s)) return { ...SEAT2, facing: 'ne' };
  if (abend(s)) return CROW_TV;
  if (passwortDone(s)) return { ...SEAT2, facing: 'ne' };
  if (enthuellt(s)) return { x: 236, y: 152, facing: 'nw' };
  return CROW_HUB;
};

function visitor(id: 'r3mi' | 'vtgm' | 'gun' | 'zottl', name: string, stage: (s: GameState) => Stage, when: (s: GameState) => boolean, at: (s: GameState) => CrowPlace): Spot {
  return {
    id,
    kind: id as ActorKind,
    x: 0,
    y: 0,
    facing: 'sw',
    radius: 6,
    when,
    at,
    interact: {
      name,
      reach: 13,
      verbs: () => [
        {
          id: 'talk',
          label: 'Reden',
          primary: true,
          run: async (c) => {
            turn(c, id);
            c.faceActor(id);
            await talk(c, stage(c.state), []);
          },
        },
      ],
    },
  };
}

// ---------------------------------------------------------------- the Zwischenspeicher

const GABE_LABEL: Record<Gabe, string> = {
  tipp: 'Ein guter Tipp auf einem Zettel',
  zeichnung: 'Eine Zeichnung vom großen gelben Schild',
  zwieback: 'Ein Zwieback, einzeln verpackt',
};

async function speicher(c: ScriptCtx): Promise<void> {
  const k = c.state.k3;
  if (k.gabe) {
    await c.say(`Im Zwischenspeicher liegt noch, was du hineingelegt hast: ${GABE_NAME[k.gabe]}. Bis es jemand holt. Du machst die Klappe leise wieder zu.`);
    return;
  }
  if (!c.state.flag('k3.cache')) {
    await c.say(
      N('Ein grüner Blechkasten mit einer Klappe. CACHE steht darauf, und darunter, etwas kleiner: ZWISCHENSPEICHER.'),
      ME('„Was ist das?“'),
      CR('„Der Zwischenspeicher. Man legt etwas hinein, und jemand anders holt es später wieder heraus. Alle Geräte hier haben so etwas. Meiner ist nur zum Anfassen.“'),
      N('H1 und HATZZ gucken sich an.'),
      H1('„So was haben wir auch.“', 'erstaunt'),
      HZ('„Wir nennen es DOSE!“', 'froh'),
      CR('„Und wo steht eure?“'),
      H1('„Das verraten wir nicht. Aber man hat dort eine sehr schöne Aussicht.“', 'froh'),
      N('N3-CR0W nickt, als hätte er genau diese Antwort auch gegeben.'),
      CR('„In meinem lag lange nichts. Es war ja keiner da, der etwas hätte hineinlegen können. Und ich selbst zähle nicht. Das wäre nur Aufräumen.“', 'trocken'),
    );
    c.setFlag('k3.cache');
  }
  const pick = await c.choose([...GABEN.map((g) => ({ id: g, label: GABE_LABEL[g] })), { id: 'spaeter', label: 'Später vielleicht' }], 'Möchtest du etwas hineinlegen? Für den, der als Nächstes kommt.');
  const g = GABEN.find((x) => x === pick);
  if (!g) return;
  k.gabe = g;
  c.persist();
  c.sfx('cap');
  if (g === 'tipp')
    await c.say(
      N('Du schreibst auf einen Zettel: „Wenn du nicht weiterkommst, geh kurz raus und guck in den Himmel. Es ist danach immer noch dasselbe Rätsel, aber du bist ein bisschen anders.“'),
      CR('„Darf ich das für mein Buch abschreiben?“', 'staunen'),
      ME('„Es ist für den Nächsten.“'),
      CR('„Dann warte ich, bis ich der Nächste bin.“', 'freude'),
    );
  else if (g === 'zeichnung')
    await c.say(
      N('Du malst das Dach, die Bank und neunzehn große gelbe Buchstaben. Von hinten. EGAL steht ganz am Anfang.'),
      HZ('„Unser SCHILD! Du hast unser SCHILD gemalt!“', 'froh'),
      CR('„Davon sehe ich von meinem Sofa aus immer nur die Vorderseite.“', 'staunen'),
      H1('„Von hinten ist es freundlicher.“', 'froh'),
    );
  else
    await c.say(
      N('Du wickelst einen Zwieback in Papier und schreibst das Datum darauf.'),
      H1('„Wie lange hält so einer?“'),
      ME('„Länger als wir vermutlich.“'),
      CR('„Dann nenne ich ihn ein Sicherungsmedium.“', 'trocken'),
    );
}

// ---------------------------------------------------------------- the two big things

function duoVerbs({ state: s }: ScriptCtx): Verb[] {
  if (!enthuellt(s)) {
    if (mikroDone(s)) return [{ id: 'use', label: 'Die fünf Spielmarken zeigen', primary: true, run: tuchSzene }, say_('Das große Etwas unter dem roten Tuch. Der Teppich davor ist an zwei Stellen durchgetreten, nebeneinander. In deiner Tasche klimpern fünf Spielmarken.')];
    return [
      look(async (c) => {
        await c.say(
          N('Etwas Großes unter einem roten Tuch. Es hat zwei Schultern und keinen Kopf. Der Teppich davor ist an zwei Stellen durchgetreten, nebeneinander.'),
          ...(metCrow(s) ? [ME('„N3-CR0W? Was ist das hier eigentlich?“'), CR(s.flag('k3.vier') ? '„Das hat noch genau eine Marke Zeit.“' : '„Etwas, das Zeit hat.“', 'zu')] : []),
        );
      }),
    ];
  }
  if (!passwortDone(s)) return [{ id: 'use', label: 'Das alte Heft aufschlagen', primary: true, run: passwortAuf }, say_('ZU ZWEIT. Der Bildschirm wartet auf ein Passwort. Die Marken sind schon drin, er brummt vor Ungeduld.')];
  if (!duoDone(s) || !abend(s)) return [{ id: 'use', label: 'Zu zweit spielen', primary: true, run: spielen }, say_('Zwei Knüppel, zweimal drei Knöpfe, ein Bildschirm. Auf dem rechten Knüppel ist der Lack schon ab.')];
  return [say_(vorbei(s) ? 'NOCH EINE RUNDE? JA / JA. Auf dem linken Knüppel sind jetzt auch Spuren.' : 'Auf dem Bildschirm steht: NOCH EINE RUNDE? Aber erst mal blinkt da hinten etwas.', true)];
}
const say_ = (text: string, primary = false): Verb => look(async (c) => c.say(text), primary);

const props: PropDef[] = [
  {
    id: 'zuzweit',
    box: box(DUO_BOX),
    texture: (s) => (!enthuellt(s) ? ARK.cloth : passwortDone(s) ? ARK.duoOn : ARK.duoOff),
    interact: {
      name: '',
      points: [
        { x: 197, y: 156 },
        { x: 215, y: 156 },
        { x: 176, y: 130 },
      ],
      hotspot: { x: 206, y: 130, z: 60 },
      reach: 15,
      verbs: duoVerbs,
    },
  },
  {
    id: 'fernseher',
    box: box(TV_BOX),
    texture: (s) => (gesendet(s) ? ARK.tv3 : s.flag('k3.danach') ? ARK.tv1 : ARK.tv0),
    interact: {
      name: 'Alter Fernseher',
      points: [{ x: 284, y: 38 }, { x: 270, y: 38 }, { x: 250, y: 18 }],
      hotspot: { x: 284, y: 15, z: 58 },
      reach: 14,
      verbs: ({ state: s }) => {
        if (s.flag('k3.danach') && !vorbei(s))
          return [
            { id: 'use', label: 'Genau hinsehen', primary: true, run: gesendet(s) ? schluss : antworten },
            say_(gesendet(s) ? 'Der alte Fernseher. Auf dem Bildschirm steht etwas, das eben noch nicht da war.' : 'Der alte Fernseher. Er rauscht nicht mehr. Stattdessen blinkt er, immer im selben Takt, und der Stecker liegt daneben auf dem Boden.'),
          ];
        if (vorbei(s))
          return [
            say_('SPIELER 3 …  Mehr steht da noch nicht. Aber die drei Punkte sind noch da, und jemand hat einen Stuhl davorgestellt.', true),
            { id: 'ende', label: 'Den Abend noch einmal ausklingen lassen', run: abschluss },
          ];
        return [say_('Der Fernseher rauscht. Der Stecker liegt daneben, ordentlich aufgewickelt. Auf dem Drehknopf stehen die Kanäle 1 bis 12.', true)];
      },
    },
  },
  {
    id: 'sessel',
    box: box(CHAIR_BOX),
    texture: () => ARK.chair,
    interact: {
      name: 'Lesesessel',
      points: [{ x: 252, y: 116 }, { x: 276, y: 128 }],
      hotspot: { x: 276, y: 105, z: 34 },
      reach: 13,
      verbs: () => [look(async (c) => c.say(N('Ein grüner Sessel, genau auf eine Person eingesessen. Auf der Armlehne ist ein runder Abdruck von einer Tasse. Er hat dieselbe Größe wie der Teefleck in einem gewissen Heft.')))],
    },
  },
  {
    id: 'buecher',
    box: box(BOOKS_BOX),
    texture: () => ARK.books,
    interact: {
      name: 'Bücherstapel',
      points: [{ x: 303, y: 120 }, { x: 320, y: 104 }],
      hotspot: { x: 303, y: 103, z: 28 },
      reach: 13,
      verbs: () => [
        look(async (c) =>
          c.say(
            N('Die Bücher und die Spiele liegen im selben Stapel. „Gleichmut für jeden Tag“, „Panzerknacken 3“, „Von der Kürze des Lebens“, „Die schönsten Schummelcodes“, „Über die Ruhe“, „Noch mehr Schummelcodes“.'),
            H1('„Das ist nicht alphabetisch.“', 'skeptisch'),
            CR('„Das ist nach Stimmung sortiert. Von unten nach oben wird es zuversichtlicher.“', 'trocken'),
          ),
        ),
      ],
    },
  },
  { id: 'lampe', box: box(LAMP_BOX), texture: () => ARK.lamp, tall: true },
  {
    id: 'regal',
    box: box(ASHELF_BOX),
    texture: () => ARK.shelf,
    interact: {
      name: 'Regal mit Spielen',
      points: [{ x: 74, y: 208 }, { x: 52, y: 208 }, { x: 96, y: 208 }, { x: 128, y: 222 }],
      hotspot: { x: 74, y: 224, z: 44 },
      reach: 13,
      verbs: () => [
        look(async (c) =>
          c.say(
            N('Kassetten, Rücken an Rücken, alle handbeschriftet. „Wels“, „Wels 2“, „Wels gegen Hecht“, „Traktor bei Nacht“, „Das Formular“, „Das Formular kehrt zurück“, „Nicht spielen“, „Doch spielen“.'),
            HZ('„Was ist denn ‚NICHT SPIELEN‘?“', 'froh'),
            CR('„Das heißt so. Es ist ein sehr ehrliches Spiel. Man gewinnt, indem man es im Regal lässt.“', 'trocken'),
            H1('„Und wie steht es?“'),
            CR('„Ich führe.“', 'freude'),
          ),
        ),
      ],
    },
  },
  {
    id: 'werkbank',
    box: box(ABENCH_BOX),
    texture: () => ARK.bench,
    interact: {
      name: 'Werkbank',
      points: [{ x: 176, y: 204 }, { x: 160, y: 204 }, { x: 216, y: 222 }],
      hotspot: { x: 176, y: 223, z: 32 },
      reach: 13,
      verbs: () => [look(async (c) => c.say(N('Ein offenes Spielmodul, ein Lötkolben und ein Wattestäbchen. Auf einem Zettel steht: „1. Pusten. 2. Noch mal pusten. 3. Nachdenken. 4. Pusten.“'), H1('„Das ist die ganze Reparaturanleitung?“', 'erstaunt'), CR('„In neun von zehn Fällen hört man bei zwei auf.“', 'trocken')))],
    },
  },
  {
    id: 'cache',
    box: box(CACHE_BOX),
    texture: () => ARK.cache,
    interact: { name: 'Zwischenspeicher', points: [{ x: 308, y: 48 }, { x: 326, y: 66 }], hotspot: { x: 326, y: 48, z: 26 }, reach: 13, enabled: metCrow, verbs: ({ state: s }) => [{ id: 'use', label: s.k3.gabe ? 'Hineinsehen' : 'Klappe öffnen', primary: true, run: speicher }, say_(`Ein grüner Blechkasten mit einer Klappe. CACHE steht darauf, und darunter, etwas kleiner: ZWISCHENSPEICHER.${s.k3.gabe ? ' Seit heute ist er nicht mehr leer.' : ''}`)] },
  },
  eggProp('archiv', AEGG_BOX, ARK.egg, [{ x: 112, y: 208 }, { x: 128, y: 222 }], { x: AR.egg.x, y: AR.egg.y, z: 48 }),
  {
    id: 'tafel',
    box: { x0: 0, y0: AR.board.y0, z0: AR.board.z0, x1: 1, y1: AR.board.y1, z1: AR.board.z1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Tafel mit zwei Listen',
      points: [{ x: 18, y: 124 }, { x: 18, y: 108 }, { x: 18, y: 140 }],
      hotspot: { x: 0, y: 124, z: 82 },
      reach: 14,
      verbs: ({ state: s }) => [
        look(async (c) => {
          c.sfx('paper', { volume: 0.4 });
          await c.hold(
            c.app.openReader(
              'TAFEL',
              [
                'WAS ICH ÄNDERN KANN',
                '– Blumen gießen',
                '– Staub',
                ...(s.flag('k3.danach') ? ['– Wer dabei neben mir sitzt'] : []),
                ...(gesendet(s) ? ['– Einen dritten Knüppel bauen'] : []),
                ...(vorbei(s) ? ['– Sessel anschieben'] : []),
                '',
                'WAS ICH NICHT ÄNDERN KANN',
                '– Das Wetter',
                '– Den Stromausfall',
                '– Dass etwas zu Ende geht',
                '– GUN1-BANDE',
                '– Die Vergangenheit',
                '– Dass Krähen keine Raben sind',
                '– HATZZ',
              ],
              true,
            ),
          );
        }),
      ],
    },
  },
  {
    id: 'fenster',
    box: { x0: AR.window.x0, y0: 0, z0: AR.window.z0 + 8, x1: AR.window.x0 + 12, y1: 1, z1: AR.window.z1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Fenster',
      points: [{ x: 244, y: 14 }, { x: 236, y: 20 }],
      hotspot: { x: 256, y: 0, z: 92 },
      reach: 14,
      verbs: ({ state: s }) => [say_(abend(s) ? 'Draußen ist es dunkel. Ganz weit oben am Hang leuchten neunzehn gelbe Buchstaben. Von hier liest man sie richtig herum.' : 'Durch das Fenster sieht man den Hang, die Tannen und oben das Dach mit dem großen Schild. Da habt ihr heute früh gestanden und hierher geguckt.', true)],
    },
  },
  ...(['a3', 'a4', 'a5'] as const).map(
    (k): PropDef => ({
      id: `rollo.${k}`,
      box: box(blindBox(k)),
      texture: (s) => ((k === 'a5' ? fuenfOffen(s) : vierOffen(s)) ? null : { a3: ARK.blind3, a4: ARK.blind4, a5: ARK.blind5 }[k]),
      interact: {
        name: { a3: 'Raum 3', a4: 'Raum 4', a5: 'Raum 5' }[k],
        points: [{ a3: { x: 193, y: 16 }, a4: { x: 16, y: 63 }, a5: { x: 16, y: 185 } }[k]],
        hotspot: { a3: { x: 193, y: 0, z: 46 }, a4: { x: 0, y: 63, z: 46 }, a5: { x: 0, y: 185, z: 46 } }[k],
        reach: 14,
        enabled: (s) => !(k === 'a5' ? fuenfOffen(s) : vierOffen(s)),
        verbs: () => [say_('Ein Rollo ist heruntergelassen, und jemand hat ein Vorhängeschloss daraufgemalt. H1 hat es trotzdem gegrüßt. Für diesen Raum reicht der Strom noch nicht.', true)],
      },
    }),
  ),
  { id: 'postA', box: box(AR_GATE.postA as never), texture: () => ARK.postA, tall: true },
  { id: 'postB', box: box(AR_GATE.postB as never), texture: () => ARK.postB, tall: true },
  { id: 'sturz', box: box(AR_GATE.lintel as never), texture: () => ARK.lintel, tall: true },
];
/** The cabinet is only called by its name once the cloth is off. */
Object.defineProperty(props[0].interact!, 'name', { get: () => duoName, enumerable: true });
let duoName = 'Etwas unter einem Tuch';

const arch = (id: string, a: { x0?: number; x1?: number; y0?: number; y1?: number }, to: ExitDef['to'], active: (s: GameState) => boolean): ExitDef =>
  a.x0 !== undefined
    ? { id, rect: { x0: a.x0 + 6, y0: 0, x1: a.x1! - 6, y1: 8 }, approach: { x: (a.x0 + a.x1!) / 2, y: 4 }, to, arrival: 'fromArchiv', active }
    : { id, rect: { x0: 0, y0: a.y0! + 6, x1: 8, y1: a.y1! - 6 }, approach: { x: 4, y: (a.y0! + a.y1!) / 2 }, to, arrival: 'fromArchiv', active };

export const archiv = k3Room({
  id: 'archiv',
  title: 'Archivhalle',
  L: AR.L,
  W: AR.W,
  bg: ARK.bg,
  bgs: { abend: ARK.bgNight },
  lighting: AR_LIGHTING,
  lightingKey: (s) => (abend(s) ? 'abend' : 'tag'),
  jobs: archivJobs,
  props,
  solids: (s) => [
    rect(DUO_BOX),
    rect(TV_BOX),
    rect(CHAIR_BOX),
    rect(BOOKS_BOX),
    rect(ASHELF_BOX),
    rect(ABENCH_BOX),
    rect(CACHE_BOX),
    { x0: AR.lamp.x - 4, y0: AR.lamp.y - 4, x1: AR.lamp.x + 4, y1: AR.lamp.y + 4 },
    rect(AR_GATE.postA as never),
    rect(AR_GATE.postB as never),
    ...(vierOffen(s) ? [] : [{ x0: AR.a3.x0, y0: 0, x1: AR.a3.x1, y1: 3 }, { x0: 0, y0: AR.a4.y0, x1: 3, y1: AR.a4.y1 }]),
    ...(fuenfOffen(s) ? [] : [{ x0: 0, y0: AR.a5.y0, x1: 3, y1: AR.a5.y1 }]),
  ],
  arrivals: AR.arrivals,
  exits: [
    arch('tasche', AR.a1, 'tasche', metCrow),
    arch('gruft', AR.a2, 'gruft', metCrow),
    arch('spielhalle', AR.a3, 'spielhalle', vierOffen),
    arch('kulisse', AR.a4, 'kulisse', vierOffen),
    arch('mikro', AR.a5, 'mikro', fuenfOffen),
    { id: 'fluegelc', rect: { x0: AR.L - 9, y0: 152, x1: AR.L, y1: 176 }, approach: { x: AR.L - 5, y: 164 }, to: 'fluegelc', arrival: 'fromArchiv' },
  ],
  doors: [
    { exit: 'tasche', name: 'Raum 1 · Hosentasche', box: [AR.a1.x0, -1, 0, AR.a1.x1, 1, AR.archH], hotspot: { x: 53, y: 0, z: 46 }, look: 'HOSENTASCHE. Hinter dem Bogen ist alles grün, sogar der Schatten.', label: 'Hineingehen' },
    { exit: 'gruft', name: 'Raum 2 · Gruft', box: [AR.a2.x0, -1, 0, AR.a2.x1, 1, AR.archH], hotspot: { x: 123, y: 0, z: 46 }, look: 'GRUFT. Du sagst es nicht laut. Irgendwo hinter dem Bogen klingt es ein bisschen enttäuscht.', label: 'Hineingehen' },
    { exit: 'spielhalle', name: 'Raum 3 · Spielhalle', box: [AR.a3.x0, -1, 0, AR.a3.x1, 1, AR.archH], hotspot: { x: 193, y: 0, z: 46 }, look: 'SPIELHALLE. Das Neonlicht summt eine sehr kurze Melodie, immer wieder von vorn.', label: 'Hineingehen', enabled: vierOffen },
    { exit: 'kulisse', name: 'Raum 4 · Kulisse', box: [-1, AR.a4.y0, 0, 1, AR.a4.y1, AR.archH], hotspot: { x: 0, y: 63, z: 46 }, look: 'KULISSE. Es riecht nach Leim, Sägespänen und Fernweh.', label: 'Hineingehen', enabled: vierOffen },
    { exit: 'mikro', name: 'Raum 5 · Mikro', box: [-1, AR.a5.y0, 0, 1, AR.a5.y1, AR.archH], hotspot: { x: 0, y: 185, z: 46 }, look: 'MIKRO. SCHNELL! NEIN! DOCH! Es kommt durch den Bogen, bevor man hineingegangen ist.', label: 'Hineingehen', enabled: fuenfOffen },
    { exit: 'fluegelc', name: 'Flur', box: [AR.L - 2, AR.gate.y0, 0, AR.L + 1, AR.gate.y1, AR.gate.h], hotspot: { x: AR.L - 2, y: 164, z: 50 }, look: 'Der Flur mit den weißen Tüchern. Die Tür bleibt offen.', label: 'In den Flur' },
  ],
  ambience: () => 'humLit',
  status: (s) => (vorbei(s) ? 'ARCHIV · NOCH EINE RUNDE' : abend(s) ? 'ARCHIV · KANAL 0' : duoDone(s) || passwortDone(s) ? 'ARCHIV · ZU ZWEIT' : metCrow(s) ? `ARCHIV · ${spielmarken(s)}` : 'ARCHIV'),
  cast: [
    crowSpot(crowAt),
    visitor('r3mi', 'R-3MI', remiStage3, vierOffen, (s) => (abend(s) ? RM_TV : RM_HUB)),
    visitor('vtgm', 'V-TGM', vtgmStage3, vtgmInHalle, (s) => (abend(s) ? VT_TV : VT_HUB)),
    visitor('gun', 'GUN1-BANDE', gunStage3, (s) => s.flag('k3.danach'), (s) => (vorbei(s) ? { x: 180, y: 166, facing: 'ne' } : GUN_HUB)),
    visitor('zottl', 'Z0TTL-77', zottlStage3, (s) => s.flag('k3.danach'), () => ZO_HUB),
  ],
  setup: (c) => {
    const name = (): void => {
      duoName = enthuellt(c.state) ? 'ZU ZWEIT' : 'Etwas unter einem Tuch';
    };
    name();
    return { refresh: name };
  },
  onEnter: async (c) => {
    const s = c.state;
    c.app.audio.music(abend(s) && !vorbei(s) ? 'none' : 'archiv');
    if (!metCrow(s)) return treffen(c);
    // Coming back from a game: a stop in the hall after every one of the five.
    if (kontrastDone(s) !== gruftDone(s) && !s.flag('k3.eins')) return einsSzene(c);
    if (zwei(s) && !vierOffen(s)) return zweiSzene(c);
    if (vierOffen(s) && springDone(s) !== verbenDone(s) && !s.flag('k3.drei')) return dreiSzene(c);
    if (vier(s) && !fuenfOffen(s)) return vierSzene(c);
    if (mikroDone(s) && !enthuellt(s) && !s.flag('k3.fuenf')) return fuenfSzene(c);
    if (duoDone(s) && !s.flag('k3.danach')) return abend(s) ? danach(c) : spielen(c);
    if (gesendet(s) && !vorbei(s)) return schluss(c);
  },
});
