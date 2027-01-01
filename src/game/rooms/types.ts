import type Phaser from 'phaser';
import type { Rect } from '../../core/collision';
import type { SortBox } from '../../core/depthSort';
import type { Facing8, Vec2, Vec3 } from '../../core/projection';
import type { ActorKind } from '../../art/actors';
import type { LightingState } from '../../art/light';
import type { GameState } from '../../state/gameState';
import type { ItemId, RoomId, Settings } from '../../state/types';
import type { ScriptCtx } from '../script';

export interface Verb {
  id: string;
  label: string;
  /** Default action for tap / click / E. */
  primary?: boolean;
  run: (ctx: ScriptCtx) => Promise<void>;
}

export interface InteractDef {
  /** Display name (German). */
  name: string;
  /** Floor points from which the object can be used. */
  points: Vec2[];
  /** World position for the prompt marker. */
  hotspot: Vec3;
  /** Pick volume, defaults to the sort box. */
  pick?: SortBox;
  /** Distance from an interaction point that counts as "in reach". */
  reach?: number;
  verbs: (ctx: ScriptCtx) => Verb[];
  /** Using an inventory item on this object. Return false if it does not apply. */
  onItem?: (ctx: ScriptCtx, item: ItemId) => Promise<boolean>;
  /** Whether `onItem` would accept this item right now (for "Benutzen mit …"). */
  accepts?: (s: GameState, item: ItemId) => boolean;
  /** Hidden objects are not interactive (e.g. not visible yet). */
  enabled?: (s: GameState) => boolean;
  /**
   * Steps back for everything else in reach (companions who are always close by). 'bar': only in the
   * action bar; a finger on it means it, even inside something else (a hidden egg).
   */
  aside?: boolean | 'bar';
}

export interface PropDef {
  id: string;
  box: SortBox;
  /** Base texture key for the current state (null: not drawn, e.g. interaction-only). */
  texture: ((s: GameState) => string | null) | null;
  /** Additive / emissive overlays are attached by the room's setup hook. */
  tall?: boolean;
  /** Pure interaction volume baked into the background (wall scratches…). */
  embedded?: boolean;
  interact?: InteractDef;
}

export interface Arrival {
  x: number;
  y: number;
  facing: Facing8;
}

export interface Zone {
  id: string;
  rect: Rect;
  active: (s: GameState) => boolean;
  enter: (ctx: ScriptCtx) => Promise<void>;
  /** Fire even if the player is already standing inside when the room loads (resumed saves). */
  triggerOnSpawn?: boolean;
}

/**
 * A way out of the room. Walking into `rect` (player centre) or using a door's
 * action leads to exactly one transition; `approach` is a reachable point inside
 * `rect` that the door's action walks to. Arrivals of the target room must lie
 * outside its own exits (no ping-pong).
 */
export interface ExitDef {
  id: string;
  rect: Rect;
  approach: Vec2;
  to: RoomId;
  arrival: string;
  active?: (s: GameState) => boolean;
  /** Runs once before the fade (sounds, flags). */
  before?: (ctx: ScriptCtx) => Promise<void> | void;
}

export interface RoomHooks {
  update?: (dt: number, time: number) => void;
  /** Called after any world-state change so overlays can follow. */
  refresh?: () => void;
  destroy?: () => void;
}

export interface RoomDef {
  id: RoomId;
  title: string;
  bounds: Rect;
  solids: (s: GameState) => Rect[];
  props: PropDef[];
  bg: string;
  /** Another background for one of the lighting states (what is outside the window changes). */
  bgs?: Record<string, string>;
  lighting: Record<string, LightingState>;
  lightingKey: (s: GameState, time: number, settings: Settings) => string;
  arrivals: Record<string, Arrival>;
  /** Screen-space camera bounds. */
  camera: () => { x: number; y: number; w: number; h: number };
  /** How far below the player the camera looks (rooms with something to see further down). */
  frameDown?: number;
  status: (s: GameState) => string;
  zones?: Zone[];
  /** Who can be found here, and when (the script places them; films and tests ask, too). */
  cast?: Array<{ id: string; when: (s: GameState) => boolean }>;
  /**
   * Who only comes in with one of this room's scenes (`addActor`). Their pictures are drawn ahead, in quiet moments
   * or while the chapter's opening film runs (see bakeQueue): drawn on first appearance they stopped the scene
   * they came in with.
   */
  guests?: readonly ActorKind[];
  exits?: ExitDef[];
  /** Ambient sound for this room (set on enter). */
  ambience?: (s: GameState) => import('../../audio/audio').Ambience;
  /** The room on the other side of the same wall: going there turns the picture over. */
  wenden?: RoomId;
  bake: (scene: Phaser.Scene, progress: (p: number) => void) => Promise<void>;
  setup?: (ctx: ScriptCtx) => RoomHooks;
  onEnter?: (ctx: ScriptCtx, arrival: string) => Promise<void>;
}
