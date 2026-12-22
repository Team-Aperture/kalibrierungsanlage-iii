/**
 * The Umlaufaufzug in a room: the live view in the wall, R-3MI who keeps coming by, and
 * the ride itself. Getting in means waiting for the next cabin; getting out means the
 * cabin brings you, and you step off while it goes on. With reduced motion a ride is a
 * plain fade.
 */

import Phaser from 'phaser';
import { actorFrames } from '../../art/actors';
import { TIGHT } from '../../art/actors/hut';
import { LiftView, type Lane, type Rider } from '../../art/umlauf';
import { LIFT } from '../../content/rooms/k2.layout';
import { drawActor, drawFolded, drawPlayer } from '../../film/cast';
import { FAHRT_OBEN, FAHRT_OFFEN, FAHRT_UNTEN, fahrtHut } from '../../film/umlauf';
import type { Shot } from '../../film/film';
import type { RoomId } from '../../state/types';
import { calloutTexture } from '../entities/Actor';
import type { ScriptCtx } from '../script';
import type { Companions } from './companions';
import { hutAuf } from './hut';
import { awake, dawn, levelOf, remiOut, underway } from './story';

/** What R-3MI calls out on the way past; the list goes on from room to room. */
const PASSING = ['NUR KURZ!', 'IMMER NOCH KURZ!', 'ICH STEIG GLEICH AUS!', 'NÄCHSTE RUNDE!', 'ICH ÜBE NOCH!', 'DAS WAR KNAPP!', 'HALLO NOCH MAL!', 'OBEN IST ES DUNKEL!', 'ICH ZÄHL BIS DREI!', '… VIER!', 'NICHT WARTEN!'];
let passed = 0;
/** The lane of the last ride: one arrives in the direction one left. */
let lastLane: Lane = 1;

const SPEED = 13;
const HURRY = 32;
export type RiderKind = 'r3mi' | 'h1' | 'hatzz' | 'vtgm' | 'zottl' | 'gun';
export interface Fare {
  kind: RiderKind;
  dx?: number;
  anim?: string;
}
const laneMid = (l: Lane): number => LIFT.x0 + (l ? LIFT.w + LIFT.gap : 0) + LIFT.w / 2;

export class Lift {
  readonly view = new LiftView();
  private readonly key: string;
  private readonly img: Phaser.GameObjects.Image;
  private readonly tex: Phaser.Textures.CanvasTexture;
  private bubble: Phaser.GameObjects.Image | null = null;
  private acc = 1;
  private t = 0;
  /** Seconds until R-3MI comes by again. */
  private next = 7;
  private remi: { cabin: number; said: boolean; text?: string; gone?: () => void } | null = null;
  private waiting: { lane: Lane; done: (cabin: number) => void } | null = null;
  private conds: Array<{ is: () => boolean; done: () => void }> = [];
  private voices: Array<{ img: Phaser.GameObjects.Image; lane: Lane; z: () => number; left: number }> = [];
  companions: Companions | null = null;

  constructor(private readonly c: ScriptCtx) {
    this.key = `lift.${c.state.room}`;
    const scene = c.scene;
    if (scene.textures.exists(this.key)) scene.textures.remove(this.key);
    this.view.speed = SPEED;
    this.view.render(0);
    this.tex = scene.textures.addCanvas(this.key, this.view.cv)!;
    this.tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.img = scene.add.image(this.view.ox, this.view.oy, this.key).setOrigin(0, 0).setDepth(2);
  }

  update(dt: number): void {
    const { view } = this;
    this.t += dt;
    view.advance(dt);
    if (this.waiting) {
      const { lane, done } = this.waiting;
      const cabin = view.next(lane);
      if (Math.abs(view.floorOf(lane, cabin)) < 3) {
        this.waiting = null;
        done(cabin);
      }
    }
    if (this.conds.length)
      this.conds = this.conds.filter((k) => {
        if (!k.is()) return true;
        k.done();
        return false;
      });
    if (this.voices.length) this.speak(dt);
    this.passBy(dt);
    this.acc += dt;
    if (this.acc < 1 / 30) return;
    this.acc = 0;
    view.render(this.t);
    this.tex.refresh();
  }

  destroy(): void {
    this.img.destroy();
    this.bubble?.destroy();
    for (const v of this.voices) v.img.destroy();
    this.c.scene.textures.remove(this.key);
  }

  private passBy(dt: number): void {
    const { view, c } = this;
    if (this.remi) {
      const z = view.floorOf(0, this.remi.cabin);
      if (!this.remi.said && z > -6) {
        this.remi.said = true;
        const key = calloutTexture(c.scene, this.remi.text ?? PASSING[passed++ % PASSING.length]);
        this.bubble ??= c.scene.add.image(0, 0, key).setDepth(9300);
        this.bubble.setTexture(key).setOrigin(0.3, 1).setVisible(true);
      }
      // The words travel up with the speaker as far as the opening reaches.
      this.bubble?.setPosition(Math.round(laneMid(0) + 14), Math.round(laneMid(0) / 2 - Math.min(LIFT.h - 6, z + 30)));
      if (z > LIFT.h + 4) {
        view.remove('r3mi');
        const { gone } = this.remi;
        this.remi = null;
        gone?.();
        this.bubble?.setVisible(false);
        this.next = 26 + (passed % 3) * 9;
      }
      return;
    }
    if (remiOut(c.state) || c.app.ui.blocking || c.scene.inputLocked) return;
    this.next -= dt;
    if (this.next > 0) return;
    const cabin = view.next(0) - 1;
    this.remi = { cabin, said: false };
    view.add(this.passenger('r3mi', 0, cabin));
  }

  /** For a scene that needs R-3MI right now: resolves when he has gone by. */
  passNow(text: string): Promise<void> {
    const { view, c } = this;
    if (this.remi) {
      view.remove('r3mi');
      this.bubble?.setVisible(false);
    }
    view.speed = 40;
    // Only into a cabin that cannot be seen yet.
    let cabin = view.next(0);
    if (view.floorOf(0, cabin) > -34) cabin--;
    view.add(this.passenger('r3mi', 0, cabin));
    return c.hold(
      new Promise<void>((done) => {
        this.remi = {
          cabin,
          said: false,
          text,
          gone: () => {
            view.speed = SPEED;
            done();
          },
        };
      }),
    );
  }

  private speak(dt: number): void {
    this.voices = this.voices.filter((v) => {
      v.left -= dt;
      if (v.left <= 0) {
        v.img.destroy();
        return false;
      }
      v.img.setPosition(Math.round(laneMid(v.lane) + 10), Math.round(laneMid(v.lane) / 2 - Math.max(20, Math.min(LIFT.h - 4, v.z() + 34))));
      return true;
    });
  }

  /** A word from inside a cabin; it travels with the speaker as far as the opening reaches. */
  shout(text: string, lane: Lane, z: () => number, ms = 1300): void {
    const img = this.c.scene.add.image(0, 0, calloutTexture(this.c.scene, text)).setOrigin(0.3, 1).setDepth(9300);
    this.voices.push({ img, lane, z, left: ms / 1000 });
    this.speak(0);
  }

  private until(is: () => boolean): Promise<void> {
    return this.c.hold(new Promise((done) => this.conds.push({ is, done })));
  }

  /** People of this room get into the next cabin; resolves when it is out of sight. */
  async board(lane: Lane, who: Fare[]): Promise<void> {
    const { c, view } = this;
    if (!c.settings.reducedMotion) {
      view.speed = HURRY;
      const cabin = await this.aligned(lane);
      for (const w of who) c.actor(w.kind)?.setVisible(false);
      this.load(lane, cabin, who);
      c.sfx('step');
      await this.until(() => (lane ? view.floorOf(1, cabin) < -48 : view.floorOf(0, cabin) > LIFT.h + 2));
      this.unload(who);
      view.speed = SPEED;
    }
    for (const w of who) c.actor(w.kind)?.setVisible(false);
  }

  /**
   * The next cabin nobody can see yet brings somebody. Resolves when its floor is level with
   * ours; from then on the script puts them onto the floor. `along` hears the height on the way.
   */
  async bring(lane: Lane, who: Fare[], along?: (z: number) => void, speed = HURRY): Promise<void> {
    const { c, view } = this;
    if (c.settings.reducedMotion) return;
    let cabin = view.next(lane);
    if (lane ? view.floorOf(1, cabin) < LIFT.h : view.floorOf(0, cabin) > -46) cabin += lane ? 1 : -1;
    this.load(lane, cabin, who);
    view.speed = speed;
    await this.until(() => {
      const z = view.floorOf(lane, cabin);
      along?.(z);
      return lane ? z < 1.5 : z > -1.5;
    });
    this.unload(who);
    view.speed = SPEED;
  }

  /** Somebody does not wait for the floor. */
  jump(kind: RiderKind): void {
    this.view.remove(kind);
  }

  /** Puts people into a cabin, and in front of them the hats that do not fit into it. */
  private load(lane: Lane, cabin: number, who: Fare[]): void {
    for (const w of who) this.view.add(this.passenger(w.kind, lane, cabin, w.dx, w.anim));
    const heads = (['hatzz', 'h1'] as const).flatMap((k) => who.filter((w) => w.kind === k).map((w) => ({ k, dx: w.dx ?? 0, anim: w.anim ?? 'idle_sw' })));
    if (heads.length)
      this.view.add({
        id: 'huete',
        lane,
        cabin,
        draw: (g, x, y, t) => {
          for (const h of heads) drawFolded(g, h.k, h.anim, t, x, y, h.dx, TIGHT.lift);
        },
      });
  }

  private unload(who: Fare[]): void {
    for (const w of who) {
      this.view.remove(w.kind);
      this.c.actor(w.kind)?.hat?.duck();
    }
    this.view.remove('huete');
  }

  /** Anybody of the cast as a passenger. */
  passenger(kind: RiderKind, lane: Lane, cabin: number, dx = 0, anim = 'idle_sw'): Rider {
    const a = actorFrames(kind).anims;
    const name = a[anim] ? anim : 'idle_sw';
    return { id: kind, lane, cabin, draw: (g, x, y, t) => drawActor(g, kind, name, t, x + dx, y, 0, true) };
  }

  /** Resolves with the next cabin of a lane, at the moment its floor is level with ours. */
  aligned(lane: Lane): Promise<number> {
    return this.c.hold(new Promise((done) => (this.waiting = { lane, done })));
  }

  private crew(lane: Lane, cabin: number): void {
    this.view.add({ id: 'du', lane, cabin, draw: (g, x, y, t) => drawPlayer(g, x, y, 'SW', 'idle', t * 2, 0.92) });
    if (awake(this.c.state))
      this.load(lane, cabin, [
        { kind: 'h1', dx: -9, anim: 'idle_se' },
        { kind: 'hatzz', dx: 9 },
      ]);
  }

  private empty(): void {
    for (const id of ['du', 'h1', 'hatzz', 'huete']) this.view.remove(id);
  }

  /** The little films that belong to this ride, if any: hats first, then the story. */
  private films(to: RoomId): Array<{ flag: string; shots: Shot[] }> {
    const s = this.c.state;
    const list: Array<{ flag: string; shots: Shot[] }> = [];
    if (hutAuf(s) && !s.flag('k2.hut.wels')) list.push({ flag: 'k2.hut.wels', shots: fahrtHut(!dawn(s)) });
    if (!underway(s) || dawn(s)) return list;
    if (!s.flag('k2.fahrt.unten')) list.push({ flag: 'k2.fahrt.unten', shots: FAHRT_UNTEN });
    else if (to === 'lichthof' && !s.flag('k2.fahrt.oben')) list.push({ flag: 'k2.fahrt.oben', shots: FAHRT_OBEN });
    else if ((to === 'vorablauf' || to === 'fundbuero') && !s.flag('k2.fahrt.offen')) list.push({ flag: 'k2.fahrt.offen', shots: FAHRT_OFFEN[levelOf(to) > levelOf(s.room) ? 'up' : 'down'] });
    return list;
  }

  async ride(to: RoomId): Promise<void> {
    const { c, view } = this;
    const films = this.films(to);
    // On the first ride HATZZ takes whatever comes first, and that goes down. So does a hat for the fish.
    const down = films.some((f) => f.flag === 'k2.fahrt.unten' || f.flag === 'k2.hut.wels');
    const lane: Lane = down || levelOf(to) < levelOf(c.state.room) ? 1 : 0;
    lastLane = levelOf(to) < levelOf(c.state.room) ? 1 : 0;
    await c.cutscene(async () => {
      await c.walkTo(laneMid(lane), LIFT.door.y + 1);
      c.face('N');
      c.sfx('lift', { volume: 0.5 });
      if (!c.settings.reducedMotion) {
        view.speed = HURRY;
        const cabin = await this.aligned(lane);
        c.scene.player.setVisible(false);
        this.companions?.setVisible(false);
        this.crew(lane, cabin);
        c.sfx('step');
        view.speed = 24;
        await c.wait(1500);
      }
      for (const f of films) {
        c.setFlag(f.flag);
        await c.hold(c.app.film('Fahrt', f.shots));
      }
      await c.changeRoom(to, 'fromLift');
    });
  }

  /** The cabin brings the player in; everybody gets off while it moves on. */
  async arrive(): Promise<void> {
    const { c, view } = this;
    if (c.settings.reducedMotion) {
      this.companions?.gather();
      return;
    }
    const lane = lastLane;
    const p = c.scene.player;
    await c.cutscene(async () => {
      p.setVisible(false);
      this.companions?.setVisible(false);
      const cabin = view.next(lane);
      this.crew(lane, cabin);
      view.speed = HURRY;
      if ((await this.aligned(lane)) !== cabin) await c.wait(0);
      this.empty();
      view.speed = SPEED;
      p.teleport(laneMid(lane), LIFT.door.y);
      p.setVisible(true);
      this.companions?.setVisible(true);
      this.companions?.gather();
      c.sfx('step');
      await c.walkTo(LIFT.arrival.x, LIFT.arrival.y);
    });
  }
}
