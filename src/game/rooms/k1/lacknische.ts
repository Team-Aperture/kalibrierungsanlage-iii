/**
 * KAPITEL 1 · PLACE 6 – LACKNISCHE 77 (optional). Z0TTL-77's small paint workshop
 * with an old staff photo stand and an alarming inventory of markers. The photo
 * (optional puzzle "Sachbeschädigung mit Herz") can be taken at any time, also after
 * the chapter; the two heads and Z0TTL-77 always come over for it.
 */

import { LN } from '../../../content/rooms/k1.layout';
import { L, N, R, RM, ZO } from '../../../content/k1/lines';
import { CAMERA_BOX, CANS_BOX, LN_LIGHTING, LNK, PHOTO_CUBE, RACK_BOX, SHELF_BOX, STAND_BOX, lackJobs } from '../../../art/rooms/k1/lacknische';
import type { GameState } from '../../../state/gameState';
import { openCube, showPhoto } from '../../k1/panels';
import type { ScriptCtx } from '../../script';
import type { ExitDef, PropDef } from '../types';
import { box, eastDone, k1, k1Room, look, offered, rect, say } from './common';

const exits: ExitDef[] = [{ id: 'hall', rect: { x0: 0, y0: LN.door.y0 + 2, x1: 8, y1: LN.door.y1 - 2 }, approach: { x: 5.5, y: 52 }, to: 'musterhalle', arrival: 'fromLacknische' }];

const taken = (s: GameState) => k1(s).photo.taken;
const PHOTO_CAPTION = 'Lacknische 77. Der Würfel lächelt nach vorn, das Herz liegt oben. GUN1-BANDE hält sich selbst fest. Z0TTL-77 lugt ins Bild, genau so schief wie das Lächeln.';

async function photoScene(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await c.cutscene(async () => {
    // Everyone who belongs in the picture comes over, whatever the chapter state.
    c.addActor({ id: 'gun', kind: 'gun', x: 8, y: 50, facing: 'se', solid: false });
    c.addActor({ id: 'zottl', kind: 'zottl', x: 10, y: 58, facing: 'se', solid: false });
    c.addActor({ id: 'r3mi', kind: 'r3mi', x: 6, y: 46, facing: 'se', solid: false });
    // No quotation marks in the bubble: the 3 × 5 pixel font has none and would print a question mark for each.
    c.callout('zottl', 'Foto? Ich bin da!', 1400);
    // GUN1-BANDE poses left of the player's place at the stand (80/66), clear of it: nobody stands in front of the two heads.
    await Promise.all([c.move('gun', 56, 62, 'se'), c.move('zottl', 94, 56, 'sw'), c.move('r3mi', 40, 70, 'ne')]);
    await c.say(L('„Ich will mit drauf!“'), R('„Du stehst mir im Bild.“'));
    c.sfx('click', { volume: 0.7 });
    await c.act('gun', 'photo', true);
    await c.act('zottl', 'peek', true);
    if (!rm && c.settings.flicker) c.scene.cameras.main.flash(160, 236, 230, 214);
    c.sfx('paper', { volume: 0.6 });
    const p = k1(c.state).photo;
    p.taken = true;
    p.before = !eastDone(c.state);
    c.setFlag('k1.photo');
    c.persist();
    await c.wait(rm ? 100 : 500);
    await c.say(N('Ein Linkskopf, der sich ins Bild lehnt, ein Rechtskopf, der wegrutscht, und ein Flügel, der beide einfängt. Daneben lugt Z0TTL-77 ins Bild, genau so schief wie das Lächeln.'));
    await showPhoto(c, PHOTO_CAPTION);
    // The picture is taken: both let go of their poses (a held pose stays until something ends it).
    c.actor('gun')?.play('idle');
    c.actor('zottl')?.play('idle');
    await c.say(RM('„Der ist immer noch nicht rund.“'), ZO('„Aber glücklich.“', 'grin'));
    if (k1(c.state).bench.plate) await c.say(ZO('„Auf dem Pult gibt es jetzt ein neues Namensschild. Falls du umbenennen willst.“'));
    else if (p.before) await c.say(ZO('„Ich steck das Foto an den Lift. Dann fährt es mit dem Pult nach oben.“'));
    else await c.say(ZO('„Ich steck das Foto ans Pult. Da gehört es hin.“'));
    await Promise.all([c.move('gun', 10, 52, 'nw'), c.move('zottl', 12, 50, 'nw'), c.move('r3mi', 8, 54, 'nw')]);
    c.removeActor('gun');
    c.removeActor('zottl');
    c.removeActor('r3mi');
  });
}

async function useStand(c: ScriptCtx): Promise<void> {
  if (!offered(c.state)) {
    await c.say('Ein alter Fotostand mit Drehteller. Darauf ein Würfel. Die Kamera ist noch zugeklappt.');
    return;
  }
  if (taken(c.state)) {
    const pick = await c.choose([
      { id: 'look', label: 'Foto ansehen' },
      { id: 'again', label: 'Noch eins machen' },
      { id: 'no', label: 'Lieber nicht' },
    ]);
    if (pick === 'look') await showPhoto(c, PHOTO_CAPTION);
    if (pick !== 'again') return;
    await photoScene(c);
    return;
  }
  if (await openCube(c)) await photoScene(c);
}

const props: PropDef[] = [
  {
    id: 'stand',
    box: box(STAND_BOX),
    texture: () => LNK.stand,
    interact: {
      name: 'Fotostand',
      points: [{ x: 80, y: 66 }],
      hotspot: { x: 80, y: 44, z: 34 },
      verbs: (ctx) => [
        { id: 'use', label: taken(ctx.state) ? 'Foto' : 'Würfel ausrichten', primary: true, run: useStand },
        look(async (c) => c.say('Ein alter Personal-Fotostand mit Drehteller. Ein Schild: LÄCHELN VORN · HERZ OBEN · SONST KEIN BILD. Darauf ein Werkswürfel, über und über bemalt.'), false),
      ],
    },
  },
  {
    id: 'cube',
    box: box(PHOTO_CUBE),
    texture: (s) => LNK.cube(k1(s).cube.solved),
    interact: {
      name: 'Bemalter Würfel',
      points: [{ x: 80, y: 66 }],
      hotspot: { x: 80, y: 44, z: 34 },
      verbs: (ctx) => [
        { id: 'use', label: taken(ctx.state) ? 'Foto' : 'Ausrichten', primary: true, run: useStand },
        look(async (c) => {
          c.setFlag('k1.graffiti.3');
          await c.say('Jemandes Lieblingswürfel. Ein Bolzen, ein Typenschild, ein Herz, ein Lächeln, ein Streifen, ein Stern. Das Lächeln hat drei kleine Haarsträhnen.');
        }, false),
      ],
    },
  },
  {
    id: 'camera',
    box: box(CAMERA_BOX),
    texture: () => LNK.camera,
    interact: {
      name: 'Kamera',
      points: [{ x: 66, y: 86 }],
      hotspot: { x: 80, y: 86, z: 36 },
      verbs: () => [say('Eine Kastenkamera auf einem Stativ, mit Kurbel. Auf dem Gehäuse: BITTE NICHT WACKELN. Darunter, mit Filzstift: OKAY.')],
    },
  },
  {
    id: 'shelf',
    box: box(SHELF_BOX),
    texture: () => LNK.shelf,
    interact: {
      name: 'Stifteregal',
      points: [{ x: 30, y: 20 }],
      hotspot: { x: 30, y: 5, z: 54 },
      verbs: () => [
        look(async (c) =>
          c.say(
            'Ein Regal voller Marker. Sehr voll. Jede Farbe mindestens viermal, Rosa mindestens elfmal.',
            'Bei allen fehlt die Kappe. Die Kappen stecken gesammelt in einem Glas daneben. Beschriftung: FÜR BESONDERE ANLÄSSE.',
          ),
        ),
      ],
    },
  },
  {
    id: 'rack',
    box: box(RACK_BOX),
    texture: () => LNK.rack,
    interact: {
      name: 'Trockengestell',
      points: [{ x: 135, y: 18 }],
      hotspot: { x: 135, y: 4, z: 42 },
      verbs: () => [say('Ein Trockengestell mit Blechschildern. Herz, Herz, Lächeln, Herz, ein Pfeil mit Herz am Ende. Auf einem stehen nur zwei Wörter: NACH DIR.')],
    },
  },
  {
    id: 'cans',
    box: box(CANS_BOX),
    texture: () => LNK.cans,
    interact: {
      name: 'Farbdosen',
      points: [{ x: 32, y: 92 }],
      hotspot: { x: 16, y: 92, z: 14 },
      verbs: () => [say('Farbdosen, auf jeder ein Radabdruck. Eine Dose ist als HERZROT beschriftet, eine als AUCH HERZROT.')],
    },
  },
  {
    id: 'wall',
    // The pinned photos as they are painted: left of the paper sweep, above the marker shelf (x 8…50, z 56…74).
    box: box([8, -2, 56, 50, 0, 74]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Fotowand',
      points: [{ x: 20, y: 20 }],
      hotspot: { x: 29, y: 0, z: 66 },
      verbs: () => [say('Eine Wand voller kleiner Fotos von bemalten Dingen: eine Tür mit Herz, ein Rohr mit Lächeln, ein Schild NICHT BEMALEN, bemalt. Unter allen dieselbe Handschrift: NUR EIN BISSCHEN.')],
    },
  },
];

export const lacknische = k1Room({
  id: 'lacknische',
  title: 'Lacknische 77',
  L: LN.L,
  W: LN.W,
  bg: LNK.bg,
  lighting: LN_LIGHTING,
  jobs: lackJobs,
  props,
  solids: () => [rect(STAND_BOX), rect(CAMERA_BOX), rect(SHELF_BOX), rect(RACK_BOX), rect(CANS_BOX)],
  arrivals: LN.arrivals,
  exits,
  doors: [{ exit: 'hall', name: 'Tür zur Halle', box: [-2, LN.door.y0, 0, 0, LN.door.y1, LN.door.h], hotspot: { x: 0, y: 52, z: 40 }, look: 'Zurück in die Musterhalle.' }],
  status: (s) => `SEKTOR 1 · LACKNISCHE 77 · ${taken(s) ? 'FOTO: IM KASTEN' : 'FOTO: AUSSTEHEND'}`,
  ambience: () => 'hum',
  onEnter: async (c) => {
    if (!c.state.flag('k1.ln.seen')) {
      c.setFlag('k1.ln.seen');
      await c.say(N('Es riecht nach Lack und Filzstift. Jemand hat hier sehr viel Freude gehabt.'));
    }
  },
});

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
lacknische.guests = ['gun', 'zottl', 'r3mi'];
