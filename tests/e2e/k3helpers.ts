import { expect, type Page } from '@playwright/test';
import { hit, waitReady } from './k1helpers';
import { boot } from './helpers';
import { seedStorage } from './k2helpers';
import { defaultSave } from '../../src/state/save';
import type { K3Data, SaveFile } from '../../src/state/types';
import { act as darkAct, AHEAD, ALL_PAGES, distances, PAGE_AT, SIZE, startOf as darkStart, wall, type Act as DarkAct } from '../../src/game/puzzles/k3/dunkel';
import { CRYPTS, replay as partyAfter, solve as solveFights } from '../../src/game/puzzles/k3/gruft';
import { replay as wandererAt, SCREENS, solve as solveActs } from '../../src/game/puzzles/k3/kontrast';
import { judge, ROUNDS as MIKRO } from '../../src/game/puzzles/k3/mikro';
import { LETTERS, PAGES, password } from '../../src/game/puzzles/k3/passwort';
import { LEVELS, solutions as setups } from '../../src/game/puzzles/k3/spring';
import { replay as playAfter, SCENES, solve as solveVerbs, type Move } from '../../src/game/puzzles/k3/verben';
import { replay as duoAfter, solve as solveDuo, STAGES } from '../../src/game/puzzles/k3/zuzweit';

/** Helpers for driving Kapitel 3. Every board is solved move by move from wherever it is. */

/** A save after three chapters, as the released game leaves it; the blank from Kapitel 2 only if wanted. */
export function savedAfterThree(blank = false): string {
  const slot = (ch: 0 | 1 | 2): Record<string, unknown> => {
    const d = defaultSave(ch);
    if (ch === 2) {
      for (const id of ['platte', 'gleich', 'fach', 'leuchter', 'schloss', 'buehne'] as const) d.k2[id].solved = true;
      for (const f of ['k2.intro', 'k2.h1wach', 'k2.hatzzwach', 'k2.hebel', 'k2.lever', 'k2.vl', 'k2.siegel', 'k2.fb', 'k2.linsen', 'k2.lh', 'k2.leuchter', 'k2.tuer', 'k2.linsen.drin', 'k2.fahrt.unten', 'k2.fahrt.oben', 'k2.fahrt.offen', 'k2.remi', 'k2.alle', 'k2.da', 'k2.dose.auf', 'k2.dose', 'k2.morgen', 'k2.schluss']) d.flags[f] = true;
      d.k2.abdruck.solved = blank;
      d.k2.hebel = 'ja';
      d.k2.log = { entry: 1, trade: 'schraube' };
      d.room = 'dach';
    }
    const raw = d as unknown as Record<string, unknown>;
    delete raw.k3;
    return { ...raw, chapterComplete: true, playTime: 3600 };
  };
  return JSON.stringify({ v: 2, current: 2, slots: { 0: slot(0), 1: slot(1), 2: slot(2) }, savedAt: 1765000000000 } as unknown as SaveFile);
}

/** Starts Kapitel 3 the way a returning player does: chapter list → Kapitel 3. */
export async function startK3(page: Page, o: { touch?: boolean; blank?: boolean } = {}): Promise<void> {
  await seedStorage(page, savedAfterThree(o.blank));
  await boot(page);
  const press = (sel: string) => (o.touch ? page.locator(sel).tap() : page.click(sel));
  await press('#btn-chapters');
  await press('#btn-chapter-3');
}

export async function k3(page: Page): Promise<K3Data> {
  return page.evaluate(() => JSON.parse(JSON.stringify(window.__ka3.state.data.k3)));
}

/** Seeds a position in Kapitel 3 that a save could really have. */
export async function seedK3(page: Page, room: string, flags: string[], k: Record<string, unknown>, arrival = 'saved'): Promise<void> {
  await boot(page);
  await page.evaluate(([r, f, d, a]) => window.__ka3.debugK3(r, { flags: Object.fromEntries((f as string[]).map((x) => [x, true])), k3: d, arrival: a }), [room, flags, k, arrival] as const);
  await waitReady(page);
}

export type BoardId = 'kontrast' | 'gruft' | 'spring' | 'verben' | 'mikro' | 'passwort' | 'zuzweit' | 'dunkel';

/** Plays one board until it closes by itself; `step` returns false when a round is just changing. */
async function playBoard(page: Page, id: BoardId, step: (d: K3Data) => Promise<boolean>, limit = 240_000): Promise<void> {
  await expect(page.locator(`#k1-${id}`)).toBeVisible();
  const end = Date.now() + limit;
  while (Date.now() < end) {
    const now = await page.evaluate((sel) => (document.querySelector(sel) ? (JSON.parse(JSON.stringify(window.__ka3.state.data.k3)) as K3Data) : null), `#k1-${id}`);
    if (!now) return;
    if (!(await step(now))) await page.waitForTimeout(100);
  }
  throw new Error(`the board ${id} is still open`);
}

/** Is there something to press right now? Asks once: a board that has just closed is simply gone. */
const ready = (page: Page, selector: string): Promise<boolean> =>
  page.evaluate((s) => {
    const el = document.querySelector<HTMLButtonElement>(s);
    return !!el && !el.disabled;
  }, selector);
const spot = (id: string) => `.puzzle.k1 .tile-btn[data-hit="${id}"]`;
/** Presses an action button whose id may contain a dot. */
export async function press(page: Page, id: string, touch = false): Promise<void> {
  const el = page.locator(`[id="k1-act-${id}"]`);
  await expect(el).toBeEnabled();
  await (touch ? el.tap({ timeout: 30_000 }) : el.click({ timeout: 30_000 }));
  await page.waitForTimeout(60);
}

const KEY: Record<string, string> = { u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight', '+': '+', '-': '-' };

export async function solveKontrast(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'kontrast', async ({ kontrast: d }) => {
    if (d.solved) return false;
    const s = SCREENS[d.round];
    const [next] = solveActs(s, wandererAt(s, d.acts as never)!) ?? [];
    const id = next === '+' || next === '-' ? next : `d.${next}`;
    if (!next || !(await ready(page, spot(id)))) return false;
    if (touch) await hit(page, id, true);
    else await page.keyboard.press(KEY[next]);
    await expect.poll(async () => {
      const k = (await k3(page)).kontrast;
      return k.round > d.round || k.solved || k.acts.length > d.acts.length;
    }).toBe(true);
    return true;
  });
}

export async function solveGruft(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'gruft', async ({ gruft: d }) => {
    if (d.solved) return false;
    const c = CRYPTS[d.round];
    const [next] = solveFights(c, partyAfter(c, d.fights as never)!) ?? [];
    if (!next || !(await ready(page, spot(`r.${next[0]}`)))) return false;
    await hit(page, `r.${next[0]}`, touch);
    await press(page, next[1] ? 'take' : 'keep', touch);
    await expect.poll(async () => {
      const g = (await k3(page)).gruft;
      return g.round > d.round || g.solved || g.fights.length > d.fights.length;
    }).toBe(true);
    return true;
  });
}

export async function solveSpring(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'spring', async ({ spring: d }) => {
    if (d.solved || !(await ready(page, spot('p.0')))) return false;
    const want = setups(LEVELS[d.round], 1)[0];
    const extra = d.setup.findIndex((p, i) => p && p !== want[i]);
    if (extra >= 0) await hit(page, `p.${extra}`, touch);
    else {
      const i = want.findIndex((p, k) => p && !d.setup[k]);
      if (i < 0) {
        await hit(page, 'start', touch);
        await expect.poll(async () => {
          const s = (await k3(page)).spring;
          return s.round > d.round || s.solved;
        }, { timeout: 60_000 }).toBe(true);
        return true;
      }
      await hit(page, `t.${want[i]}`, touch);
      await hit(page, `p.${i}`, touch);
      await expect.poll(async () => (await k3(page)).spring.setup[i]).toBe(want[i]);
    }
    return true;
  });
}

export async function doVerb(page: Page, m: Move, touch = false): Promise<void> {
  await press(page, `v.${m[0]}`, touch);
  if (m[2]) await hit(page, `i.${m[2]}`, touch);
  const inBag = await page.locator(spot(`i.${m[1]}`)).count();
  await hit(page, `${inBag ? 'i' : 'd'}.${m[1]}`, touch);
}
/** Only the next deed of the scene that is open; returns it. */
export async function solveKulisseMove(page: Page): Promise<Move> {
  const { verben: d } = await k3(page);
  const s = SCENES[d.round];
  const next = solveVerbs(s, playAfter(s, d.moves as Move[])!)![0];
  await doVerb(page, next);
  await expect.poll(async () => (await k3(page)).verben.moves.length).toBe(d.moves.length + 1);
  return next;
}
export async function solveVerben(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'verben', async ({ verben: d }) => {
    if (d.solved) return false;
    const s = SCENES[d.round];
    const [next] = solveVerbs(s, playAfter(s, d.moves as Move[])!) ?? [];
    if (!next || !(await ready(page, `[id="k1-act-v.${next[0]}"]`))) return false;
    await doVerb(page, next, touch);
    await expect.poll(async () => {
      const v = (await k3(page)).verben;
      return v.round > d.round || v.solved || v.moves.length > d.moves.length;
    }, { message: `${s.id}: ${next.join(' ')}` }).toBe(true);
    return true;
  });
}

export async function solveMikro(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'mikro', async ({ mikro: d }) => {
    if (d.solved) return false;
    if (await ready(page, spot('los'))) {
      await hit(page, 'los', touch);
      return true;
    }
    if (await ready(page, '[id="k1-act-weiter"]')) {
      await press(page, 'weiter', touch);
      return true;
    }
    const want = `t.${judge(MIKRO[d.round], d.game).answer}`;
    if (!(await ready(page, spot(want)))) return false;
    await hit(page, want, touch);
    await expect.poll(async () => {
      const m = (await k3(page)).mikro;
      return m.round > d.round || m.solved || m.game > d.game;
    }, { timeout: 15_000 }).toBe(true);
    return true;
  });
}

export async function solvePasswort(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'passwort', async ({ passwort: d }) => {
    if (d.solved) return false;
    const p = PAGES[d.round];
    const want = password(p, p.wanted);
    const i = want.findIndex((v, k) => d.entry[k] !== v);
    if (i < 0) {
      if (!(await ready(page, '#k1-act-enter'))) return false;
      await press(page, 'enter', touch);
      await expect.poll(async () => {
        const q = (await k3(page)).passwort;
        return q.round > d.round || q.solved;
      }, { timeout: 15_000 }).toBe(true);
      return true;
    }
    if (!(await ready(page, spot(`s.${i}`)))) return false;
    await hit(page, `s.${i}`, touch);
    if (touch) await press(page, `l.${LETTERS[want[i]]}`, true);
    else await page.keyboard.press(LETTERS[want[i]].toLowerCase());
    await expect.poll(async () => (await k3(page)).passwort.entry[i]).toBe(want[i]);
    return true;
  });
}

const GO: Record<string, string> = { u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight' };
export async function solveZuzweit(page: Page, touch = false): Promise<void> {
  let plan: { round: number; at: number; gos: string[] } | null = null;
  await playBoard(page, 'zuzweit', async ({ zuzweit: d }) => {
    if (d.solved) return false;
    const s = STAGES[d.round];
    if (!plan || plan.round !== d.round || plan.at !== d.gos.length) plan = { round: d.round, at: d.gos.length, gos: solveDuo(s, duoAfter(s, d.gos as never)!) ?? [] };
    const next = plan.gos[0];
    if (!next || !(await ready(page, spot(`go.${next}`)))) return false;
    if (touch || next === 'w') await hit(page, `go.${next}`, touch);
    else await page.keyboard.press(GO[next]);
    plan = { round: d.round, at: d.gos.length + 1, gos: plan.gos.slice(1) };
    await expect.poll(async () => {
      const z = (await k3(page)).zuzweit;
      return z.round > d.round || z.solved || z.gos.length > d.gos.length;
    }).toBe(true);
    return true;
  });
}

/** Every step through the dark: the three pages one after the other, then waiting. */
export function darkPlan(): DarkAct[] {
  let d = darkStart();
  const plan: DarkAct[] = [];
  const go = (a: DarkAct) => {
    plan.push(a);
    d = darkAct(d, a).d;
  };
  while (!d.signed && plan.length < 400) {
    if (d.pages === ALL_PAGES) {
      go('warten');
      continue;
    }
    const here = d.y * SIZE + d.x;
    const far = PAGE_AT.filter((_, k) => !(d.pages & (1 << k)))
      .map(([x, y]) => distances(x, y))
      .sort((a, b) => a[here] - b[here])[0];
    const dir = AHEAD.findIndex(([dx, dy]) => !wall(d.x + dx, d.y + dy) && far[(d.y + dy) * SIZE + d.x + dx] < far[here]);
    const turn = (dir - d.dir + 4) % 4;
    if (turn) go(turn === 3 ? 'links' : 'rechts');
    else go('vor');
  }
  return plan;
}
const DARK_KEY: Record<DarkAct, string> = { vor: 'ArrowUp', links: 'ArrowLeft', rechts: 'ArrowRight', warten: 'ArrowDown' };
export async function solveDunkel(page: Page, touch = false): Promise<void> {
  await expect(page.locator('#k1-dunkel')).toBeVisible();
  for (const a of darkPlan()) {
    if (touch) await hit(page, `a.${a}`, true);
    else await page.keyboard.press(DARK_KEY[a]);
    await page.waitForTimeout(40);
  }
  await expect(page.locator('#k1-dunkel')).toHaveCount(0, { timeout: 15_000 });
}
