/**
 * KAPITEL 0 · PLACE 1 – DIE WARTUNGSZELLE
 *
 * A dark cell, an old screen that says the player is already in the building, a shelf with two
 * regulations and a distribution board that wants everything one after another.
 * Props, collision, overlays, the opening and the room's response when power is back.
 */

import Phaser from 'phaser';
import type { Rect } from '../../core/collision';
import { toScreen } from '../../core/projection';
import { WZ, type Box3 } from '../../content/rooms/wartungszelle.layout';
import { ANFANG } from '../../content/k0/anlage';
import * as Z from '../../content/k0/zettel';
import { N } from '../../content/k1/lines';
import { bakedInfo } from '../../art/bake';
import { C } from '../../art/palette';
import { drawText } from '../../art/font';
import { drawScreenEmblem, screenEmblemState, type ScreenEmblemOpts } from '../../art/brand/screens';
import { DOOR_LAMP, LIGHTING, M3_CELL_FACE, PANEL_SPARK, TERMINAL_SCREEN } from '../../art/rooms/wartungszelle';
import { bakeWartungszelle, WZK, wzArt } from '../../art/rooms/wartungszelleBake';
import { drawMesswert, type Messwert } from '../../art/rooms/k0/zettel';
import { openKaffee } from '../k0/panels';
import { erledigt, hatLaufzettel, hatSicherung, signalDa, strom, szeneOffen } from '../k0/story';
import { amBildschirm, einmal, erstMelden, laufzettelLesen, stempeln, tell } from '../k0/szenen';
import type { GameState } from '../../state/gameState';
import type { ScriptCtx } from '../script';
import type { PropDef, RoomDef } from './types';

const box = (b: Box3) => ({ x0: b[0], y0: b[1], z0: b[2], x1: b[3], y1: b[4], z1: b[5] });
const rect = (b: Box3): Rect => ({ x0: b[0], y0: b[1], x1: b[3], y1: b[4] });

/** Animation overrides used by cutscenes (null = derive from world state). */
const anim: { door: string | null; lamp: 'red' | 'amber' | 'green' | null; fan: number; power: boolean | null; messwert: Messwert | null; klemme: boolean; takt: number } = {
  door: null,
  lamp: null,
  fan: 0,
  power: null,
  messwert: null,
  klemme: false,
  takt: 900,
};

const powered = (s: GameState) => anim.power ?? strom(s);
/** M-3 counts whoever is here. Nobody has ever found that out. */
const messwert = (s: GameState): Messwert | null => (powered(s) ? (anim.messwert ?? (signalDa(s) ? 2.5 : 1)) : null);

const cupHere = (s: GameState) => !s.flag('k0.tasse') && !erledigt(s, 'tasse');

function doorVariant(s: GameState): string {
  if (anim.door) return anim.door;
  const d = s.door('schleuse01');
  return WZK.door(d === 'OPEN' ? 'l8' : d === 'UNLOCKED' ? 'b0' : 'b3');
}

function doorLamp(s: GameState): 'red' | 'amber' | 'green' {
  if (anim.lamp) return anim.lamp;
  const d = s.door('schleuse01');
  return d === 'LOCKED' ? 'red' : d === 'POWERED' ? 'amber' : 'green';
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

const props: PropDef[] = [
  {
    id: 'terminal',
    box: box(WZ.terminal),
    texture: () => WZK.terminal,
    interact: {
      name: 'Bildschirm',
      points: [{ x: 41, y: 28 }],
      hotspot: { x: 41, y: 8, z: 44 },
      verbs: ({ state }) => [
        { id: 'use', label: hatLaufzettel(state) ? 'Nachfragen' : 'Melden', primary: true, run: amBildschirm },
        { id: 'list', label: 'Laufzettel ansehen', run: laufzettelLesen },
        tell((s) => [N(powered(s) ? 'Der alte Bildschirm. Er leuchtet ein bisschen heller als vorhin. Vielleicht liegt das am Strom.' : 'Ein alter Bildschirm mit gewölbtem Glas. Er ist warm, als wäre er nie ausgeschaltet gewesen.')], false),
      ],
    },
  },
  {
    id: 'panel',
    box: box(WZ.panel),
    texture: (s) => (s.flag('fuse.inserted') ? WZK.panelFuse : WZK.panelEmpty),
    interact: {
      name: 'Verteiler V-2',
      points: [{ x: 88, y: 18 }],
      hotspot: { x: 88, y: 5, z: 56 },
      verbs: ({ state: s }) => {
        if (strom(s)) return [tell(Z.NETZ_SPAETER)];
        if (s.flag('fuse.inserted')) return [{ id: 'use', label: 'Geräte einschalten', primary: true, run: openNetz }, tell(Z.VERTEILER_WARTET, false)];
        return [{ id: 'use', label: s.has('sicherung') ? 'Sicherung einsetzen' : 'Öffnen', primary: true, run: verteiler }, tell(Z.VERTEILER_LEER.slice(0, 1), false)];
      },
      accepts: (s, item) => item === 'sicherung' && !s.flag('fuse.inserted'),
      onItem: async (ctx, item) => {
        if (item !== 'sicherung' || ctx.state.flag('fuse.inserted')) return false;
        await verteiler(ctx);
        return true;
      },
    },
  },
  {
    id: 'door',
    box: box(WZ.doorBox),
    texture: (s) => doorVariant(s),
    interact: {
      name: 'Schleuse 0-1',
      points: [{ x: 142, y: 20 }],
      hotspot: { x: 142, y: 4, z: 62 },
      reach: 12,
      verbs: (ctx) => {
        const open = ctx.state.door('schleuse01') === 'OPEN';
        if (open) return [{ id: 'use', label: 'Hindurchgehen', primary: true, run: async (c) => void (await c.exit('exit')) }, tell([N('Das Schott steht offen. Dahinter beginnt ein schmaler Gang, und ein kühler Luftzug riecht ganz leicht nach Kaffee.')], false)];
        return [
          {
            id: 'use',
            label: 'Öffnen',
            primary: true,
            run: async (c) => {
              c.sfx('clank', { volume: 0.6 });
              await c.say(N('Das Schott rührt sich nicht. Vier dicke Riegel sitzen im Rahmen, und die bewegen sich nur mit Strom.'));
            },
          },
          tell([N('Ein schweres Schott, Kennung 0-1. Darüber glüht eine rote Lampe. Sie bedeutet: keine Energie.')], false),
        ];
      },
    },
  },
  {
    id: 'shelf',
    box: box(WZ.shelf),
    texture: (s) => WZK.shelf(hatSicherung(s) ? 'taken' : anim.klemme ? 'offen' : 'start'),
    tall: true,
    interact: {
      name: 'Regal R-2',
      points: [{ x: 24, y: 44 }],
      hotspot: { x: 8, y: 42, z: 66 },
      verbs: ({ state: s }) => (hatSicherung(s) ? [tell(Z.REGAL_SPAETER)] : [{ id: 'use', label: 'Dose F3 nehmen', primary: true, run: regal }, tell(Z.REGAL_ANSEHEN, false)]),
    },
  },
  {
    id: 'machine',
    box: box(WZ.machine),
    texture: () => WZK.machine,
    tall: true,
    interact: {
      name: 'Messwerk M-3',
      points: [
        { x: 96, y: 110 },
        { x: 126, y: 80 },
        { x: 96, y: 50 },
        { x: 66, y: 80 },
      ],
      hotspot: { x: 96, y: 80, z: 68 },
      reach: 12,
      verbs: () => [einmal('k0.m3', Z.M3_ZETTEL, Z.m3Kurz)],
    },
  },
  {
    id: 'transformer',
    box: box(WZ.transformer),
    texture: () => WZK.transformer,
    tall: true,
    interact: {
      name: 'Transformator TR-1',
      points: [
        { x: 172, y: 126 },
        { x: 150, y: 126 },
      ],
      hotspot: { x: 172, y: 101, z: 64 },
      reach: 12,
      verbs: () => [
        tell(Z.TRAFO),
        {
          id: 'use',
          label: 'Anlehnen',
          run: async (c) => {
            await c.say(Z.TRAFO_ANLEHNEN[0]);
            c.sfx('whir', { volume: 0.6, rate: 0.45 });
            await c.say(...Z.TRAFO_ANLEHNEN.slice(1));
          },
        },
      ],
    },
  },
  {
    id: 'bench',
    box: box(WZ.bench),
    texture: () => WZK.bench,
    interact: {
      name: 'Werkbank',
      points: [{ x: 30, y: 138 }],
      hotspot: { x: 10, y: 136, z: 26 },
      verbs: () => [
        {
          id: 'use',
          label: 'Wartungsbuch lesen',
          primary: true,
          run: async (c) => {
            c.sfx('paper', { volume: 0.6 });
            await c.app.openReader('WARTUNGSBUCH · ZELLE 03', Z.WARTUNGSBUCH, true);
          },
        },
        tell(Z.WERKBANK, false),
      ],
    },
  },
  {
    id: 'cup',
    box: box(WZ.cup),
    texture: (s) => (cupHere(s) ? WZK.cup : null),
    interact: {
      name: 'Tasse mit Stiften',
      points: [{ x: 30, y: 150 }],
      hotspot: { x: 12, y: 149, z: 34 },
      enabled: cupHere,
      verbs: () => [
        {
          id: 'take',
          label: 'Mitnehmen',
          primary: true,
          run: async (c) => {
            if (await erstMelden(c)) return;
            await c.say(...Z.TASSE_NEHMEN);
            c.setFlag('k0.tasse');
            c.give('tasse');
          },
        },
        tell(Z.TASSE_ANSEHEN, false),
      ],
    },
  },
  {
    id: 'tally',
    box: box(WZ.tally),
    texture: null,
    embedded: true,
    interact: {
      name: 'Striche an der Wand',
      points: [{ x: 28, y: 128 }],
      hotspot: { x: 1, y: 141, z: 48 },
      verbs: () => [tell(Z.STRICHE)],
    },
  },
  {
    id: 'fan',
    box: box(WZ.fan),
    texture: () => WZK.fan(anim.fan),
    interact: {
      name: 'Wandlüfter',
      points: [{ x: 16, y: 105 }],
      hotspot: { x: 3, y: 105, z: 50 },
      verbs: () => [einmal('k0.luefter', Z.LUEFTER, Z.LUEFTER_KURZ)],
    },
  },
  {
    id: 'lampA',
    box: { x0: WZ.lampA.x - 6, y0: WZ.lampA.y - 6, z0: WZ.lampA.z - 3, x1: WZ.lampA.x + 6, y1: WZ.lampA.y + 6, z1: 150 },
    texture: () => WZK.lamp('A', true),
    interact: {
      name: 'Hängelampe',
      points: [{ x: WZ.lampA.x, y: WZ.lampA.y + 8 }],
      pick: { x0: WZ.lampA.x - 5, y0: WZ.lampA.y - 5, z0: WZ.lampA.z - 3, x1: WZ.lampA.x + 5, y1: WZ.lampA.y + 5, z1: WZ.lampA.z + 6 },
      hotspot: { x: WZ.lampA.x, y: WZ.lampA.y, z: WZ.lampA.z + 10 },
      reach: 14,
      verbs: () => [tell(Z.lampeA)],
    },
  },
  {
    id: 'ladder',
    box: box(WZ.ladder),
    texture: () => WZK.ladder,
    interact: {
      name: 'Einstiegsleiter',
      points: [{ x: 43, y: 112 }],
      pick: { x0: WZ.ladder[0], y0: WZ.ladder[1], z0: 0, x1: WZ.ladder[3], y1: WZ.ladder[4], z1: 74 },
      hotspot: { x: 31, y: 115, z: 44 },
      verbs: () => [
        {
          id: 'use',
          label: 'Hochklettern',
          primary: true,
          run: async (c) => {
            for (const rate of [0.94, 0.97, 1]) {
              c.sfx('rung', { rate });
              await c.wait(c.settings.reducedMotion ? 60 : 260);
            }
            await c.say(...Z.leiterHoch(c.state));
          },
        },
        tell(Z.LEITER, false),
      ],
    },
  },
  { id: 'lampB', box: box(WZ.lampB), texture: (s) => WZK.lamp('B', powered(s)) },
  { id: 'lampC', box: box(WZ.lampC), texture: (s) => WZK.lamp('C', powered(s)) },
  {
    id: 'crates',
    box: box(WZ.crates),
    texture: () => WZK.crates,
    interact: {
      name: 'Transportkisten',
      points: [{ x: 178, y: 40 }],
      hotspot: { x: 178, y: 19, z: 32 },
      verbs: () => [tell(Z.KISTEN)],
    },
  },
  {
    id: 'grate',
    box: { x0: WZ.grate[0], y0: WZ.grate[1], z0: 0, x1: WZ.grate[2], y1: WZ.grate[3], z1: 0.5 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Abflussgitter',
      points: [{ x: 48, y: 128 }],
      hotspot: { x: 48, y: 140, z: 4 },
      verbs: () => [einmal('k0.takt', Z.GITTER_ABFLUSS, Z.GITTER_KURZ)],
    },
  },
  // Volumetric light cones (decor, depth-sorted like thin columns).
  { id: 'coneA', box: { x0: WZ.lampA.x - 1, y0: WZ.lampA.y - 1, z0: 0, x1: WZ.lampA.x + 1, y1: WZ.lampA.y + 1, z1: WZ.lampA.z }, texture: null },
];

// ---------------------------------------------------------------------------
// Scripts
// ---------------------------------------------------------------------------

const regalOrdentlich = (s: GameState): boolean => hatSicherung(s) || anim.klemme;

/** The shelf only hands out parts while it is tidy, and it has two ideas of what that means. */
async function regal(ctx: ScriptCtx): Promise<void> {
  if (await erstMelden(ctx)) return;
  const rm = ctx.settings.reducedMotion;
  await ctx.cutscene(async () => {
    await ctx.say(...Z.REGAL_ZUERST);
    // The little lamp gets faster and faster.
    for (let ms = 420; ms > 60; ms *= 0.74) {
      anim.takt = ms;
      ctx.sfx('tink', { volume: 0.4, rate: 1 + (420 - ms) / 600 });
      await ctx.wait(rm ? 40 : ms);
    }
    ctx.sfx('whir', { volume: 0.35, rate: 0.6 });
    await ctx.say(...Z.REGAL_SUMMT);
    ctx.sfx('relay');
    await ctx.wait(rm ? 100 : 500);
    anim.klemme = true;
    ctx.refresh();
    ctx.sfx('switch');
    await ctx.say(...Z.REGAL_AUF);
    ctx.sfx('tink');
    await ctx.say(...Z.SICHERUNG_ZETTEL);
    ctx.setFlag('fuse.taken');
    anim.klemme = false;
    ctx.refresh();
    ctx.give('sicherung');
  });
}

async function verteiler(ctx: ScriptCtx): Promise<void> {
  if (await erstMelden(ctx)) return;
  if (!ctx.state.has('sicherung')) {
    ctx.sfx('spark', { volume: 0.7 });
    return ctx.say(...Z.VERTEILER_LEER);
  }
  ctx.take('sicherung');
  ctx.sfx('clank');
  ctx.setFlag('fuse.inserted');
  await ctx.wait(250);
  ctx.sfx('relay');
  await ctx.say(...Z.SICHERUNG_DRIN);
  await openNetz(ctx);
}

async function openNetz(ctx: ScriptCtx): Promise<void> {
  const solved = await openKaffee(ctx);
  ctx.refresh();
  if (solved) await powerUp(ctx);
}

/** The room responds: first the coffee, then the lights, the machine and at last the door. */
async function powerUp(ctx: ScriptCtx): Promise<void> {
  const scene = ctx.scene;
  const rm = ctx.settings.reducedMotion;
  anim.power = false;
  // Told again after a reload, the screen was set up for a room that has power already: it follows the scene again.
  screen.mode = 'idle';
  await ctx.cutscene(async () => {
    anim.door = WZK.door('b3');
    anim.lamp = 'red';
    anim.messwert = 0;
    scene.overrideLight = 'dark';
    ctx.persist();
    ctx.refresh();
    ctx.sfx('relay');
    await ctx.wait(rm ? 200 : 700);
    ctx.sfx('bubbles', { volume: 0.5, rate: 0.8 });
    await ctx.say(...Z.KAFFEE_LAEUFT);
    // Power surge: tubes strike, stutter, then hold. The stutter lights and darkens the whole room, so it needs
    // „Bildschirmflackern“ as well: without it the light simply comes on.
    ctx.sfx('powerUp');
    const pattern = rm || !ctx.settings.flicker ? [0, 1] : [1, 0, 1, 0, 0, 1, 0, 1];
    for (const on of pattern) {
      scene.overrideLight = on ? 'lit' : 'dark';
      anim.power = !!on;
      ctx.refresh();
      if (on) ctx.sfx('tink', { volume: 0.7 });
      await ctx.wait(60 + Math.random() * 140);
    }
    anim.power = true;
    scene.overrideLight = 'lit';
    ctx.refresh();
    ctx.app.ambience('humLit');
    // M-3 wakes up, counts whoever is here, and gets it right.
    await ctx.panTo({ x: 96, y: 84, z: 34 }, rm ? 200 : 1000);
    await ctx.wait(rm ? 200 : 900);
    anim.messwert = 1;
    ctx.sfx('klack');
    ctx.refresh();
    await ctx.wait(rm ? 100 : 500);
    await ctx.say(...Z.M3_LAEUFT);
    await stempeln(ctx, 'strom');
    // Door: LOCKED → POWERED → UNLOCKED → OPEN, each step persisted.
    await ctx.panTo({ x: 142, y: 20, z: 24 }, rm ? 200 : 1000);
    ctx.state.setDoor('schleuse01', 'POWERED');
    anim.lamp = 'amber';
    ctx.persist();
    ctx.refresh();
    ctx.sfx('beep');
    await ctx.wait(650);
    for (const v of ['b2', 'b1', 'b0']) {
      anim.door = WZK.door(v);
      ctx.refresh();
      ctx.sfx('clank', { volume: 0.8 });
      await ctx.wait(230);
    }
    ctx.state.setDoor('schleuse01', 'UNLOCKED');
    anim.lamp = 'green';
    ctx.persist();
    ctx.refresh();
    await ctx.wait(500);
    ctx.sfx('door');
    for (let k = 1; k <= 8; k++) {
      anim.door = WZK.door(`l${k}`);
      ctx.refresh();
      await ctx.wait(rm ? 60 : 300);
    }
    ctx.state.setDoor('schleuse01', 'OPEN');
    anim.door = null;
    anim.lamp = null;
    anim.power = null;
    anim.messwert = null;
    ctx.persist();
    ctx.refresh();
    await ctx.wait(400);
    await ctx.followPlayer(rm ? 200 : 900);
    scene.overrideLight = null;
    await ctx.say(...Z.TUER_AUF);
    // Told to the end: from here on a reload has nothing to catch up on (see onEnter).
    ctx.setFlag(szeneOffen('strom'), false);
  });
}

async function intro(ctx: ScriptCtx): Promise<void> {
  const scene = ctx.scene;
  const veil = scene.veil;
  const rm = ctx.settings.reducedMotion;
  // Lights that stutter before they hold are flashes: with either setting they simply come on.
  const calm = rm || !ctx.settings.flicker;
  await ctx.cutscene(async () => {
    veil.alpha = 1;
    veil.clearHoles();
    screen.mode = 'off';
    const cam = scene.cameras.main;
    cam.stopFollow();
    const t = toScreen(41, 14, 30);
    cam.centerOn(t.sx, t.sy);
    await ctx.wait(rm ? 300 : 1100);
    // A faint mechanical sound.
    ctx.app.ambience('hum');
    ctx.sfx('relay', { volume: 0.6 });
    await ctx.wait(rm ? 300 : 1000);
    // An indicator light activates.
    const ind = veil.hole({ ...DOOR_LAMP }, 9, 0);
    ctx.sfx('beep', { volume: 0.5 });
    for (const v of calm ? [1] : [0.6, 0, 1]) {
      ind.on = v;
      await ctx.wait(90);
    }
    await ctx.wait(rm ? 300 : 900);
    // The old screen flickers to life.
    const th = veil.hole({ x: 41, y: 22, z: 26 }, 40, 0);
    ctx.sfx('terminal');
    const strikes: ReadonlyArray<readonly [on: number, ms: number]> = calm
      ? [[1, 0]]
      : [
          [1, 70],
          [0, 120],
          [0.7, 60],
          [0, 200],
          [1, 0],
        ];
    for (const [v, ms] of strikes) {
      th.on = v;
      screen.mode = v > 0 ? 'boot' : 'off';
      if (ms) await ctx.wait(ms);
    }
    // Manufacturer splash: the Team_Aperture emblem powers on, then the boot text.
    screen.mode = 'logo';
    screen.t = -1;
    await ctx.wait(rm ? 400 : 1500);
    screen.mode = 'boot';
    await ctx.wait(rm ? 300 : 600);
    screen.mode = 'unknown';
    ctx.app.ui.setStatus('SYSTEMSTATUS: UNBEKANNT');
    await ctx.app.ui.bigMessage('SYSTEMSTATUS: UNBEKANNT', rm ? 1400 : 2300);
    // The camera reveals the room and the figure in it.
    const reveal = veil.fadeTo(0, rm ? 400 : 2800);
    if (!rm) th.radius = 60;
    await Promise.all([reveal, ctx.followPlayer(rm ? 0 : 2800)]);
    veil.clearHoles();
    screen.mode = 'idle';
    ctx.setFlag('intro.done');
  });
  // Also for everyone who skipped the film: what this place is, and why you are in it.
  await ctx.say(...ANFANG);
  ctx.app.ui.showIntroHint();
}

// ---------------------------------------------------------------------------
// Terminal screen content (in-world)
// ---------------------------------------------------------------------------

const screen: { mode: 'off' | 'logo' | 'boot' | 'unknown' | 'rufen' | 'idle' | 'ok'; t: number } = { mode: 'idle', t: 0 };

/** After power returns, the screen alternates between its status and the emblem (ms). */
const OK_CYCLE = 9000;
const OK_LOGO_AT = 5600;

/**
 * The emblem phases of the screen: the manufacturer splash in the intro and, once powered, a
 * re-synced emblem every OK_CYCLE. `calm` (reduced motion or no flicker) shows the
 * settled emblem without the CRT boot flash and without the light pulse.
 */
function screenEmblemOpts(mode: typeof screen.mode, t: number, calm: boolean): ScreenEmblemOpts | null {
  let boot: number;
  if (mode === 'logo') boot = screen.t < 0 ? 0 : (t - screen.t) / 700;
  else if (mode === 'ok' && t % OK_CYCLE >= OK_LOGO_AT) boot = ((t % OK_CYCLE) - OK_LOGO_AT) / 550;
  else return null;
  return calm ? { ms: t, still: true, clear: C.G0 } : { ms: t, boot, clear: C.G0 };
}

function screenRaster(mode: typeof screen.mode, t: number, calm = false): Uint8Array {
  const w = TERMINAL_SCREEN.w;
  const hh = TERMINAL_SCREEN.h;
  const r = new Uint8Array(w * hh).fill(255);
  if (mode === 'off') return r;
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) r[y * w + x] = y % 2 === 0 ? C.G0 : C.G1;
  // Calm (reduced motion or no flicker): one picture per mode, so bar, exclamation mark and cursor stand still,
  // like the lamp on the shelf does.
  const frame = calm ? 0 : Math.floor(t / 220);
  const emblemOpts = screenEmblemOpts(mode, t, calm);
  if (emblemOpts) {
    drawScreenEmblem(r, w, hh, emblemOpts);
    return r;
  }
  if (mode === 'boot') {
    for (let row = 0; row < 7; row++) {
      const y = 1 + row * 2;
      const len = 3 + ((row * 7 + frame * 3) % 14);
      for (let x = 1; x < Math.min(w - 1, 1 + len); x++) if ((x + row) % 5 !== 0) r[y * w + x] = row === 0 ? C.CYAN : C.G2;
    }
    return r;
  }
  if (mode === 'unknown') {
    drawText(r, w, hh, 'SYS', 2, 2, C.MINT);
    if (frame % 2 === 0) drawText(r, w, hh, '???', 2, 9, C.CYAN);
    else drawText(r, w, hh, '???', 2, 9, C.MINT);
    return r;
  }
  if (mode === 'rufen') {
    // There is only one person it can mean.
    drawText(r, w, hh, 'SIE', Math.floor((w - 14) / 2), 3, C.MINT);
    if (frame % 6 < 3) for (let x = 3; x < w - 3; x++) r[12 * w + x] = C.AMBER;
    return r;
  }
  if (mode === 'ok') {
    drawText(r, w, hh, 'NETZ', 1, 1, C.MINT);
    drawText(r, w, hh, 'OK', 1, 8, C.CYAN);
    if (frame % 2 === 0) for (let x = 10; x < 13; x++) r[12 * w + x] = C.MINT;
    return r;
  }
  // idle: status bars with a warning and a blinking cursor.
  drawText(r, w, hh, 'V-2', 1, 1, C.MINT);
  if (frame % 4 < 2) drawText(r, w, hh, '!', 15, 1, C.AMBER);
  for (let row = 0; row < 3; row++) {
    const y = 8 + row * 2;
    const len = [12, 8, 15][row] - ((frame + row) % 3);
    for (let x = 1; x < len; x++) if ((x + row * 2) % 4 !== 0) r[y * w + x] = C.G2;
  }
  if (frame % 2 === 0) for (let x = 1; x < 4; x++) r[14 * w + x] = C.MINT;
  return r;
}

// ---------------------------------------------------------------------------
// Lighting rules
// ---------------------------------------------------------------------------

/** Irregular emergency-lamp flicker (deterministic). */
function flickerOn(time: number): boolean {
  const cycle = 6100;
  const t = time % (cycle * 3);
  const c = Math.floor(t / cycle);
  const p = t % cycle;
  const offs: Array<[number, number]> =
    c === 0
      ? [
          [3900, 3990],
          [4060, 4210],
        ]
      : c === 1
        ? [[2500, 2570]]
        : [
            [1200, 1260],
            [1330, 1420],
            [1480, 1700],
            [5200, 5260],
          ];
  return !offs.some(([a, b]) => p >= a && p < b);
}

// ---------------------------------------------------------------------------
// Room definition
// ---------------------------------------------------------------------------

export const wartungszelle: RoomDef = {
  id: 'wartungszelle',
  title: 'Wartungszelle 03',
  bounds: { x0: 0, y0: 0, x1: WZ.W, y1: WZ.D },
  bg: WZK.bg,
  lighting: LIGHTING,
  props,
  solids: (s) => [
    rect(WZ.terminal),
    rect(WZ.panel),
    { x0: 120, y0: 0, x1: 127, y1: 7 },
    { x0: 157, y0: 0, x1: 164, y1: 7 },
    // The shut bulkhead fills its recess: whoever walked in there with the keys vanished behind the door's picture.
    ...(s.door('schleuse01') === 'OPEN' ? [] : [{ x0: 127, y0: 0, x1: 157, y1: 8 }]),
    rect(WZ.shelf),
    rect(WZ.fan),
    rect(WZ.machine),
    rect(WZ.transformer),
    rect(WZ.bench),
    rect(WZ.crates),
    rect(WZ.ladder),
    ...WZ.columnsLeft.map(rect),
    ...WZ.columnsRight.map(rect),
  ],
  lightingKey: (s, time, settings) => {
    if (powered(s)) return 'lit';
    if (!settings.flicker || settings.reducedMotion) return 'dark';
    return flickerOn(time) ? 'dark' : 'darkOff';
  },
  arrivals: {
    start: { x: WZ.spawn.x, y: WZ.spawn.y, facing: 'NE' },
    fromSchleuse: { x: 142, y: 24, facing: 'SW' },
  },
  camera: () => wzArt().bounds,
  status: (s) =>
    !s.flag('intro.done')
      ? 'SYSTEMSTATUS: UNBEKANNT'
      : `SEKTOR 0 · WARTUNGSZELLE 03 · NETZ B: ${strom(s) ? 'AKTIV' : 'UNTERBROCHEN'}`,
  exits: [
    {
      id: 'exit',
      rect: { x0: 128, y0: 0, x1: 156, y1: 9 },
      approach: { x: 142, y: 5.5 },
      to: 'schleuse',
      arrival: 'fromZelle',
      active: (s) => s.door('schleuse01') === 'OPEN',
      before: (ctx) => ctx.sfx('step'),
    },
  ],
  bake: async (scene, progress) => {
    await bakeWartungszelle(scene, progress);
  },
  onEnter: async (ctx, arrival) => {
    const s = ctx.state;
    // The board is solved, but the game was closed (or left for the menu) before the room had finished answering:
    // coffee, light, M-3, the stamp and the door are told again from the dark, so none of it is lost.
    const offen = s.flag(szeneOffen('strom'));
    ctx.app.ambience(powered(s) && !offen ? 'humLit' : 'hum');
    if (!s.flag('intro.done') && arrival !== 'fromSchleuse') await intro(ctx);
    else ctx.app.ui.setStatus(wartungszelle.status(s));
    if (offen) await powerUp(ctx);
  },
  setup: (ctx) => setupOverlays(ctx),
};

// ---------------------------------------------------------------------------
// Overlays: screen, rotor, lamps, cones, sparks, dust, fan
// ---------------------------------------------------------------------------

function setupOverlays(ctx: ScriptCtx) {
  const scene = ctx.scene;
  const s = ctx.state;
  const art = wzArt();
  anim.door = null;
  anim.lamp = null;
  anim.power = null;
  anim.messwert = null;
  anim.klemme = false;
  anim.takt = 900;
  screen.mode = s.flag('intro.done') || scene.attract ? (powered(s) ? 'ok' : 'idle') : 'off';

  // Terminal screen (CanvasTexture redrawn a few times per second).
  const termInfo = bakedInfo(`${WZK.terminal}@dark`);
  const screenKey = `${WZK.screen}.${Phaser.Math.RND.uuid()}`;
  const screenTex = scene.textures.createCanvas(screenKey, termInfo.w, termInfo.h)!;
  scene.attach('terminal', scene.addOverlay(screenKey, termInfo.ox, termInfo.oy), 1);
  let lastScreen = '';
  const drawScreen = (time: number) => {
    const mode = screen.mode !== 'idle' ? screen.mode : powered(s) ? 'ok' : hatLaufzettel(s) || scene.attract ? 'idle' : 'rufen';
    if (mode === 'logo' && screen.t < 0) screen.t = time;
    const calm = ctx.settings.reducedMotion || !ctx.settings.flicker;
    const emblemOpts = screenEmblemOpts(mode, time, calm);
    const key = emblemOpts ? `${mode}:${screenEmblemState(emblemOpts)}` : `${mode}:${calm ? 0 : Math.floor(time / 220)}`;
    if (key === lastScreen) return;
    lastScreen = key;
    art.screen.renderInto(screenTex.getContext(), screenRaster(mode, time, calm));
    screenTex.refresh();
  };

  // Six lamps on V-2, one for every device.
  const panelInfo = bakedInfo(`${WZK.panelEmpty}@dark`);
  const gridKey = `${WZK.panelGrid}.${Phaser.Math.RND.uuid()}`;
  const gridTex = scene.textures.createCanvas(gridKey, panelInfo.w, panelInfo.h)!;
  scene.attach('panel', scene.addOverlay(gridKey, panelInfo.ox, panelInfo.oy), 1);
  const drawGrid = () => {
    const ctx2 = gridTex.getContext();
    ctx2.clearRect(0, 0, panelInfo.w, panelInfo.h);
    if (s.flag('fuse.inserted') || strom(s)) {
      const { round, on } = s.k0.kaffee;
      ctx2.drawImage(art.renderPanelGrid([0, 1, 2, 3, 4, 5].map((i) => (strom(s) ? C.MINT : round > 0 && on.includes(i) ? C.MINT : C.RED_D))), 0, 0);
    }
    gridTex.refresh();
  };

  // The figure on M-3.
  const m3Info = bakedInfo(`${WZK.machine}@dark`);
  const m3Key = `${WZK.messwert}.${Phaser.Math.RND.uuid()}`;
  const m3Tex = scene.textures.createCanvas(m3Key, m3Info.w, m3Info.h)!;
  scene.attach('machine', scene.addOverlay(m3Key, m3Info.ox, m3Info.oy), 3);
  let lastWert: Messwert | null | undefined;
  const drawM3 = () => {
    const wert = messwert(s);
    if (wert === lastWert) return;
    lastWert = wert;
    const { w, h } = M3_CELL_FACE;
    const face = new Uint8Array(w * h).fill(wert === null ? 255 : C.BR0);
    if (wert !== null) drawMesswert(face, w, h, wert, C.AMBER);
    art.messwert.renderInto(m3Tex.getContext(), face);
    m3Tex.refresh();
  };

  // Door indicator lamp.
  const doorInfo = bakedInfo(`${WZK.door('b3')}@dark`);
  const doorLampImg = scene.attach('door', scene.addOverlay(WZK.doorLamp('red'), doorInfo.ox, doorInfo.oy), 1);
  let lampBlink = 0;

  // The little lamp on shelf R-2.
  const shelfInfo = bakedInfo(`${WZK.shelf('start')}@dark`);
  const shelfLamp = scene.attach('shelf', scene.addOverlay(WZK.shelfLamp('red'), shelfInfo.ox, shelfInfo.oy), 1);

  // Machine rotor + lamps.
  const machInfo = bakedInfo(`${WZK.machine}@dark`);
  const rotor = scene.attach('machine', scene.addOverlay(WZK.rotor(0), machInfo.ox, machInfo.oy), 1);
  const machLamps = scene.attach('machine', scene.addOverlay(WZK.machineLamps, machInfo.ox, machInfo.oy), 2);

  // Light cone + dust.
  const coneInfo = bakedInfo(WZK.cone('A'));
  const coneA = scene.attach('coneA', scene.addOverlay(coneInfo.key, coneInfo.ox, coneInfo.oy).setBlendMode(Phaser.BlendModes.ADD), 1);
  const dust = scene.add.particles(0, 0, 'px.peach', {
    x: { min: -22, max: 22 },
    y: { min: -60, max: 0 },
    lifespan: 5200,
    speedY: { min: 1, max: 4 },
    speedX: { min: -2, max: 2 },
    alpha: { onEmit: () => 0, onUpdate: (_p: unknown, _k: string, t: number) => Math.sin(t * Math.PI) * 0.7 },
    frequency: 650,
    blendMode: Phaser.BlendModes.ADD,
  });
  const lampScreen = toScreen(WZ.lampA.x, WZ.lampA.y, 30);
  dust.setPosition(Math.round(lampScreen.sx), Math.round(lampScreen.sy));
  scene.attach('coneA', dust, 2);
  if (ctx.settings.reducedMotion || ctx.settings.lite) dust.stop();

  // Sparks from the empty fuse socket.
  const sp = toScreen(PANEL_SPARK.x, PANEL_SPARK.y, PANEL_SPARK.z);
  const sparks = scene.add.particles(Math.round(sp.sx), Math.round(sp.sy), 'px.white', {
    lifespan: { min: 180, max: 420 },
    speed: { min: 18, max: 55 },
    angle: { min: 20, max: 160 },
    gravityY: 160,
    quantity: 1,
    emitting: false,
    blendMode: Phaser.BlendModes.ADD,
    tint: [0xffffff, 0xffd5c2, 0x3cf2e2, 0xe9b44c],
  });
  scene.attach('panel', sparks, 3);
  let sparkTimer = 1200;

  let fanTimer = 0;
  let lastLight = '';
  let rotorFrame = 0;
  let rotorTimer = 0;

  let pieps = 2.5;

  const refresh = () => {
    drawGrid();
    drawM3();
    const p = powered(s);
    rotor.setVisible(p);
    machLamps.setVisible(p);
    doorLampImg.setTexture(WZK.doorLamp(doorLamp(s)));
    shelfLamp.setTexture(WZK.shelfLamp(regalOrdentlich(s) ? 'green' : 'red'));
  };
  refresh();

  return {
    refresh,
    update: (dt: number, time: number) => {
      drawScreen(time);
      // Lamp A follows the flicker; the cone fades with it.
      if (scene.lightId !== lastLight) {
        lastLight = scene.lightId;
        const on = lastLight !== 'darkOff';
        scene.setPropBase('lampA', WZK.lamp('A', on));
        coneA.setVisible(on);
        if (lastLight === 'darkOff') ctx.sfx('tink', { volume: 0.15 });
      }
      // Fan turns even without power.
      fanTimer += dt;
      const fanStep = powered(s) ? 0.07 : 0.16;
      if (fanTimer > fanStep) {
        fanTimer = 0;
        anim.fan = (anim.fan + 1) % 4;
        scene.setPropBase('fan', WZK.fan(anim.fan));
      }
      if (powered(s)) {
        rotorTimer += dt;
        if (rotorTimer > 0.09) {
          rotorTimer = 0;
          rotorFrame = (rotorFrame + 1) % 8;
          rotor.setTexture(WZK.rotor(rotorFrame));
        }
      }
      // Red lamp breathes while locked.
      lampBlink += dt;
      if (doorLamp(s) === 'red') doorLampImg.setAlpha(ctx.settings.reducedMotion ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(lampBlink * 1.6)));
      else doorLampImg.setAlpha(1);
      // The one on the shelf blinks until its regulations are being looked into.
      shelfLamp.setVisible(regalOrdentlich(s) || ctx.settings.reducedMotion || !ctx.settings.flicker || Math.floor(time / anim.takt) % 2 === 0);
      // It clears its throat until somebody reports.
      if (!hatLaufzettel(s) && s.flag('intro.done') && !scene.attract && !ctx.app.ui.blocking) {
        pieps -= dt;
        if (pieps <= 0) {
          pieps = 4.5;
          ctx.sfx('beep', { volume: 0.28 });
        }
      }
      // Sparks while the socket is empty.
      if (!s.flag('fuse.inserted') && !scene.attract) {
        sparkTimer -= dt * 1000;
        if (sparkTimer <= 0) {
          sparkTimer = 900 + Math.random() * 2600;
          sparks.explode(ctx.settings.reducedMotion ? 2 : 4 + Math.floor(Math.random() * 6));
          const d = Math.hypot(scene.player.x - PANEL_SPARK.x, scene.player.y - PANEL_SPARK.y);
          if (scene.veil.alpha < 0.5) ctx.sfx('spark', { volume: Math.max(0.15, 1 - d / 160) });
        }
      }
    },
    destroy: () => {
      scene.textures.remove(screenKey);
      scene.textures.remove(gridKey);
      scene.textures.remove(m3Key);
    },
  };
}
