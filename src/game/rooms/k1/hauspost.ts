/**
 * KAPITEL 1 · PLACE 7 – HAUSPOST. After both wings the team calls the player here: a
 * postal carriage brings six wind-up penguins, and the two heads disagree about how
 * to unpack them (puzzle "Die letzte Reihe"). Afterwards the birds ride the rail up
 * to the Regie in their original order, out through the wall slot the carriage came
 * from, and the stairs behind the door open.
 */

import { HP } from '../../../content/rooms/k1.layout';
import { BEIDE, L, N, R, ZO } from '../../../content/k1/lines';
import { GUN_TOPICS, gunPost, ZOTTL_POST, ZOTTL_TOPICS } from '../../../content/k1/talks';
import { talk } from '../../k1/talk';
import { CARRIAGE_BOX, CARTON_BOX, HP_LIGHTING, HPK, PIGEON_BOX, postJobs, SACKS_BOX, TABLE_BOX } from '../../../art/rooms/k1/hauspost';
import { ROW } from '../../puzzles/letzteReihe';
import type { GameState } from '../../../state/gameState';
import { placeBird, waddle, type WorldBird } from '../../k1/birds';
import { openReihe } from '../../k1/panels';
import type { ScriptCtx } from '../../script';
import type { ExitDef, PropDef } from '../types';
import { bothWings, box, gunAt, k1, k1Room, look, rect, reiheDone, say, zottlAt } from './common';

const exits: ExitDef[] = [
  { id: 'hall', rect: { x0: 0, y0: HP.door.y0 + 2, x1: 8, y1: HP.door.y1 - 2 }, approach: { x: 5.5, y: 64 }, to: 'musterhalle', arrival: 'fromHauspost' },
  { id: 'regie', rect: { x0: HP.regie.x0 + 2, y0: 0, x1: HP.regie.x1 - 2, y1: 8 }, approach: { x: 189, y: 5.5 }, to: 'regie', arrival: 'fromHauspost', active: (s) => reiheDone(s) || (bothWings(s) && s.flag('k1.post.seen')) },
];

const GUN_SPOT = { x: 104, y: 98 };
const ZOTTL_SPOT = { x: 150, y: 70 };
const BIRD = (i: number) => ({ x: 79 + i * 10, y: 72, z: TABLE_BOX[5] });
const PARK_X = 24;
const TABLE_X = 92;
/** The middle of the wall slot as it is painted (EINWURF, x 4…24): there the carriage leaves the room. */
const SLOT_X = 14;

const birdsHere = (s: GameState) => bothWings(s) && s.flag('k1.post.seen') && !reiheDone(s);
let birds: WorldBird[] = [];
/** The carriage has left through the slot with the birds (set in setup, and at the end of its last ride). */
let carriageGone = false;
/**
 * Marker and standing point of the carriage: they ride along with it (see placeCarriage). The marker sits on
 * the carriage's own middle (its box is 10 wide), so that pointing at the marker means the carriage and not the
 * wall slot it is parked under.
 */
const carriageHot = { x: PARK_X + 5, y: HP.rail.y, z: 32 };
const carriageAt = { x: PARK_X, y: 30 };

function carriageBox(x: number) {
  const b = CARRIAGE_BOX;
  return { x0: b[0] + x, y0: b[1], z0: b[2], x1: b[3] + x, y1: b[4], z1: b[5] };
}

function placeCarriage(c: ScriptCtx, x: number): void {
  carriageHot.x = x + 5;
  carriageAt.x = x;
  c.scene.movePropTo('carriage', carriageBox(x), HPK.carriage, { dx: x, dy: x / 2 });
}

async function rideCarriage(c: ScriptCtx, from: number, to: number, ms: number): Promise<void> {
  const steps = Math.max(1, Math.round(ms / 50));
  c.sfx('rail', { volume: 0.6 });
  for (let i = 1; i <= steps; i++) {
    placeCarriage(c, from + ((to - from) * i) / steps);
    await c.wait(ms / steps);
  }
}

function spawnBirds(c: ScriptCtx): void {
  clearBirds();
  birds = ROW.map((e, i) => {
    const p = BIRD(i);
    return placeBird(c.scene, 'table', e, 0, p.x, p.y, p.z, 'se');
  });
}

function clearBirds(): void {
  for (const b of birds) b.img.destroy();
  birds = [];
}

async function arrival(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  c.setFlag('k1.post.seen');
  await c.cutscene(async () => {
    // How the day went so far depends on which wing came first.
    if (k1(c.state).order[0] === 'ost')
      await c.say(
        R('„Erst das Pult, dann das Licht. Das Pult stand eine ganze Weile im Dunkeln.“'),
        L('„Es hat sich nicht beschwert.“'),
        ZO('„Pulte beschweren sich nie. Deshalb mal ich ihnen Herzen.“', 'grin'),
      );
    else
      await c.say(
        L('„Erst das Licht, dann das Pult. Wie im Lehrbuch.“'),
        R('„Welches Lehrbuch?“'),
        L('„Unseres. Ich schreib es gerade.“'),
      );
    await c.panTo({ x: TABLE_X, y: 40, z: 20 }, rm ? 200 : 800);
    await rideCarriage(c, PARK_X, TABLE_X, rm ? 200 : 1400);
    await c.say(N('Ein Postwagen rollt an der Deckenschiene herein und hält über dem Sortiertisch. Klappe auf.'));
    spawnBirds(c);
    for (let i = 0; i < birds.length; i++) {
      c.sfx(i % 2 ? 'chirpR' : 'chirpL', { volume: 0.4 });
      if (!rm) await c.wait(140);
    }
    await c.say(
      N('Sechs Aufziehpinguine hüpfen heraus und stellen sich in eine Reihe: zwei mit Glocke, zwei mit Tasse, zwei mit Feder.'),
      R('„Die Hauspost. Sechs Vögel für deinen Test.“'),
      L('„Und wir haben zwei Körbe! Einer ist deiner, einer ist unserer.“'),
      R('„In jeden Korb gehören eine Glocke, eine Tasse und eine Feder. Dann ist es gerecht.“'),
      L('„Wir nehmen abwechselnd. Immer den Vogel ganz links oder den ganz rechts. Du fängst an!“'),
      L('„Und als Erstes nimmst du … den da!“'),
      R('„Als Erstes nimmst du den da.“'),
      N('Sie zeigen auf entgegengesetzte Enden der Reihe.'),
      ZO('„Dann spielt es doch zweimal. In der einen Runde antwortet links, in der anderen rechts.“'),
      R('„Und wenn es beide Male gerecht ausgeht, war dein erster Vogel der richtige.“'),
      L('„Und wenn nicht, war es trotzdem lustig!“'),
    );
    await c.followPlayer(rm ? 200 : 700);
  });
}

async function solvedScene(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await c.cutscene(async () => {
    await c.say(
      L('„Ist aufgegangen!“'),
      R('„Bei mir auch. Egal, wer von uns antwortet. Ich hab kein Gegenbeispiel.“'),
      BEIDE('„Dann wird eingepackt!“', 'beide_froh'),
    );
    c.sfx('slat', { volume: 0.5 });
    await c.say(N('Die Körbe werden ineinandergestellt. Die sechs Vögel steigen in den Postwagen, in der Reihenfolge, in der sie gekommen sind.'));
    for (const b of birds) {
      await waddle(c.scene, b, TABLE_X + 4, 66, TABLE_BOX[5] + 4, rm ? 0 : 260, rm);
      b.img.setVisible(false);
      c.sfx('chirpL', { volume: 0.3 });
    }
    clearBirds();
    // Back the way it came: into the slot under the sign EINWURF, and out of sight.
    await rideCarriage(c, TABLE_X, SLOT_X, rm ? 200 : 1600);
    carriageGone = true;
    c.refresh();
    c.sfx('thud', { volume: 0.4 });
    await c.say(
      N('Der Wagen verschwindet im Einwurf. Oben, hinter der Tür, ratterts kurz.'),
      ZO('„Ab in die Regie. Die Treppe ist hinter der Tür.“'),
      L('„Wir gehen vor!“'),
      R('„Nach dir.“'),
      L('„… Nach dir.“'),
    );
    await Promise.all([c.move('gun', 189, 8, 'ne'), c.move('zottl', 186, 10, 'ne')]);
    c.removeActor('gun');
    c.removeActor('zottl');
    c.refresh();
    await c.followPlayer(rm ? 200 : 700);
  });
}

async function useTable(c: ScriptCtx): Promise<void> {
  if (reiheDone(c.state)) {
    await c.say('Der Sortiertisch ist leer. Zwei geflochtene Körbe stehen ineinandergestapelt am Rand.');
    return;
  }
  if (!birdsHere(c.state)) {
    await c.say('Ein Sortiertisch mit sechs flachen Mulden. Leer.');
    return;
  }
  if (await openReihe(c)) await solvedScene(c);
}

async function talkGun(c: ScriptCtx): Promise<void> {
  c.faceActor('gun');
  if (c.state.flag('k1.frigo') && !c.state.flag('k1.frigo.told')) return frigo(c);
  await talk(c, gunPost(c.state), GUN_TOPICS);
}

/** The optional FRIGO callback, once the slip has been read. */
export async function frigo(c: ScriptCtx): Promise<void> {
  c.setFlag('k1.frigo.told');
  await c.say(
    N('Du zeigst den Lieferschein vom Lift. F — R — I — G — O.'),
    L('„Oh nein. Der Kühlschrank.“'),
    R('„Welcher Kühlschrank?“'),
    L('„Der mit den Höckern.“'),
    R('„Ich dachte, den hätten wir nach Italien zurückgeschickt.“'),
  );
  if (c.actor('zottl')) await c.say(ZO('„Kam zurück. Kühlkette unterbrochen.“'), L('„Der gibt nicht auf.“'), R('„Er ist ein Kühlschrank. Er kann gar nicht aufgeben.“'));
}

async function talkZottl(c: ScriptCtx): Promise<void> {
  c.faceActor('zottl');
  await talk(c, ZOTTL_POST, ZOTTL_TOPICS);
}

const props: PropDef[] = [
  {
    id: 'table',
    box: box(TABLE_BOX),
    texture: () => HPK.table,
    interact: {
      name: 'Sortiertisch',
      points: [{ x: 62, y: 72 }, { x: 146, y: 72 }],
      hotspot: { x: 104, y: 72, z: 26 },
      verbs: (ctx) => [
        { id: 'use', label: birdsHere(ctx.state) ? 'Aufteilen' : 'Benutzen', primary: true, run: useTable },
        look(async (c) => c.say('Ein Sortiertisch mit sechs flachen Mulden. Auf dem Rand eingebrannt: ERST DENKEN, DANN NEHMEN. Daneben, mit Kreide: ODER UMGEKEHRT.'), false),
      ],
    },
  },
  {
    id: 'carriage',
    box: carriageBox(PARK_X),
    texture: () => (carriageGone ? null : HPK.carriage),
    interact: {
      name: 'Postwagen',
      points: [carriageAt],
      hotspot: carriageHot,
      enabled: () => !carriageGone,
      verbs: () => [say('Ein kleiner Postwagen an der Deckenschiene. An der Seite ein Schild: HAUSPOST · NICHT MITFAHREN. Darunter ein Kratzer, der verdächtig nach einem Schnabel aussieht.')],
    },
  },
  {
    id: 'pigeon',
    box: box(PIGEON_BOX),
    texture: () => HPK.pigeon,
    interact: {
      name: 'Postfächer',
      points: [{ x: 16, y: 108 }],
      hotspot: { x: 3, y: 108, z: 60 },
      verbs: () => [
        look(async (c) =>
          c.say('Zwanzig Postfächer. Neunzehn Schilder sind vergilbt. Eines ist neu und hell: PRÜFSTAND A · HINWEISE.', 'Das Fach ist leer. Noch.'),
        ),
      ],
    },
  },
  {
    id: 'sacks',
    box: box(SACKS_BOX),
    texture: () => HPK.sacks,
    interact: { name: 'Postsäcke', points: [{ x: 165, y: 96 }], hotspot: { x: 165, y: 116, z: 18 }, verbs: () => [say('Postsäcke, prall gefüllt. Auf einem steht RÜCKLÄUFER, auf einem ZURÜCK, auf einem NOCHMAL ZURÜCK.')] },
  },
  {
    id: 'cartons',
    box: box(CARTON_BOX),
    texture: () => HPK.cartons,
    interact: { name: 'Kartons', points: [{ x: 206, y: 90 }], hotspot: { x: 206, y: 106, z: 16 }, verbs: () => [say('Flache Kartons mit Aufziehschlüsseln. Sehr vielen Aufziehschlüsseln. Für sechs Pinguine.')] },
  },
  {
    id: 'board',
    // The framed chart as it is painted on the back wall (x 120…168, z 44…70).
    box: box([120, -2, 44, 168, 0, 70]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Streckenplan',
      points: [{ x: 144, y: 24 }],
      hotspot: { x: 144, y: 0, z: 58 },
      verbs: () => [say('Ein Streckenplan der Hauspost. Eine Linie führt von hier über die Decke in die Regie. Eine zweite endet im Nichts, mit dem Vermerk: STILLGELEGT. NICHT FRAGEN.')],
    },
  },
  {
    id: 'slot',
    // The dark slot under the sign EINWURF, at the left end of the rail (x 4…24, z 24…40).
    box: box([4, -2, 24, 24, 0, 40]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Einwurf',
      points: [{ x: 16, y: 24 }],
      hotspot: { x: 14, y: 0, z: 34 },
      verbs: () => [say('Ein Wandschlitz, durch den die Schiene läuft. EINWURF. Dahinter geht es steil nach oben.')],
    },
  },
];

export const hauspost = k1Room({
  id: 'hauspost',
  title: 'Hauspost',
  L: HP.L,
  W: HP.W,
  bg: HPK.bg,
  lighting: HP_LIGHTING,
  jobs: postJobs,
  props,
  solids: () => [rect(TABLE_BOX), rect(PIGEON_BOX), rect(SACKS_BOX), rect(CARTON_BOX)],
  arrivals: HP.arrivals,
  exits,
  doors: [
    { exit: 'hall', name: 'Tür zur Halle', box: [-2, HP.door.y0, 0, 0, HP.door.y1, HP.door.h], hotspot: { x: 0, y: 64, z: 40 }, look: 'Zurück in die Musterhalle.' },
    {
      exit: 'regie',
      name: 'Tür zur Regie',
      box: [HP.regie.x0, -2, 0, HP.regie.x1, 0, HP.regie.h],
      hotspot: { x: 189, y: 0, z: 40 },
      look: (s) => (reiheDone(s) || (bothWings(s) && s.flag('k1.post.seen')) ? 'Die Tür zur Regie steht offen. Dahinter führt eine schmale Treppe nach oben.' : 'Eine Tür mit der Aufschrift REGIE. Ein Zettel klebt daran: ERST DIE POST.'),
      closed: () => 'Verschlossen. Auf dem Zettel: ERST DIE POST.',
    },
  ],
  status: (s) => `SEKTOR 1 · HAUSPOST · ${reiheDone(s) ? 'SENDUNG: AN REGIE' : bothWings(s) ? 'SENDUNG: 6 STÜCK' : 'SENDUNG: KEINE'}`,
  cast: [
    {
      id: 'gun',
      kind: 'gun',
      x: GUN_SPOT.x,
      y: GUN_SPOT.y,
      facing: 'ne',
      when: (s) => gunAt(s) === 'hauspost',
      interact: { name: 'GUN1-BANDE', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: talkGun }] },
    },
    {
      id: 'zottl',
      kind: 'zottl',
      x: ZOTTL_SPOT.x,
      y: ZOTTL_SPOT.y,
      facing: 'sw',
      when: (s) => zottlAt(s) === 'hauspost',
      interact: { name: 'Z0TTL-77', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: talkZottl }] },
    },
  ],
  setup: (c) => {
    birds = [];
    carriageGone = reiheDone(c.state);
    if (!carriageGone) placeCarriage(c, birdsHere(c.state) ? TABLE_X : PARK_X);
    if (birdsHere(c.state)) spawnBirds(c);
    return { destroy: () => clearBirds() };
  },
  onEnter: async (c) => {
    if (bothWings(c.state) && !c.state.flag('k1.post.seen')) await arrival(c);
  },
});
