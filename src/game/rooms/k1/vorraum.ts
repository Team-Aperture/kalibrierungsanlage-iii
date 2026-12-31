/**
 * KAPITEL 1 · PLACE 1b – VORRAUM. The light behind Schleuse 0-2: the chapter title
 * on the wall, a marking robot halfway up a crate and a smile that is still wet.
 */

import { VR } from '../../../content/rooms/k1.layout';
import { N } from '../../../content/k1/lines';
import { GUN_TOPICS, GUN_VORRAUM, ZOTTL_VORRAUM, ZOTTL_VORRAUM_TOPICS } from '../../../content/k1/talks';
import { talk } from '../../k1/talk';
import { GATE, jobs, LIGHTING, VRK } from '../../../art/rooms/k1/vorraum';
import type { GameState } from '../../../state/gameState';
import type { ScriptCtx } from '../../script';
import type { ExitDef, PropDef } from '../types';
import { box, k1, k1Room, look, met, offered, rect, say } from './common';

const smileDry = (s: GameState) => met(s) || s.flag('k1.vorraum.left');

const exits: ExitDef[] = [
  { id: 'catwalk', rect: { x0: 0, y0: VR.door.y0 + 2, x1: 8, y1: VR.door.y1 - 2 }, approach: { x: 5.5, y: 52 }, to: 'schleuse', arrival: 'fromVorraum' },
  {
    id: 'hall',
    rect: { x0: VR.L - 8, y0: VR.gate.y0 + 4, x1: VR.L, y1: VR.gate.y1 - 4 },
    approach: { x: VR.L - 5.5, y: 54 },
    to: 'musterhalle',
    arrival: 'fromVorraum',
    before: (c) => c.setFlag('k1.vorraum.left'),
  },
];

async function talkZottl(c: ScriptCtx): Promise<void> {
  if (!c.state.flag('k1.zottl.cap')) {
    c.state.setFlag('k1.zottl.cap');
    await c.act('zottl', 'cap');
    c.sfx('tink', { volume: 0.5 });
    await c.say(N('Der Deckel sitzt. Eine halbe Sekunde später: klick.'));
  }
  await talk(c, ZOTTL_VORRAUM, ZOTTL_VORRAUM_TOPICS);
}

async function talkGun(c: ScriptCtx): Promise<void> {
  if (!c.state.flag('k1.gun.hello')) {
    c.state.setFlag('k1.gun.hello');
    await c.act('gun', 'glance');
  }
  await talk(c, GUN_VORRAUM, GUN_TOPICS);
}

const props: PropDef[] = [
  {
    id: 'crates',
    box: box([112, 6, 0, 136, 28, 32]),
    texture: () => VRK.crates,
    interact: {
      name: 'Kisten',
      points: [{ x: 124, y: 38 }],
      hotspot: { x: 124, y: 17, z: 34 },
      verbs: () => [say('Zwei Transportkisten, aufeinandergestapelt. Auf der oberen sind Radspuren. Kleine Radspuren, die bis ganz nach oben führen.')],
    },
  },
  {
    id: 'cube',
    box: box(VR.cube),
    texture: (s) => VRK.cube(!smileDry(s)),
    interact: {
      name: 'Werkswürfel',
      points: [{ x: 148, y: 34 }],
      hotspot: { x: 148, y: 16, z: 20 },
      verbs: () => [
        look(async (c) => {
          c.state.setFlag('k1.graffiti.1');
          await c.say(
            smileDry(c.state)
              ? 'Der Werkswürfel mit dem Lächeln. Inzwischen trocken. Drei kleine Striche oben rechts, wie eine widerspenstige Haarsträhne.'
              : 'Ein Werkswürfel aus gerolltem Blech. Auf der Seite ein frisch gemaltes, schiefes Lächeln. Noch feucht. Oben rechts drei kleine geschwungene Striche.',
          );
        }),
      ],
    },
  },
  {
    id: 'corner',
    box: box([14, 76, 0, 24, 86, 19]),
    texture: () => VRK.corner,
    interact: {
      name: 'Hocker',
      points: [{ x: 30, y: 82 }],
      hotspot: { x: 19, y: 80, z: 22 },
      verbs: () => [say('Ein Hocker, darauf eine Thermoskanne. Sie ist noch warm. Jemand hat hier gewartet. Lange, nach dem Kaffeerand.')],
    },
  },
  {
    id: 'list',
    box: box(VR.list),
    texture: null,
    embedded: true,
    interact: {
      name: 'Klemmbrett',
      points: [{ x: 10, y: 80 }],
      hotspot: { x: 1, y: 80, z: 42 },
      verbs: () => [
        {
          id: 'use',
          label: 'Lesen',
          primary: true,
          run: async (c) =>
            c.app.openReader(
              'WARTELISTE · PRÜFSTAND A',
              [
                '~Besuchereingang. Bitte in Reihenfolge eintragen.',
                '',
                '1. R-3MI ............ wartet',
                '2. V-TGM ............ wartet',
                '3. ▒▒▒▒▒▒ ........... (frei gehalten)',
                '',
                '~Darunter, in anderer Handschrift:',
                'Nicht drängeln. Die Tür geht nur von innen auf.',
                '~Und noch kleiner:',
                'Jetzt nicht mehr.',
              ],
              true,
            ),
        },
        look(async (c) => c.say('Ein Klemmbrett mit der Warteliste für Prüfstand A. Zwei Namen stehen darauf, und eine Zeile ist frei gehalten.'), false),
      ],
    },
  },
  {
    id: 'skylight',
    box: box([VR.skylight.x0, -2, VR.skylight.z0, VR.skylight.x1, 0, VR.skylight.z1]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Oberlicht',
      points: [{ x: 80, y: 30 }],
      hotspot: { x: 80, y: 0, z: 66 },
      // It is night outside (Kapitel 1 follows Kapitel 0 at once): the bright pane is a lamp, not the day.
      verbs: () => [say('Ein Oberlicht. Draußen ist Nacht; das Licht kommt von einer Lampe davor. Es fällt schräg herein und legt ein helles Rechteck auf den Boden. Wer hier durchgeht, geht durchs Licht.')],
    },
  },
  // The gate frame stands in front of whoever walks through it: `tall` shows the player's outline there.
  { id: 'postA', box: box(GATE.postA), texture: () => VRK.postA, tall: true },
  { id: 'postB', box: box(GATE.postB), texture: () => VRK.postB, tall: true },
  { id: 'lintel', box: box(GATE.lintel), texture: () => VRK.lintel, tall: true },
];

export const vorraum = k1Room({
  id: 'vorraum',
  title: 'Vorraum',
  L: VR.L,
  W: VR.W,
  bg: VRK.bg,
  lighting: LIGHTING,
  jobs,
  props,
  solids: () => [rect([112, 6, 0, 136, 28, 22]), rect(VR.cube), rect(VR.stool), rect(GATE.postA), rect(GATE.postB)],
  arrivals: VR.arrivals,
  exits,
  doors: [
    { exit: 'catwalk', name: 'Schleuse 0-2', box: [-2, VR.door.y0, 0, 0, VR.door.y1, VR.door.h], hotspot: { x: 0, y: 52, z: 50 }, look: (s) => (k1(s).reply === 'tuer' ? 'Die Schleuse zum Beobachtungsgang. Ein Gummikeil hält sie offen.' : 'Die Schleuse zum Beobachtungsgang. Sie steht offen.') },
    { exit: 'hall', name: 'Tor zur Halle', box: [VR.L - 4, VR.gate.y0, 0, VR.L, VR.gate.y1, VR.gate.h], hotspot: { x: VR.L, y: 54, z: 60 }, look: 'Ein breites Tor. Dahinter: Weite, Hall, ein entferntes Summen.' },
  ],
  zones: [
    {
      id: 'title',
      rect: { x0: VR.band.x0, y0: 0, x1: VR.band.x1, y1: VR.W },
      active: (s) => !s.flag('k1.title'),
      enter: async (c) => {
        c.setFlag('k1.title');
        c.app.ui.chapterTitle('KAPITEL 1', 'NACH DIR');
      },
    },
  ],
  status: (s) => `SEKTOR 1 · VORRAUM PRÜFSTAND A · ${met(s) ? 'BESUCHER: EINGELASSEN' : 'BESUCHER: 1'}`,
  ambience: () => 'hum',
  cast: [
    {
      id: 'zottl',
      kind: 'zottl',
      x: VR.zottl.x,
      y: 25,
      z: 22,
      facing: 'sw',
      solid: false,
      when: (s) => !met(s),
      interact: { name: 'Z0TTL-77', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: talkZottl }] },
    },
    {
      id: 'gun',
      kind: 'gun',
      x: VR.gun.x,
      y: VR.gun.y + 12,
      facing: 'se',
      when: (s) => !met(s),
      interact: { name: 'GUN1-BANDE', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: talkGun }] },
    },
  ],
  onEnter: async (c, arrival) => {
    if (arrival === 'fromCatwalk' && !c.state.flag('k1.vorraum.seen')) {
      c.setFlag('k1.vorraum.seen');
      await c.wait(500);
      await c.say(N('Warmes Licht. Es riecht nach frischer Farbe.'));
    }
    if (offered(c.state) && arrival === 'fromHall' && !c.state.flag('k1.vorraum.back')) {
      c.setFlag('k1.vorraum.back');
      // The stool and its thermos are one fixed picture, and the look at them says so: nothing has been taken away.
      await c.say(N('Der Hocker steht noch da. Die Thermoskanne auch. Es wartet nur niemand mehr.'));
    }
  },
});
