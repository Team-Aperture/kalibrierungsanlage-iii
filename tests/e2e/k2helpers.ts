import { expect, type Page } from '@playwright/test';
import { act, hit, play, use, waitReady } from './k1helpers';
import { boot } from './helpers';
import { defaultSave } from '../../src/state/save';
import type { K2Data, SaveFile } from '../../src/state/types';
import { answer, PRINTS } from '../../src/game/puzzles/k2/abdruck';
import { replay as deckAfter, ROUNDS, solve as solveTrips } from '../../src/game/puzzles/k2/buehne';
import { solutions as lockerSets, WALLS } from '../../src/game/puzzles/k2/faecher';
import { COURSES, replay as pairAfter, solve as solveSteps, type Dir } from '../../src/game/puzzles/k2/gleichschritt';
import { MOBILES, solutions as hangings } from '../../src/game/puzzles/k2/leuchter';
import { PLATES, replay as pegsAfter, solve as solveJumps } from '../../src/game/puzzles/k2/schrauben';
import { LOCKS, solutions as pinSets } from '../../src/game/puzzles/k2/stifte';

/** Helpers for driving Kapitel 2. The boards are solved move by move from wherever they are. */

/** What the released game leaves behind after two chapters: a v2 file without any trace of chapter 2. */
export function savedAfterTwo(): string {
  const slot = (ch: 0 | 1): Record<string, unknown> => {
    const d = defaultSave(ch) as unknown as Record<string, unknown>;
    delete d.k2;
    return { ...d, chapterComplete: true, playTime: 3600 };
  };
  return JSON.stringify({ v: 2, current: 1, slots: { 0: slot(0), 1: { ...slot(1), room: 'schleuse' } }, savedAt: 1765000000000 } as unknown as SaveFile);
}

export async function seedStorage(page: Page, save: string): Promise<void> {
  await page.addInitScript((s) => {
    if (sessionStorage.getItem('seeded')) return;
    localStorage.clear();
    localStorage.setItem('ka3.save.v2', s);
    sessionStorage.setItem('seeded', '1');
  }, save);
}

/** Starts Kapitel 2 the way a returning player does: chapter list → Kapitel 2. */
export async function startK2(page: Page, touch = false): Promise<void> {
  await seedStorage(page, savedAfterTwo());
  await boot(page);
  const press = (sel: string) => (touch ? page.locator(sel).tap() : page.click(sel));
  await press('#btn-chapters');
  await press('#btn-chapter-2');
}

export async function k2(page: Page): Promise<K2Data> {
  return page.evaluate(() => JSON.parse(JSON.stringify(window.__ka3.state.data.k2)));
}

/** Rides to another floor by getting into the lift like a player. */
export const FLOOR = { werkstatt: 'Werkstatt', vorablauf: 'Prüfstrecke', fundbuero: 'Fundbüro', lichthof: 'Lichthof' } as const;

type BoardId = 'schrauben' | 'gleichschritt' | 'faecher' | 'leuchter' | 'stifte' | 'buehne' | 'abdruck';

/**
 * Plays one board until it closes by itself. `step` makes the next move from the saved
 * position and returns false when there is nothing to do right now (a round is changing).
 */
async function playBoard(page: Page, id: BoardId, step: (d: K2Data) => Promise<boolean>, limit = 180_000): Promise<void> {
  await expect(page.locator(`#k1-${id}`)).toBeVisible();
  const end = Date.now() + limit;
  while (Date.now() < end) {
    // Both in one look: a clamp that opens closes the board and saves the next round at once.
    const now = await page.evaluate(
      (sel) => (document.querySelector(sel) ? (JSON.parse(JSON.stringify(window.__ka3.state.data.k2)) as K2Data) : null),
      `#k1-${id}`,
    );
    if (!now) return;
    if (!(await step(now))) await page.waitForTimeout(100);
  }
  throw new Error(`the board ${id} is still open`);
}

/** Is there a button to press right now? Asks once: a board that has just closed is simply gone. */
const ready = (page: Page, selector: string): Promise<boolean> =>
  page.evaluate((s) => {
    const el = document.querySelector<HTMLButtonElement>(s);
    return !!el && !el.disabled;
  }, selector);
const spot = (id: string) => `.puzzle.k1 .tile-btn[data-hit="${id}"]`;

export async function solveScrews(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'schrauben', async ({ platte: d }) => {
    const p = PLATES[d.round];
    const pegs = pegsAfter(p, d.jumps)!;
    const [next] = solveJumps(p, pegs) ?? [];
    if (!next || d.solved) return false;
    await hit(page, `c.${next[0]}`, touch);
    await hit(page, `c.${next[1]}`, touch);
    // The last jump opens the clamp, and a second later the next one lies there without any jumps.
    await expect.poll(async () => {
      const n = (await k2(page)).platte;
      return n.round > d.round || n.solved || JSON.stringify(n.jumps.at(-1)) === JSON.stringify(next);
    }).toBe(true);
    return true;
  });
}

const ARROW: Record<Dir, string> = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };

export async function solveCourse(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'gleichschritt', async ({ gleich: d }) => {
    const c = COURSES[d.round];
    const [next] = solveSteps(c, pairAfter(c, d.steps as Dir[])) ?? [];
    if (!next || d.solved) return false;
    if (touch) await hit(page, `d.${next}`, true);
    else await page.keyboard.press(ARROW[next]);
    await expect.poll(async () => {
      const g = (await k2(page)).gleich;
      return g.round > d.round || g.solved || g.steps.length > d.steps.length;
    }).toBe(true);
    return true;
  });
}

export async function solveLockers(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'faecher', async ({ fach: d }) => {
    if (d.solved) return false;
    const want = lockerSets(WALLS[d.round])[0];
    // Whatever was tried before goes back first.
    if (d.picks.length === want.length && want.every((n) => d.picks.includes(n))) {
      if (!(await ready(page, '#k1-act-open'))) return false;
      await act(page, 'open', touch);
      return true;
    }
    if (d.picks.length) {
      if (!(await ready(page, '#k1-act-reset'))) return false;
      await act(page, 'reset', touch);
      return true;
    }
    for (const n of want) await hit(page, `l.${n}`, touch);
    return true;
  });
}

export async function solveChandelier(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'leuchter', async ({ leuchter: d }) => {
    const want = hangings(MOBILES[d.round])[0];
    const slot = want.findIndex((t, i) => d.hang[i] !== t);
    if (slot < 0 || d.solved) return false;
    await hit(page, `t.${want[slot]}`, touch);
    await hit(page, `s.${slot}`, touch);
    await expect.poll(async () => {
      const l = (await k2(page)).leuchter;
      return l.round > d.round || l.solved || l.hang[slot] === want[slot];
    }).toBe(true);
    return true;
  });
}

export async function solvePins(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'stifte', async ({ schloss: d }) => {
    const want = pinSets(LOCKS[d.round])[0];
    const i = want.findIndex((v, k) => d.pins[k] !== v);
    if (i < 0 || d.solved) return false;
    await hit(page, `c.${i}`, touch);
    if (touch) await act(page, `n${want[i]}`, true);
    else await page.keyboard.press(String(want[i]));
    await expect.poll(async () => {
      const l = (await k2(page)).schloss;
      return l.round > d.round || l.solved || l.pins[i] === want[i];
    }).toBe(true);
    return true;
  });
}

export async function solvePlatform(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'buehne', async ({ buehne: d }) => {
    const r = ROUNDS[d.round];
    const [next] = solveTrips(r, deckAfter(r, d.trips as never)!) ?? [];
    if (!next || d.solved) return false;
    for (const w of next) {
      if (!(await ready(page, spot(`p.${w}`)))) return false;
      if (!(await page.locator(`${spot(`p.${w}`)}[aria-pressed="true"]`).count())) await hit(page, `p.${w}`, touch);
    }
    if (!(await ready(page, '#k1-act-ride'))) return false;
    await act(page, 'ride', touch);
    await expect.poll(async () => {
      const b = (await k2(page)).buehne;
      return b.round > d.round || b.solved || b.trips.length > d.trips.length;
    }).toBe(true);
    return true;
  });
}

export async function solvePrints(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'abdruck', async ({ abdruck: d }) => {
    if (d.solved) return false;
    const key = `k.${answer(PRINTS[d.round])}`;
    if (!(await ready(page, spot(key)))) return false;
    await hit(page, key, touch);
    await expect.poll(async () => {
      const a = (await k2(page)).abdruck;
      return a.round > d.round || a.solved;
    }).toBe(true);
    return true;
  });
}

/** Seeds a position in Kapitel 2 that a save could really have. */
export async function seedK2(page: Page, room: string, flags: string[], k: Record<string, unknown>, arrival = 'saved'): Promise<void> {
  await boot(page);
  await page.evaluate(([r, f, d, a]) => window.__ka3.debugK2(r, { flags: Object.fromEntries((f as string[]).map((x) => [x, true])), k2: d, arrival: a }), [room, flags, k, arrival] as const);
  await waitReady(page);
}

/** Gets into the lift, picks a floor and plays whatever happens on the way and on arrival. */
export async function rideTo(page: Page, room: keyof typeof FLOOR, touch = false): Promise<string[]> {
  const there = async () => page.evaluate((r) => window.__ka3.state.room === r && !window.__ka3.transitioning && window.__ka3.scene?.room?.id === r, room);
  const seen = await use(page, 'lift', undefined, { choose: [room], until: there, timeout: 120_000, touch });
  await waitReady(page);
  await page.waitForTimeout(500);
  return seen.concat(await play(page, { touch, timeout: 180_000 }));
}
