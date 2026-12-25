import { expect, type Page } from '@playwright/test';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Ka3 = any;
declare global {
  interface Window {
    __ka3: Ka3;
  }
}

export interface Info {
  mode: string;
  room: string;
  player: { x: number; y: number; facing: string } | null;
  inventory: string[];
  flags: Record<string, boolean>;
  doors: Record<string, string>;
  blocking: boolean;
  focus: string | null;
  light: string | null;
  layout: { portrait: boolean; gameW: number; gameH: number; scale: number; cssW: number; cssH: number; cssPx: number };
  renderer: string;
  playTime: number;
}

export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

export async function boot(page: Page, query = ''): Promise<void> {
  await page.goto(`./?e2e=1${query}`);
  await page.waitForFunction(() => window.__ka3?.mode === 'menu', null, { timeout: 90_000 });
}

export async function newGame(page: Page): Promise<number> {
  await page.click('#btn-new');
  return wakeUp(page);
}

/**
 * Skips the opening film and waits until the player can move in the maintenance cell.
 * Returns how many seconds that took on the game's own clock. The clock on the wall is no use here:
 * a slow machine draws few pictures, and the game then takes longer by design.
 */
export async function wakeUp(page: Page): Promise<number> {
  await page.click('.film-skip');
  await page.waitForFunction(() => !!window.__ka3.scene && !window.__ka3.scene.attract, null, { timeout: 60_000 });
  const clock = await page.evaluateHandle(() => window.__ka3.scene.time.delayedCall(1e9, () => undefined));
  await page.waitForFunction(() => window.__ka3.state.flag('intro.done') && window.__ka3.ui.dialogue.open, null, { timeout: 120_000 });
  const seconds = await clock.evaluate((timer: any) => {
    const s = timer.getElapsedSeconds() as number;
    timer.remove(false);
    return s;
  });
  // A few lines say where this is and why; then the player is free to move.
  await dismissDialogue(page);
  await page.waitForFunction(() => !window.__ka3.scene?.inputLocked, null, { timeout: 20_000 });
  return seconds;
}

export async function continueGame(page: Page): Promise<void> {
  await page.click('#btn-continue');
  await page.waitForFunction(() => window.__ka3.mode === 'play' && !!window.__ka3.scene && !window.__ka3.scene.attract, null, { timeout: 20_000 });
  await page.waitForTimeout(600);
}

export function info(page: Page): Promise<Info> {
  return page.evaluate(() => window.__ka3.debugInfo());
}

export async function hotspot(page: Page, id: string): Promise<{ x: number; y: number }> {
  const p = await page.evaluate((i) => window.__ka3.debugHotspot(i), id);
  expect(p, `hotspot ${id}`).not.toBeNull();
  return p;
}

export async function clickObject(page: Page, id: string, opts: { touch?: boolean; right?: boolean } = {}): Promise<void> {
  const p = await hotspot(page, id);
  const r = await page.evaluate(() => {
    const b = document.querySelector('#game canvas')!.getBoundingClientRect();
    return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom };
  });
  expect(p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1, `${id} is on screen`).toBe(true);
  if (opts.touch) await page.touchscreen.tap(p.x, p.y);
  else await page.mouse.click(p.x, p.y, opts.right ? { button: 'right' } : undefined);
}

export async function clickWorld(page: Page, x: number, y: number, touch = false): Promise<void> {
  const p = await page.evaluate(([a, b]) => window.__ka3.debugScreenPoint(a, b, 0), [x, y]);
  if (touch) await page.touchscreen.tap(p.x, p.y);
  else await page.mouse.click(p.x, p.y);
}

export async function waitDialogue(page: Page, timeout = 20_000): Promise<string> {
  await page.waitForFunction(() => window.__ka3.ui.dialogue.open, null, { timeout });
  return page.evaluate(() => window.__ka3.ui.dialogue.text as string);
}

/** Advances dialogue until it is closed; returns all shown texts. */
export async function dismissDialogue(page: Page, touch = false): Promise<string[]> {
  const texts: string[] = [];
  for (let i = 0; i < 20; i++) {
    const open = await page.evaluate(() => window.__ka3.ui.dialogue.open);
    if (!open) break;
    // Finish typing, then advance.
    await page.waitForTimeout(150);
    texts.push(await page.evaluate(() => window.__ka3.ui.dialogue.text as string));
    if (touch) await page.locator('.dialogue').tap();
    else await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    // If the press only completed the typing, press once more to advance.
    const still = await page.evaluate(() => window.__ka3.ui.dialogue.text as string);
    if (still && still === texts[texts.length - 1]) {
      if (touch) await page.locator('.dialogue').tap();
      else await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
    }
  }
  return texts;
}

export async function waitIdle(page: Page, timeout = 20_000): Promise<void> {
  await page.waitForFunction(() => !window.__ka3.scene?.player.following, null, { timeout });
  await page.waitForTimeout(150);
}

export async function holdKey(page: Page, key: string, ms: number): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
  await page.waitForTimeout(120);
}

/** Where a point of the room is on the glass once the camera has come to rest, and what a finger there would hit. */
export async function finger(page: Page, at: { x: number; y: number; z: number }): Promise<{ id: string | undefined; x: number; y: number }> {
  const look = () =>
    page.evaluate((w) => {
      const s = window.__ka3.scene;
      const r = window.__ka3.game.canvas.getBoundingClientRect();
      const view = s.cameras.main.worldView;
      const q = s.worldToCanvas(w);
      return { id: s.pickAt(q.x + view.x, q.y + view.y, true)?.id as string | undefined, x: r.left + (q.x * r.width) / s.scale.width, y: r.top + (q.y * r.height) / s.scale.height };
    }, at);
  let last = await look();
  await expect
    .poll(async () => {
      await page.waitForTimeout(250);
      const next = await look();
      const moved = Math.hypot(next.x - last.x, next.y - last.y);
      last = next;
      return moved;
    })
    .toBeLessThan(1);
  return last;
}
