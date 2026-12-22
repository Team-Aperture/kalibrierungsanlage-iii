/**
 * KAPITEL 0 · PLACE 3 – SCHICHTRAUM. Two worn chairs and one that nobody has ever sat on, a
 * wall that is nothing but complaints, and a box with two padlocks. T-01 watches over it.
 */

import Phaser from 'phaser';
import { SR } from '../../../content/rooms/k0.layout';
import {
  GEKNICKT_1,
  GEKNICKT_2,
  MEHR_BRIEFE,
  NACHHER,
  schonErledigt,
  TROST,
  VORHER,
  WAND_WEITER,
  WAND_ZUERST,
  WELS_DREHT,
  WELS_SATT,
  ZUR_KISTE,
} from '../../../content/k0/beschwerden';
import { KISTE_ANSEHEN, KISTE_GELOEST, KISTE_INHALT, KISTE_OFFEN, KISTE_WARTET, KISTE_WEITER, KISTE_ZUERST } from '../../../content/k0/kiste';
import * as Z from '../../../content/k0/zettel';
import { addCanvasTexture, bakedInfo } from '../../../art/bake';
import { drawText } from '../../../art/font';
import { M } from '../../../art/materials';
import { FaceMapper, lightCone } from '../../../art/overlay';
import { C } from '../../../art/palette';
import { FOTO_BOX, GATE_BOXES, NEBEN_SCREEN, schichtraumJobs, SR_LIGHTING, SRK } from '../../../art/rooms/k0/schichtraum';
import type { GameState } from '../../../state/gameState';
import { alleErledigt, anzahlErledigt, erledigt, geknickt, kisteAuf, spindAuf } from '../../k0/story';
import { openKiste, openKnick } from '../../k0/panels';
import { anT01, aufgabenLesen, erledige, listeLesen, sache, tell } from '../../k0/szenen';
import { talk, type Stage } from '../../k1/talk';
import type { ScriptCtx } from '../../script';
import type { ExitDef, PropDef } from '../types';
import { box, k1Art, k1Room, look, rect } from '../k1/common';

const exits: ExitDef[] = [
  { id: 'gang', rect: { x0: SR.door.x0 + 2, y0: SR.W - 8, x1: SR.door.x1 - 2, y1: SR.W }, approach: { x: 32, y: SR.W - 5.5 }, to: 'schleuse', arrival: 'fromSchichtraum' },
];

// ---------------------------------------------------------------------------
// The complaints
// ---------------------------------------------------------------------------

const BRIEFE: Stage = { id: 'k0.briefe', scenes: MEHR_BRIEFE, repeats: [Z.WAND_FERTIG] };

async function wand(c: ScriptCtx): Promise<void> {
  const s = c.state;
  if (geknickt(s)) return talk(c, BRIEFE);
  c.sfx('paper', { volume: 0.6 });
  if (!s.flag('k0.wand')) {
    await c.say(...WAND_ZUERST);
    c.setFlag('k0.wand');
  } else await c.say(...WAND_WEITER);
  if (await openKnick(c)) await nachDenBriefen(c);
}

const T01_AT = { x: 62, y: 8, z: 30 };

async function nachDenBriefen(c: ScriptCtx): Promise<void> {
  const s = c.state;
  const rm = c.settings.reducedMotion;
  const vorab = anzahlErledigt(s);
  await c.cutscene(async () => {
    c.refresh();
    await c.panTo(T01_AT, rm ? 200 : 900);
    await c.say(...GEKNICKT_1);
    const pick = await c.choose(TROST.map(({ id, label }) => ({ id, label })));
    await c.say(...TROST.find((t) => t.id === pick)!.lines);
    await c.say(...GEKNICKT_2);
    c.sfx('ratchet', { volume: 0.4 });
    c.sfx('paper');
    c.toast('Neu: Liste der echten Beschwerden');
    await c.wait(rm ? 200 : 700);
    await c.say(...schonErledigt(vorab), ...ZUR_KISTE);
    await c.followPlayer(rm ? 200 : 800);
  });
}

// ---------------------------------------------------------------------------
// Vorgang 40-B
// ---------------------------------------------------------------------------

async function kiste(c: ScriptCtx): Promise<void> {
  const s = c.state;
  if (kisteAuf(s)) return c.say(...KISTE_OFFEN);
  if (!geknickt(s)) {
    c.sfx('tink', { volume: 0.5 });
    return c.say(...KISTE_WARTET);
  }
  if (!s.flag('k0.kiste')) {
    await c.say(...KISTE_ZUERST);
    c.setFlag('k0.kiste');
  } else await c.say(...KISTE_WEITER);
  if (!(await openKiste(c))) return;
  await c.cutscene(async () => {
    await c.say(...KISTE_GELOEST);
    c.sfx('clank', { volume: 0.7 });
    c.refresh();
    await c.wait(c.settings.reducedMotion ? 100 : 500);
    await c.say(...KISTE_INHALT);
    c.give('spindschluessel');
  });
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

const props: PropDef[] = [
  {
    id: 'wand',
    box: box([-2, SR.board.y0, SR.board.z0, 0, SR.board.y1, SR.board.z1]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Beschwerden',
      points: [{ x: 11, y: 84 }, { x: 11, y: 64 }, { x: 11, y: 104 }],
      hotspot: { x: 0, y: 84, z: SR.board.z1 + 14 },
      reach: 12,
      verbs: (ctx) => [{ id: 'use', label: geknickt(ctx.state) ? 'Weiterlesen' : 'Lesen', primary: true, run: wand }, tell(geknickt(ctx.state) ? Z.WAND_FERTIG : Z.WAND_ANSEHEN, false)],
    },
  },
  {
    id: 'rahmen',
    box: box([-2, SR.frames.y0, SR.frames.z0, 0, SR.frames.y1, SR.frames.z1]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Bilderrahmen',
      points: [{ x: 11, y: 30 }],
      hotspot: { x: 0, y: 23, z: SR.frames.z1 + 4 },
      verbs: () => [
        look(async (c) => {
          const s = c.state;
          if (alleErledigt(s)) return c.say(...Z.RAHMEN_FOTO);
          if (s.flag('k0.rahmen')) return c.say(...Z.RAHMEN_KURZ);
          await c.say(...Z.RAHMEN);
          c.setFlag('k0.rahmen');
        }),
      ],
    },
  },
  { id: 'foto', box: box(FOTO_BOX), texture: (s) => (alleErledigt(s) ? SRK.foto : null) },
  {
    id: 'spinde',
    box: box(SR.lockers),
    texture: () => SRK.lockers,
    interact: {
      name: 'Spind 1 und 2',
      points: [{ x: 26, y: 22 }],
      hotspot: { x: 24, y: 8, z: 66 },
      verbs: () => [tell((s) => [...Z.SPINDE, ...Z.spindeFilm(s)])],
    },
  },
  {
    id: 't01',
    box: box(SR.t01),
    texture: () => SRK.neben,
    interact: {
      name: 'T-01, Nebenstelle',
      points: [{ x: 62, y: 18 }],
      hotspot: { x: 62, y: 8, z: 56 },
      verbs: (ctx) => [
        { id: 'use', label: 'Ansprechen', primary: true, run: anT01 },
        geknickt(ctx.state) ? { id: 'list', label: 'Liste lesen', run: listeLesen } : { id: 'list', label: 'Aufgaben lesen', run: aufgabenLesen },
        tell(Z.NEBENSTELLE, false),
      ],
    },
  },
  {
    id: 'liste',
    box: box([SR.list.x0, 0, SR.list.z0, SR.list.x1, 1, SR.list.z1]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Klemmbrett',
      points: [{ x: 57, y: 18 }],
      hotspot: { x: 62, y: 2, z: 26 },
      aside: true,
      verbs: () => [
        {
          id: 'use',
          label: 'Lesen',
          primary: true,
          run: async (c) => {
            if (geknickt(c.state)) return listeLesen(c);
            c.sfx('paper', { volume: 0.6 });
            await c.app.openReader('PUTZPLAN', Z.PUTZPLAN, true);
          },
        },
        tell((s) => (geknickt(s) ? Z.LISTE_ANSEHEN : Z.PUTZPLAN_ANSEHEN), false),
      ],
    },
  },
  {
    id: 'kalender',
    box: box(SR.calendar),
    texture: (s) => (erledigt(s, 'kalender') ? SRK.kal1 : SRK.kal0),
    interact: { name: 'Abreißkalender', points: [{ x: 85, y: 16 }], hotspot: { x: 85, y: 2, z: 60 }, verbs: sache('kalender', 'Auf heute stellen') },
  },
  {
    id: 'counter',
    box: box(SR.counter),
    texture: () => SRK.counter,
    interact: { name: 'Küchenzeile', points: [{ x: 123, y: 26 }], hotspot: { x: 123, y: 8, z: 34 }, verbs: () => [tell(Z.KUECHE)] },
  },
  {
    id: 'kaffee',
    box: box(SR.machine),
    texture: (s) => (erledigt(s, 'tasse') ? SRK.coffee1 : SRK.coffee0),
    interact: {
      name: 'Kaffeemaschine',
      points: [{ x: 108, y: 26 }],
      hotspot: { x: 108, y: 9, z: 50 },
      verbs: (ctx) => {
        if (erledigt(ctx.state, 'tasse')) return [tell(NACHHER.tasse)];
        if (!ctx.state.has('tasse')) return [tell(VORHER.tasse)];
        return [{ id: 'use', label: 'Tasse darunterstellen', primary: true, run: einschenken }, tell(VORHER.tasse, false)];
      },
      accepts: (s, item) => item === 'tasse' && !erledigt(s, 'tasse'),
      onItem: async (c, item) => {
        if (item !== 'tasse' || erledigt(c.state, 'tasse')) return false;
        await einschenken(c);
        return true;
      },
    },
  },
  {
    id: 'radio',
    box: box(SR.radio),
    texture: () => SRK.radio,
    interact: {
      name: 'Radio',
      points: [{ x: 138, y: 26 }],
      hotspot: { x: 138, y: 7, z: 46 },
      verbs: sache('radio', 'Am Knopf drehen', async (c) => {
        c.sfx('radio', { volume: 0.7 });
        await c.wait(c.settings.reducedMotion ? 200 : 900);
        c.sfx('dial');
      }),
    },
  },
  {
    id: 'haken',
    box: box(SR.hooks),
    texture: () => SRK.hooks,
    interact: { name: 'Tassenhaken', points: [{ x: 150, y: 27 }], hotspot: { x: 146, y: 3, z: 68 }, verbs: () => [tell(Z.HAKEN_TASSEN)] },
  },
  {
    id: 'rohr',
    box: box(SR.pipe),
    texture: (s) => (erledigt(s, 'wels') ? SRK.pipe1 : SRK.pipe0),
    interact: { name: 'Futterrohr W-1', points: [{ x: 166, y: 22 }], hotspot: { x: 164, y: 10, z: 54 }, verbs: sache('wels', 'Schild umdrehen', welsSchild) },
  },
  {
    id: 'uhr',
    box: box([SR.clock.x - 6, -2, SR.clock.z - 6, SR.clock.x + 6, 1, SR.clock.z + 6]),
    texture: null,
    embedded: true,
    interact: { name: 'Wanduhr', points: [{ x: 182, y: 18 }], hotspot: { x: SR.clock.x, y: 0, z: SR.clock.z + 9 }, verbs: () => [tell(Z.UHR)] },
  },
  {
    id: 'pflanze',
    box: box(SR.plant),
    texture: (s) => (erledigt(s, 'pflanze') ? SRK.plant1 : SRK.plant0),
    interact: {
      name: 'Zimmerpflanze',
      points: [{ x: 160, y: 112 }, { x: 178, y: 95 }],
      hotspot: { x: 178, y: 112, z: 44 },
      verbs: sache('pflanze', 'Abstauben', async (c) => {
        c.sfx('paper', { volume: 0.5, rate: 0.8 });
        await c.wait(c.settings.reducedMotion ? 100 : 500);
      }),
    },
  },
  {
    id: 'kiste',
    box: box(SR.kiste),
    texture: (s) => (kisteAuf(s) ? SRK.kiste1 : SRK.kiste0),
    interact: {
      name: 'Kiste 40-B',
      points: [{ x: 105, y: 53 }, { x: 88, y: 103 }],
      hotspot: { x: 104, y: 77, z: 34 },
      reach: 12,
      verbs: (ctx) => [{ id: 'use', label: geknickt(ctx.state) && !kisteAuf(ctx.state) ? 'Vorgang nachspielen' : 'Öffnen', primary: true, run: kiste }, tell(kisteAuf(ctx.state) ? KISTE_OFFEN : KISTE_ANSEHEN, false)],
    },
  },
  {
    id: 'tisch',
    box: box(SR.table),
    texture: () => SRK.table,
    interact: {
      name: 'Kartenspiel',
      points: [{ x: 126, y: 102 }],
      pick: box([99, 86, 16, 115, 94, 19]),
      hotspot: { x: 108, y: 90, z: 21 },
      verbs: () => [
        look(async (c) => {
          if (c.state.flag('k0.karten')) return c.say(...Z.TISCH_KURZ);
          await c.say(...Z.TISCH);
          c.setFlag('k0.karten');
        }),
      ],
    },
  },
  { id: 'stuhlF', box: box(SR.chairF), texture: () => SRK.chairF, interact: { name: 'Stuhl mit Sonne', points: [{ x: 58, y: 79 }], hotspot: { x: 72, y: 79, z: 28 }, verbs: () => [tell(Z.STUHL_F)] } },
  { id: 'stuhlN', box: box(SR.chairN), texture: () => SRK.chairN, interact: { name: 'Stuhl mit Mond', points: [{ x: 153, y: 79 }], hotspot: { x: 138, y: 79, z: 28 }, verbs: () => [tell(Z.STUHL_N)] } },
  {
    id: 'stuhlS',
    box: box(SR.chairS),
    texture: () => SRK.chairS,
    interact: {
      name: 'Grüner Stuhl',
      points: [{ x: 105, y: 119 }],
      hotspot: { x: 105, y: 104, z: 28 },
      verbs: () => [
        {
          id: 'use',
          label: 'Hinsetzen',
          primary: true,
          run: async (c) => c.say(...(spindAuf(c.state) ? Z.STUHL_S_BRIEF : Z.STUHL_S_SITZEN)),
        },
        tell(Z.STUHL_S, false),
      ],
    },
  },
  {
    id: 'lampe',
    box: box([SR.lamp.x - 8, SR.lamp.y - 8, SR.lamp.z - 2, SR.lamp.x + 8, SR.lamp.y + 8, SR.lamp.top]),
    texture: () => SRK.lampOn,
    interact: {
      name: 'Lampe über dem Tisch',
      points: [{ x: 121, y: 114 }],
      pick: box([SR.lamp.x - 8, SR.lamp.y - 8, SR.lamp.z - 2, SR.lamp.x + 8, SR.lamp.y + 8, SR.lamp.z + 9]),
      hotspot: { x: SR.lamp.x, y: SR.lamp.y, z: SR.lamp.z + 12 },
      verbs: sache('lampe', 'Birne festdrehen'),
    },
  },
  { id: 'schein', box: box([SR.lamp.x - 1, SR.lamp.y - 1, 17, SR.lamp.x + 1, SR.lamp.y + 1, SR.lamp.z]), texture: null },
  { id: 'gateA', box: box(GATE_BOXES.a), texture: () => SRK.gateA },
  { id: 'gateB', box: box(GATE_BOXES.b), texture: () => SRK.gateB },
  { id: 'gateTop', box: box(GATE_BOXES.top), texture: () => SRK.gateTop },
];

async function einschenken(c: ScriptCtx): Promise<void> {
  c.take('tasse');
  c.sfx('tink');
  await c.wait(c.settings.reducedMotion ? 100 : 400);
  c.sfx('bubbles', { volume: 0.7 });
  await erledige(c, 'tasse');
}

/** The sign is turned to SATT, turns itself back, and is turned a second time. */
async function welsSchild(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await c.cutscene(async () => {
    c.sfx('switch');
    c.scene.setPropBase('rohr', SRK.pipe1);
    await c.say(...WELS_SATT);
    await c.wait(rm ? 200 : 700);
    c.sfx('ratchet', { volume: 0.5 });
    c.scene.setPropBase('rohr', SRK.pipe0);
    await c.say(...WELS_DREHT);
    c.sfx('splash', { volume: 0.6 });
    await c.wait(rm ? 200 : 600);
    c.sfx('switch');
  });
}

// ---------------------------------------------------------------------------
// The lamp has a loose contact. In Morse code it says exactly what Nacht has written down.
// ---------------------------------------------------------------------------

const EISTEE = ['.', '..', '...', '-', '.', '.'];
const DOT = 200;
/** Moments at which the lamp is off, in ms from the start of the message. */
const AUS: Array<[number, number]> = [];
let t = 0;
for (const letter of EISTEE) {
  for (const sign of letter) {
    const len = sign === '.' ? DOT : DOT * 3;
    AUS.push([t, t + len]);
    t += len + DOT;
  }
  t += DOT * 2;
}
const RUNDE = t + 5200;
const lampeAus = (time: number): boolean => {
  const p = (time % RUNDE) - 3000;
  return AUS.some(([a, b]) => p >= a && p < b);
};

// ---------------------------------------------------------------------------
// T-01's second screen
// ---------------------------------------------------------------------------

function screenRaster(s: GameState, time: number, calm: boolean): Uint8Array {
  const { w, h } = NEBEN_SCREEN;
  const r = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) r[y * w + x] = y % 2 === 0 ? C.G0 : C.G1;
  if (alleErledigt(s)) {
    // It has no form for this either.
    for (const x of [6, 7, 12, 13]) for (const y of [4, 5]) r[y * w + x] = C.CYAN;
    for (const [x, y] of [[5, 9], [6, 10], [7, 11], [8, 11], [9, 11], [10, 11], [11, 11], [12, 11], [13, 10], [14, 9]]) r[y * w + x] = C.MINT;
    return r;
  }
  drawText(r, w, h, s.chapter === 1 ? 'NOCH' : 'PAUSE', s.chapter === 1 ? 2 : 1, 1, C.MINT);
  if (s.chapter === 1) drawText(r, w, h, 'DA', 6, 8, C.CYAN);
  else drawText(r, w, h, calm || Math.floor(time / 800) % 2 === 0 ? '21:40' : '21 40', 1, 8, C.CYAN);
  return r;
}

export const schichtraum = k1Room({
  id: 'schichtraum',
  title: 'Schichtraum',
  L: SR.L,
  W: SR.W,
  bg: SRK.bg,
  lighting: SR_LIGHTING,
  jobs: schichtraumJobs,
  props,
  solids: () => [rect(SR.lockers), rect(SR.counter), rect(SR.pipe), rect(SR.plant), rect(SR.table), rect(SR.chairF), rect(SR.chairN), rect(SR.chairS), rect(GATE_BOXES.a), rect(GATE_BOXES.b)],
  arrivals: SR.arrivals,
  exits,
  doors: [{ exit: 'gang', name: 'Tür zum Gang', box: [SR.door.x0, SR.W - 3, 0, SR.door.x1, SR.W, SR.door.h], hotspot: { x: 32, y: SR.W - 4, z: 30 }, look: 'Die Tür zum Gang. Sie steht einen Spalt offen, und zwar vermutlich seit elf Jahren.' }],
  ambience: () => 'humLit',
  status: (s) => `SEKTOR 0 · SCHICHTRAUM · BESCHWERDEN: ${geknickt(s) ? `${7 - anzahlErledigt(s)} VON 7` : '112'}`,
  lightingKey: (s, time, settings) => (erledigt(s, 'lampe') || !settings.flicker || settings.reducedMotion || !lampeAus(time) ? 'an' : 'aus'),
  onEnter: async (c) => {
    const s = c.state;
    if (s.flag('k0.raum')) return;
    const rm = c.settings.reducedMotion;
    await c.cutscene(async () => {
      await c.wait(rm ? 200 : 500);
      const [a, b, ...rest] = Z.RAUM_ZUERST;
      void c.panTo({ x: 105, y: 78, z: 26 }, rm ? 200 : 1800);
      await c.say(a, b);
      await c.panTo(T01_AT, rm ? 200 : 900);
      c.sfx('beep', { volume: 0.5 });
      await c.say(...rest);
      c.setFlag('k0.raum');
      await c.followPlayer(rm ? 200 : 800);
    });
  },
  setup: (c) => {
    const scene = c.scene;
    const art = k1Art('schichtraum');
    // T-01's second screen.
    const info = bakedInfo(`${SRK.neben}@an`);
    const S = NEBEN_SCREEN;
    const face = new FaceMapper(art.surfaces.get(SRK.neben)!, S.O, S.U, S.V, S.w, S.h, (m) => m === M.GLASS);
    const key = `sr.screen.${Phaser.Math.RND.uuid()}`;
    const tex = scene.textures.createCanvas(key, info.w, info.h)!;
    scene.attach('t01', scene.addOverlay(key, info.ox, info.oy), 1);
    let last = '';
    const draw = (time: number) => {
      const s = c.state;
      const calm = c.settings.reducedMotion || !c.settings.flicker;
      const state = `${alleErledigt(s)}:${calm ? 0 : Math.floor(time / 800) % 2}`;
      if (state === last) return;
      last = state;
      face.renderInto(tex.getContext(), screenRaster(s, time, calm));
      tex.refresh();
    };
    draw(0);
    // The light under the lamp goes with its loose contact.
    if (!scene.textures.exists('sr.cone')) {
      const k = lightCone(SR.lamp.x, SR.lamp.y, SR.lamp.z, 34, [C.BR2, C.BR4, C.PEACH], 0.42);
      addCanvasTexture(scene, 'sr.cone', k.cv, k.ox, k.oy);
    }
    const ci = bakedInfo('sr.cone');
    const cone = scene.attach('schein', scene.addOverlay('sr.cone', ci.ox, ci.oy).setBlendMode(Phaser.BlendModes.ADD), 1);
    let light = '';
    return {
      update: (_dt, time) => {
        draw(time);
        if (scene.lightId === light) return;
        light = scene.lightId;
        const on = light === 'an';
        scene.setPropBase('lampe', on ? SRK.lampOn : SRK.lampOff);
        cone.setVisible(on);
        if (!on) c.sfx('tink', { volume: 0.1 });
      },
      destroy: () => scene.textures.remove(key),
    };
  },
});
