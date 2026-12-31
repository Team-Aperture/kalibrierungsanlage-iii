import { expect, test, type Page } from '@playwright/test';
import { fairArrangements } from '../../src/game/puzzles/versuch';
import { GameState } from '../../src/state/gameState';
import { defaultSave } from '../../src/state/save';
import type { SaveData } from '../../src/state/types';
import { atK2, K2_STEPS } from '../unit/k2steps';
import { atK3, K3_STEPS } from '../unit/k3steps';
import { atK4, K4_STEPS } from '../unit/k4steps';
import { boot } from './helpers';

/*
 * Whoever can be seen can be meant: nobody one is supposed to talk to stands hidden behind something, and a
 * finger on somebody never means the thing around them. Measured dot by dot, in every line-up of the story.
 */

/** Kapitel 1 has no list of steps: this is the way through it, west wing first. */
const K1: Array<[string, (d: SaveData) => void]> = [
  ['start', (d) => on(d, 'intro', 'door.opened')],
  ['met', (d) => on(d, 'reunion', 'offer', 'title', 'vorraum.seen', 'vorraum.left')],
  ['west', (d) => on(d, 'mag.seen', 'gun.hello', 'heart.done')],
  ['okular', (d) => void (d.k1.doppel.solved = true)],
  ['east', (d) => on(d, 'rb.seen', 'chalk', 'ln.seen', 'zottl.east')],
  ['desk', (d) => {
    d.k1.sperr.docked = true;
    d.k1.order = ['west', 'ost'];
    on(d, 'latch');
  }],
  ['call', (d) => on(d, 'call.post', 'post.seen')],
  ['row', (d) => void (d.k1.reihe.solved = true)],
  ['regie', (d) => on(d, 'rg.seen', 'sample')],
  ['bench', (d) => {
    Object.assign(d.k1.bench, { slots: fairArrangements()[0], fair: true, rehearsals: 1, plate: 'Nach dir' });
    on(d, 'rehearsal');
  }],
  ['shift', (d) => on(d, 'shift')],
];
const on = (d: SaveData, ...flags: string[]): void => flags.forEach((f) => (d.flags[`k1.${f}`] = true));
const atK1 = (i: number): GameState => {
  const d = defaultSave(1);
  for (const [, step] of K1.slice(0, i + 1)) step(d);
  const s = new GameState();
  s.reset(d);
  return s;
};

const KAPITEL: Array<{ n: 1 | 2 | 3 | 4; steps: string[]; at: (i: number) => GameState; orte: Record<string, string[]> }> = [
  {
    n: 1,
    steps: K1.map((k) => k[0]),
    at: atK1,
    orte: {
      vorraum: ['start'],
      musterhalle: ['start', 'met', 'okular', 'shift'],
      magazin: ['met'],
      ruecksteg: ['met'],
      rangierboden: ['okular'],
      hauspost: ['call'],
      regie: ['row'],
    },
  },
  {
    n: 2,
    steps: K2_STEPS.map((k) => k.name),
    at: (i) => atK2(i),
    orte: { werkstatt: ['arrived', 'H1 is awake', 'the lever is pulled'], lichthof: ['R-3MI is out', 'everybody is there'], dach: ['upstairs', 'the tin', 'the end'] },
  },
  {
    n: 3,
    steps: K3_STEPS.map((k) => k.name),
    at: (i) => atK3(i),
    orte: {
      archiv: ['N3-CR0W', 'crypt', 'visitors', 'stage', 'the practice', 'the cloth', 'the password', 'the end'],
      tasche: ['N3-CR0W'],
      gruft: ['N3-CR0W', 'crypt'],
      spielhalle: ['N3-CR0W', 'visitors'],
      kulisse: ['N3-CR0W', 'stage'],
      mikro: ['the bulge', 'micro'],
    },
  },
  {
    n: 4,
    steps: K4_STEPS.map((k) => k.name),
    at: (i) => atK4(i),
    orte: {
      // (At half time GUN1-BANDE guard their heap in the Rückgang; the foyer is empty then.)
      foyer: ['the inspector', 'the picture', 'the ring', 'the verdict'],
      rueckgang: ['found', 'the inspector', 'half way', 'the ladder'],
      schilder: ['the inspector', 'the end'],
      sektor: ['half way', 'the ladder'],
      kammer: ['half way', 'everybody is there'],
      buehne: ['half way', 'the ladder', 'everybody is there'],
      dunkelkammer: ['the picture'],
    },
  },
];

interface Gesehen {
  id: string;
  /** Dots of the figure, how many of them one can see, and how many mean this figure when tapped. */
  all: number;
  seen: number;
  hit: number;
}

async function messen(page: Page): Promise<Gesehen[]> {
  return page.evaluate(() => {
    const s = window.__ka3.scene;
    const out: Gesehen[] = [];
    for (const { actor, entry } of s.actors.values()) {
      const def = entry.prop?.interact;
      // H1 and HATZZ fly along with the player most of the time, and are not in anybody's way.
      if (!def || def.aside === true || !actor.visible || (def.enabled && !def.enabled(window.__ka3.state))) continue;
      const o = actor.sprite;
      const [x0, y0] = [o.x - o.displayOriginX, o.y - o.displayOriginY];
      const r = { id: actor.id, all: 0, seen: 0, hit: 0 };
      for (let y = 1; y < o.height; y += 2)
        for (let x = 1; x < o.width; x += 2) {
          if ((s.textures.getPixelAlpha(x, y, o.texture.key, o.frame.name) ?? 0) <= 40) continue;
          r.all++;
          if (s.seenAt(x0 + x, y0 + y) !== entry) continue;
          r.seen++;
          if (s.pickAt(x0 + x, y0 + y, true) === entry) r.hit++;
        }
      out.push(r);
    }
    return out;
  });
}

for (const { n, steps, at, orte } of KAPITEL)
  test(`Kapitel ${n}: everybody stands where one sees them, and a finger on them means them`, async ({ page }) => {
    test.setTimeout(240_000);
    await boot(page);
    const wrong: string[] = [];
    let count = 0;
    for (const [room, names] of Object.entries(orte))
      for (const name of names) {
        expect(steps, room).toContain(name);
        const d = at(steps.indexOf(name)).data;
        // After its last scene a chapter is finished: whoever comes back only looks round (and whoever closed the
        // game during the last film gets the card first, which is not what is measured here).
        await page.evaluate(
          ([n, room, flags, data, inventory, complete]) => window.__ka3[`debugK${n}`](room, { flags, [`k${n}`]: data, inventory, arrival: 'saved', complete }),
          [n, room, d.flags, d[`k${n}`], d.inventory, name === 'the end'] as const,
        );
        const da = page.waitForFunction((room) => {
          const a = window.__ka3;
          return a.mode === 'play' && a.scene?.room?.id === room && !a.transitioning && !a.scene.leaving && a.scene.actors.size > 0;
        }, room, { timeout: 30_000 });
        await da.catch(() => expect(`${room}, ${name}`).toBe('a room with somebody in it'));
        await page.waitForTimeout(250);
        for (const r of await messen(page)) {
          count++;
          if (r.seen < r.all * 0.45) wrong.push(`${room}, ${name}: only ${r.seen} of ${r.all} dots of ${r.id} can be seen`);
          if (r.hit < r.seen) wrong.push(`${room}, ${name}: ${r.seen - r.hit} of the ${r.seen} dots one sees of ${r.id} mean something else`);
        }
      }
    expect(wrong).toEqual([]);
    expect(count).toBeGreaterThan(10);
  });
