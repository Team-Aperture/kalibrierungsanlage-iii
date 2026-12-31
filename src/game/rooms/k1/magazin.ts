/**
 * KAPITEL 1 · PLACE 3 – SCHRÄGMAGAZIN (west wing). The rack that holds the hall's
 * shutter. GUN1-BANDE's two heads look into it through two hoods, from the left and
 * from the right; the player sets the four pull handles (puzzle "Doppelblick").
 */

import { MG } from '../../../content/rooms/k1.layout';
import { L, N, R, ZO } from '../../../content/k1/lines';
import { GUN_MAGAZIN_TOPICS, GUN_TOPICS, gunMagazin, ZOTTL_TOPICS, zottlMagazin } from '../../../content/k1/talks';
import { talk } from '../../k1/talk';
import { EYEPIECE_BOX, LEVER_BOX, MG_GATE, MG_LIGHTING, MG_SHELF_BOX, MGK, magazinJobs } from '../../../art/rooms/k1/magazin';
import { openDoppelblick } from '../../k1/panels';
import type { ScriptCtx } from '../../script';
import type { ExitDef, PropDef } from '../types';
import { box, callToPost, eastDone, front, gunAt, k1, k1Room, look, offered, rect, say, westDone, zottlAt } from './common';

const exits: ExitDef[] = [
  { id: 'hall', rect: { x0: MG.L - 8, y0: MG.gate.y0 + 4, x1: MG.L, y1: MG.gate.y1 - 4 }, approach: { x: MG.L - 5.5, y: 102 }, to: 'musterhalle', arrival: 'fromMagazin' },
  { id: 'rs', rect: { x0: 0, y0: MG.door.y0 + 2, x1: 8, y1: MG.door.y1 - 2 }, approach: { x: 5.5, y: 34 }, to: 'ruecksteg', arrival: 'fromMagazin' },
];

const GUN_SPOT = { x: 142, y: 70 };
const ZOTTL_SPOT = { x: 88, y: 72 };

async function intro(c: ScriptCtx): Promise<void> {
  c.setFlag('k1.mag.seen');
  await c.cutscene(async () => {
    await c.wait(300);
    c.look('gun');
    await c.say(
      N('Ein hohes Regal, schräg in die Rückwand gebaut: sechs Fächer breit, vier Reihen tief. Irgendwo darin hängt der Rollladen der Halle an seinen Haken.'),
      L('„Da bist du! Das ist das Schrägmagazin. Und das da oben ist unser Problem.“'),
      R('„Der Rollladen für das große Fenster. Er hängt an vier Haken, und die müssen alle gleichzeitig los.“'),
      L('„Ich gucke schräg von links ins Regal. Rechts guckt schräg von rechts. Wir sehen beide, dass da Haken sind!“'),
      R('„Aber keiner von uns sieht, wie weit hinten sie sitzen. Dafür braucht man beide Blicke zusammen.“'),
      L('„Und jemanden, der sie zusammenrechnet. Dich!“'),
      R('„Schau durch das Okular da vorn. Zum Üben fangen wir mit einem einzigen Haken an.“'),
    );
  });
}

async function talkGun(c: ScriptCtx): Promise<void> {
  c.faceActor('gun');
  if (!k1(c.state).doppel.rehearsed) await c.act('gun', 'point');
  await talk(c, gunMagazin(c.state), [...GUN_MAGAZIN_TOPICS, ...GUN_TOPICS]);
}

async function talkZottl(c: ScriptCtx): Promise<void> {
  c.faceActor('zottl');
  await talk(c, zottlMagazin(c.state), ZOTTL_TOPICS);
}

async function solved(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await c.cutscene(async () => {
    c.refresh();
    c.sfx('ratchet');
    await c.wait(rm ? 200 : 600);
    c.sfx('shutter', { volume: 0.7 });
    await c.say(
      N('Vier Griffe rasten aus. Irgendwo über der Halle rollt etwas Schweres an, gleichmäßig, Lamelle für Lamelle.'),
      L('„Alle vier!“', 'beide_froh'),
      R('„Alle vier. Ich hab kein Gegenbeispiel.“'),
      L('„Er hat kein Gegenbeispiel!“', 'beide_froh'),
      R('„Von links allein hätte es nicht gestimmt. Von rechts allein auch nicht.“'),
      L('„Geh in die Halle und guck dir das Fenster an! Wir kommen gleich nach.“'),
    );
    // Everybody who is here leaves through the gate, and the scene waits until the last one is through:
    // its end takes away whoever the story has moved on, and nobody is to vanish in mid-step.
    const leaving: Array<Promise<unknown>> = [];
    if (c.actor('zottl')) {
      await c.say(
        ZO('„Ich hab beim Ziehen die Augen zugemacht. Hat das geholfen?“'),
        R('„Nein.“'),
        L('„Ja!“'),
        // With the east wing done first the desk is upstairs already: nothing big is left over there.
        ...(eastDone(c.state) ? [] : [ZO('„Ich roll dann mal rüber auf den Rangierboden. Da steht etwas Großes, das sich nicht bewegen will.“')]),
      );
      leaving.push(c.move('zottl', MG.L - 10, 102, 'se').then(() => c.removeActor('zottl')));
    }
    leaving.push(c.move('gun', MG.L - 12, 98, 'se').then(() => c.removeActor('gun')));
    await Promise.all(leaving);
    await callToPost(c);
  });
}

async function useEyepiece(c: ScriptCtx): Promise<void> {
  if (!offered(c.state)) {
    await c.say('Ein Okular auf einem Ständer. Dahinter ist es dunkel; die Hauben sind zugeklappt.');
    return;
  }
  if (westDone(c.state)) {
    // The cross is only there if somebody has drawn it: the rack can be solved without the Rücksteg.
    await c.say(`Durch das Okular: vier Haken, vier Griffe, alle gezogen. ${c.state.flag('k1.chalk') ? 'Das Regal ist leer bis auf das Kreidekreuz.' : 'Das Regal ist leer.'}`);
    return;
  }
  if (await openDoppelblick(c)) await solved(c);
}

const props: PropDef[] = [
  {
    id: 'eyepiece',
    box: box(EYEPIECE_BOX),
    texture: () => MGK.eyepiece,
    interact: {
      name: 'Okular',
      points: front(EYEPIECE_BOX, 8),
      hotspot: { x: 120, y: 52, z: 32 },
      verbs: () => [
        { id: 'use', label: 'Hineinsehen', primary: true, run: useEyepiece },
        look(async (c) => c.say('Ein Okular auf einem Ständer. Zwei Spiegelrohre führen hinauf zu den Hauben: links mit Messingring, rechts mit Kerbe. Wer hier hineinsieht, sieht beides übereinander.'), false),
      ],
    },
  },
  {
    id: 'hoodL',
    box: box(MG.hoodL),
    texture: () => MGK.hood(false),
    interact: {
      name: 'Haube mit Messingring',
      points: front(MG.hoodL),
      hotspot: { x: 26, y: 39, z: 46 },
      verbs: () => [say('Eine Sichthaube, schräg aufs Regal gerichtet, von links. Am Rand ein polierter Messingring. Der linke Kopf hat hier seine Stirn abgedrückt.')],
    },
  },
  {
    id: 'hoodR',
    box: box(MG.hoodR),
    texture: () => MGK.hood(true),
    interact: {
      name: 'Haube mit Kerbe',
      points: front(MG.hoodR),
      hotspot: { x: 214, y: 39, z: 46 },
      verbs: () => [say('Die rechte Sichthaube. In den Rand ist eine kleine Kerbe gefeilt, genau so breit wie ein Schnabel.')],
    },
  },
  {
    id: 'lever',
    box: box(LEVER_BOX),
    texture: (s) => MGK.lever(westDone(s)),
    interact: {
      name: 'Auslösehebel',
      points: front(LEVER_BOX),
      hotspot: { x: 190, y: 10, z: 32 },
      verbs: (ctx) => [
        westDone(ctx.state)
          ? say('Der Hebel ist unten. Die Griffe haben ausgelöst.')
          : look(async (c) => c.say('Der Auslösehebel für die Griffe. Er ist gesperrt, bis vier Griffe gesetzt sind. Gesetzt wird im Okular.')),
      ],
    },
  },
  {
    id: 'rack',
    box: box([MG.rack.x0, -4 * MG.rack.depth, MG.rack.z - 4, MG.rack.x0 + 6 * MG.rack.bay, 0, MG.rack.top]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Schrägregal',
      points: [{ x: 120, y: 30 }],
      hotspot: { x: 120, y: -10, z: 60 },
      verbs: () => [
        look(async (c) => {
          c.setFlag('k1.shoe');
          await c.say(
            'Sechs Fächer breit, vier tief, jede Reihe ein Stück höher als die davor. Von hier unten sieht man nur Kanten und Schatten.',
            'Vorn, in Fach 2, fehlt ein Montageschuh. Zwei blanke Bohrlöcher, sonst nichts. Dort kann kein Haken sitzen.',
          );
        }),
      ],
    },
  },
  {
    id: 'shelf',
    box: box(MG_SHELF_BOX),
    texture: () => MGK.shelf,
    interact: {
      name: 'Ersatzteilregal',
      points: [{ x: 20, y: 138 }],
      hotspot: { x: 5, y: 138, z: 42 },
      verbs: () => [say('Ersatzteile, ordentlich beschriftet. Ein leeres Fach: MONTAGESCHUH VORN 2 · NACHBESTELLT. Das Etikett ist vergilbt. Sehr vergilbt.')],
    },
  },
  {
    id: 'cans',
    box: box(MG.cans),
    texture: null,
    interact: {
      name: 'Lackdosen',
      points: [{ x: 27, y: 160 }],
      hotspot: { x: 27, y: 146, z: 12 },
      verbs: () => [say('Drei Lackdosen. Eine ist offen. Rosa. Am Deckelrand ein winziger Radabdruck.')],
    },
  },
  // The gate frame stands in front of whoever walks through it: `tall` shows the player's outline there.
  { id: 'postA', box: box(MG_GATE.postA), texture: () => MGK.postA, tall: true },
  { id: 'postB', box: box(MG_GATE.postB), texture: () => MGK.postB, tall: true },
  { id: 'lintel', box: box(MG_GATE.lintel), texture: () => MGK.lintel, tall: true },
];

export const magazin = k1Room({
  id: 'magazin',
  title: 'Schrägmagazin',
  L: MG.L,
  W: MG.W,
  bg: MGK.bg,
  lighting: MG_LIGHTING,
  jobs: magazinJobs,
  props,
  solids: () => [rect(MG.hoodL), rect(MG.hoodR), rect(EYEPIECE_BOX), rect(LEVER_BOX), rect(MG_SHELF_BOX), rect(MG.cans), rect(MG_GATE.postA), rect(MG_GATE.postB)],
  arrivals: MG.arrivals,
  exits,
  doors: [
    { exit: 'rs', name: 'Tür zum Rücksteg', box: [-2, MG.door.y0, 0, 0, MG.door.y1, MG.door.h], hotspot: { x: 0, y: 34, z: 40 }, look: 'Eine schmale Tür. Auf dem Schild: RÜCKSTEG. Dahinter: die Rückseite des Regals.' },
    { exit: 'hall', name: 'Tor zur Halle', box: [MG.L - 4, MG.gate.y0, 0, MG.L, MG.gate.y1, MG.gate.h], hotspot: { x: MG.L, y: 102, z: 50 }, look: 'Zurück in die Musterhalle.' },
  ],
  status: (s) => `SEKTOR 1 · SCHRÄGMAGAZIN · ${westDone(s) ? 'ROLLLADEN: OBEN' : `GRIFFE: ${k1(s).doppel.handles.length}/4`}`,
  cast: [
    {
      id: 'gun',
      kind: 'gun',
      x: GUN_SPOT.x,
      y: GUN_SPOT.y,
      facing: 'nw',
      when: (s) => offered(s) && gunAt(s) === 'magazin',
      interact: { name: 'GUN1-BANDE', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: talkGun }] },
    },
    {
      id: 'zottl',
      kind: 'zottl',
      x: ZOTTL_SPOT.x,
      y: ZOTTL_SPOT.y,
      facing: 'ne',
      when: (s) => offered(s) && zottlAt(s) === 'magazin',
      interact: { name: 'Z0TTL-77', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: talkZottl }] },
    },
  ],
  onEnter: async (c) => {
    if (offered(c.state) && !westDone(c.state) && !c.state.flag('k1.mag.seen') && c.actor('gun')) await intro(c);
  },
});
