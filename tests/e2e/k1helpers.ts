import { appendFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { info } from './helpers';
import { cellIndex, layouts, PROBES, trueLayout } from '../../src/game/puzzles/doppelblick';
import { trayStatus, type End } from '../../src/game/puzzles/letzteReihe';

/**
 * Helpers for driving chapter 1. Story scenes are long, so the tests answer dialogue
 * and choices through one loop (`play`) and only step in where the player acts.
 */

/** A completed chapter-0 save exactly as the released prologue wrote it (format v1). */
export const LEGACY_DONE = JSON.stringify({
  v: 1,
  room: 'schleuse',
  player: { x: 210, y: 30, facing: 'E' },
  inventory: [],
  flags: { 'intro.done': true, 'fuse.taken': true, 'fuse.inserted': true, 'crank.taken': true, 'crank.used': true, 'locker.open': true, 'signal.received': true },
  doors: { schleuse01: 'OPEN', schott02: 'OPEN', schleuse02: 'LOCKED' },
  puzzles: { energiepfad: { rot: [0, 0, 0, 0, 0, 0, 0, 0, 0], solved: true, hints: 1, moves: 17 } },
  seen: ['t01', 'locker'],
  playTime: 1312.5,
  chapterComplete: true,
  savedAt: 1765000000000,
});

interface Snap {
  dlg: boolean;
  choices: string[];
  locked: boolean;
  busy: boolean;
  walking: boolean;
  panel: string | null;
  modal: string | null;
  room: string;
  transitioning: boolean;
}

function snap(page: Page): Promise<Snap> {
  return page.evaluate(() => {
    const a = window.__ka3;
    const s = a.scene;
    const choices = [...document.querySelectorAll<HTMLButtonElement>('.dialogue .choices button')].map((b) => b.dataset.choice ?? '');
    const panel = document.querySelector('.puzzle.k1')?.closest('.overlay')?.id ?? null;
    const modal = document.querySelector('#k1-photo, #ending, .terminal-view') ? (document.querySelector('#k1-photo') ? 'photo' : document.querySelector('#ending') ? 'ending' : 'reader') : null;
    return {
      dlg: a.ui.dialogue.open,
      choices: a.ui.dialogue.choosing ? choices : [],
      locked: !!s?.inputLocked,
      busy: !!s?.busy,
      walking: !!s?.player?.following || !!s?.leaving,
      panel,
      modal,
      room: a.state.room,
      transitioning: !!a.transitioning,
    };
  });
}

export interface PlayOpts {
  /** Preferred choice ids, in order; otherwise the first offered choice is taken. */
  choose?: string[];
  /** Stop as soon as this is true (checked between steps). */
  until?: () => Promise<boolean>;
  /** Stop when a puzzle panel opens. */
  panel?: boolean;
  timeout?: number;
  touch?: boolean;
}

/**
 * Answers dialogue and choices until the game is idle again (no dialogue, no cutscene,
 * no script running) – or until `until`/`panel` says stop. Returns every line seen.
 */
export async function play(page: Page, o: PlayOpts = {}): Promise<string[]> {
  const seen = await answer(page, o);
  // KA3_SAID=<file> records every line a run shows (used for the reading-time figures in docs/KAPITEL1.md).
  if (process.env.KA3_SAID && seen.length) appendFileSync(process.env.KA3_SAID, seen.join('\n') + '\n');
  return seen;
}

async function answer(page: Page, o: PlayOpts): Promise<string[]> {
  const seen: string[] = [];
  const end = Date.now() + (o.timeout ?? 90_000);
  let quiet = 0;
  while (Date.now() < end) {
    if (o.until && (await o.until())) return seen;
    const s = await snap(page);
    if (o.panel && s.panel) return seen;
    if (s.choices.length) {
      const pick = o.choose?.find((c) => s.choices.includes(c)) ?? s.choices[0];
      seen.push(`[${pick}]`);
      await page.waitForTimeout(300);
      const btn = page.locator(`.dialogue .choices button[data-choice="${pick}"]`);
      if (o.touch) await btn.tap();
      else await btn.click();
      await page.waitForTimeout(150);
      quiet = 0;
      continue;
    }
    if (s.dlg) {
      const t = await page.evaluate(() => window.__ka3.ui.dialogue.text as string);
      if (seen[seen.length - 1] !== t) seen.push(t);
      if (o.touch) await page.locator('.dialogue').tap();
      else await page.keyboard.press('Enter');
      await page.waitForTimeout(120);
      quiet = 0;
      continue;
    }
    if (s.modal === 'reader' || s.modal === 'photo') {
      // Read it like a player would, then close it.
      const t = await page.evaluate(() => (document.querySelector('#k1-photo, .terminal-view') as HTMLElement | null)?.innerText ?? '');
      seen.push(`<${s.modal}> ${t.replace(/\s+/g, ' ').trim()}`);
      await page.waitForTimeout(400);
      if (o.touch) await page.getByRole('button', { name: /Schließen/ }).last().tap();
      else await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      quiet = 0;
      continue;
    }
    if (s.panel || s.modal) {
      if (o.panel || o.until) {
        await page.waitForTimeout(150);
        continue;
      }
      return seen;
    }
    if (!s.locked && !s.busy && !s.walking && !s.transitioning) {
      quiet++;
      if (quiet >= 3 && !o.until) return seen;
    } else quiet = 0;
    await page.waitForTimeout(150);
  }
  throw new Error(`play() timed out. Last lines:\n${seen.slice(-6).join('\n')}`);
}

/**
 * Uses an object (or actor) by id like a player: a real click on it when it is on
 * screen (right click = look), otherwise the same action through the scene.
 */
export async function use(page: Page, id: string, verb?: string, o: PlayOpts = {}): Promise<string[]> {
  await waitReady(page);
  const exists = await page.evaluate((i) => !!window.__ka3.scene?.propEntries?.has(i), id);
  expect(exists, `object ${id} exists in ${(await info(page)).room}`).toBe(true);
  let clicked = false;
  if (!verb || verb === 'look') {
    const p = await page.evaluate((i) => window.__ka3.debugClickPoint(i), id);
    const vp = page.viewportSize()!;
    if (p && p.x > 20 && p.x < vp.width - 20 && p.y > 70 && p.y < vp.height - 90) {
      if (o.touch && !verb) await page.touchscreen.tap(p.x, p.y);
      else await page.mouse.click(p.x, p.y, verb === 'look' ? { button: 'right' } : undefined);
      await page.waitForTimeout(300);
      clicked = await page.evaluate(() => {
        const a = window.__ka3;
        const s = a.scene;
        return !!(s?.player?.following || s?.busy || s?.inputLocked || s?.leaving || a.ui.dialogue.open || document.querySelector('.puzzle.k1, #k1-photo'));
      });
    }
  }
  if (!clicked) {
    await page.evaluate(([i, v]) => void window.__ka3.scene.interact(i, v ?? undefined), [id, verb ?? null] as const);
    await page.waitForTimeout(200);
  }
  return play(page, o);
}

/** Goes through a door (by exit id) and waits until the next room is ready. */
export async function go(page: Page, exit: string, room: string, o: PlayOpts = {}): Promise<string[]> {
  await waitReady(page);
  const door = await page.evaluate((e) => window.__ka3.scene.propEntries.has(`door.${e}`), exit);
  if (door) await use(page, `door.${exit}`, undefined, { ...o, until: async () => (await snap(page)).room === room });
  else await page.evaluate((e) => void window.__ka3.scene.exitVia(e), exit);
  const seen = await play(page, { ...o, until: async () => (await snap(page)).room === room && (await isReady(page)) });
  // Whatever the new room plays on entry.
  await page.waitForTimeout(400);
  return seen.concat(await play(page, o));
}

async function isReady(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const a = window.__ka3;
    return a.mode === 'play' && !!a.scene && !a.transitioning && !a.scene.leaving && a.scene.room?.id === a.state.room;
  });
}

export async function waitReady(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const a = window.__ka3;
    return a.mode === 'play' && !!a.scene && !a.transitioning && !a.scene.leaving && a.scene.room?.id === a.state.room;
  }, null, { timeout: 30_000 });
}

/** Clicks a hit area of the open chapter-1 puzzle panel. */
export async function hit(page: Page, id: string, touch = false): Promise<void> {
  const el = page.locator(`.puzzle.k1 .tile-btn[data-hit="${id}"]`);
  if (touch) await el.tap();
  else await el.click();
  await page.waitForTimeout(80);
}

/** Clicks an action button of the open chapter-1 puzzle panel. */
export async function act(page: Page, id: string, touch = false): Promise<void> {
  const el = page.locator(`#k1-act-${id}`);
  await expect(el).toBeEnabled();
  if (touch) await el.tap();
  else await el.click();
  await page.waitForTimeout(80);
}

/** Doppelblick: both rehearsals, then the four real handles and the pull. */
export async function solveDoppelblick(page: Page, touch = false): Promise<void> {
  for (const probe of PROBES) {
    for (const c of layouts(probe, { front: true })[0]) await hit(page, `c${cellIndex(c)}`, touch);
    await act(page, 'next', touch);
  }
  expect((await k1(page)).doppel.rehearsed).toBe(true);
  for (const c of trueLayout()) await hit(page, `c${cellIndex(c)}`, touch);
  await act(page, 'pull', touch);
}

export const goodOpening = (): End => (['L', 'R'] as End[]).find((e) => trayStatus(e, 'L', null) !== 'lost' && trayStatus(e, 'R', null) !== 'lost')!;

/** Die letzte Reihe: the good first bird, then both rounds against both replies. */
export async function solveReihe(page: Page, touch = false): Promise<void> {
  const good = goodOpening();
  await hit(page, `rail.${good}`, touch);
  for (const r of ['L', 'R'] as End[]) {
    if (r === 'R') await act(page, 'next', touch);
    await hit(page, `tray.${r}.${(['L', 'R'] as End[]).find((e) => trayStatus(good, r, e) === 'proven')!}`, touch);
  }
}

export async function k1(page: Page): Promise<Record<string, any>> {
  return page.evaluate(() => JSON.parse(JSON.stringify(window.__ka3.state.data.k1)));
}

export async function flag(page: Page, f: string): Promise<boolean> {
  return page.evaluate((x) => !!window.__ka3.state.flag(x), f);
}

/** After the solving move: the panel closes by itself, then the scene plays out. */
export async function afterPanel(page: Page, o: PlayOpts = {}): Promise<string[]> {
  await expect(page.locator('.puzzle.k1')).toHaveCount(0, { timeout: 20_000 });
  await page.waitForTimeout(200);
  return play(page, { timeout: 120_000, ...o });
}
