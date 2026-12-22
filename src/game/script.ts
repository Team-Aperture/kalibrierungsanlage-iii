/**
 * Script context handed to object verbs, zones and room scripts. It is the small,
 * stable API content is written against: dialogue, waiting, sound, camera moves,
 * walking and world-state changes.
 */

import type { Facing8, Vec3 } from '../core/projection';
import type { ItemId, RoomId } from '../state/types';
import type { GameApp } from './app';
import type { AddActorOpts, WorldScene } from './scenes/WorldScene';
import type { Actor, ActorFacing } from './entities/Actor';
import type { Choice, Line } from '../ui/dialogue';
import type { SfxName } from '../audio/audio';

export class ScriptCtx {
  private readonly epoch: number;

  constructor(
    readonly app: GameApp,
    readonly scene: WorldScene,
  ) {
    this.epoch = app.worldEpoch;
  }

  /** False once the world this script runs in has been left (room change, main menu). */
  get alive(): boolean {
    return this.app.worldEpoch === this.epoch;
  }

  /**
   * Passes `p` through while the script's world is alive. Afterwards the script simply stops
   * at this step: the menu force-closes dialogue, and a resolved line or a default choice must
   * not let an old cutscene talk over the menu or save story flags nobody picked.
   */
  hold<T>(p: Promise<T>): Promise<T> {
    if (!this.alive) return new Promise<T>(() => {});
    return p.then((v) => (this.alive ? v : new Promise<T>(() => {})));
  }

  get state() {
    return this.app.state;
  }

  get settings() {
    return this.app.settings;
  }

  /** Shows one or more lines of German text and waits until they are dismissed. */
  say(...lines: Array<string | Line>): Promise<void> {
    return this.hold(this.app.ui.dialogue.say(lines.map((l) => (typeof l === 'string' ? { text: l } : l))));
  }

  /** Asks a short question; resolves with the chosen option's id. */
  choose(choices: Choice[], prompt?: string | Line): Promise<string> {
    return this.hold(this.app.ui.dialogue.choose(choices, typeof prompt === 'string' ? { text: prompt } : prompt));
  }

  toast(text: string): void {
    this.app.ui.toast(text);
  }

  wait(ms: number): Promise<void> {
    return this.hold(this.scene.wait(ms));
  }

  sfx(name: SfxName, opts?: { volume?: number; rate?: number }): void {
    this.app.audio.sfx(name, opts);
  }

  /** Runs `fn` with player input disabled (cutscene). */
  async cutscene<T>(fn: () => Promise<T>): Promise<T> {
    this.scene.lockInput(true);
    this.app.ui.setCinematic(true);
    try {
      return await fn();
    } finally {
      // A scene that ends by leaving the room must not unlock the one the next room is playing.
      if (this.alive) {
        this.app.ui.setCinematic(false);
        this.scene.lockInput(false);
      }
    }
  }

  panTo(p: Vec3, ms = 900): Promise<void> {
    return this.hold(this.scene.cameraPanTo(p, ms));
  }

  followPlayer(ms = 700): Promise<void> {
    return this.hold(this.scene.cameraFollowPlayer(ms));
  }

  async walkTo(x: number, y: number): Promise<boolean> {
    const r = await this.hold(this.scene.walkTo(x, y));
    return r === 'arrived';
  }

  face(f: Facing8): void {
    this.scene.player.face(f);
  }

  give(item: ItemId): void {
    this.state.give(item);
    this.app.ui.itemReceived(item);
    this.app.audio.sfx('pickup');
    this.app.persist();
  }

  take(item: ItemId): void {
    this.state.take(item);
    this.app.persist();
  }

  setFlag(key: string, v = true): void {
    this.state.setFlag(key, v);
    this.app.persist();
    this.scene.refreshProps();
  }

  /** Re-evaluates prop textures, overlays, collision and lighting after a change. */
  refresh(): void {
    this.scene.refreshProps();
  }

  /** Uses one of the room's exits (walks onto it first). Exactly one transition. */
  exit(id: string): Promise<boolean> {
    return this.scene.exitVia(id);
  }

  changeRoom(room: RoomId, arrival: string): Promise<void> {
    return this.app.changeRoom(room, arrival);
  }

  persist(): void {
    this.app.persist();
  }

  // ---------------------------------------------------------------- cast

  actor(id: string): Actor | undefined {
    return this.scene.actor(id);
  }

  addActor(o: AddActorOpts): Actor {
    return this.scene.addActor(o);
  }

  removeActor(id: string): void {
    this.scene.removeActor(id);
  }

  /** Walks an NPC to a floor point (pathfinding); resolves on arrival. */
  move(id: string, x: number, y: number, face?: ActorFacing): Promise<boolean> {
    return this.hold(this.scene.actorWalk(id, x, y)).then((ok) => {
      if (face) this.scene.actor(id)?.face(face);
      return ok;
    });
  }

  /** An NPC jumps to a point, for example onto a bench (at once with reduced motion). */
  async hop(id: string, x: number, y: number, z: number, face?: ActorFacing): Promise<void> {
    const a = this.scene.actor(id);
    if (!a) return;
    await this.hold(a.hop(x, y, z, face, this.settings.reducedMotion ? 0 : 420));
  }

  /** Plays a one-shot action on an NPC (press, wave, nod…), then idles. */
  async act(id: string, action: string, hold = false): Promise<void> {
    const a = this.scene.actor(id);
    if (!a || !a.hasAction(action)) return;
    await this.hold(a.playOnce(action, hold));
  }

  /** NPC turns to the player (or to a point). */
  look(id: string, at?: { x: number; y: number }): void {
    const a = this.scene.actor(id);
    if (!a) return;
    const p = at ?? this.scene.player;
    a.faceTowards(p.x, p.y);
  }

  /** The player turns to an NPC. */
  faceActor(id: string): void {
    const a = this.scene.actor(id);
    if (a) this.scene.player.faceTowards(a.x, a.y);
  }

  callout(id: string, text: string, ms?: number): void {
    this.scene.actor(id)?.callout(text, ms);
  }
}
