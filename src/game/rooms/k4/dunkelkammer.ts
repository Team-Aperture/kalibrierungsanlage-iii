/**
 * KAPITEL 4 · PLACE 7 – DUNKELKAMMER. Nothing but red. Here the photo of the evening appears,
 * and here all six photos are hung on one line. Rätsel 7, and the end of the circle, as far as
 * it has one.
 */

import { DREGAL_BOX, DTISCH_BOX, DU_LIGHTING, DUK, dunkelJobs, HOCKER_BOX, LEINE_BOX, VERGR_BOX } from '../../../art/rooms/k4/dunkelkammer';
import { HZ, H1, N, PR, RM } from '../../../content/k1/lines';
import { DU } from '../../../content/rooms/k4.layout';
import { dunkel, leine, ringSchluss } from '../../k4/szenen';
import type { GameState } from '../../../state/gameState';
import type { PropDef, Verb } from '../types';
import { besetzung, box, dahinter, k1Room, leineDone, look, mitSpiegel, rect, ringDone } from './common';

const haengen = (s: GameState): Verb[] =>
  leineDone(s) ? [] : [{ id: 'use', label: 'Die Fotos aufhängen', primary: true, run: async (c) => (c.state.flag('k4.dunkel') ? leine(c) : dunkel(c)) }];

const props: PropDef[] = [
  {
    id: 'tisch',
    box: box(DTISCH_BOX),
    texture: () => DUK.tisch,
    interact: {
      name: 'Drei Schalen',
      points: [{ x: 100, y: 44 }, { x: 70, y: 44 }],
      hotspot: { x: 100, y: 15, z: 24 },
      reach: 17,
      verbs: () => [look(async (c) => c.say('Drei Schalen: ENTWICKLER, STOPP, FIXIERER. In der ersten wird aus nichts ein Bild. In der zweiten hört es auf, mehr zu werden. In der dritten bleibt es.', 'An der Tischkante steht: „Nicht umrühren. Es kommt von allein.“'))],
    },
  },
  {
    id: 'leine',
    box: box(LEINE_BOX),
    texture: (s) => DUK.leine(leineDone(s)),
    interact: {
      name: 'Wäscheleine',
      points: [{ x: 122, y: 48 }, { x: 84, y: 48 }],
      hotspot: { x: 122, y: DU.leine.y, z: 78 },
      reach: 15,
      verbs: ({ state }) => {
        const h = haengen(state);
        return [
          ...h,
          look(
            async (c) =>
              c.say(
                ...(leineDone(c.state)
                  ? // Only ever read after the knot: the board ends with it, and the scene about it follows at once.
                    ['Sieben Fotos an einer Leine. Auf jedem ist irgendwo das davor zu sehen, ganz klein.', 'Das erste und das letzte sind dasselbe. Seit dem Knoten hat die Leine keinen Anfang und kein Ende mehr, auch wenn sie von hier aus ganz gerade aussieht.']
                  : ['Eine Wäscheleine mit sieben Klammern. Sie warten.']),
              ),
            !h.length,
          ),
        ];
      },
    },
  },
  {
    id: 'vergr',
    box: box(VERGR_BOX),
    texture: () => DUK.vergr,
    interact: {
      name: 'Vergrößerer',
      points: [{ x: 172, y: 48 }, { x: 156, y: 48 }],
      hotspot: { x: 174, y: 15, z: 40 },
      reach: 17,
      verbs: ({ state }) => {
        const h = haengen(state);
        return [...h, look(async (c) => c.say('Ein Vergrößerungsapparat. Man legt ein kleines Bild hinein, und unten kommt ein großes heraus. Auf dem Knopf steht GRÖSSER. Einen Knopf für KLEINER gibt es nicht.'), !h.length)];
      },
    },
  },
  {
    id: 'regal',
    box: box(DREGAL_BOX),
    texture: () => DUK.regal,
    interact: {
      name: 'Regal mit Flaschen',
      points: [{ x: 28, y: 60 }, { x: 28, y: 36 }],
      hotspot: { x: 14, y: 40, z: 40 },
      reach: 14,
      verbs: () => [look(async (c) => c.say('Flaschen mit Etiketten, die man bei rotem Licht nicht lesen kann. Jemand hat das gemerkt und die Etiketten auch noch auf Klebeband geschrieben. In Rot.', 'Ganz unten steht eine Thermoskanne. Auf ihr steht KAFFEE, und zwar dreimal.'))],
    },
  },
  {
    id: 'uhr',
    box: { x0: -1, y0: DU.uhr.y - 10, z0: DU.uhr.z - 10, x1: 1, y1: DU.uhr.y + 10, z1: DU.uhr.z + 10 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Uhr',
      points: [{ x: 28, y: 52 }],
      hotspot: { x: 0, y: DU.uhr.y, z: DU.uhr.z },
      reach: 14,
      verbs: (c) => [look(async (x) => x.say('Eine Uhr, die nur einen Sekundenzeiger hat. Sie geht vollkommen richtig. Man weiß nur nicht, wann.')), ...dahinter(c, 'uhr')],
      ...mitSpiegel('uhr'),
    },
  },
  {
    id: 'schalter',
    box: { x0: 8, y0: -1, z0: 74, x1: 44, y1: 1, z1: 100 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Lichtschalter',
      points: [{ x: 32, y: 14 }, { x: 40, y: 22 }],
      hotspot: { x: 24, y: 0, z: 80 },
      reach: 15,
      verbs: () => [
        {
          id: 'use',
          label: 'Ganz kurz drücken',
          primary: true,
          run: async (c) => {
            c.sfx('switch');
            c.scene.overrideLight = 'negativ';
            c.scene.zeigt('LICHT!', 2.6);
            await c.wait(c.settings.reducedMotion ? 900 : 1300);
            c.scene.overrideLight = null;
            c.sfx('switch', { rate: 0.8 });
            await c.say(
              N('Für einen Moment ist alles andersherum: Was dunkel war, ist hell, und was hell war, ist dunkel. Dann ist es wieder rot.'),
              ...(!c.state.flag('k4.licht')
                ? [
                    ...(c.actor('r3mi') ? [RM('„Da stand doch NICHT DAS ROTE!“', 'nervous')] : []),
                    // After the ring nobody is in here any more: then nobody answers, either.
                    ...(c.actor('pruefer') ? [PR('„Jetzt haben wir einander kurz als Negativ gesehen. Das kommt nicht oft vor.“', 'OHA...')] : []),
                    ...(c.actor('hatzz') ? [HZ('„H1! Du warst WEISS!“', 'froh'), H1('„Und du warst leise. Einen ganzen Moment lang.“', 'erstaunt')] : []),
                  ]
                : []),
            );
            c.setFlag('k4.licht');
          },
        },
        look(async (c) => c.say('LICHT AUS! NICHT DAS ROTE. Darunter ist ein Schalter, auf den man natürlich nicht drücken soll.'), false),
      ],
    },
  },
  {
    id: 'hocker',
    box: box(HOCKER_BOX),
    texture: () => DUK.hocker,
    interact: {
      name: 'Hocker',
      points: [{ x: 150, y: 136 }, { x: 134, y: 120 }],
      hotspot: { x: 150, y: 120, z: 18 },
      reach: 12,
      verbs: () => [look(async (c) => c.say('Ein Hocker zum Warten. In der Sitzfläche ist eine Kuhle. Warten kann man offenbar lernen.'))],
    },
  },
];

export const dunkelkammer = k1Room({
  id: 'dunkelkammer',
  title: 'Dunkelkammer',
  L: DU.L,
  W: DU.W,
  bg: DUK.bg,
  lighting: DU_LIGHTING,
  jobs: dunkelJobs,
  props,
  solids: () => [rect(DTISCH_BOX), rect(VERGR_BOX), rect(DREGAL_BOX), rect(HOCKER_BOX)],
  arrivals: DU.arrivals,
  exits: [{ id: 'rueckgang', rect: { x0: 0, y0: DU.door.y0 + 3, x1: 8, y1: DU.door.y1 - 3 }, approach: { x: 5, y: 101 }, to: 'rueckgang', arrival: 'fromDunkel' }],
  doors: [{ exit: 'rueckgang', name: 'Zurück in den Rückgang', box: [-1, DU.door.y0, 0, 1, DU.door.y1, DU.door.h], hotspot: { x: 0, y: 101, z: 40 }, look: 'Ein dicker schwarzer Vorhang. Dahinter haben die Dinge wieder mehr als eine Farbe.' }],
  ambience: () => 'none',
  status: (s) => (ringDone(s) ? 'ENTWICKELT' : 'BITTE KEIN LICHT'),
  cast: besetzung('dunkelkammer', ['pruefer', 'r3mi', 'h1', 'hatzz'], { pruefer: (c) => haengen(c.state) }),
  onEnter: async (c) => {
    c.app.audio.music(ringDone(c.state) ? 'ring' : 'dunkel');
    const s = c.state;
    if (!s.flag('k4.dunkel')) return dunkel(c);
    if (leineDone(s) && !ringDone(s)) return ringSchluss(c);
  },
});
