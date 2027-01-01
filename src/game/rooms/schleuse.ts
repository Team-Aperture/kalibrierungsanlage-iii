/**
 * KAPITEL 0 · PLACE 2 – HINTER DER SCHLEUSE
 *
 * The observation walkway above the machine hall. Next to the entrance the door of the break
 * room stands open; a lattice gate blocks the way until its shaft has three discs that get
 * along. Behind it: the desk for the signature, and T-07 with the signal that ends the chapter.
 * Kapitel 1 begins at the far end, when somebody opens Schleuse 0-2 from the other side.
 */

import Phaser from 'phaser';
import type { Rect } from '../../core/collision';
import { toScreen } from '../../core/projection';
import { SL } from '../../content/rooms/schleuse.layout';
import type { Box3 } from '../../content/rooms/wartungszelle.layout';
import { ANZEIGE, ANZEIGE_M3 } from '../../content/k0/bestaetigung';
import { LICHT_AN, M3_HALB, M3_STEIGT, MESSWERT, PULT_ANSEHEN, STILLE, T07_ZUERST_PULT, ZEUGNIS, ZEUGNIS_TITEL } from '../../content/k0/pult';
import * as Z from '../../content/k0/zettel';
import { bakedInfo } from '../../art/bake';
import { drawText } from '../../art/font';
import { drawScreenEmblem } from '../../art/brand/screens';
import { C } from '../../art/palette';
import { drawMesswert, type Messwert } from '../../art/rooms/k0/zettel';
import { LIGHTING, M3_FACE, PENDANTS, PISTON_FRAMES, SENSOR_EYE, T07_SCREEN, TUBE_Z, WALKWAY_BOX } from '../../art/rooms/schleuse';
import { bakeSchleuse, DOOR2_FRAMES, GATE_FRAMES, SLK, slArt } from '../../art/rooms/schleuseBake';
import { BEIDE, G, L, N, R } from '../../content/k1/lines';
import type { GameState } from '../../state/gameState';
import { openWelle } from '../k0/panels';
import { akteGelesen, eingetragen, getan, hatLaufzettel, signalDa, spindAuf, stempel, szeneOffen } from '../k0/story';
import { akteLesen, amBildschirm, anmelden, bestaetigungLesen, einmal, kamera9, laufzettelLesen, sache, stempeln, tell, unterschreiben } from '../k0/szenen';
import type { ScriptCtx } from '../script';
import type { PropDef, RoomDef, Verb } from './types';

const box = (b: Box3) => ({ x0: b[0], y0: b[1], z0: b[2], x1: b[3], y1: b[4], z1: b[5] });
const rect = (b: Box3): Rect => ({ x0: b[0], y0: b[1], x1: b[3], y1: b[4] });

/** Cutscene overrides. */
const anim = {
  gate: null as number | null,
  pistons: true,
  fan: 0,
  pistonFrame: 0,
  lightsOff: new Set<string>(),
  pattern: false,
  door2: null as number | null,
  messwert: null as Messwert | null,
};

const ch1 = (s: GameState) => s.chapter === 1;
const door2Open = (s: GameState) => ch1(s) && s.door('schleuse02') === 'OPEN';
function door2Frame(s: GameState): number {
  if (anim.door2 !== null) return anim.door2;
  return door2Open(s) ? DOOR2_FRAMES : 0;
}

const gateOpen = (s: GameState) => s.door('schott02') === 'OPEN';
/** The hall stands still from the signal on. */
const still = (s: GameState) => signalDa(s) || !anim.pistons;
/** Whoever is here, in persons. Two heads on one body make one and a half. */
const messwert = (s: GameState): Messwert => anim.messwert ?? (signalDa(s) ? 2.5 : 1);
/** The confirmation hangs out of the desk. */
const streifen = (s: GameState) => ch1(s) && eingetragen(s) && !s.flag('k0.unterwegs');

function gateFrame(s: GameState): number {
  if (anim.gate !== null) return anim.gate;
  return gateOpen(s) ? GATE_FRAMES : 0;
}

function lockerState(s: GameState): 'closed' | 'crank' | 'empty' {
  if (!spindAuf(s)) return 'closed';
  return s.flag('crank.taken') ? 'empty' : 'crank';
}

// ---------------------------------------------------------------------------
// Texts
// ---------------------------------------------------------------------------

function t07Lines(s: GameState): string[] {
  if (!signalDa(s))
    return [
      '~T-07 · KANALÜBERWACHUNG',
      '~----------------------------------',
      ' KANAL 0 ............ LAUSCHT',
      eingetragen(s) ? ' AUSKÜNFTE .......... FREIGEGEBEN' : 'xAUSKÜNFTE .......... NICHT FÜR TESTPERSONEN',
      ...(eingetragen(s) ? [] : ['!WER DA?']),
      '_',
    ];
  return [
    '~T-07 · KANALÜBERWACHUNG',
    '~----------------------------------',
    '!EINGANG ............ KANAL 0',
    ' QUELLE ............. NICHT ZUORDENBAR',
    ' KENNUNG ............ —',
    ' DAUER .............. 00:00:06',
    ' INHALT ............. #.##. .#..# ##.#. ..###',
    ' STATUS ............. GESPEICHERT',
    '~----------------------------------',
    '~WEITERLEITUNG: GESPERRT',
  ];
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

const walkwayPts = (x: number) => [{ x, y: 30 }];

const props: PropDef[] = [
  { id: 'walkway', box: box(WALKWAY_BOX), texture: () => SLK.walkway },
  { id: 'railing', box: box(SL.railing), texture: () => SLK.railing },
  { id: 'endRailing', box: { x0: SL.L - 2, y0: 0, z0: 0, x1: SL.L, y1: SL.Wd, z1: 13 }, texture: () => SLK.endRailing },
  {
    id: 'overlook',
    box: { x0: 16, y0: 36, z0: 0, x1: 84, y1: 42, z1: 14 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Geländer',
      points: walkwayPts(50),
      hotspot: { x: 50, y: 39, z: 16 },
      verbs: (ctx) => [still(ctx.state) ? tell(Z.GELAENDER_STILL) : einmal('k0.gelaender', Z.GELAENDER, Z.GELAENDER_KURZ)],
    },
  },
  ...SL.pistons.map(
    (px, i): PropDef => ({
      id: `piston${i}`,
      box: { x0: px - 13, y0: SL.pistonY - 13, z0: -SL.PD, x1: px + 13, y1: SL.pistonY + 13, z1: -20 },
      texture: () => SLK.piston(i, anim.pistonFrame),
      interact: {
        name: `Kolben ${i + 1}`,
        points: walkwayPts(px - 20),
        hotspot: { x: px, y: SL.pistonY, z: -14 },
        reach: 14,
        verbs: () => [tell((s) => (still(s) ? Z.KOLBEN_STILL : Z.KOLBEN)[i])],
      },
    }),
  ),
  {
    id: 'fanBig',
    box: { x0: SL.fan.cx - SL.fan.r, y0: 0, z0: SL.fan.cz - SL.fan.r, x1: SL.fan.cx + SL.fan.r, y1: 1.5, z1: SL.fan.cz + SL.fan.r },
    texture: () => SLK.fan(anim.fan),
    interact: {
      name: 'Großer Lüfter',
      points: walkwayPts(SL.fan.cx),
      hotspot: { x: SL.fan.cx, y: 2, z: SL.fan.cz + SL.fan.r + 2 },
      reach: 14,
      verbs: (ctx) => [still(ctx.state) ? tell(Z.GROSSER_LUEFTER_STILL) : einmal('k0.gross', Z.GROSSER_LUEFTER, Z.GROSSER_LUEFTER_KURZ)],
    },
  },
  {
    id: 'tanks',
    box: { x0: SL.tanks.x0, y0: SL.tanks.y - 46, z0: -SL.PD, x1: SL.tanks.x1, y1: SL.tanks.y + 14, z1: SL.tanks.z + SL.tanks.r },
    texture: null,
    embedded: true,
    interact: {
      name: 'Druckbehälter',
      points: walkwayPts(36),
      hotspot: { x: 60, y: SL.tanks.y - 16, z: SL.tanks.z + SL.tanks.r + 4 },
      reach: 16,
      verbs: () => [tell(Z.TANKS)],
    },
  },
  {
    id: 'wandbild',
    box: { x0: -2, y0: 70, z0: 8, x1: 1, y1: 118, z1: 56 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Wandbild',
      points: [{ x: 14, y: 30 }],
      hotspot: { x: 0, y: 94, z: 60 },
      reach: 16,
      verbs: () => [
        tell([
          N('Ein Emblem, groß auf die Hallenwand gemalt und halb abgeblättert: ein kleiner Roboter mit rotem Auge und ein großer mit grünem. Sie klatschen sich ab.'),
          N('Der Ring ist mit Leuchtfarbe gemalt, links rot, rechts grün. Er glimmt noch.'),
        ]),
      ],
    },
  },
  {
    id: 'entrance',
    box: { x0: -2, y0: SL.entrance.y0, z0: 0, x1: 1, y1: SL.entrance.y1, z1: SL.entrance.h },
    texture: null,
    embedded: true,
    interact: {
      name: 'Schleuse 0-1',
      points: [{ x: 12, y: 24 }],
      hotspot: { x: 0, y: 21, z: SL.entrance.h + 4 },
      reach: 12,
      verbs: () => [{ id: 'use', label: 'Zurückgehen', primary: true, run: async (c) => void (await c.exit('back')) }, tell(Z.ZURUECK, false)],
    },
  },
  {
    id: 'pause',
    box: { x0: SL.pause.x0, y0: -2, z0: 0, x1: SL.pause.x1, y1: 1, z1: SL.pause.h },
    texture: null,
    embedded: true,
    interact: {
      name: 'Tür zum Pausenraum',
      points: [{ x: 18, y: 13 }],
      hotspot: { x: 16, y: 0, z: SL.pause.h + 14 },
      reach: 12,
      verbs: () => [
        { id: 'use', label: 'Hineingehen', primary: true, run: async (c) => void (await c.exit('pause')) },
        tell([N('Eine Tür, die einen Spalt offen steht. Darüber leuchtet ein Schild: PAUSE. Von drinnen kommt warmes Licht, und es riecht nach Kaffee.')], false),
      ],
    },
  },
  {
    id: 'locker',
    box: box(SL.locker),
    texture: (s) => SLK.locker(lockerState(s)),
    interact: {
      name: 'Spind 3',
      // In front of the right half of the door: further left one stands behind the post of the crane.
      points: [{ x: 72, y: 22 }],
      hotspot: { x: 66, y: 6, z: 50 },
      verbs: (ctx) => {
        const s = ctx.state;
        const st = lockerState(s);
        if (st === 'closed') return [{ id: 'use', label: s.has('spindschluessel') ? 'Aufschließen' : 'Öffnen', primary: true, run: spind }, tell(Z.SPIND_ANSEHEN, false)];
        const zeugnis: Verb = { id: 'zeugnis', label: 'Zeugnis lesen', run: zeugnisLesen };
        if (st === 'crank') return [{ id: 'take', label: 'Kurbel nehmen', primary: true, run: kurbelNehmen }, zeugnis, tell(Z.SPIND_KURBEL, false)];
        return [tell(Z.SPIND_LEER), zeugnis];
      },
      accepts: (s, item) => item === 'spindschluessel' && !spindAuf(s),
      onItem: async (ctx, item) => {
        if (item !== 'spindschluessel' || spindAuf(ctx.state)) return false;
        await spind(ctx);
        return true;
      },
    },
  },
  {
    id: 'clipboard',
    box: box(SL.clipboard),
    texture: null,
    embedded: true,
    interact: {
      name: 'Kolbenprotokoll',
      points: [{ x: 91, y: 18 }],
      hotspot: { x: 91, y: 1, z: 40 },
      verbs: () => [
        {
          id: 'use',
          label: 'Lesen',
          primary: true,
          run: async (c) => {
            c.sfx('paper', { volume: 0.6 });
            await c.app.openReader('KOLBENPROTOKOLL · B-0', Z.PROTOKOLL, true);
          },
        },
        tell(Z.PROTOKOLL_ANSEHEN, false),
      ],
    },
  },
  {
    id: 'sensor',
    box: box(SL.sensor),
    texture: () => SLK.sensor,
    interact: {
      name: 'Rote Linse',
      points: [{ x: 108, y: 20 }],
      hotspot: { x: 108, y: 3, z: 68 },
      reach: 14,
      verbs: () => [
        { id: 'use', label: 'Nachfragen', primary: true, run: amBildschirm },
        {
          id: 'winken',
          label: 'Winken',
          run: async (c) => {
            const [zuerst, ...dann] = Z.linseWinken(c.state);
            await c.say(zuerst);
            c.sfx('beep', { volume: 0.4 });
            await c.say(...dann);
          },
        },
        { id: 'list', label: 'Laufzettel ansehen', run: laufzettelLesen },
        tell(Z.LINSE, false),
      ],
    },
  },
  {
    id: 'gateBox',
    box: box(SL.gateBox),
    texture: (s) => SLK.gateBox(s.flag('crank.in') || gateOpen(s)),
    interact: {
      name: 'Kasten am Gitter',
      points: [{ x: 134, y: 18 }],
      hotspot: { x: 134, y: 4, z: 44 },
      verbs: (ctx) => {
        const s = ctx.state;
        if (gateOpen(s)) return [tell(Z.KASTEN_FERTIG)];
        if (s.flag('crank.in')) return [{ id: 'use', label: 'Scheiben einstellen', primary: true, run: welle }, tell(Z.KASTEN_WELLE, false)];
        if (s.has('kurbel')) return [{ id: 'use', label: 'Kurbel einsetzen', primary: true, run: kurbelEinsetzen }, tell(Z.kastenZettel, false)];
        return [tell(Z.kastenZettel)];
      },
      accepts: (s, item) => item === 'kurbel' && !s.flag('crank.in'),
      onItem: async (ctx, item) => {
        if (item !== 'kurbel' || ctx.state.flag('crank.in')) return false;
        await kurbelEinsetzen(ctx);
        return true;
      },
    },
  },
  {
    id: 'gate',
    box: box(SL.gate),
    texture: (s) => SLK.gate(gateFrame(s)),
    tall: true,
    interact: {
      name: 'Sperrgitter',
      points: [{ x: 168, y: 24 }],
      hotspot: { x: 180, y: 20, z: 52 },
      reach: 12,
      verbs: (ctx) => {
        const s = ctx.state;
        if (gateOpen(s)) return [tell(Z.GITTER_OBEN)];
        if (s.has('kurbel') || s.flag('crank.in')) return [{ id: 'use', label: 'Zum Kasten gehen', primary: true, run: async (c) => ((await c.walkTo(134, 18)) ? (s.flag('crank.in') ? welle(c) : kurbelEinsetzen(c)) : undefined) }, tell(Z.GITTER_ZU, false)];
        return [
          {
            id: 'use',
            label: 'Anheben',
            primary: true,
            run: async (c) => {
              c.sfx('clank', { volume: 0.5 });
              await c.say(...Z.GITTER_HEBEN);
            },
          },
          tell(Z.GITTER_ZU, false),
        ];
      },
      accepts: (s, item) => item === 'kurbel' && !s.flag('crank.in'),
      onItem: async (ctx, item) => {
        if (item !== 'kurbel' || ctx.state.flag('crank.in')) return false;
        if (await ctx.walkTo(134, 18)) await kurbelEinsetzen(ctx);
        return true;
      },
    },
  },
  {
    id: 'tools',
    box: box(SL.tools),
    texture: (s) => SLK.tools(getan(s, 'haken')),
    interact: {
      name: 'Werkzeugwand',
      points: [{ x: 194, y: 24 }],
      hotspot: { x: 195, y: 2, z: 52 },
      verbs: sache('haken', '14er-Schlüssel aufhängen'),
    },
  },
  {
    id: 'wrench',
    box: box(SL.wrench),
    texture: (s) => (getan(s, 'haken') ? null : SLK.wrench),
    interact: {
      name: 'Schraubenschlüssel',
      points: [{ x: 195, y: 25 }],
      hotspot: { x: 195, y: 12, z: 8 },
      enabled: (s) => !getan(s, 'haken'),
      // Last in the action bar only (the wall it belongs to comes first there): a finger on the wrench means the wrench.
      aside: 'bar',
      verbs: sache('haken', 'Aufheben und aufhängen'),
    },
  },
  {
    id: 'crates',
    box: box(SL.crates),
    texture: () => SLK.crates,
    interact: { name: 'Kisten', points: [{ x: 213, y: 25 }], hotspot: { x: 213, y: 7, z: 22 }, verbs: () => [tell(Z.STIFTE)] },
  },
  {
    id: 'desk',
    box: box(SL.desk),
    texture: (s) => SLK.desk(streifen(s)),
    interact: {
      name: 'Pult',
      points: [{ x: 237, y: 23 }],
      hotspot: { x: 237, y: 6, z: 28 },
      verbs: (ctx) => {
        const s = ctx.state;
        const ansehen = tell(PULT_ANSEHEN, false);
        if (!eingetragen(s)) return [{ id: 'use', label: akteGelesen(s) ? 'Unterschreiben' : 'Akte lesen', primary: true, run: pult }, ansehen];
        const akte: Verb = { id: 'akte', label: 'Akte lesen', primary: !streifen(s), run: akteLesen };
        const film: Verb = { id: 'film', label: 'Kamera 9 noch einmal ansehen', run: kamera9 };
        return streifen(s) ? [{ id: 'use', label: s.flag('k0.bestaetigung') ? 'Bestätigung noch einmal lesen' : 'Papierstreifen lesen', primary: true, run: bestaetigungLesen }, akte, film, ansehen] : [akte, film, ansehen];
      },
    },
  },
  {
    id: 'm3',
    box: box(SL.m3),
    texture: () => SLK.repeater,
    interact: {
      name: 'Anzeige M-3',
      points: [{ x: 246, y: 24 }],
      hotspot: { x: 238, y: 2, z: 60 },
      aside: true,
      verbs: () => [tell((s) => (messwert(s) === 2.5 ? Z.anzeigeM3Spaeter(s) : Z.ANZEIGE_M3))],
    },
  },
  {
    id: 't07',
    box: box(SL.terminal),
    texture: () => SLK.terminal,
    interact: {
      name: 'Terminal T-07',
      points: [{ x: 268, y: 30 }],
      hotspot: { x: 268, y: 6, z: 44 },
      verbs: () => [
        {
          id: 'use',
          label: 'Lesen',
          primary: true,
          run: async (c) => {
            const s = c.state;
            c.sfx('beep');
            if (!signalDa(s) && !eingetragen(s) && !s.flag('k0.t07')) {
              await c.say(...T07_ZUERST_PULT);
              return c.setFlag('k0.t07');
            }
            await c.app.openReader('T-07 · KANALÜBERWACHUNG', t07Lines(s));
          },
        },
        tell((s) => [N(signalDa(s) ? 'T-07 zeigt das gespeicherte Signal. Ganz unten steht: WEITERLEITUNG: GESPERRT.' : 'T-07. Ein breiter, dunkler Schirm, auf dem ganz klein zwei Wörter stehen: WER DA? Das Gehäuse ist warm.')], false),
      ],
    },
  },
  {
    id: 'door2',
    box: box(SL.door2Box),
    texture: (s) => SLK.door2Open(door2Frame(s)),
    interact: {
      name: 'Schleuse 0-2',
      points: [{ x: 305, y: 11 }],
      hotspot: { x: 305, y: 2, z: 56 },
      verbs: (ctx) => {
        if (door2Open(ctx.state)) {
          const doorstop = ctx.state.data.k1.reply === 'tuer';
          return [
            { id: 'use', label: 'Hindurchgehen', primary: true, run: async (c) => void (await c.exit('door2')) },
            tell(
              [
                N(
                  doorstop
                    ? 'Schleuse 0-2 steht offen. Ein grüner Gummikeil klemmt unter dem Türblatt. Jemand hat „FÜR DICH“ daraufgeschrieben, sehr ordentlich.'
                    : 'Schleuse 0-2 steht offen. Auf dem Display steht nicht mehr WARTEN, sondern ein einziges, etwas schief gesetztes Wort: OFFEN.',
                ),
              ],
              false,
            ),
          ];
        }
        return [tell(Z.SCHLEUSE_02), { id: 'use', label: 'Öffnen', run: (c) => c.say(...Z.SCHLEUSE_02_OEFFNEN) }];
      },
    },
  },
  ...SL.columns.map((c, i): PropDef => ({ id: `column${i}`, box: box(c), texture: () => SLK.column(i), tall: true })),
  { id: 'gantry', box: box(SL.gantry), texture: () => SLK.gantry },
  ...PENDANTS.map(
    (p, i): PropDef => ({
      id: `pendant${i}`,
      box: { x0: p.x - 9, y0: p.y - 9, z0: p.z - 3, x1: p.x + 9, y1: p.y + 9, z1: 130 },
      texture: (s) => SLK.pendant(i, lightOn(s, `pendant${i}`)),
    }),
  ),
  ...PENDANTS.map((p, i): PropDef => ({ id: `cone${i}`, box: { x0: p.x - 1, y0: p.y - 1, z0: -SL.PD, x1: p.x + 1, y1: p.y + 1, z1: p.z - 3 }, texture: null })),
  ...SL.lamps.map(
    (x, i): PropDef => ({
      id: `tube${i}`,
      box: { x0: x - 10, y0: 0, z0: TUBE_Z - 2, x1: x + 10, y1: 4, z1: TUBE_Z + 4 },
      texture: (s) => SLK.tube(i, lightOn(s, `tube${i}`)),
    }),
  ),
];

function lightOn(s: GameState, id: string): boolean {
  if (anim.lightsOff.has(id)) return false;
  return !s.flag('signal.active');
}

// ---------------------------------------------------------------------------
// Scripts
// ---------------------------------------------------------------------------

async function zeugnisLesen(ctx: ScriptCtx): Promise<void> {
  ctx.sfx('paper');
  await ctx.app.openReader(ZEUGNIS_TITEL, ZEUGNIS, true);
}

/** Spind 3: whoever signs off has to clear it out, and the facility has decorated it for that. */
async function spind(ctx: ScriptCtx): Promise<void> {
  const s = ctx.state;
  if (!s.has('spindschluessel')) {
    ctx.sfx('clank', { volume: 0.5 });
    if (s.flag('k0.spind')) return ctx.say(...Z.SPIND_ZU_KURZ);
    await ctx.say(...Z.SPIND_ZU);
    return ctx.setFlag('k0.spind');
  }
  await ctx.cutscene(async () => {
    ctx.take('spindschluessel');
    ctx.sfx('click');
    await ctx.wait(ctx.settings.reducedMotion ? 100 : 450);
    ctx.sfx('clank', { volume: 0.7 });
    ctx.setFlag('locker.open');
    await ctx.say(...Z.SPIND_OFFEN);
    await zeugnisLesen(ctx);
    await ctx.say(...Z.NACH_DEM_ZEUGNIS);
    await kurbelNehmen(ctx);
  });
}

async function kurbelNehmen(ctx: ScriptCtx): Promise<void> {
  await ctx.say(...Z.KURBEL_NEHMEN);
  ctx.setFlag('crank.taken');
  ctx.give('kurbel');
}

async function kurbelEinsetzen(ctx: ScriptCtx): Promise<void> {
  ctx.take('kurbel');
  ctx.sfx('clank');
  ctx.setFlag('crank.in');
  await ctx.say(...Z.WELLE_ZUERST);
  await welle(ctx);
}

/** Three discs on one shaft; then the gate goes up by hand, which was never intended. */
async function welle(ctx: ScriptCtx): Promise<void> {
  if (await openWelle(ctx)) await gitterHoch(ctx);
}

/** The scene after the shaft. onEnter tells it again if the game was closed before it was over. */
async function gitterHoch(ctx: ScriptCtx): Promise<void> {
  await ctx.cutscene(async () => {
    const rm = ctx.settings.reducedMotion;
    // Told again, the gate is up already: it starts from the bottom like the first time.
    anim.gate = 0;
    ctx.setFlag('crank.used');
    ctx.state.setDoor('schott02', 'UNLOCKED');
    await ctx.panTo({ x: 172, y: 20, z: 22 }, rm ? 200 : 700);
    for (let k = 1; k <= GATE_FRAMES; k++) {
      anim.gate = k;
      ctx.refresh();
      ctx.sfx('ratchet', { volume: 0.8 });
      await ctx.wait(rm ? 80 : 260);
    }
    ctx.sfx('clank');
    ctx.state.setDoor('schott02', 'OPEN');
    anim.gate = null;
    ctx.persist();
    ctx.refresh();
    await ctx.say(...Z.GITTER_OFFEN);
    await ctx.followPlayer(rm ? 200 : 700);
    await stempeln(ctx, 'ausgang');
    // Told to the end: from here on a reload has nothing to catch up on.
    ctx.setFlag(szeneOffen('ausgang'), false);
  });
}

/** Signed off and in again. In Kapitel 0 the signal comes in as soon as T-07 may talk to the player. */
async function pult(ctx: ScriptCtx): Promise<void> {
  const s = ctx.state;
  // A save from before the revision can get here without ever having heard of the form.
  if (!hatLaufzettel(s)) await anmelden(ctx);
  await unterschreiben(ctx, (n) => {
    if (s.chapter === 0) anim.messwert = n;
  });
  if (s.chapter === 0 && !signalDa(s)) return signalEvent(ctx);
  // Signed as late as Kapitel 1: the confirmation takes a moment to arrive.
  if (ch1(s)) ctx.setFlag('k0.unterwegs');
}

const t07 = { mode: 'wer' as 'wer' | 'wake' | 'signal' | 'saved', t: 0 };

/** The unidentified signal: T-07 wakes, the hall falls silent, and M-3 counts again. */
async function signalEvent(ctx: ScriptCtx): Promise<void> {
  const scene = ctx.scene;
  const rm = ctx.settings.reducedMotion;
  const slow = (ms: number) => (rm ? Math.min(250, ms) : ms);
  await ctx.cutscene(async () => {
    ctx.setFlag('signal.started');
    anim.messwert = 1;
    ctx.face('E');
    await ctx.panTo({ x: 268, y: 14, z: 30 }, slow(1300));
    t07.mode = 'wake';
    t07.t = -1;
    ctx.sfx('terminal');
    await ctx.wait(rm ? 300 : 900);
    t07.mode = 'signal';
    ctx.sfx('beep');
    await ctx.wait(500);
    // The hall falls silent: pistons stop, lights go out from far to near.
    anim.pistons = false;
    ctx.app.ambience('hallQuiet');
    const order = ['pendant1', 'tube2', 'tube1', 'pendant0', 'tube0'];
    for (const id of order) {
      anim.lightsOff.add(id);
      ctx.refresh();
      ctx.sfx('tink', { volume: 0.6 });
      await ctx.wait(rm ? 120 : 420);
    }
    scene.overrideLight = 'dark';
    ctx.setFlag('signal.active');
    ctx.refresh();
    await ctx.wait(600);
    anim.pattern = true;
    ctx.sfx('signal');
    await ctx.wait(rm ? 600 : 1800);
    await ctx.say(
      G('T-07', 'EINGEHENDES SIGNAL.'),
      G('T-07', 'KANAL 0. QUELLE: NICHT ZUORDENBAR. KENNUNG: KEINE.'),
      G('T-07', 'INHALT: #.##. .#..# ##.#. ..###'),
      G('T-07', 'SIGNAL GESPEICHERT.'),
    );
    anim.pattern = false;
    t07.mode = 'saved';
    await ctx.wait(slow(900));
    await ctx.say(...STILLE);
    // One lamp is still on: the one over the ladder, and its light falls in through Schleuse 0-1.
    await ctx.panTo({ x: 8, y: 20, z: 24 }, slow(2400));
    await ctx.wait(slow(500));
    await ctx.say(...LICHT_AN);
    // And M-3, which has only just learned to say 0, goes on counting.
    await ctx.panTo({ x: 238, y: 4, z: 40 }, slow(2400));
    await ctx.wait(slow(900));
    await zaehlt(ctx, 2);
    await ctx.say(...M3_STEIGT);
    await ctx.wait(slow(700));
    await zaehlt(ctx, 2.5);
    await ctx.say(...M3_HALB);
    await ctx.wait(slow(500));
    await ctx.say(...MESSWERT);
    ctx.setFlag('signal.done');
    ctx.persist();
    await scene.veil.fadeTo(1, rm ? 600 : 2600);
  });
  await ctx.app.chapterComplete();
}

async function zaehlt(ctx: ScriptCtx, n: Messwert): Promise<void> {
  anim.messwert = n;
  ctx.sfx('klack');
  await ctx.wait(ctx.settings.reducedMotion ? 200 : 900);
}

/** The hall, the open door next to the entrance, and a lens that has had nothing to look at for a while. */
async function ankommen(ctx: ScriptCtx): Promise<void> {
  const s = ctx.state;
  const rm = ctx.settings.reducedMotion;
  await ctx.cutscene(async () => {
    await ctx.wait(rm ? 200 : 600);
    if (!s.flag('schleuse.seen')) {
      await ctx.say(...Z.GANG_ZUERST);
      ctx.setFlag('schleuse.seen');
    }
    await ctx.panTo({ x: 108, y: 6, z: 50 }, rm ? 200 : 1100);
    ctx.sfx('beep', { volume: 0.5 });
    // An older save may get here without the form, or with more than one stamp.
    const linse = stempel(s).length === 1 ? Z.GANG_LINSE : Z.GANG_LINSE.slice(0, 4);
    if (!hatLaufzettel(s)) {
      await anmelden(ctx);
      await ctx.say(...linse.slice(2));
    } else await ctx.say(...linse);
    ctx.setFlag('k0.linse');
    await ctx.followPlayer(rm ? 200 : 900);
  });
}

/** Chapter 1 opening: an ordinary flipper on the far side changes WARTEN. */
async function openingK1(ctx: ScriptCtx): Promise<void> {
  const s = ctx.state;
  const rm = ctx.settings.reducedMotion;
  await ctx.cutscene(async () => {
    if (!s.flag('k1.intro')) {
      await ctx.wait(700);
      await ctx.say(
        N('Das Licht ist wieder an. Der große Lüfter dreht sich noch, sonst nichts. Die Kolben stehen.'),
        N('T-07 zeigt immer noch dasselbe: SIGNAL GESPEICHERT · 00:00:06 · WEITERLEITUNG GESPERRT.'),
      );
      ctx.setFlag('k1.intro');
    }
    await ctx.panTo({ x: 305, y: 4, z: 30 }, rm ? 300 : 1100);
    ctx.sfx('tink', { volume: 0.5 });
    await ctx.wait(rm ? 200 : 700);
    await ctx.say(N('Hinter dem Drahtglas der Schleuse bewegt sich etwas. Ein kleiner, gepolsterter Flügel. Er tastet nach dem Schalter.'));
    await ctx.say(L('„Hältst du mal kurz?“'), R('„Mach ich doch.“'), L('„Die Tür.“'));
    ctx.sfx('clank');
    s.setDoor('schleuse02', 'UNLOCKED');
    for (let k = 1; k <= DOOR2_FRAMES; k++) {
      anim.door2 = k;
      ctx.refresh();
      ctx.sfx('ratchet', { volume: 0.6 });
      await ctx.wait(rm ? 60 : 240);
    }
    anim.door2 = null;
    s.setDoor('schleuse02', 'OPEN');
    ctx.persist();
    ctx.refresh();
    ctx.addActor({ id: 'gun', kind: 'gun', x: 305, y: -6, facing: 'se' });
    await ctx.wait(rm ? 100 : 400);
    await ctx.say(BEIDE('„Nach dir.“', 'beide_froh'));
    await ctx.say(...ANZEIGE);
    await ctx.say(...ANZEIGE_M3.slice(0, 2));
    if (streifen(s)) {
      ctx.sfx('ratchet', { volume: 0.4 });
      ctx.sfx('paper', { volume: 0.7 });
      await ctx.say(...ANZEIGE_M3.slice(2));
    }
    ctx.app.ui.setStatus(schleuse.status(s));
    await ctx.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------------------
// Room
// ---------------------------------------------------------------------------

export const schleuse: RoomDef = {
  id: 'schleuse',
  title: 'Hinter der Schleuse',
  bounds: { x0: 0, y0: 0, x1: SL.L - 2, y1: SL.railing[1] - 0.5 },
  bg: SLK.bg,
  lighting: LIGHTING,
  props,
  solids: (s) => [
    rect(SL.locker),
    rect(SL.gateBox),
    rect(SL.desk),
    ...(gateOpen(s) && anim.gate === null
      ? [
          { x0: SL.gate[0], y0: 0, x1: SL.gate[3], y1: 3 },
          { x0: SL.gate[0], y0: SL.gate[4] - 3, x1: SL.gate[3], y1: SL.gate[4] },
        ]
      : [rect(SL.gate)]),
    rect(SL.terminal),
    ...(door2Open(s) && anim.door2 === null
      ? [
          { x0: SL.door2.x0, y0: 0, x1: SL.door2.open0, y1: 5 },
          { x0: SL.door2.open1, y0: 0, x1: SL.door2.x1, y1: 5 },
        ]
      : [{ x0: SL.door2.x0, y0: 0, x1: SL.door2.x1, y1: 5 }]),
    rect(SL.crates),
  ],
  // From the signal on the hall is dark, and it stays dark for whoever looks into the finished Kapitel 0 again: its
  // lamps are drawn switched off (`lightOn`). Kapitel 1 has no 'signal.active', there the light is back on.
  lightingKey: (s) => (s.flag('signal.active') ? 'dark' : 'hall'),
  arrivals: {
    start: { x: SL.spawn.x, y: SL.spawn.y, facing: 'SE' },
    fromZelle: { x: SL.spawn.x, y: SL.spawn.y, facing: 'SE' },
    fromPausenraum: { x: 16, y: 16, facing: 'SE' },
    k1start: { x: 276, y: 26, facing: 'E' },
    fromVorraum: { x: 305, y: 18, facing: 'S' },
  },
  camera: () => slArt().bounds,
  status: (s) =>
    ch1(s)
      ? `SEKTOR 0 · BEOBACHTUNGSGANG B-0 · SCHLEUSE 0-2: ${door2Open(s) ? 'OFFEN' : 'WARTEN'}`
      : `SEKTOR 0 · BEOBACHTUNGSGANG B-0 · KANAL 0: ${signalDa(s) ? 'SIGNAL GESPEICHERT' : '—'}`,
  exits: [
    // The player's centre can come within 4.5 wu of the wall: the trigger reaches
    // 8 wu in so it can actually be entered (the old 5 wu strip was unreachable by
    // click or by the door's action – only the keyboard could squeeze in).
    { id: 'back', rect: { x0: 0, y0: SL.entrance.y0 + 1, x1: 8, y1: SL.entrance.y1 - 1 }, approach: { x: 5.5, y: 21 }, to: 'wartungszelle', arrival: 'fromSchleuse' },
    { id: 'pause', rect: { x0: SL.pause.x0 + 4, y0: 0, x1: SL.pause.x1 - 3, y1: 8 }, approach: { x: 17, y: 5.5 }, to: 'pausenraum', arrival: 'start' },
    { id: 'door2', rect: { x0: SL.door2.open0 + 1, y0: 0, x1: SL.door2.open1 - 1, y1: 9 }, approach: { x: 305, y: 6 }, to: 'vorraum', arrival: 'fromCatwalk', active: (s) => door2Open(s) },
  ],
  bake: async (scene, progress) => {
    await bakeSchleuse(scene, progress);
  },
  onEnter: async (ctx, arrival) => {
    const s = ctx.state;
    ctx.app.ambience(signalDa(s) ? 'hallQuiet' : 'hall');
    ctx.app.ui.setStatus(schleuse.status(s));
    if (ch1(s)) {
      if (s.flag('k0.unterwegs')) {
        ctx.setFlag('k0.unterwegs', false);
        ctx.refresh();
      }
      if (!door2Open(s)) await openingK1(ctx);
      else if (arrival === 'fromVorraum' && !s.flag('k1.lookback')) {
        ctx.setFlag('k1.lookback');
        await ctx.wait(400);
        await ctx.say(
          N('Von hier oben sieht der Gang kürzer aus als vorhin. Der Lüfter dreht sich immer noch.'),
          N('Hinter dir fällt warmes Licht durch die offene Schleuse auf das Gitter. Dein Schatten zeigt in Richtung Tür.'),
        );
      }
      return;
    }
    if (!s.flag('k0.linse')) {
      await ankommen(ctx);
      return;
    }
    if (s.chapter !== 0 || s.data.chapterComplete) return;
    if (signalDa(s)) await ctx.app.chapterComplete();
    else if (eingetragen(s)) await signalEvent(ctx);
    // The shaft is solved, but the game was closed (or left for the menu) before the gate had gone up and the third
    // stamp was given: that scene is told again.
    else if (s.flag(szeneOffen('ausgang'))) await gitterHoch(ctx);
  },
  setup: (ctx) => setup(ctx),
};

function t07Raster(mode: typeof t07.mode, t: number, calm = false): Uint8Array {
  const w = T07_SCREEN.w;
  const h = T07_SCREEN.h;
  const r = new Uint8Array(w * h);
  if (mode === 'wer') {
    // Asleep, except for one question.
    r.fill(C.G0);
    drawText(r, w, h, 'WER', 5, 1, C.G2);
    drawText(r, w, h, calm || Math.floor(t / 700) % 3 ? 'DA?' : 'DA', 5, 8, C.G2);
    return r;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) r[y * w + x] = y % 2 === 0 ? C.G0 : C.G1;
  if (mode === 'wake') {
    // The terminal wakes on its own: static, then the emblem rolls in (calm: just the emblem).
    const p = t07.t < 0 ? 0 : (t - t07.t) / 650;
    if (calm) drawScreenEmblem(r, w, h, { ms: t, still: true, clear: C.G0 });
    else if (p < 0.25) {
      for (let k = 0; k < 40; k++) {
        const x = Math.floor(Math.random() * w);
        const y = Math.floor(Math.random() * h);
        r[y * w + x] = Math.random() > 0.5 ? C.G2 : C.MINT;
      }
    } else drawScreenEmblem(r, w, h, { ms: t, boot: (p - 0.25) / 0.75, clear: C.G0 });
    return r;
  }
  if (mode === 'saved') {
    drawText(r, w, h, 'OK', 2, 2, C.MINT);
    for (let x = 2; x < w - 2; x++) r[10 * w + x] = C.G2;
    return r;
  }
  // Signal: a travelling waveform with bursts.
  const phase = t / 160;
  let prev = -1;
  for (let x = 0; x < w; x++) {
    const burst = Math.sin(x * 0.7 - phase * 1.7) > 0.2 ? 1 : 0.35;
    const y = Math.round(h / 2 + Math.sin(x * 0.9 + phase) * (h / 2 - 2) * burst * 0.8);
    r[y * w + x] = C.CYAN;
    if (prev >= 0) for (let yy = Math.min(prev, y); yy <= Math.max(prev, y); yy++) r[yy * w + x] = yy === y ? C.CYAN : C.MINT;
    prev = y;
  }
  return r;
}

function setup(ctx: ScriptCtx) {
  const scene = ctx.scene;
  const s = ctx.state;
  const art = slArt();
  anim.gate = null;
  anim.door2 = null;
  anim.pistons = !signalDa(s);
  anim.lightsOff.clear();
  anim.pattern = false;
  anim.messwert = null;
  t07.mode = signalDa(s) ? 'saved' : 'wer';
  if (s.flag('signal.active') && !signalDa(s)) s.setFlag('signal.active', false);

  // T-07 screen.
  const ti = bakedInfo(`${SLK.terminal}@hall`);
  const screenKey = `${SLK.screen}.${Phaser.Math.RND.uuid()}`;
  const screenTex = scene.textures.createCanvas(screenKey, ti.w, ti.h)!;
  scene.attach('t07', scene.addOverlay(screenKey, ti.ox, ti.oy), 1);
  let lastKey = '';

  // The figure of M-3 above the desk.
  const mi = bakedInfo(`${SLK.repeater}@hall`);
  const m3Key = `${SLK.messwert}.${Phaser.Math.RND.uuid()}`;
  const m3Tex = scene.textures.createCanvas(m3Key, mi.w, mi.h)!;
  scene.attach('m3', scene.addOverlay(m3Key, mi.ox, mi.oy), 1);
  let lastWert: Messwert | null = null;
  const drawM3 = () => {
    const wert = messwert(s);
    if (wert === lastWert) return;
    lastWert = wert;
    const face = new Uint8Array(M3_FACE.w * M3_FACE.h).fill(C.BR0);
    drawMesswert(face, M3_FACE.w, M3_FACE.h, wert, C.AMBER);
    art.messwert.renderInto(m3Tex.getContext(), face);
    m3Tex.refresh();
  };
  drawM3();

  // Door 0-2 lamp, piston beacons, cones, the sensor's eye.
  const d2 = bakedInfo(`${SLK.door2}@hall`);
  const doorLamp = scene.attach('door2', scene.addOverlay(SLK.doorLamp, d2.ox, d2.oy), 1);
  const beacons = SL.pistons.map((_x, i) => {
    const pi = bakedInfo(`${SLK.piston(i, 0)}@hall`);
    return scene.attach(`piston${i}`, scene.addOverlay(SLK.beacon(i, true), pi.ox, pi.oy), 1);
  });
  const cones = PENDANTS.map((_p, i) => {
    const ci = bakedInfo(SLK.cone(i));
    return scene.attach(`cone${i}`, scene.addOverlay(ci.key, ci.ox, ci.oy).setBlendMode(Phaser.BlendModes.ADD), 1);
  });
  const eyeBase = toScreen(SENSOR_EYE.x, SENSOR_EYE.y, SENSOR_EYE.z);
  const eye = scene.attach('sensor', scene.add.image(0, 0, 'px.red').setOrigin(0, 0).setDisplaySize(2, 1), 1);

  // Steam from the pit floor.
  const steam = SL.pistons.slice(0, 2).map((px) => {
    const p = toScreen(px + 18, SL.pistonY + 22, -SL.PD + 2);
    const em = scene.add.particles(Math.round(p.sx), Math.round(p.sy), 'px.s9', {
      lifespan: 2600,
      speedY: { min: -14, max: -7 },
      speedX: { min: -3, max: 3 },
      scale: { start: 1, end: 3 },
      alpha: { start: 0.5, end: 0 },
      frequency: 140,
      blendMode: Phaser.BlendModes.ADD,
    });
    if (ctx.settings.reducedMotion || ctx.settings.lite) em.frequency = 600;
    return em;
  });
  SL.pistons.slice(0, 2).forEach((_x, i) => scene.attach(`piston${i}`, steam[i], 2));

  let fanTimer = 0;
  let pistonTimer = 0;
  let beaconTimer = 0;

  const refresh = () => {
    for (let i = 0; i < cones.length; i++) cones[i].setVisible(lightOn(s, `pendant${i}`));
  };
  refresh();

  return {
    refresh,
    update: (dt: number, time: number) => {
      // T-07 screen.
      drawM3();
      if (t07.mode === 'wake' && t07.t < 0) t07.t = time;
      const calm = ctx.settings.reducedMotion || !ctx.settings.flicker;
      const key = `${t07.mode}:${t07.mode === 'signal' ? Math.floor(time / 60) : t07.mode === 'wake' && !calm ? Math.floor(time / 45) : t07.mode === 'wer' ? Math.floor(time / 700) % 3 : 0}`;
      if (key !== lastKey) {
        lastKey = key;
        art.screen.renderInto(screenTex.getContext(), t07Raster(t07.mode, time, calm));
        screenTex.refresh();
      }
      // Fan keeps turning, even when everything else stops.
      fanTimer += dt;
      if (fanTimer > (anim.pistons ? 0.08 : 0.14)) {
        fanTimer = 0;
        anim.fan = (anim.fan + 1) % 4;
        scene.setPropBase('fanBig', SLK.fan(anim.fan));
      }
      // Pistons.
      if (anim.pistons) {
        pistonTimer += dt;
        if (pistonTimer > 0.13) {
          pistonTimer = 0;
          anim.pistonFrame = (anim.pistonFrame + 1) % PISTON_FRAMES;
          SL.pistons.forEach((_x, i) => scene.setPropBase(`piston${i}`, SLK.piston(i, anim.pistonFrame)));
          if (anim.pistonFrame === 0) ctx.sfx('clank', { volume: 0.12 });
        }
      }
      for (const em of steam) em.emitting = anim.pistons;
      // Beacons rotate (blink) while the hall runs; during the signal they pulse in its rhythm. Calm (reduced motion
      // or no flicker) nothing blinks: they are simply on for as long.
      beaconTimer += dt;
      const pulse = anim.pattern ? calm || [0, 0.5, 1.5, 2, 2.25, 3.5].some((d) => Math.abs(((time / 1000) % 4) - d) < 0.12) : false;
      beacons.forEach((b, i) => {
        const on = anim.pattern ? pulse : anim.pistons && (calm || Math.floor(beaconTimer * 2.2 + i * 0.7) % 2 === 0);
        b.setTexture(SLK.beacon(i, on));
      });
      // The lamp of Schleuse 0-2 breathes. Calm it simply shines.
      doorLamp.setAlpha(anim.pattern ? (pulse ? 1 : 0.2) : calm ? 1 : 0.6 + 0.4 * Math.abs(Math.sin(time / 700)));
      // The sensor's eye follows the player.
      const dx = Math.max(-1, Math.min(1, Math.round((scene.player.x - SENSOR_EYE.x) / 40)));
      eye.setPosition(Math.round(eyeBase.sx) + dx - 1, Math.round(eyeBase.sy));
      eye.setAlpha(anim.pattern ? (pulse ? 1 : 0.3) : 1);
    },
    destroy: () => {
      scene.textures.remove(screenKey);
      scene.textures.remove(m3Key);
    },
  };
}

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
schleuse.guests = ['gun'];
