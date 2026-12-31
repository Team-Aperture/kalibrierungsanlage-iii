/**
 * KAPITEL 1 · PLACE 4 – RÜCKSTEG. A narrow walkway behind the rack: from here the
 * welded rear guide is plain to see (the second piece of evidence), and a one-way
 * latch opens a shortcut into the hall.
 */

import { RS } from '../../../content/rooms/k1.layout';
import { N, ZO } from '../../../content/k1/lines';
import { CHALK_POS, CROSS_BOX, LATCH_BOX, RS_CRATES, RS_GATE, RS_HATCH_BOX, RS_LIGHTING, RSK, rueckstegJobs } from '../../../art/rooms/k1/magazin';
import type { GameState } from '../../../state/gameState';
import type { ScriptCtx } from '../../script';
import type { ExitDef, PropDef } from '../types';
import { box, k1Room, look, offered, rect, say, westDone, zottlAt } from './common';

const latched = (s: GameState) => !s.flag('k1.latch');
const chalk = (s: GameState) => s.flag('k1.chalk');

const exits: ExitDef[] = [
  { id: 'mag', rect: { x0: 0, y0: RS.door.y0 + 2, x1: 8, y1: RS.door.y1 - 2 }, approach: { x: 5.5, y: 24 }, to: 'magazin', arrival: 'fromRuecksteg' },
  {
    id: 'hall',
    rect: { x0: RS.L - 8, y0: RS.gate.y0 + 2, x1: RS.L, y1: RS.gate.y1 - 4 },
    approach: { x: RS.L - 5.5, y: 24 },
    to: 'musterhalle',
    arrival: 'fromRuecksteg',
    active: (s) => !latched(s),
  },
];

/** While the player is still on the way to draw the cross, it is saved already but not yet on the weld. */
const anim = { drawing: false };

const ZOTTL_SPOT = { x: CHALK_POS.x + 4, y: 20 };
/** Where one stands at the crate with the chalk. */
const CRATE_POINT = { x: 28, y: 30 };

async function markGuide(c: ScriptCtx): Promise<void> {
  const withZottl = !!c.actor('zottl');
  await c.cutscene(async () => {
    if (withZottl) {
      c.faceActor('zottl');
      c.look('zottl', { x: CHALK_POS.x, y: 0 });
      await c.say(
        ZO('„Oh. Hallo. Ich wollte nur sehen, wie das Regal von hinten aussieht.“'),
        ZO('„Von hinten sieht alles ehrlicher aus.“', 'grin'),
        N('Z0TTL-77 zeigt mit dem Stift auf eine der Führungen. Eine dicke Schweißnaht läuft quer darüber.'),
        ZO('„Die da ist zu. Ganz zu. Da passt kein Haken rein.“'),
      );
      const pick = await c.choose([
        { id: 'mark', label: '„Markier sie.“' },
        { id: 'count', label: '„Welches Fach ist das, von vorn gezählt?“' },
      ]);
      if (pick === 'count') await c.say(ZO('„Von hinten ist es das zweite von links. Also von vorn … das fünfte. Dritte Reihe.“'), ZO('„Ich mal trotzdem ein Kreuz. Kreuze kann man nicht verzählen.“'));
      await c.act('zottl', 'draw');
      c.sfx('paper', { volume: 0.4 });
      c.setFlag('k1.chalk');
      c.refresh();
      await c.act('zottl', 'cap');
      c.sfx('cap', { volume: 0.5 });
      await c.say(N('Ein schiefes Kreidekreuz auf der Naht.'), ZO('„Kreide. Geht wieder ab. Meistens.“'), ZO('„Ich roll mal vor ins Magazin. Die zwei Köpfe sollen das sehen.“'));
      if (!westDone(c.state)) {
        await c.move('zottl', 10, 24, 'nw');
        c.removeActor('zottl');
      }
      return;
    }
    // Nobody is here to mark the weld, so the player does it, with the chalk from the crate by the door.
    // Later texts speak of the cross, and of who drew it: 'k1.chalk.self' is set only on this way.
    // The mark is saved at once (a reload in the middle of the scene must not lose it); the cross itself only
    // appears on the weld when it is drawn.
    anim.drawing = true;
    c.state.setFlag('k1.chalk.self');
    c.setFlag('k1.chalk');
    c.refresh();
    await c.say(
      'Eine Führung, von hinten mit einer dicken Naht zugeschweißt. Von vorn sieht man davon nichts.',
      'Von hier ist es das zweite Fach von links, dritte Reihe. Von vorn gezählt: Fach 5. Dort kann kein Haken sitzen.',
      'Auf der Kiste bei der Tür liegt ein Stück Kreide.',
    );
    await c.walkTo(CRATE_POINT.x, CRATE_POINT.y);
    await c.walkTo(CHALK_POS.x, 20);
    c.scene.player.faceTowards(CHALK_POS.x, CHALK_POS.y);
    c.sfx('paper', { volume: 0.4 });
    anim.drawing = false;
    c.refresh();
    await c.say('Du malst ein Kreuz auf die Naht. Es wird schief.');
  });
}

const props: PropDef[] = [
  {
    id: 'guide',
    // What one sees of the guide from here is the end of its cable bundle in the opening of bay 5 (the bracket
    // sits a row deeper, behind a divider): marker and pick volume are there, not in the neighbouring bay.
    box: box([CHALK_POS.x - 10, -12, CHALK_POS.z - 8, CHALK_POS.x + 10, 0, CHALK_POS.z + 6]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Verschweißte Führung',
      points: [{ x: CHALK_POS.x, y: 20 }],
      hotspot: { x: (CROSS_BOX[0] + CROSS_BOX[3]) / 2, y: CROSS_BOX[4], z: CROSS_BOX[5] + 1 },
      verbs: (ctx) => [
        chalk(ctx.state)
          ? say('Die verschweißte Führung mit dem schiefen Kreidekreuz. Von vorn gezählt: Fach 5, dritte Reihe.')
          : { id: 'look', label: 'Untersuchen', primary: true, run: markGuide },
      ],
    },
  },
  {
    id: 'rack',
    box: box([56, -56, 26, 200, 0, 84]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Regalrückseite',
      points: [{ x: 160, y: 22 }],
      hotspot: { x: 160, y: -20, z: 50 },
      // The welded rail lies inside this picture. A tap on the rail means the rail, and until it has
      // been found, a look at the rack leads to it: "look at the rack from behind" is the task.
      aside: true,
      verbs: () => [
        look(async (c) => {
          await c.say(
            'Die Rückseite des Regals. Von hier liegt alles verkehrt herum: Fach 6 links, Fach 1 rechts.',
            'Rechts unten, im zweiten Fach von rechts (von vorn gezählt Fach 2), gähnt eine leere Halterung. Der fehlende Schuh.',
          );
          if (!chalk(c.state)) await markGuide(c);
        }),
      ],
    },
  },
  {
    id: 'latch',
    box: box(LATCH_BOX),
    texture: (s) => RSK.latch(!latched(s)),
    interact: {
      name: 'Riegel',
      points: [{ x: RS.L - 12, y: 34 }],
      hotspot: { x: (LATCH_BOX[0] + LATCH_BOX[3]) / 2, y: (LATCH_BOX[1] + LATCH_BOX[4]) / 2, z: LATCH_BOX[5] + 2 },
      verbs: (ctx) =>
        latched(ctx.state)
          ? [
              {
                id: 'use',
                label: 'Riegel öffnen',
                primary: true,
                run: async (c) => {
                  c.sfx('clank');
                  c.setFlag('k1.latch');
                  c.refresh();
                  await c.say('Der Riegel schnappt zurück, die Klappe schwingt auf. Dahinter liegt die Halle.', 'Von der anderen Seite hätte man ihn nie erreicht. Jetzt bleibt er offen.');
                },
              },
              look(async (c) => c.say('Ein roter Riegel an einer Klappe in der Wand. Auf der Klappe steht HALLE. Er lässt sich nur von dieser Seite öffnen.'), false),
            ]
          : [say('Der Riegel ist offen. Eine Abkürzung zur Halle.')],
    },
  },
  {
    id: 'crates',
    box: box(RS_CRATES),
    texture: () => RSK.crates,
    interact: {
      name: 'Kiste',
      points: [CRATE_POINT],
      hotspot: { x: 28, y: 41, z: 14 },
      verbs: () => [say('Eine flache Kiste. Darauf ein Stück Kreide, an einem Ende angespitzt. Jemand hat damit schon geübt: lauter kleine Kreuze, und ein Herz.')],
    },
  },
  // The chalk cross, once somebody has drawn it.
  { id: 'cross', box: box(CROSS_BOX), texture: (s) => (chalk(s) && !anim.drawing ? RSK.cross : null) },
  // The shut hatch and the gate frame stand between the camera and whoever walks up to them: `tall` lets the
  // player's outline show through instead of the figure vanishing at the latch.
  { id: 'hatch', box: box(RS_HATCH_BOX), texture: (s) => (latched(s) ? RSK.hatch : null), tall: true },
  { id: 'postA', box: box(RS_GATE.postA), texture: () => RSK.postA, tall: true },
  { id: 'postB', box: box(RS_GATE.postB), texture: () => RSK.postB, tall: true },
  { id: 'lintel', box: box(RS_GATE.lintel), texture: () => RSK.lintel, tall: true },
];

export const ruecksteg = k1Room({
  id: 'ruecksteg',
  title: 'Rücksteg',
  L: RS.L,
  W: RS.W,
  bg: RSK.bg,
  lighting: RS_LIGHTING,
  jobs: rueckstegJobs,
  props,
  solids: (s) => [rect(RS_CRATES), rect(RS_GATE.postA), rect(RS_GATE.postB), ...(latched(s) ? [{ x0: RS.L - 4, y0: RS.gate.y0, x1: RS.L, y1: RS.gate.y1 }] : [])],
  arrivals: RS.arrivals,
  exits,
  doors: [
    { exit: 'mag', name: 'Tür zum Magazin', box: [-2, RS.door.y0, 0, 0, RS.door.y1, RS.door.h], hotspot: { x: 0, y: 24, z: 40 }, look: 'Die schmale Tür zurück ins Schrägmagazin.' },
    {
      exit: 'hall',
      name: 'Klappe zur Halle',
      box: [RS.L - 4, RS.gate.y0, 0, RS.L, RS.gate.y1 - 4, RS.gate.h],
      hotspot: { x: RS.L, y: 22, z: 40 },
      look: (s) => (latched(s) ? 'Eine Klappe mit der Aufschrift HALLE. Verriegelt; der rote Riegel sitzt gleich daneben.' : 'Die offene Klappe zur Halle.'),
      closed: () => 'Verriegelt. Der rote Riegel sitzt gleich daneben.',
    },
  ],
  status: (s) => `SEKTOR 1 · RÜCKSTEG · ${chalk(s) ? 'BEFUND: FÜHRUNG 5/3 VERSCHWEISST' : 'BEFUND: —'}`,
  setup: () => {
    anim.drawing = false;
    return {};
  },
  cast: [
    {
      id: 'zottl',
      kind: 'zottl',
      x: ZOTTL_SPOT.x,
      y: ZOTTL_SPOT.y,
      facing: 'nw',
      when: (s) => offered(s) && zottlAt(s) === 'ruecksteg',
      interact: { name: 'Z0TTL-77', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: markGuide }] },
    },
  ],
});
