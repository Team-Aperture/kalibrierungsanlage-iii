/**
 * Shared building blocks for the chapter-1 rooms: baking with camera bounds, prop and
 * collision helpers, door interactions generated from exits, and the cast placement
 * that every room re-derives from the saved story state.
 */

import type Phaser from 'phaser';
import type { Rect } from '../../../core/collision';
import type { Vec2, Vec3 } from '../../../core/projection';
import type { Box3 } from '../../../content/rooms/k1.layout';
import { runJobs, type BakeJob } from '../../../art/kit';
import type { LightingState } from '../../../art/light';
import type { Surface } from '../../../art/surface';
import type { Ambience } from '../../../audio/audio';
import type { GameState } from '../../../state/gameState';
import type { K1Data, RoomId } from '../../../state/types';
import type { ScriptCtx } from '../../script';
import type { AddActorOpts } from '../../scenes/WorldScene';
import type { Arrival, ExitDef, PropDef, RoomDef, RoomHooks, Verb, Zone } from '../types';

export const box = (b: Box3) => ({ x0: b[0], y0: b[1], z0: b[2], x1: b[3], y1: b[4], z1: b[5] });
export const rect = (b: Box3): Rect => ({ x0: b[0], y0: b[1], x1: b[3], y1: b[4] });
export const look = (fn: (ctx: ScriptCtx) => Promise<void>, primary = true): Verb => ({ id: 'look', label: 'Untersuchen', primary, run: fn });
export const say = (...lines: string[]) => look(async (c) => c.say(...lines));
export const k1 = (s: GameState): K1Data => s.data.k1;

// ---------------------------------------------------------------------------
// Story stages (derived, never stored separately)
// ---------------------------------------------------------------------------

export const met = (s: GameState) => s.flag('k1.reunion');
export const offered = (s: GameState) => s.flag('k1.offer');
export const westDone = (s: GameState) => k1(s).doppel.solved;
export const eastDone = (s: GameState) => k1(s).sperr.docked;
export const bothWings = (s: GameState) => westDone(s) && eastDone(s);
export const reiheDone = (s: GameState) => k1(s).reihe.solved;
export const benchDone = (s: GameState) => !!k1(s).bench.plate;
export const hintSent = (s: GameState) => k1(s).hint.sent;
export const liveDone = (s: GameState) => k1(s).live.done;
export const shiftDone = (s: GameState) => s.flag('k1.shift');

// ---------------------------------------------------------------------------
// Art
// ---------------------------------------------------------------------------

export interface K1Art {
  bounds: { x: number; y: number; w: number; h: number };
  surfaces: Map<string, Surface>;
}

const arts = new Map<string, K1Art>();

export function k1Art(id: string): K1Art {
  const a = arts.get(id);
  if (!a) throw new Error(`room ${id} not baked`);
  return a;
}

export async function bakeK1(
  scene: Phaser.Scene,
  id: string,
  bgKey: string,
  jobs: BakeJob[],
  lighting: Record<string, LightingState>,
  progress: (p: number) => void,
  pad: { top?: number; bottom?: number } = {},
): Promise<K1Art> {
  const surfaces = await runJobs(scene, jobs, lighting, progress);
  const bg = surfaces.get(bgKey)!;
  const top = pad.top ?? 30;
  const bottom = pad.bottom ?? 10;
  const art = { surfaces, bounds: { x: bg.ox, y: bg.oy - top, w: bg.w, h: bg.h + top + bottom } };
  arts.set(id, art);
  return art;
}

// ---------------------------------------------------------------------------
// Doors from exits
// ---------------------------------------------------------------------------

export interface DoorSpec {
  exit: string;
  name: string;
  /** Pick volume (usually the door opening). */
  box: Box3;
  hotspot: Vec3;
  /** Text for "Untersuchen". */
  look: string | ((s: GameState) => string);
  /** When the exit is inactive: text for "Öffnen". */
  closed?: (s: GameState) => string;
  label?: string;
}

/** An embedded prop that walks the player through the exit (keyboard / touch friendly). */
export function doorProp(d: DoorSpec, exits: ExitDef[]): PropDef {
  const ex = exits.find((e) => e.id === d.exit)!;
  return {
    id: `door.${d.exit}`,
    box: box(d.box),
    texture: null,
    embedded: true,
    interact: {
      name: d.name,
      points: [ex.approach],
      hotspot: d.hotspot,
      reach: 20,
      verbs: (ctx) => {
        const open = !ex.active || ex.active(ctx.state);
        const text = typeof d.look === 'function' ? d.look(ctx.state) : d.look;
        const lk = look(async (c) => c.say(text), !open);
        if (!open) return [lk, { id: 'use', label: 'Öffnen', run: async (c) => c.say(d.closed?.(c.state) ?? 'Verschlossen.') }];
        return [{ id: 'use', label: d.label ?? 'Hindurchgehen', primary: true, run: async (c) => void (await c.exit(d.exit)) }, lk];
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Cast
// ---------------------------------------------------------------------------

export interface CastSpot extends AddActorOpts {
  /** Present in this room right now? */
  when: (s: GameState) => boolean;
  /** Where the actor stands in the current story state (default: x, y, facing). */
  at?: (s: GameState) => { x: number; y: number; facing?: AddActorOpts['facing'] } | null;
}

/** Places (or removes) the cast according to the saved story state. */
export function placeCast(ctx: ScriptCtx, cast: CastSpot[]): void {
  for (const c of cast) {
    const here = c.when(ctx.state);
    const existing = ctx.actor(c.id);
    if (here && !existing) ctx.addActor({ ...c, ...(c.at?.(ctx.state) ?? {}) });
    else if (!here && existing) ctx.removeActor(c.id);
  }
}

// ---------------------------------------------------------------------------
// Room builder
// ---------------------------------------------------------------------------

export interface K1RoomSpec {
  id: RoomId;
  title: string;
  L: number;
  W: number;
  bg: string;
  lighting: Record<string, LightingState>;
  jobs: () => BakeJob[];
  props: PropDef[];
  solids: (s: GameState) => Rect[];
  arrivals: Record<string, Arrival>;
  exits: ExitDef[];
  doors?: DoorSpec[];
  zones?: Zone[];
  status: (s: GameState) => string;
  lightingKey?: (s: GameState) => string;
  ambience?: (s: GameState) => Ambience;
  pad?: { top?: number; bottom?: number };
  bounds?: Rect;
  cast?: CastSpot[];
  setup?: (ctx: ScriptCtx) => RoomHooks;
  onEnter?: (ctx: ScriptCtx, arrival: string) => Promise<void>;
}

export function k1Room(spec: K1RoomSpec): RoomDef {
  const first = Object.keys(spec.lighting)[0];
  const def: RoomDef = {
    id: spec.id,
    title: spec.title,
    bounds: spec.bounds ?? { x0: 0, y0: 0, x1: spec.L, y1: spec.W },
    bg: spec.bg,
    lighting: spec.lighting,
    props: [...spec.props, ...(spec.doors ?? []).map((d) => doorProp(d, spec.exits))],
    solids: spec.solids,
    lightingKey: (s) => spec.lightingKey?.(s) ?? first,
    arrivals: { start: Object.values(spec.arrivals)[0], ...spec.arrivals },
    camera: () => k1Art(spec.id).bounds,
    status: spec.status,
    zones: spec.zones,
    exits: spec.exits,
    ambience: spec.ambience ?? (() => 'hum'),
    bake: async (scene, progress) => {
      await bakeK1(scene, spec.id, spec.bg, spec.jobs(), spec.lighting, progress, spec.pad);
    },
    setup: (ctx) => {
      if (spec.cast) placeCast(ctx, spec.cast);
      const hooks = spec.setup?.(ctx) ?? {};
      return {
        ...hooks,
        refresh: () => {
          if (spec.cast) placeCast(ctx, spec.cast);
          hooks.refresh?.();
        },
      };
    },
    onEnter: async (ctx, arrival) => {
      ctx.app.ambience(def.ambience!(ctx.state));
      ctx.app.ui.setStatus(spec.status(ctx.state));
      await spec.onEnter?.(ctx, arrival);
    },
  };
  return def;
}

/** Points around a box at which the player can stand to use it. */
export function around(b: Box3, gap = 9): Vec2[] {
  const cx = (b[0] + b[3]) / 2;
  const cy = (b[1] + b[4]) / 2;
  return [
    { x: cx, y: b[4] + gap },
    { x: b[3] + gap, y: cy },
    { x: cx, y: b[1] - gap },
    { x: b[0] - gap, y: cy },
  ];
}

export const front = (b: Box3, gap = 9): Vec2[] => [{ x: (b[0] + b[3]) / 2, y: b[4] + gap }];
export const right = (b: Box3, gap = 9): Vec2[] => [{ x: b[3] + gap, y: (b[1] + b[4]) / 2 }];
export const top = (b: Box3, dz = 4): Vec3 => ({ x: (b[0] + b[3]) / 2, y: (b[1] + b[4]) / 2, z: b[5] + dz });

// ---------------------------------------------------------------------------
// Where the guests are (derived from progress, so a reload never duplicates them)
// ---------------------------------------------------------------------------

export function gunAt(s: GameState): RoomId {
  if (!met(s)) return 'vorraum';
  if (!westDone(s)) return 'magazin';
  if (!bothWings(s)) return 'musterhalle';
  if (!reiheDone(s)) return 'hauspost';
  return 'regie';
}

export function zottlAt(s: GameState): RoomId {
  if (!met(s)) return 'vorraum';
  if (!bothWings(s)) {
    if (westDone(s)) return 'rangierboden';
    if (eastDone(s)) return s.flag('k1.chalk') ? 'magazin' : 'ruecksteg';
    if (s.flag('k1.zottl.east')) return 'rangierboden';
    return s.flag('k1.chalk') ? 'magazin' : 'ruecksteg';
  }
  if (!reiheDone(s)) return 'hauspost';
  return 'regie';
}

/** After the second wing: the whole team calls the player to the Hauspost. */
export async function callToPost(c: ScriptCtx): Promise<void> {
  if (!bothWings(c.state) || c.state.flag('k1.call.post')) return;
  c.state.setFlag('k1.call.post');
  c.sfx('call', { volume: 0.5 });
  await c.say(
    { style: 'narration', text: 'Aus einem Lautsprecher an der Decke, leicht verzerrt:' },
    { who: 'gun', side: 'links', mood: 'links', text: '„Hauspost! Alle in die Hauspost! Es ist was angekommen!“' },
    { who: 'gun', side: 'rechts', mood: 'rechts', text: '„Bitte.“' },
    { who: 'gun', side: 'links', mood: 'links', text: '„Bitte!“' },
  );
}
