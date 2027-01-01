/**
 * KAPITEL 1 · PLACE 5 – RANGIERBODEN (east wing). The original hint desk stands
 * askew on a powered loading floor; it has to go up to the Regie on the lift
 * (puzzle "Sperrgut"). The desk is one baked image per direction, carried across
 * the floor with a screen offset and a new sort box after every move.
 */

import { gridCell, RB } from '../../../content/rooms/k1.layout';
import { N, ZO } from '../../../content/k1/lines';
import { ZOTTL_DESK_TOPICS, ZOTTL_TOPICS, zottlDesk } from '../../../content/k1/talks';
import { talk } from '../../k1/talk';
import { barrierBox, DESK_C, deskDir, deskLocalBox, deskOffset, HATCH_BOX, LIFT_BOX, LIFT_FRAMES, RAIL_BOXES, RB_CRATES, RB_LIGHTING, RBK, rangierJobs } from '../../../art/rooms/k1/rangierboden';
import { middle, SPERRGUT, type DeskState } from '../../puzzles/sperrgut';
import type { GameState } from '../../../state/gameState';
import type { SortBox } from '../../../core/depthSort';
import { openSperrgut, showPhoto } from '../../k1/panels';
import type { ScriptCtx } from '../../script';
import type { ExitDef, PropDef } from '../types';
import { box, callToPost, eastDone, k1, k1Room, look, offered, rect, say, westDone, zottlAt } from './common';

const exits: ExitDef[] = [{ id: 'hall', rect: { x0: 0, y0: RB.gate.y0 + 4, x1: 8, y1: RB.gate.y1 - 4 }, approach: { x: 5.5, y: 96 }, to: 'musterhalle', arrival: 'fromRangier' }];

const ZOTTL_SPOT = { x: 226, y: 106 };
const CONSOLE = { x: 82, y: 72 };

const anim = { lift: 0, slip: false, z: 0, hatch: false };

const deskState = (s: GameState): DeskState => ({ h: k1(s).sperr.h, d: k1(s).sperr.d });

function deskPlace(st: DeskState, z = 0): { box: SortBox; base: string; off: { dx: number; dy: number }; centre: { x: number; y: number } } {
  const dir = deskDir(st.h, st.d);
  const m = middle(st);
  const c = gridCell(m[0], m[1]);
  const lb = deskLocalBox(dir);
  return {
    box: { x0: c.x + lb[0], y0: c.y + lb[1], z0: lb[2] + z, x1: c.x + lb[3], y1: c.y + lb[4], z1: lb[5] + z },
    base: RBK.desk(dir),
    off: deskOffset(c.x, c.y, z),
    centre: c,
  };
}

const DESK_PROP_ID = 'desk';
const deskHot = { x: DESK_C.x, y: DESK_C.y, z: 30 };

function placeDesk(c: ScriptCtx, st: DeskState, z = 0): void {
  const p = deskPlace(st, z);
  deskHot.x = p.centre.x;
  deskHot.y = p.centre.y;
  deskHot.z = 30 + z;
  c.scene.movePropTo(DESK_PROP_ID, p.box, p.base, p.off);
}

async function intro(c: ScriptCtx): Promise<void> {
  c.setFlag('k1.rb.seen');
  await c.cutscene(async () => {
    await c.panTo({ x: DESK_C.x, y: DESK_C.y, z: 0 }, c.settings.reducedMotion ? 200 : 900);
    await c.say(N('Ein weiter Boden aus Stahlplatten, jede mit einem Induktionsring. Mitten darauf ein langes, helles Pult, drei Felder lang. Es steht schief zum Rest der Welt.'));
    if (c.actor('zottl')) {
      await c.say(
        ZO('„Darf ich vorstellen: das alte Hinweispult. Hier saß früher jemand und hat Leuten geholfen, die nicht weiterwussten.“'),
        ZO('„Es soll wieder hoch in die Regie, mit dem Lift da hinten. Ich hab die beiden Enden markiert, damit man weiß, wo vorne ist.“'),
      );
      const pick = await c.choose([
        { id: 'front', label: '„Welches Ende ist vorne?“' },
        { id: 'skip', label: '„Wie bewegt man es?“' },
      ]);
      if (pick === 'front') {
        await c.say(ZO('„Das mit dem vollen Herz.“'));
        await c.choose([{ id: 'other', label: '„Und das leere?“' }]);
        await c.say(ZO('„Das ist nicht leer.“', 'sorry'), ZO('„Das ist … das frische.“', 'grin'));
      }
      await c.say(
        ZO('„Zum Glück schiebt der Boden, nicht wir. Du sagst ihm nur, wohin. Die Steuerung ist links an den Ladekontakten.“'),
        ZO('„Beim Drehen braucht das Pult viel Platz um sich herum. Frag nicht, woher ich das weiß.“', 'sorry'),
      );
    }
    await c.followPlayer(c.settings.reducedMotion ? 200 : 700);
  });
}

async function zottlArrives(c: ScriptCtx): Promise<void> {
  c.setFlag('k1.zottl.east');
  await c.cutscene(async () => {
    c.addActor({ id: 'zottl', kind: 'zottl', x: 12, y: 104, facing: 'se', interact: zottlInteract });
    // No quotation marks in the bubble: the 3 × 5 pixel font has none and would print a question mark for each.
    c.callout('zottl', 'Warte! Ich komm mit!', 1600);
    c.sfx('feet', { volume: 0.4 });
    await c.move('zottl', ZOTTL_SPOT.x, ZOTTL_SPOT.y, 'nw');
  });
}

async function talkZottl(c: ScriptCtx): Promise<void> {
  c.faceActor('zottl');
  await talk(c, zottlDesk(c.state), [...ZOTTL_DESK_TOPICS, ...ZOTTL_TOPICS]);
}

const zottlInteract = { name: 'Z0TTL-77', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: talkZottl }] };

async function handle(c: ScriptCtx): Promise<void> {
  if (eastDone(c.state)) {
    await c.say('Die Ladekontakte sind kalt. Hier gibt es nichts mehr zu rangieren.');
    return;
  }
  if (!offered(c.state)) {
    await c.say('Die Steuerung blinkt: WARTE AUF FREIGABE.');
    return;
  }
  const rm = c.settings.reducedMotion;
  await c.panTo({ x: DESK_C.x + 8, y: DESK_C.y + 20, z: 0 }, rm ? 200 : 700);
  // Once the strip is up, move the loading floor into the part of the room that stays visible.
  requestAnimationFrame(() => {
    const strip = document.querySelector('.puzzle.dock')?.getBoundingClientRect();
    const layout = c.app.ui.layout;
    if (!strip || !layout || !c.alive) return;
    const g = c.app.ui.gameWrap.getBoundingClientRect();
    const hidden = g.top + g.height / 2 - (Math.max(g.top, 50) + strip.top) / 2;
    if (hidden > 0) void c.panTo({ x: DESK_C.x + 8, y: DESK_C.y + 20, z: -hidden / layout.cssPx }, rm ? 0 : 400);
  });
  const docked = await openSperrgut(c, {
    moved: (st, turn) => {
      placeDesk(c, st);
      c.scene.showGhost(null);
      if (turn && !c.state.flag('k1.bell.first')) {
        c.state.setFlag('k1.bell.first');
        c.sfx('bell', { volume: 0.5 });
        c.callout('zottl', 'Sie hat geklingelt!', 1800);
      }
    },
    preview: (st) => {
      if (!st) return c.scene.showGhost(null);
      const p = deskPlace(st);
      c.scene.showGhost(p.base, p.off);
    },
  });
  c.scene.showGhost(null);
  if (docked) await dockScene(c);
  else await c.followPlayer(rm ? 200 : 600);
}

/** The Lacknische photo was taken before the desk came: it waits in a clip on the lift. */
const photoWaiting = (s: GameState): boolean => k1(s).photo.taken && k1(s).photo.before && !k1(s).sperr.docked;

async function dockScene(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const st = deskState(c.state);
  await c.cutscene(async () => {
    // The docking is saved already, and from then on the desk has no picture of its own in this room: put it back
    // on the lift for the ride, or it is gone while the camera turns to the lift and pops up again one step higher.
    placeDesk(c, st);
    await c.panTo({ x: (RB.lift.x0 + RB.lift.x1) / 2, y: RB.lift.y0, z: 30 }, rm ? 200 : 700);
    c.sfx('lift');
    anim.hatch = true;
    for (let k = 1; k <= LIFT_FRAMES; k++) {
      anim.lift = k;
      c.refresh();
      placeDesk(c, st, (k / LIFT_FRAMES) * (RB.lift.top - 6) + 3);
      await c.wait(rm ? 60 : 260);
    }
    // Up through the hatch into the Regie: the desk leaves this room.
    anim.z = 1;
    c.refresh();
    await c.say(N('Der Lift hebt das Pult an, Stück für Stück, bis es oben in der Ladeluke zur Regie verschwindet. Von irgendwo über der Halle: ein gedämpftes Ding.'));
    if (k1(c.state).photo.taken && k1(c.state).photo.before) await c.say(N('Das Foto aus der Klammer fährt mit nach oben. Es gehört jetzt zum Pult.'));
    c.sfx('bell', { volume: 0.25, rate: 0.9 });
    anim.slip = true;
    for (let k = LIFT_FRAMES; k >= 0; k--) {
      anim.lift = k;
      c.refresh();
      await c.wait(rm ? 40 : 160);
    }
    anim.hatch = false;
    anim.z = 0;
    c.refresh();
    await c.say(N('Die Plattform kommt zurück. Fast leer: Ein Zettel liegt darauf.'));
    if (c.actor('zottl')) {
      await c.say(ZO('„Tschüss, Pult!“'), ZO('„Die Regie hat jetzt ein Pult. Mit Herzen.“', 'grin'));
      if (!westDone(c.state)) await c.say(ZO('„Ich roll mal rüber ins Magazin. Die zwei Köpfe streiten bestimmt schon.“'));
      // West was first: this was the second wing, and the call to the Hauspost is what sends Z0TTL-77 off.
      else await callToPost(c);
      // Either way the story has moved Z0TTL-77 on. Out through the gate, in full view, before the scene ends.
      await c.move('zottl', 10, 100, 'nw');
      c.removeActor('zottl');
    }
    await c.followPlayer(rm ? 200 : 700);
    await callToPost(c);
  });
}

const startPlace = deskPlace(SPERRGUT.start);

const props: PropDef[] = [
  {
    id: DESK_PROP_ID,
    box: startPlace.box,
    texture: (s) => (eastDone(s) || anim.z ? null : RBK.desk(deskDir(k1(s).sperr.h, k1(s).sperr.d))),
    interact: {
      name: 'Hinweispult',
      points: [CONSOLE],
      hotspot: deskHot,
      enabled: (s) => !eastDone(s),
      verbs: () => [
        { id: 'use', label: 'Rangieren', primary: true, run: handle },
        look(
          async (c) =>
            c.say(
              'Ein altes Hinweispult aus heller Emaille, drei Felder lang. An einem Ende ein ausgefülltes rotes Herz und eine Metallkerbe, am anderen ein Herz nur im Umriss.',
              'Obenauf eine kleine Messingglocke und ein Zettel: BITTE NICHT KIPPEN. ICH KLINGLE.',
            ),
          false,
        ),
      ],
    },
  },
  {
    id: 'console',
    box: box(RB.charger),
    texture: null,
    embedded: true,
    interact: {
      name: 'Rangiersteuerung',
      points: [CONSOLE],
      hotspot: { x: 93, y: 72, z: 12 },
      verbs: () => [
        { id: 'use', label: 'Steuern', primary: true, run: handle },
        look(async (c) => c.say('Ladekontakte mit einer Steuerung: sechs Tasten, zwei Herzen aufgeklebt. Eines voll, eines im Umriss. Handschrift: Z0TTL-77.'), false),
      ],
    },
  },
  ...SPERRGUT.obstacles.map(
    (o, i): PropDef => ({
      id: `barrier${i}`,
      box: box(barrierBox(o[0], o[1])),
      texture: () => RBK.barrier(i),
      interact:
        i === 0
          ? { name: 'Absperrbock', points: [{ x: gridCell(o[0], o[1]).x, y: gridCell(o[0], o[1]).y + 12 }], hotspot: { x: gridCell(o[0], o[1]).x, y: gridCell(o[0], o[1]).y, z: 15 }, verbs: () => [say('Ein Absperrbock, festgeschraubt. Auf einem Schild: STEHT HIER SEIT IMMER.')] }
          : undefined,
    }),
  ),
  // The lift's guide rails are things of their own (not painted into the background), so that the barriers, the
  // desk and whoever walks behind them are drawn behind them.
  ...RAIL_BOXES.map((b, i): PropDef => ({ id: `rail${i}`, box: box(b), texture: () => RBK.rail(i) })),
  {
    id: 'lift',
    box: box(LIFT_BOX),
    texture: (s) => RBK.lift(anim.lift, anim.slip || eastDone(s), k1(s).photo.taken && k1(s).photo.before && anim.lift === 0 && !anim.slip && !eastDone(s)),
    interact: {
      name: 'Lift',
      points: [{ x: 184, y: 134 }],
      hotspot: { x: 184, y: 112, z: 12 },
      verbs: (ctx) =>
        eastDone(ctx.state)
          ? [
              {
                id: 'look',
                label: 'Zettel lesen',
                primary: true,
                run: async (c) => {
                  if (!c.state.flag('k1.frigo')) {
                    c.setFlag('k1.frigo');
                    c.sfx('paper', { volume: 0.5 });
                    await c.say('Ein Lieferschein. Absender: FRIGO. Inhalt: ein Wort, verwischt. Quer darüber ein Stempel, zu schwach zum Lesen.');
                    return;
                  }
                  await c.say('Du hältst den Lieferschein schräg ins Licht. Der Stempel tritt hervor:', 'ANNAHME VERWEIGERT · EMPFÄNGER KENNT DEN INHALT.');
                },
              },
            ]
          : photoWaiting(ctx.state)
            ? [
                { id: 'photo', label: 'Foto ansehen', primary: true, run: (c) => showPhoto(c, 'Das Foto aus der Lacknische. Es wartet in einer Klammer am Lift auf das Pult.') },
                look(async (c) => c.say('Die Liftplattform. Ein Herz-Umriss mit Kreide auf dem Blech. Und an der Rückwand, in einer Klammer: das Foto aus der Lacknische. Es fährt mit, wenn das Pult kommt.'), false),
              ]
            : [say('Die Liftplattform. Gelb-schwarzer Rand, ein Herz-Umriss mit Kreide auf dem Blech, genau da, wo das volle Herz hinsoll.')],
    },
  },
  {
    id: 'hatch',
    box: box(HATCH_BOX),
    texture: () => RBK.hatch(anim.hatch),
    interact: {
      name: 'Ladeluke',
      points: [{ x: 244, y: 20 }],
      hotspot: { x: 244, y: 0, z: 64 },
      verbs: () => [say('LADELUKE REGIE. Ein Rolltor in der Wand, hoch oben. Der Lift fährt bis dorthin.')],
    },
  },
  {
    id: 'crates',
    box: box([232, 152, 0, 256, 176, 30]),
    texture: () => RBK.crates,
    interact: {
      name: 'Rückläufer',
      points: [{ x: 228, y: 184 }],
      hotspot: { x: 244, y: 164, z: 32 },
      verbs: () => [say('Eine Kiste, beschriftet RÜCKLÄUFER. Darauf ein Karton, darauf noch einer. Einer ist an Z0TTL-77 adressiert, mit dem Vermerk: BITTE NICHT BEMALEN. Bemalt.')],
    },
  },
  {
    id: 'carton',
    box: box(RB_CRATES[2]),
    texture: () => RBK.carton,
    interact: {
      name: 'Karton',
      points: [{ x: 38, y: 174 }],
      hotspot: { x: 38, y: 158, z: 14 },
      verbs: () => [say('Ein Karton mit Ersatzrollen für den Lift. Obenauf, säuberlich: ein Klebezettel mit einem Herz. Ausgefüllt.')],
    },
  },
];

export const rangierboden = k1Room({
  id: 'rangierboden',
  title: 'Rangierboden',
  L: RB.L,
  W: RB.W,
  bg: RBK.bg,
  lighting: RB_LIGHTING,
  jobs: rangierJobs,
  props,
  solids: (s) => {
    const out = [...SPERRGUT.obstacles.map((o) => rect(barrierBox(o[0], o[1]))), rect(RB_CRATES[0]), rect(RB_CRATES[2]), rect(RB.charger)];
    if (!eastDone(s)) {
      const b = deskPlace(deskState(s)).box;
      out.push({ x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 });
    }
    return out;
  },
  arrivals: RB.arrivals,
  exits,
  doors: [{ exit: 'hall', name: 'Tor zur Halle', box: [-2, RB.gate.y0, 0, 0, RB.gate.y1, RB.gate.h], hotspot: { x: 0, y: 96, z: 50 }, look: 'Zurück in die Musterhalle.' }],
  status: (s) => `SEKTOR 1 · RANGIERBODEN · ${eastDone(s) ? 'PULT: AN REGIE ÜBERGEBEN' : `ZÜGE: ${k1(s).sperr.moves}`}`,
  cast: [
    {
      id: 'zottl',
      kind: 'zottl',
      x: ZOTTL_SPOT.x,
      y: ZOTTL_SPOT.y,
      facing: 'nw',
      when: (s) => offered(s) && zottlAt(s) === 'rangierboden',
      interact: zottlInteract,
    },
  ],
  setup: (c) => {
    anim.lift = 0;
    anim.slip = false;
    anim.z = 0;
    anim.hatch = false;
    if (!eastDone(c.state)) placeDesk(c, deskState(c.state));
    return {};
  },
  onEnter: async (c) => {
    const s = c.state;
    if (!offered(s) || eastDone(s)) return;
    // Z0TTL-77 follows the player into whichever wing comes first (and says so).
    if (!westDone(s) && !s.flag('k1.chalk') && !s.flag('k1.zottl.east') && !c.actor('zottl')) await zottlArrives(c);
    if (!s.flag('k1.rb.seen')) await intro(c);
  },
});

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
rangierboden.guests = ['zottl'];
