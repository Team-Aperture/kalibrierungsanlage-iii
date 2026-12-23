import { expect, type Page } from '@playwright/test';
import { boot, info } from './helpers';
import { afterPanel, go, hit, use, waitReady } from './k1helpers';
import { ECHTE, type EchteId } from '../../src/state/k0';
import type { K0Data } from '../../src/state/types';
import { NETS, orders } from '../../src/game/puzzles/k0/kaffee';
import { plan, replay as boxAfter, VORGAENGE, type Act } from '../../src/game/puzzles/k0/kiste';
import { BESCHWERDEN, solution as folds } from '../../src/game/puzzles/k0/knick';
import { SHELVES, solutions as shelves } from '../../src/game/puzzles/k0/regal';
import { SHAFTS, solutions as seatings, type Seat } from '../../src/game/puzzles/k0/welle';

/** Helpers for driving Kapitel 0. Every board is solved move by move from wherever it is. */

export async function k0(page: Page): Promise<K0Data> {
  return page.evaluate(() => JSON.parse(JSON.stringify(window.__ka3.state.data.k0)));
}

/** Seeds a position in Kapitel 0 that a save could really have. */
export async function seedK0(page: Page, room: string, flags: string[], k: Record<string, unknown> = {}, arrival = 'saved'): Promise<void> {
  await boot(page);
  await page.evaluate(([r, f, d, a]) => window.__ka3.debugK0(r, { flags: Object.fromEntries((f as string[]).map((x) => [x, true])), k0: d, arrival: a }), [room, flags, k, arrival] as const);
  await waitReady(page);
}

/** The line that says what to do next. */
export const goal = (page: Page) => page.locator('.hud-goal');

type BoardId = 'regal' | 'kaffee' | 'knick' | 'kiste' | 'welle';

/** Presses a button of the open board (their ids may contain dots). */
export async function press(page: Page, id: string, touch = false): Promise<void> {
  const el = page.locator(`[id="k1-act-${id}"]`);
  await expect(el).toBeEnabled({ timeout: 30_000 });
  if (touch) await el.tap();
  else await el.click();
  await page.waitForTimeout(60);
}

/** Can this be pressed right now? Asks once: a board that has just closed is simply gone. */
const ready = (page: Page, selector: string): Promise<boolean> =>
  page.evaluate((s) => {
    const el = document.querySelector<HTMLButtonElement>(s);
    return !!el && !el.disabled;
  }, selector);
const button = (id: string) => `[id="k1-act-${id}"]`;
const spot = (id: string) => `.puzzle.k1 .tile-btn[data-hit="${id}"]`;

/** Plays one board until it closes by itself; `step` returns false when a round is just changing. */
async function playBoard(page: Page, id: BoardId, step: (d: K0Data) => Promise<boolean>, limit = 180_000): Promise<void> {
  await expect(page.locator(`#k1-${id}`)).toBeVisible({ timeout: 20_000 });
  const end = Date.now() + limit;
  while (Date.now() < end) {
    // Both in one look: a round that is done closes the board and saves the next one at once.
    const now = await page.evaluate((sel) => (document.querySelector(sel) ? (JSON.parse(JSON.stringify(window.__ka3.state.data.k0)) as K0Data) : null), `#k1-${id}`);
    if (!now) return;
    if (!(await step(now))) await page.waitForTimeout(100);
  }
  throw new Error(`the board ${id} is still open`);
}

export async function solveShelf(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'regal', async ({ regal: d }) => {
    const [want] = shelves(SHELVES[d.round]);
    const p = want.findIndex((tin, i) => d.order[i] !== tin);
    if (p < 0 || d.solved || !(await ready(page, spot(`p.${p}`)))) return false;
    await hit(page, `p.${p}`, touch);
    await hit(page, `p.${d.order.indexOf(want[p])}`, touch);
    await expect.poll(async () => {
      const n = (await k0(page)).regal;
      return n.round > d.round || n.solved || n.order[p] === want[p];
    }).toBe(true);
    return true;
  });
}

export async function solveNet(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'kaffee', async ({ kaffee: d }) => {
    const [want] = orders(NETS[d.round], d.on);
    if (d.solved) return false;
    if (!want) {
      if (!(await ready(page, button('reset')))) return false;
      await press(page, 'reset', touch);
      return true;
    }
    const next = want[d.on.length];
    if (next === undefined || !(await ready(page, spot(`d.${next}`)))) return false;
    await hit(page, `d.${next}`, touch);
    await expect.poll(async () => {
      const n = (await k0(page)).kaffee;
      return n.round > d.round || n.solved || n.on.includes(next);
    }).toBe(true);
    return true;
  });
}

export async function solveFolds(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'knick', async ({ knick: d }) => {
    const [a, b] = folds(BESCHWERDEN[d.round]);
    if (d.solved || (d.a === a && d.b === b)) return false;
    // The two folds cannot pass each other: whichever has room goes first.
    const moves = [d.a < a && 'a.r', d.a > a && 'a.l', d.b < b && 'b.r', d.b > b && 'b.l'].filter((m): m is string => !!m);
    for (const m of moves) {
      if (!(await ready(page, button(m)))) continue;
      await press(page, m, touch);
      return true;
    }
    return false;
  });
}

export async function solveBox(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'kiste', async ({ kiste: d }) => {
    const v = VORGAENGE[d.round];
    const lage = boxAfter(v, d.acts as Act[])!;
    if (d.solved) return false;
    const next = plan(v, lage);
    if (!next) {
      if (!(await ready(page, button('reset')))) return false;
      await press(page, 'reset', touch);
      return true;
    }
    if (!next.length || !(await ready(page, button(`k.${next[0]}`)))) return false;
    await press(page, `k.${next[0]}`, touch);
    return true;
  });
}

const mod = (x: number, n: number) => ((x % n) + n) % n;
/** Clicks from one position to another the short way round. */
const way = (from: number, to: number, n: number) => (mod(to - from, n) <= n / 2 ? mod(to - from, n) : mod(to - from, n) - n);

export async function solveShaft(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'welle', async ({ welle: d }) => {
    const s = SHAFTS[d.round];
    if (d.solved || !(await ready(page, button('crank')))) return false;
    const seats = d.seats as Seat[];
    const cost = (w: Seat[]) => w.reduce((sum, x, i) => sum + Math.abs(way(seats[i].turn, x.turn, s.n)) + (x.flip !== seats[i].flip ? 1 : 0), 0);
    const want = seatings(s).sort((a, b) => cost(a) - cost(b))[0];
    const i = want.findIndex((w, k) => w.turn !== seats[k].turn || w.flip !== seats[k].flip);
    if (i < 0) {
      await press(page, 'crank', touch);
      // It turns all the way round before it says anything.
      await page.waitForTimeout(400);
    } else if (want[i].flip !== seats[i].flip) await press(page, `flip.${i}`, touch);
    else await hit(page, `r.${i}.${way(seats[i].turn, want[i].turn, s.n) < 0 ? 'l' : 'r'}`, touch);
    return true;
  });
}

/** Where to go for each of the seven complaints that were meant. */
const WO: Record<EchteId, [prop: string, room: 'pausenraum' | 'schleuse']> = {
  tasse: ['kaffee', 'pausenraum'],
  lampe: ['lampe', 'pausenraum'],
  kalender: ['kalender', 'pausenraum'],
  radio: ['radio', 'pausenraum'],
  wels: ['rohr', 'pausenraum'],
  pflanze: ['pflanze', 'pausenraum'],
  haken: ['wrench', 'schleuse'],
};

export interface Route {
  touch?: boolean;
  /** Settle all seven real complaints on the way. */
  all?: boolean;
  /** As what the player signs in again (0 to 3). */
  entry?: number;
  /** Who gets the one form of praise the player may fill in: tuer, lampe or kaffee. */
  praise?: string;
}

/** From the first line in the cell to the end of the signal, everything by hand. Returns all lines shown. */
export async function playK0(page: Page, o: Route = {}): Promise<string[]> {
  const { touch = false } = o;
  const p = { touch, timeout: 180_000 };
  const said: string[] = [];
  const add = (lines: string[]) => void said.push(...lines);
  const settle = async (room: 'pausenraum' | 'schleuse') => {
    if (!o.all) return;
    for (const id of ECHTE) if (WO[id][1] === room) add(await use(page, WO[id][0], undefined, p));
  };

  await expect(goal(page)).toContainText('piept ein Bildschirm');
  add(await use(page, 'terminal', undefined, p));
  await expect(goal(page)).toContainText('Regal R-2');
  if (o.all) add(await use(page, 'cup', undefined, p));
  add(await use(page, 'shelf', undefined, { ...p, panel: true }));
  await solveShelf(page, touch);
  add(await afterPanel(page, p));
  expect((await info(page)).inventory).toContain('sicherung');
  await expect(goal(page)).toContainText('in den Verteiler V-2');
  add(await use(page, 'panel', undefined, { ...p, panel: true }));
  await solveNet(page, touch);
  add(await afterPanel(page, p));
  await expect(goal(page)).toContainText('Schleuse 0-1 ist offen');

  add(await go(page, 'exit', 'schleuse', p));
  await expect(goal(page)).toContainText('Stempel 3 gibt es im Pausenraum');
  add(await go(page, 'pause', 'pausenraum', p));
  await expect(goal(page)).toContainText('Lies die Beschwerden');
  add(await use(page, 'wand', undefined, { ...p, panel: true }));
  await solveFolds(page, touch);
  add(await afterPanel(page, { ...p, choose: o.praise ? [o.praise] : undefined }));
  await expect(goal(page)).toContainText('Tausch in der Kiste');
  await settle('pausenraum');
  add(await use(page, 'kiste', undefined, { ...p, panel: true }));
  await solveBox(page, touch);
  add(await afterPanel(page, p));
  // The badge has been handed in, and the key has come back for it.
  expect((await info(page)).inventory).toEqual(['spindschluessel']);

  add(await go(page, 'gang', 'schleuse', p));
  await expect(goal(page)).toContainText('Schließ deinen Spind auf');
  add(await use(page, 'locker', undefined, p));
  expect((await info(page)).inventory).toEqual(['kurbel']);
  await expect(goal(page)).toContainText('Setz die Kurbel in den Kasten');
  add(await use(page, 'gateBox', undefined, { ...p, panel: true }));
  await solveShaft(page, touch);
  add(await afterPanel(page, p));
  expect((await info(page)).doors.schott02).toBe('OPEN');
  await settle('schleuse');
  await expect(goal(page)).toContainText('lies am Pult deine Akte');
  add(await use(page, 'desk', undefined, { ...p, choose: [`eintrag${o.entry ?? 0}`], until: async () => page.evaluate(() => !!document.querySelector('#ending')) }));
  return said;
}
