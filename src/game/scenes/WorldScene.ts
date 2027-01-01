/**
 * WorldScene – renders and runs one room.
 *
 * Phaser's world coordinates are projected screen coordinates (sx, sy). Gameplay
 * (movement, collision, pathfinding, zones) runs in world units and is projected
 * for display. Props and the player are depth-sorted every frame from their world
 * boxes (see core/depthSort), so tall objects correctly hide the player standing
 * behind them while collision stays on the ground plane.
 */

import { hexOf } from '../../art/palette';
import Phaser from 'phaser';
import type { CollisionWorld, Rect } from '../../core/collision';
import { DepthSorter, updateBounds, type SortBox, type Sortable } from '../../core/depthSort';
import { NavGrid } from '../../core/navgrid';
import { toScreen, toWorld, type Facing8, type Vec2, type Vec3 } from '../../core/projection';
import { bakedInfo, hasBaked, type BakedInfo } from '../../art/bake';
import { lightLevelAt } from '../../art/light';
import { ensureMonoSheet, klappenPortrait, MONO_LEVEL, portraitCanvas, type ActorKind } from '../../art/actors';
import { Reel } from '../../art/actors/klappen';
import { schildPortrait } from '../../art/schilder';
import { NAME } from '../../content/k4/name';
import type { Line } from '../../ui/dialogue';
import { Actor, type ActorOpts } from '../entities/Actor';
import { hasHat, hatsOn, portraitHats, wearHats } from '../../art/actors/hut';
import { hutAuf } from '../k2/hut';
import type { RoomId } from '../../state/types';
import type { GameApp } from '../app';
import { Player, PLAYER_RADIUS, type WalkResult } from '../entities/Player';
import { ROOMS } from '../rooms';
import type { ExitDef, InteractDef, PropDef, RoomDef, RoomHooks, Verb } from '../rooms/types';
import { ScriptCtx } from '../script';
import { Veil } from '../systems/veil';

interface Pt {
  x: number;
  y: number;
}

interface Attached {
  obj: Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Depth & Phaser.GameObjects.Components.Visible;
  offset: number;
}

export interface Entry extends Sortable {
  id: string;
  obj: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite | null;
  base: string | null;
  attached: Attached[];
  prop?: PropDef;
  isPlayer?: boolean;
  actor?: Actor;
  hull: Pt[];
  depth: number;
  /** Screen offset of a prop sprite that was baked elsewhere (a carried object). */
  off?: { dx: number; dy: number };
}

/** An NPC's interaction: like a prop's, with points and marker following the actor. */
export type ActorInteract = Omit<InteractDef, 'points' | 'hotspot' | 'pick'>;

export interface AddActorOpts extends ActorOpts {
  /** Blocks the player while standing still (default true). */
  solid?: boolean;
  interact?: ActorInteract;
  /** Here for a scene: the cast leaves them alone until the scene sends them off again. */
  guest?: boolean;
}

/** Who acts when somebody speaks; H1-HATZZ often speak at the same time. */
const WHO_KIND: Partial<Record<string, ActorKind[]>> = { r3mi: ['r3mi'], vtgm: ['vtgm'], gun: ['gun'], zottl: ['zottl'], brad: ['brad'], h1: ['h1'], hatzz: ['hatzz'], h1hatzz: ['h1', 'hatzz'], crow: ['crow'], pruefer: ['pruefer'] };
/** Until Kapitel 2 these are only voices on the phone. */
const BY_PHONE: ActorKind[] = ['brad', 'h1', 'hatzz'];

export interface WorldSceneData {
  roomId: RoomId;
  arrival: string;
  attract?: boolean;
  /** The picture is being turned over: no fade. */
  wenden?: boolean;
}

/** How long a finger has to rest on something to look at it instead of using it (ms). */
const LONG_PRESS = 450;
const DEPTH_BASE = 100;
const DEPTH_STEP = 10;

export function lit(base: string, light: string): string {
  return `${base}@${light}`;
}

function hullOf(box: SortBox): Pt[] {
  const pts: Pt[] = [];
  for (const x of [box.x0, box.x1]) for (const y of [box.y0, box.y1]) for (const z of [box.z0, box.z1]) {
    const s = toScreen(x, y, z);
    pts.push({ x: s.sx, y: s.sy });
  }
  pts.sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: Pt[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Pt[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

function inHull(h: Pt[], x: number, y: number): boolean {
  if (h.length < 3) return false;
  let sign = 0;
  for (let i = 0; i < h.length; i++) {
    const a = h[i];
    const b = h[(i + 1) % h.length];
    const c = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
    if (c !== 0) {
      const s = c > 0 ? 1 : -1;
      if (sign === 0) sign = s;
      else if (s !== sign) return false;
    }
  }
  return true;
}

function hullDist(h: Pt[], x: number, y: number): number {
  if (inHull(h, x, y)) return 0;
  let best = Infinity;
  for (let i = 0; i < h.length; i++) {
    const a = h[i];
    const b = h[(i + 1) % h.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - a.x - t * dx, y - a.y - t * dy));
  }
  return best;
}

export class WorldScene extends Phaser.Scene {
  app!: GameApp;
  room!: RoomDef;
  player!: Player;
  ctx!: ScriptCtx;
  veil!: Veil;
  collision!: CollisionWorld;
  nav!: NavGrid;
  attract = false;
  private turnedOver = false;
  lightId = '';
  private arrival = 'start';
  private entries: Entry[] = [];
  private sorted: Entry[] = [];
  private sorter = new DepthSorter<Entry>();
  private propEntries = new Map<string, Entry>();
  private playerEntry!: Entry;
  private bg!: Phaser.GameObjects.Image;
  private hooks: RoomHooks = {};
  private locks = 0;
  private busy = false;
  private walkToken = 0;
  private focusId: string | null = null;
  private focusMarker!: Phaser.GameObjects.Image;
  private clickMarker!: Phaser.GameObjects.Sprite;
  /** The diamonds of »Objekte hervorheben«, each with the thing it hangs over: people walk, and things come and go. */
  private allMarkers: Array<{ e: Entry; img: Phaser.GameObjects.Image }> = [];
  private showAllMarkers = false;
  /** Where the finger or the mouse went down, on the screen: the picture may scroll under it meanwhile. */
  private down: { sx: number; sy: number; right: boolean; touch: boolean; moved: boolean } | null = null;
  private longPressTimer: Phaser.Time.TimerEvent | null = null;
  private zonesInside = new Set<string>();
  private exitsInside = new Set<string>();
  private leaving = false;
  private lightTimer = 0;
  private saveTimer = 0;
  private tmpMove = { x: 0, y: 0 };
  private ready = false;
  private actors = new Map<string, { actor: Actor; entry: Entry; solid: boolean; guest?: boolean }>();
  private solidKey = '';
  /** What the inspector's portrait shows. */
  private gesicht = new Reel(NAME);
  /** A line is being typed right now (from the dialogue's `onLine` to its `onTyped`). */
  private typing = false;

  constructor() {
    super('world');
  }

  init(data: WorldSceneData): void {
    this.app = this.registry.get('app') as GameApp;
    this.room = ROOMS[data.roomId];
    this.arrival = data.arrival;
    this.attract = !!data.attract;
    this.turnedOver = !!data.wenden;
    this.entries = [];
    this.sorted = [];
    this.propEntries.clear();
    this.zonesInside.clear();
    this.exitsInside.clear();
    this.leaving = false;
    this.locks = 0;
    this.busy = false;
    this.focusId = null;
    this.lightId = '';
    this.allMarkers = [];
    this.showAllMarkers = false;
    this.ready = false;
    this.actors = new Map();
    this.solidKey = '';
    // The scene object outlives the room: what a script changed must not leak into the next one.
    // (The dark at the end of Kapitel 0 once kept Schleuse 0-2 shut in Kapitel 1.)
    this.overrideLight = null;
    this.hooks = {};
    this.ghostImg = null;
    this.down = null;
    this.typing = false;
  }

  /**
   * Nobody walks, no line is being typed, no window is open and no scene is moving anything: work that holds the
   * picture for a moment would not be noticed now. (The rooms next door are baked in such moments, see bakeQueue.)
   */
  get calm(): boolean {
    if (!this.ready || this.attract || this.leaving || this.typing || this.app.ui.hasModal) return false;
    // A scene only stands still while one of its lines waits to be read on.
    if (this.busy && !this.app.ui.dialogue.open) return false;
    if (this.player.moving || this.player.following) return false;
    for (const { actor } of this.actors.values()) if (actor.walking) return false;
    return true;
  }

  /**
   * The baked image of something in a given light. A picture that is missing in this light is a
   * mistake and gets reported, but it must not stop a script halfway: another light will do.
   */
  private litInfo(base: string, light: string): BakedInfo {
    const key = lit(base, light);
    if (hasBaked(key)) return bakedInfo(key);
    const other = Object.keys(this.room.lighting).map((l) => lit(base, l)).find(hasBaked);
    if (!other) return bakedInfo(key);
    console.error(`Texture not baked: ${key}, using ${other}`);
    return bakedInfo(other);
  }

  create(): void {
    const s = this.app.state;
    this.cameras.main.setBackgroundColor('#07080d');
    this.ctx = new ScriptCtx(this.app, this);

    // Background (floor + walls).
    const bgInfo = bakedInfo(lit(this.room.bgs?.[this.firstLight()] ?? this.room.bg, this.firstLight()));
    this.bg = this.add.image(bgInfo.ox, bgInfo.oy, bgInfo.key).setOrigin(0, 0).setDepth(0);

    // Props.
    for (const prop of this.room.props) {
      const e: Entry = { id: prop.id, box: prop.box, obj: null, base: null, attached: [], prop, hull: hullOf(prop.interact?.pick ?? prop.box), depth: 0 };
      updateBounds(e);
      if (prop.texture) {
        const base = prop.texture(s);
        e.base = base;
        if (base) {
          const info = bakedInfo(lit(base, this.firstLight()));
          e.obj = this.add.image(info.ox, info.oy, info.key).setOrigin(0, 0);
        }
      }
      this.entries.push(e);
      this.propEntries.set(prop.id, e);
    }

    // Player.
    const arrival = this.room.arrivals[this.arrival] ?? this.room.arrivals.start;
    const useSaved = this.arrival === 'saved';
    const px = useSaved ? s.data.player.x : arrival.x;
    const py = useSaved ? s.data.player.y : arrival.y;
    const pf: Facing8 = useSaved ? s.data.player.facing : arrival.facing;
    this.player = new Player(this, px, py, pf);
    this.player.onStep = () => this.app.audio.sfx('step', { volume: 0.5 });
    this.playerEntry = { id: '__player', box: this.player.box, obj: this.player.sprite, base: null, attached: [], isPlayer: true, hull: [], depth: 0 };
    this.entries.push(this.playerEntry);
    if (this.attract) {
      this.player.sprite.setVisible(false);
      this.player.shadow.setVisible(false);
    }

    // Collision + navigation.
    this.collision = { bounds: this.room.bounds, solids: this.room.solids(s) };
    this.nav = new NavGrid(this.collision, PLAYER_RADIUS, 4);
    this.ensurePlayerFree();

    // Markers.
    this.focusMarker = this.add.image(0, 0, 'ui.marker').setOrigin(0.5, 1).setDepth(9500).setVisible(false);
    this.clickMarker = this.add.sprite(0, 0, 'ui.click', 0).setOrigin(0.5, 0.5).setDepth(7).setVisible(false);

    // Veil and lighting.
    this.veil = new Veil(this);
    this.applyLighting(this.firstLight(), true);

    // Camera.
    this.setupCamera();
    this.scale.on('resize', this.onResize, this);

    // Speech drives the cast: the speaker acts, the box shows their portrait.
    const dlg = this.app.ui.dialogue;
    dlg.onLine = (l) => this.actOnLine(l);
    dlg.onTyped = (l) => this.stopTalking(l);
    dlg.portraitFor = (l) => {
      const voice = schildPortrait(l.who, l.mood);
      if (voice) return voice;
      const kinds = l.who ? WHO_KIND[l.who] : undefined;
      if (!kinds || (this.app.state.chapter < 2 && BY_PHONE.includes(kinds[0]))) return null;
      if (kinds[0] === 'pruefer') {
        // His face turns from one word to the next, letter by letter.
        this.gesicht.turn(l.mood ?? NAME, this.app.settings.reducedMotion);
        return klappenPortrait(this.gesicht);
      }
      if (kinds.length === 1) return portraitCanvas(kinds[0], l.mood ?? 'neutral');
      // Two faces share the frame, one behind the other's shoulder.
      const cv = document.createElement('canvas');
      cv.width = cv.height = 32;
      const g = cv.getContext('2d')!;
      // Made smaller without blending: the picture keeps its hard pixels and its 28 colours.
      g.imageSmoothingEnabled = false;
      kinds.forEach((k, i) => {
        const p = portraitCanvas(k, l.mood ?? 'neutral');
        if (p) g.drawImage(p, i ? 11 : -4, i ? 7 : -5, 25, 25);
      });
      return cv;
    };
    dlg.hatFor = (l) => {
      const kinds = l.who ? WHO_KIND[l.who] : undefined;
      if (!kinds?.some(hasHat) || this.app.state.chapter < 2) return null;
      const two = kinds.length > 1;
      const heads = (['h1', 'hatzz'] as const).flatMap((who) => {
        // A scene may hand out the hats one after the other.
        const hat = this.actors.get(who)?.actor.hat;
        const grow = hat ? hat.worn : hatsOn() ? 1 : null;
        if (!kinds.includes(who) || grow === null) return [];
        const at = !two ? { x: 16, y: 1, scale: 1 } : who === 'h1' ? { x: 8.5, y: -4, scale: 0.78 } : { x: 23.5, y: 8, scale: 0.78 };
        return [{ who, ...at, grow: Math.round(grow * 8) / 8 }];
      });
      return heads.length ? portraitHats(heads) : null;
    };

    // Room-specific overlays and behaviour.
    this.hooks = this.room.setup?.(this.ctx) ?? {};
    // Setup forgets animation frames of scripts that were cut short: show what is really there.
    this.refreshTextures();
    // The cast placed by setup blocks paths from the first input on, not only from the first frame.
    for (const a of this.actors.values()) this.syncActorEntry(a.entry);
    this.refreshSolids(true);
    // Likewise the camera: screen-to-world mapping is valid before the first frame is drawn.
    this.cameras.main.preRender();

    // Input.
    this.setupPointer();

    this.events.once('shutdown', () => this.cleanup());
    this.app.sceneReady(this);
    this.ready = true;
    this.sortNow();
    if (!this.attract) {
      if (!this.turnedOver) this.cameras.main.fadeIn(this.app.settings.reducedMotion ? 150 : 450, 7, 8, 13);
      void this.runEnter();
    }
  }

  /**
   * Runs one of this room's scripts. The scene object is the same for every room, so a script
   * that ended by leaving must not free the script the next room is already running.
   * Resolves to false if the room was left.
   */
  private async script(run: (ctx: ScriptCtx) => Promise<unknown>): Promise<boolean> {
    const { ctx } = this;
    this.busy = true;
    try {
      await run(ctx);
    } finally {
      if (ctx.alive) {
        this.busy = false;
        // Whoever only stayed for the scene (see `scriptRunning`) may go now.
        this.refreshProps();
        this.updateFocus(true);
      }
    }
    return ctx.alive;
  }

  private async runEnter(): Promise<void> {
    const { onEnter } = this.room;
    if (onEnter && !(await this.script((ctx) => onEnter(ctx, this.arrival)))) return;
    // Do not immediately re-trigger the zone we arrived in (unless it asks for it).
    for (const z of this.room.zones ?? []) if (!z.triggerOnSpawn && this.inRect(z.rect)) this.zonesInside.add(z.id);
    for (const e of this.room.exits ?? []) if (this.inRect(e.rect)) this.exitsInside.add(e.id);
  }

  private firstLight(): string {
    return this.room.lightingKey(this.app.state, this.time.now, this.app.settings);
  }

  private cleanup(): void {
    this.scale.off('resize', this.onResize, this);
    this.hooks.destroy?.();
    const dlg = this.app.ui.dialogue;
    dlg.onLine = null;
    dlg.onTyped = null;
    dlg.portraitFor = null;
    for (const a of this.actors.values()) a.actor.destroy();
    this.actors.clear();
    this.longPressTimer?.remove();
    this.player?.destroy();
    this.veil?.destroy();
    this.app.sceneGone(this);
  }

  // ---------------------------------------------------------------- camera

  private setupCamera(): void {
    const cam = this.cameras.main;
    this.updateCameraBounds();
    cam.setRoundPixels(true);
    if (this.attract) {
      const c = this.room.camera();
      cam.centerOn(c.x + c.w / 2, c.y + c.h / 2 - 10);
      return;
    }
    cam.centerOn(this.player.sprite.x, this.player.sprite.y - this.followRise());
    cam.startFollow(this.player.sprite, true, this.followLerp(), this.followLerp(), 0, this.followRise());
  }

  /**
   * The camera normally sits a little above the player's feet; a room may look further down.
   * Wide views show less height, so there only a third of it (else the top runs under the HUD).
   */
  private followRise(): number {
    const cam = this.cameras.main;
    const down = this.room.frameDown ?? 0;
    return 16 - (cam.height > cam.width * 0.9 ? down : Math.round(down / 3));
  }

  private followLerp(): number {
    return this.app.settings.reducedMotion ? 0.35 : 0.14;
  }

  private updateCameraBounds(): void {
    const cam = this.cameras.main;
    const c = this.room.camera();
    let { x, y, w, h } = c;
    if (w < cam.width) {
      x -= (cam.width - w) / 2;
      w = cam.width;
    }
    if (h < cam.height) {
      y -= (cam.height - h) / 2;
      h = cam.height;
    }
    cam.setBounds(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
  }

  private onResize(size: Phaser.Structs.Size): void {
    this.cameras.main.setSize(size.width, size.height);
    this.updateCameraBounds();
    this.veil.resize(size.width, size.height);
    if (this.attract) {
      const c = this.room.camera();
      this.cameras.main.centerOn(c.x + c.w / 2, c.y + c.h / 2 - 10);
    } else {
      // How far the picture sits above the player depends on the shape of the view: a turned phone asks again.
      this.cameras.main.setFollowOffset(0, this.followRise());
    }
  }

  cameraPanTo(p: Vec3, ms = 900): Promise<void> {
    const cam = this.cameras.main;
    cam.stopFollow();
    const s = toScreen(p.x, p.y, p.z);
    const dur = this.app.settings.reducedMotion ? 0 : ms;
    return new Promise((resolve) => {
      if (dur <= 0) {
        cam.centerOn(s.sx, s.sy);
        resolve();
        return;
      }
      cam.pan(s.sx, s.sy, dur, 'Sine.easeInOut', true, (_c: Phaser.Cameras.Scene2D.Camera, progress: number) => {
        if (progress >= 1) resolve();
      });
    });
  }

  async cameraFollowPlayer(ms = 700): Promise<void> {
    const p = this.player.sprite;
    await this.cameraPanTo(toWorldPoint(this.player.x, this.player.y, this.followRise()), ms);
    if (!p.active) return;
    this.cameras.main.startFollow(p, true, this.followLerp(), this.followLerp(), 0, this.followRise());
  }

  // ---------------------------------------------------------------- lighting

  private applyLighting(id: string, force = false): void {
    if (id === this.lightId && !force) return;
    this.lightId = id;
    this.bg.setTexture(this.litInfo(this.room.bgs?.[id] ?? this.room.bg, id).key);
    for (const e of this.entries) {
      if (e.obj && e.base && !e.isPlayer) e.obj.setTexture(this.litInfo(e.base, id).key);
    }
    this.updatePlayerLight();
  }

  /** Forces a lighting state (cutscenes); pass null to return to the room's rule. */
  overrideLight: string | null = null;

  private updatePlayerLight(): void {
    const st = this.room.lighting[this.lightId];
    if (!st) return;
    if (st.mono) {
      // Whoever stands in a screen of four greens is made of four greens.
      ensureMonoSheet(this, 'player', st.monoFolk ?? st.mono);
      this.player.setLightLevel(MONO_LEVEL);
      // „Sogar der Schatten ist grün“: the patch of shade under every figure takes the darkest of the four.
      const dunkel = Phaser.Display.Color.HexStringToColor(hexOf(st.mono[0])).color;
      this.player.shadow.setTintFill(dunkel);
      for (const { actor } of this.actors.values()) {
        ensureMonoSheet(this, `actor.${actor.kind}`, st.monoFolk ?? st.mono);
        actor.setLightLevel(MONO_LEVEL, st.monoFolk ?? st.mono);
        actor.shadow.setTintFill(dunkel);
      }
      return;
    }
    const level = (x: number, y: number, z = 0) => Math.max(0, Math.min(5, Math.round((lightLevelAt(st, x, y, z + 18).level - 0.2) / 0.2)));
    this.player.setLightLevel(level(this.player.x, this.player.y));
    if (this.player.shadow.isTinted) this.player.shadow.clearTint();
    for (const { actor } of this.actors.values()) {
      actor.setLightLevel(level(actor.x, actor.y, actor.z));
      if (actor.shadow.isTinted) actor.shadow.clearTint();
    }
  }

  // ---------------------------------------------------------------- props

  /** Re-evaluates textures, collision and overlays from the world state. */
  refreshProps(): void {
    this.refreshTextures();
    this.refreshSolids(true);
    this.hooks.refresh?.();
    this.app.ui.setStatus(this.room.status(this.app.state));
    // Things and people may have come or gone: the diamonds are hung up anew.
    if (this.showAllMarkers) this.toggleMarkers(true);
  }

  private refreshTextures(): void {
    const s = this.app.state;
    wearHats(hutAuf(s));
    for (const e of this.entries) {
      if (!e.prop?.texture) continue;
      const base = e.prop.texture(s);
      if (base === e.base) continue;
      e.base = base;
      if (!base) {
        e.obj?.setVisible(false);
        continue;
      }
      const info = this.litInfo(base, this.lightId);
      const o = e.off ?? { dx: 0, dy: 0 };
      if (!e.obj) e.obj = this.add.image(info.ox + o.dx, info.oy + o.dy, info.key).setOrigin(0, 0);
      else e.obj.setTexture(info.key).setPosition(info.ox + o.dx, info.oy + o.dy).setVisible(true);
    }
  }

  /** Sets the texture of a prop directly (animation frames in cutscenes). */
  setPropBase(id: string, base: string): void {
    const e = this.propEntries.get(id);
    if (!e) return;
    e.base = base;
    const info = this.litInfo(base, this.lightId);
    const o = e.off ?? { dx: 0, dy: 0 };
    if (!e.obj) e.obj = this.add.image(info.ox + o.dx, info.oy + o.dy, info.key).setOrigin(0, 0);
    else e.obj.setTexture(info.key).setPosition(info.ox + o.dx, info.oy + o.dy).setVisible(true);
  }

  private ghostImg: Phaser.GameObjects.Image | null = null;

  /** A translucent preview of a baked prop image above everything (move previews). */
  showGhost(base: string | null, off: { dx: number; dy: number } = { dx: 0, dy: 0 }): void {
    if (!base) {
      this.ghostImg?.setVisible(false);
      return;
    }
    const info = this.litInfo(base, this.lightId);
    if (!this.ghostImg || !this.ghostImg.active) this.ghostImg = this.add.image(0, 0, info.key).setOrigin(0, 0).setAlpha(0.42).setDepth(9000);
    this.ghostImg.setTexture(info.key).setPosition(info.ox + off.dx, info.oy + off.dy).setVisible(true);
  }

  /**
   * Moves a prop: a new sort / pick box, a new baked image and the screen offset of
   * that image (for objects baked once at a reference spot and carried around).
   */
  movePropTo(id: string, box: SortBox, base: string, off: { dx: number; dy: number }): void {
    const e = this.propEntries.get(id);
    if (!e || !e.prop) return;
    e.box = box;
    e.prop.box = box;
    e.hull = hullOf(box);
    e.off = off;
    updateBounds(e);
    e.base = null;
    this.setPropBase(id, base);
    this.refreshSolids(true);
  }

  /** The baked image of a prop, for effects that crop or tint it. */
  propImage(id: string): Phaser.GameObjects.Image | null {
    return (this.propEntries.get(id)?.obj as Phaser.GameObjects.Image | undefined) ?? null;
  }

  /** Attaches an overlay object so it is drawn just above a prop (keeps occlusion). */
  attach<T extends Attached['obj']>(propId: string, obj: T, offset = 1): T {
    const e = this.propEntries.get(propId);
    if (e) e.attached.push({ obj, offset });
    return obj;
  }

  /** Image placed at screen coordinates of a baked overlay. */
  addOverlay(key: string, ox: number, oy: number): Phaser.GameObjects.Image {
    return this.add.image(ox, oy, key).setOrigin(0, 0);
  }

  // ---------------------------------------------------------------- input

  lockInput(lock: boolean): void {
    this.locks = Math.max(0, this.locks + (lock ? 1 : -1));
    if (lock) {
      this.player.cancelPath('cancelled');
      // The name of whatever the mouse last pointed at does not stay on screen for the whole scene.
      this.app.ui.hover(null);
    }
  }

  get inputLocked(): boolean {
    return this.locks > 0 || this.attract || this.app.ui.blocking;
  }

  private setupPointer(): void {
    // The context menu is switched off once, when the game is made (`disableContextMenu` in app.ts). Asking again
    // here put one more listener on the canvas with every room, for good.
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      // Tapping the game view advances open dialogue (one-handed play on phones).
      if (this.app.ui.dialogue.open && !this.app.ui.hasModal) {
        this.app.ui.dialogue.advance();
        return;
      }
      if (this.inputLocked) return;
      this.app.audio.unlock();
      const touch = p.wasTouch;
      this.down = { sx: p.x, sy: p.y, right: p.rightButtonDown(), touch, moved: false };
      this.longPressTimer?.remove();
      if (touch) {
        this.longPressTimer = this.time.delayedCall(LONG_PRESS, () => {
          // A finger resting on the picture during a conversation or a scene means nothing.
          if (!this.down || this.down.moved || this.inputLocked) {
            if (this.inputLocked) this.down = null;
            return;
          }
          const d = this.down;
          this.down = null;
          // What is under the finger now, wherever the picture has scrolled to since.
          const w = this.cameras.main.getWorldPoint(d.sx, d.sy);
          this.handleTap(w.x, w.y, true, true);
        });
      }
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      // Measured on the screen: while the camera follows the player the world moves under a finger that holds still.
      if (this.down && Math.hypot(p.x - this.down.sx, p.y - this.down.sy) > 8) this.down.moved = true;
      if (!p.wasTouch) {
        const e = this.inputLocked ? null : this.pickAt(p.worldX, p.worldY, false);
        this.app.ui.hover(e?.prop?.interact?.name ?? null);
      }
    });
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      this.longPressTimer?.remove();
      const d = this.down;
      this.down = null;
      if (!d || this.inputLocked) return;
      if (d.moved && d.touch) return;
      // The timer above runs on game time, which lags behind on a slow phone. The browser's own
      // time stamps do not: a long press stays a long press.
      const held = d.touch && p.upTime - p.downTime >= LONG_PRESS;
      this.handleTap(p.worldX, p.worldY, d.right || held, d.touch);
    });
    this.input.on('gameout', () => this.app.ui.hover(null));
  }

  private handleTap(wx: number, wy: number, look: boolean, touch: boolean): void {
    const pending = this.app.ui.pendingItem;
    const hit = this.pickAt(wx, wy, touch);
    if (pending) {
      this.app.ui.setPendingItem(null);
      if (hit?.prop) void this.useItemOn(hit.prop.id, pending);
      return;
    }
    if (hit?.prop) {
      void this.interact(hit.prop.id, look ? 'look' : undefined);
      return;
    }
    const w = toWorld(wx, wy);
    void this.walkTo(w.x, w.y, true);
  }

  /** What one sees at this point: the topmost picture that is not transparent there. */
  private seenAt(wx: number, wy: number): Entry | null {
    for (let i = this.sorted.length - 1; i >= 0; i--) {
      const o = this.sorted[i].obj;
      if (!o?.visible) continue;
      const x = Math.floor(wx - o.x + o.displayOriginX);
      const y = Math.floor(wy - o.y + o.displayOriginY);
      if (x < 0 || y < 0 || x >= o.width || y >= o.height) continue;
      if ((this.textures.getPixelAlpha(x, y, o.texture.key, o.frame.name) ?? 0) > 40) return this.sorted[i];
    }
    return null;
  }

  /** Topmost interactive prop under a screen point, with a touch-friendly tolerance. */
  pickAt(wx: number, wy: number, touch: boolean): Entry | null {
    // Whoever can be seen there is meant: through an open gate, or past something whose box is bigger than its picture.
    const who = this.seenAt(wx, wy);
    if (who?.actor && who.prop?.interact?.aside !== true && this.isInteractive(who)) return who;
    let best: Entry | null = null;
    let aside: Entry | null = null;
    for (let i = this.sorted.length - 1; i >= 0; i--) {
      const e = this.sorted[i];
      if (!this.isInteractive(e) || !inHull(e.hull, wx, wy)) continue;
      if (e.prop!.interact!.aside === true) aside ??= e;
      else {
        best = e;
        break;
      }
    }
    if (best) return best;
    const tol = touch ? 9 : 2;
    let bestD = tol;
    for (const e of this.entries) {
      if (!this.isInteractive(e) || e.prop!.interact!.aside === true) continue;
      const d = hullDist(e.hull, wx, wy);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best ?? aside;
  }

  private isInteractive(e: Entry): boolean {
    const def = e.prop?.interact;
    if (!def) return false;
    if (e.actor && !e.actor.visible) return false;
    return !def.enabled || def.enabled(this.app.state);
  }

  /** Screen position (CSS pixels relative to the canvas) of a world point – for tests and UI anchors. */
  worldToCanvas(p: Vec3): Vec2 {
    const s = toScreen(p.x, p.y, p.z);
    const cam = this.cameras.main;
    return { x: s.sx - cam.worldView.x, y: s.sy - cam.worldView.y };
  }

  // ---------------------------------------------------------------- walking & interacting

  walkTo(x: number, y: number, showMarker = false): Promise<WalkResult> {
    const token = ++this.walkToken;
    const res = this.nav.findPath({ x: this.player.x, y: this.player.y }, { x, y });
    if (!res || res.points.length === 0) {
      if (showMarker) this.showClickMarker(x, y, false);
      return Promise.resolve('stuck');
    }
    const end = res.points[res.points.length - 1];
    if (showMarker) {
      const near = Math.hypot(end.x - this.player.x, end.y - this.player.y) < 2;
      this.showClickMarker(res.reachedTarget ? end.x : x, res.reachedTarget ? end.y : y, res.reachedTarget || !near);
      if (!res.reachedTarget) this.showClickMarker(end.x, end.y, true, true);
    }
    return this.followTo({ x, y }, res, token);
  }

  /** Follows a path. If somebody has stopped in the way in the meantime, the player walks around them. */
  private async followTo(to: Vec2, path: { points: Vec2[]; reachedTarget: boolean }, token: number, tries = 3): Promise<WalkResult> {
    const r = await this.player.follow(path.points, !path.reachedTarget);
    if (r !== 'stuck' || tries <= 0 || token !== this.walkToken) return r;
    const again = this.nav.findPath({ x: this.player.x, y: this.player.y }, to);
    return again?.points.length ? this.followTo(to, again, token, tries - 1) : r;
  }

  private showClickMarker(x: number, y: number, ok: boolean, quiet = false): void {
    const s = toScreen(x, y);
    this.clickMarker.setPosition(Math.round(s.sx), Math.round(s.sy)).setVisible(true).setFrame(ok ? 0 : 1).setAlpha(1);
    this.tweens.killTweensOf(this.clickMarker);
    this.tweens.add({ targets: this.clickMarker, alpha: 0, delay: ok ? 250 : 600, duration: 350, onComplete: () => this.clickMarker.setVisible(false) });
    if (!ok && !quiet) this.app.audio.sfx('deny', { volume: 0.5 });
  }

  private nearInteract(prop: PropDef): boolean {
    const def = prop.interact!;
    const reach = def.reach ?? 10;
    return def.points.some((p) => Math.hypot(p.x - this.player.x, p.y - this.player.y) <= reach);
  }

  private async walkToInteract(prop: PropDef, tries = 3): Promise<WalkResult> {
    const def = prop.interact!;
    const from = { x: this.player.x, y: this.player.y };
    let best: { pts: Vec2[]; len: number } | null = null;
    for (const p of def.points) {
      const r = this.nav.findPath(from, p);
      if (!r) continue;
      const end = r.points[r.points.length - 1] ?? from;
      const ok = r.reachedTarget || Math.hypot(end.x - p.x, end.y - p.y) <= (def.reach ?? 10) * 0.8;
      if (!ok) continue;
      let len = 0;
      let prev = from;
      for (const q of r.points) {
        len += Math.hypot(q.x - prev.x, q.y - prev.y);
        prev = q;
      }
      if (!best || len < best.len) best = { pts: r.points, len };
    }
    if (!best) return 'stuck';
    const res = await this.player.follow(best.pts, false);
    if (res !== 'stuck') return res;
    if (this.nearInteract(prop)) return 'arrived';
    // Somebody has stopped in the way in the meantime: look for another way around.
    return tries > 0 ? this.walkToInteract(prop, tries - 1) : res;
  }

  /** Runs a verb on a prop, walking there first if necessary. Duplicate activations are ignored. */
  async interact(propId: string, verbId?: string): Promise<void> {
    if (this.busy || this.inputLocked) return;
    const e = this.propEntries.get(propId);
    const def = e?.prop?.interact;
    if (!e || !def || !this.isInteractive(e)) return;
    const token = ++this.walkToken;
    // Looking at a door must not carry the player through it: where one stands to use it lies inside the exit.
    // So a door is looked at from wherever one is.
    const tuer = verbId === 'look' && def.points.length > 0 && def.points.every((p) => (this.room.exits ?? []).some((x) => p.x >= x.rect.x0 && p.x <= x.rect.x1 && p.y >= x.rect.y0 && p.y <= x.rect.y1));
    if (!tuer && !this.nearInteract(e.prop!)) {
      const r = await this.walkToInteract(e.prop!);
      if (token !== this.walkToken || r === 'cancelled') return;
      if (r !== 'arrived') {
        this.ctx.toast('Dorthin führt kein Weg.');
        this.app.audio.sfx('deny', { volume: 0.5 });
        return;
      }
    }
    if (this.busy || this.inputLocked) return;
    await this.script(async (ctx) => {
      this.player.faceTowards(def.hotspot.x, def.hotspot.y);
      const verbs = def.verbs(ctx);
      const verb: Verb | undefined = verbId ? verbs.find((v) => v.id === verbId) : verbs.find((v) => v.primary) ?? verbs[0];
      if (!verb) return;
      await verb.run(ctx);
      if (verb.id === 'look') this.app.state.markSeen(propId);
    });
  }

  async useItemOn(propId: string, item: import('../../state/types').ItemId): Promise<void> {
    if (this.busy || this.inputLocked) return;
    const e = this.propEntries.get(propId);
    const def = e?.prop?.interact;
    if (!e || !def) return;
    const token = ++this.walkToken;
    if (!this.nearInteract(e.prop!)) {
      const r = await this.walkToInteract(e.prop!);
      if (token !== this.walkToken || r === 'cancelled') return;
      if (r !== 'arrived') {
        this.ctx.toast('Dorthin führt kein Weg.');
        return;
      }
    }
    if (this.busy) return;
    await this.script(async (ctx) => {
      this.player.faceTowards(def.hotspot.x, def.hotspot.y);
      const ok = def.onItem ? await def.onItem(ctx, item) : false;
      if (!ok) await ctx.say('Das passt hier nicht.');
    });
  }

  /** Primary / look action from keyboard or the action bar. */
  focusAction(verbId?: string): void {
    if (!this.focusId) return;
    void this.interact(this.focusId, verbId);
  }

  get focusedProp(): string | null {
    return this.focusId;
  }

  /** Does the focused object accept this item right now? */
  focusAccepts(item: import('../../state/types').ItemId): boolean {
    const def = this.focusId ? this.propEntries.get(this.focusId)?.prop?.interact : undefined;
    return !!def?.accepts?.(this.app.state, item);
  }

  private updateFocus(force = false): void {
    if (this.attract) return;
    // Keep the current focus while an overlay (inventory, dialogue…) is open.
    if (this.inputLocked && !this.busy && !force) return;
    let best: string | null = null;
    let bestD = Infinity;
    for (const e of this.entries) {
      if (!this.isInteractive(e)) continue;
      const def = e.prop!.interact!;
      const reach = (def.reach ?? 10) + 6;
      for (const p of def.points) {
        const d = Math.hypot(p.x - this.player.x, p.y - this.player.y);
        // Whoever is only accompanying the player lets everything else go first.
        const rank = def.aside ? d + 1000 : d;
        if (d <= reach && rank < bestD) {
          bestD = rank;
          best = e.id;
        }
      }
    }
    if (best !== this.focusId || force) {
      this.focusId = best;
      if (best) {
        const def = this.propEntries.get(best)!.prop!.interact!;
        const verbs = def.verbs(this.ctx);
        this.app.ui.setFocus({ id: best, name: def.name, verbs: verbs.map((v) => ({ id: v.id, label: v.label, primary: !!v.primary })) });
      } else this.app.ui.setFocus(null);
    }
  }

  toggleMarkers(on?: boolean): void {
    this.showAllMarkers = on ?? !this.showAllMarkers;
    for (const m of this.allMarkers) m.img.destroy();
    this.allMarkers = [];
    if (!this.showAllMarkers) return;
    for (const e of this.entries) {
      if (!this.isInteractive(e)) continue;
      const s = this.markerAt(e);
      this.allMarkers.push({ e, img: this.add.image(Math.round(s.sx), Math.round(s.sy), 'ui.marker.small').setOrigin(0.5, 1).setDepth(9400) });
    }
  }

  /** The diamonds stay with what they mark. */
  private followMarkers(): void {
    for (const m of this.allMarkers) {
      const da = this.isInteractive(m.e);
      m.img.setVisible(da);
      if (!da) continue;
      const s = this.markerAt(m.e);
      m.img.setPosition(Math.round(s.sx), Math.round(s.sy));
    }
  }

  wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, () => resolve()));
  }

  private inRect(r: { x0: number; y0: number; x1: number; y1: number }): boolean {
    return this.player.x >= r.x0 && this.player.x <= r.x1 && this.player.y >= r.y0 && this.player.y <= r.y1;
  }

  private ensurePlayerFree(): void {
    // A saved position could be inside a solid after a state change; nudge to the nearest free cell.
    const c = this.nav.cellOf(this.player.x, this.player.y);
    if (this.nav.isWalkableCell(c.c, c.r)) return;
    const near = this.nav.nearestReachable({ x: this.player.x, y: this.player.y }, this.player.x, this.player.y);
    if (near) {
      const p = this.nav.center(near.c, near.r);
      // On the way somewhere: this ends only the old path, and the walk goes on around whoever stopped here.
      this.player.cancelPath('stuck');
      this.player.teleport(p.x, p.y);
    }
  }

  // ---------------------------------------------------------------- frame

  private sortNow(): void {
    for (const e of this.entries) if (e.isPlayer || e.actor) updateBounds(e);
    this.sorter.sort(this.entries, this.sorted);
    let depth = DEPTH_BASE;
    for (const e of this.sorted) {
      e.depth = depth;
      e.obj?.setDepth(depth);
      for (const a of e.attached) a.obj.setDepth(depth + a.offset);
      e.actor?.hat?.img.setDepth(depth + DEPTH_STEP / 2);
      e.actor?.klappen?.img.setDepth(depth + DEPTH_STEP / 2);
      depth += DEPTH_STEP;
    }
    this.thinHats();
  }

  /** A hat in front of the player turns half transparent; nobody should get lost behind one. */
  private thinHats(): void {
    if (!hatsOn()) return;
    const { x, y } = this.player.sprite;
    for (const { actor, entry } of this.actors.values()) {
      const { hat } = actor;
      if (!hat?.img.visible) continue;
      let over = 0;
      if (this.player.sprite.visible && entry.depth > this.playerEntry.depth) for (const dy of [4, 11, 18, 25]) for (const dx of [-5, 0, 5]) if (hat.covers(x + dx, y - dy)) over++;
      hat.img.setAlpha(over > 1 ? 0.4 : 1);
    }
  }

  private updateGhost(): void {
    const idx = this.sorted.indexOf(this.playerEntry);
    const sx = this.player.sprite.x;
    const sy = this.player.sprite.y;
    const samples = [
      [sx, sy - 24],
      [sx, sy - 14],
      [sx - 3, sy - 6],
      [sx + 3, sy - 6],
    ];
    let hidden = 0;
    for (let i = idx + 1; i < this.sorted.length; i++) {
      const e = this.sorted[i];
      if (!e.prop?.tall || !e.obj?.visible) continue;
      for (const [x, y] of samples) if (inHull(e.hull, x, y)) hidden++;
    }
    this.player.ghost.setVisible(hidden >= 2 && this.player.sprite.visible);
  }

  override update(time: number, delta: number): void {
    if (!this.ready) return;
    const dt = Math.min(0.05, delta / 1000);
    const enabled = !this.inputLocked;
    if (!this.attract) {
      const input = this.app.input.moveVector(this.tmpMove);
      this.player.update(dt, input, this.collision, enabled || this.player.following);
      if (input.x !== 0 || input.y !== 0) this.app.ui.firstMove();
    }
    // Lighting (flicker) and the player's light level.
    const lid = this.overrideLight ?? this.room.lightingKey(this.app.state, time, this.app.settings);
    this.applyLighting(lid);
    this.lightTimer += dt;
    if (this.lightTimer > 0.12) {
      this.lightTimer = 0;
      this.updatePlayerLight();
    }
    for (const a of this.actors.values()) {
      // Asked every frame: the setting can be switched in the pause menu while they are standing here.
      a.actor.calm = this.app.settings.reducedMotion;
      a.actor.update(dt);
      this.syncActorEntry(a.entry);
    }
    if (this.allMarkers.length) this.followMarkers();
    this.refreshSolids();
    this.hooks.update?.(dt, time);
    if (this.attract) this.attractDrift(time);
    this.sortNow();
    this.updateGhost();
    this.veil.update();

    if (!this.attract) {
      this.app.tick();
      this.updateFocus();
      this.updateFocusMarker(time);
      this.checkZones();
      this.checkExits();
      this.saveTimer += dt;
      if (this.saveTimer > 4) {
        this.saveTimer = 0;
        this.app.state.setPlayer(this.player.x, this.player.y, this.player.facing);
        this.app.persistIfChanged();
      }
    }
  }

  /** Over a thing at its hotspot, over a person above the head: nobody wears the marker on the nose. */
  private markerAt(e: Entry): { sx: number; sy: number } {
    const a = e.actor;
    if (a) {
      const s = toScreen(a.x, a.y, a.z);
      return { sx: s.sx, sy: s.sy - a.top };
    }
    const h = e.prop!.interact!.hotspot;
    return toScreen(h.x, h.y, h.z);
  }

  private updateFocusMarker(time: number): void {
    const show = this.focusId && !this.inputLocked && !this.busy;
    if (!show) {
      this.focusMarker.setVisible(false);
      return;
    }
    const s = this.markerAt(this.propEntries.get(this.focusId!)!);
    const bob = this.app.settings.reducedMotion ? 0 : Math.round(Math.sin(time / 260) * 1.2);
    this.focusMarker.setVisible(true).setPosition(Math.round(s.sx), Math.round(s.sy) - 2 + bob);
  }

  /** Leaves through an exit: exactly one transition, however it was triggered. */
  async leaveVia(exit: ExitDef): Promise<void> {
    if (this.leaving) return;
    if (exit.active && !exit.active(this.app.state)) return;
    this.leaving = true;
    this.lockInput(true);
    this.player.cancelPath('cancelled');
    try {
      await exit.before?.(this.ctx);
    } finally {
      await this.app.changeRoom(exit.to, exit.arrival);
    }
  }

  /** A door's action: walk onto the exit's approach point, then leave through it. */
  async exitVia(id: string): Promise<boolean> {
    const exit = this.room.exits?.find((e) => e.id === id);
    if (!exit || (exit.active && !exit.active(this.app.state))) return false;
    if (!this.inRect(exit.rect)) {
      const r = await this.walkTo(exit.approach.x, exit.approach.y);
      if (r === 'cancelled') return false;
      if (!this.inRect(exit.rect)) {
        this.ctx.toast('Dorthin führt kein Weg.');
        return false;
      }
    }
    await this.leaveVia(exit);
    return true;
  }

  private checkExits(): void {
    if (this.busy || this.locks > 0 || this.leaving) return;
    for (const e of this.room.exits ?? []) {
      const inside = this.inRect(e.rect);
      if (inside && !this.exitsInside.has(e.id) && (!e.active || e.active(this.app.state))) {
        this.exitsInside.add(e.id);
        void this.leaveVia(e);
        return;
      }
      if (!inside) this.exitsInside.delete(e.id);
    }
  }

  private checkZones(): void {
    if (this.busy || this.locks > 0) return;
    for (const z of this.room.zones ?? []) {
      const inside = this.inRect(z.rect) && z.active(this.app.state);
      if (inside && !this.zonesInside.has(z.id)) {
        this.zonesInside.add(z.id);
        void this.script((ctx) => z.enter(ctx));
      } else if (!inside) this.zonesInside.delete(z.id);
    }
  }

  /** Menu backdrop: a slow, dim drift through the room. */
  private attractDrift(time: number): void {
    const c = this.room.camera();
    const rm = this.app.settings.reducedMotion;
    const t = rm ? 0 : time / 9000;
    const cx = c.x + c.w / 2 + Math.sin(t) * Math.min(60, c.w * 0.12);
    const cy = c.y + c.h / 2 - 10 + Math.sin(t * 0.7) * 14;
    this.cameras.main.centerOn(Math.round(cx), Math.round(cy));
    if (this.veil.alpha < 0.3) this.veil.alpha = 0.3;
  }

  // ---------------------------------------------------------------- actors

  /** Places an NPC in the room (sorted, lit, optionally solid and interactive). */
  addActor(o: AddActorOpts): Actor {
    this.removeActor(o.id);
    const actor = new Actor(this, o);
    actor.calm = this.app.settings.reducedMotion;
    const id = `actor:${o.id}`;
    const entry: Entry = { id, box: actor.box, obj: actor.sprite, base: null, attached: [], actor, hull: [], depth: 0 };
    if (o.interact) this.makeUsable(entry, o.interact);
    this.syncActorEntry(entry);
    updateBounds(entry);
    this.entries.push(entry);
    this.actors.set(o.id, { actor, entry, solid: o.solid ?? true, guest: o.guest });
    this.updatePlayerLight();
    if (this.showAllMarkers) this.toggleMarkers(true);
    return actor;
  }

  private makeUsable(entry: Entry, interact: ActorInteract): void {
    entry.prop = { id: entry.id, box: entry.actor!.box, texture: null, interact: { ...interact, points: [], hotspot: { x: 0, y: 0, z: 0 } } };
    this.propEntries.set(entry.id, entry);
  }

  /** A scene of this room is being told right now. Nobody leaves the room behind its back. */
  get scriptRunning(): boolean {
    return this.busy;
  }

  /** Someone from the cast stays for a scene, whatever the story state says meanwhile. */
  keepActor(id: string): void {
    const a = this.actors.get(id);
    if (a) a.guest = true;
  }

  isGuest(id: string): boolean {
    return !!this.actors.get(id)?.guest;
  }

  /** Somebody who came in with a scene belongs to the room now, and can be talked to. */
  settleActor(id: string, interact?: ActorInteract): void {
    const a = this.actors.get(id);
    if (!a) return;
    a.guest = false;
    if (!interact || this.propEntries.has(a.entry.id)) return;
    this.makeUsable(a.entry, interact);
    this.syncActorEntry(a.entry);
    updateBounds(a.entry);
  }

  actor(id: string): Actor | undefined {
    return this.actors.get(id)?.actor;
  }

  removeActor(id: string): void {
    const a = this.actors.get(id);
    if (!a) return;
    a.actor.destroy();
    this.actors.delete(id);
    this.entries = this.entries.filter((e) => e !== a.entry);
    this.sorted = this.sorted.filter((e) => e !== a.entry);
    this.propEntries.delete(a.entry.id);
    if (this.focusId === a.entry.id) this.updateFocus(true);
    if (this.showAllMarkers) this.toggleMarkers(true);
  }

  /** Walks an actor along the navigation grid (it keeps out of solids, not out of the player). */
  async actorWalk(id: string, x: number, y: number): Promise<boolean> {
    const a = this.actors.get(id)?.actor;
    if (!a) return false;
    // The grid only knows this room's own floor. Someone on another level (the hall seen from
    // the Regie) would be led onto it and hang in the air there: they walk straight instead.
    if (a.z !== 0) return a.follow([{ x, y }]);
    const res = this.navFor(a).findPath({ x: a.x, y: a.y }, { x, y });
    if (!res || !res.points.length) {
      a.teleport(x, y);
      return false;
    }
    const pts = res.points.slice();
    if (res.reachedTarget) pts[pts.length - 1] = { x, y };
    return a.follow(pts);
  }

  /** Path grid without the walking actor's own footprint. */
  private navFor(a: Actor): NavGrid {
    const entry = [...this.actors.values()].find((v) => v.actor === a);
    if (!entry?.solid) return this.nav;
    const solids = this.room.solids(this.app.state).concat(this.actorFootprints(a));
    return new NavGrid({ bounds: this.room.bounds, solids }, PLAYER_RADIUS, 4);
  }

  private actorFootprints(except?: Actor): Rect[] {
    const out: Rect[] = [];
    for (const { actor, solid } of this.actors.values()) {
      if (!solid || actor === except || !actor.visible || actor.walking) continue;
      const r = actor.radius;
      out.push({ x0: actor.x - r, y0: actor.y - r, x1: actor.x + r, y1: actor.y + r });
    }
    return out;
  }

  /** Rebuilds collision when a solid actor has stopped, started or moved. */
  private refreshSolids(force = false): void {
    const feet = this.actorFootprints();
    const key = feet.map((f) => `${f.x0.toFixed(1)},${f.y0.toFixed(1)}`).join('|');
    if (!force && key === this.solidKey) return;
    this.solidKey = key;
    this.collision.solids = this.room.solids(this.app.state).concat(feet);
    this.nav.rebuild(this.collision);
    if (feet.length) this.ensurePlayerFree();
  }

  private syncActorEntry(e: Entry): void {
    const a = e.actor!;
    e.hull = a.visible ? hullOf(a.box) : [];
    const def = e.prop?.interact;
    if (def) {
      const d = a.radius + PLAYER_RADIUS + 3;
      def.points = [
        { x: a.x + d, y: a.y },
        { x: a.x, y: a.y + d },
        { x: a.x - d, y: a.y },
        { x: a.x, y: a.y - d },
      ];
      def.hotspot = { x: a.x, y: a.y, z: a.z + a.height + 3 };
      e.prop!.box = a.box;
    }
    e.obj?.setVisible(a.visible);
  }

  private actOnLine(l: Line): void {
    this.typing = true;
    const kinds = l.who ? WHO_KIND[l.who] : undefined;
    if (l.who === 'pruefer') this.zeigt(l.mood ?? NAME);
    for (const { actor } of this.actors.values()) {
      if (actor.walking) continue;
      if (kinds?.includes(actor.kind)) {
        // His face is a display: whoever reads out what he thinks has to see it.
        if (l.who === 'pruefer' && !actor.keepsBack && actor.facing[0] === 'n') actor.face(actor.facing === 'ne' ? 'se' : 'sw');
        const act = actor.kind === 'gun' ? (l.side === 'rechts' ? 'talkR' : 'talkL') : 'talk';
        // Only out of standing about (or talking already): a gesture or a held pose that a scene has just
        // started for this very line is not thrown away by the line itself.
        const frei = actor.currentAction === 'idle' || actor.currentAction.startsWith('talk');
        if (frei && actor.hasAction(act)) actor.play(act);
      } else if (actor.currentAction.startsWith('talk')) actor.play('idle');
    }
  }

  /** The inspector's display turns to a word, with the sound that belongs to it. */
  zeigt(word: string, stay?: number): void {
    for (const { actor } of this.actors.values())
      if (actor.klappen?.show(word, actor.calm, stay)) this.app.audio.sfx('klappen', { volume: 0.4 });
  }

  private stopTalking(_l: Line | null): void {
    this.typing = false;
    for (const { actor } of this.actors.values()) if (actor.currentAction.startsWith('talk')) actor.play('idle');
  }

  savePlayer(): void {
    this.app.state.setPlayer(this.player.x, this.player.y, this.player.facing);
  }
}

function toWorldPoint(x: number, y: number, z: number): Vec3 {
  return { x, y, z };
}
