import { expect, test, type Page } from '@playwright/test';
import { defaultSave } from '../../src/state/save';
import type { SaveFile } from '../../src/state/types';
import { boot, collectErrors, info, newGame } from './helpers';
import { k0, seedK0 } from './k0helpers';
import { play, use, waitReady } from './k1helpers';
import { seedStorage } from './k2helpers';

/**
 * How the game is operated, apart from any one chapter: the keys of the action bar, looking at
 * doors, what the title screen offers, what happens to a scene that was left half way, and what
 * the game says when the browser will not keep the save.
 */

const HELL = ['intro.done', 'k0.laufzettel', 'fuse.taken', 'fuse.inserted', 'schleuse.seen'];
const STROM = { kaffee: { solved: true } };

/** Stands the player where an object is used from, so that the action bar shows its verbs. */
async function standAt(page: Page, id: string): Promise<void> {
  await page.evaluate((i) => {
    const s = window.__ka3.scene;
    const p = s.propEntries.get(i).prop.interact.points[0];
    s.player.teleport(p.x, p.y);
  }, id);
  await expect.poll(() => page.evaluate(() => window.__ka3.scene.focusedProp)).toBe(id);
}

const bar = (page: Page) => page.locator('.actions button');
/** What the action bar offers: label and key of each button, in order. */
const offered = (page: Page) => bar(page).evaluateAll((els) => els.map((el) => [el.querySelector('span')!.textContent, el.querySelector('.key')?.textContent ?? ''] as const));

test('every verb of the action bar has a key of its own, and the key does what the button says', async ({ page }) => {
  const errors = collectErrors(page);
  await seedK0(page, 'schleuse', HELL, STROM);
  await play(page);
  await standAt(page, 'sensor');
  const verbs = await offered(page);
  expect(verbs.map(([label]) => label)).toEqual(['Nachfragen', 'Winken', 'Laufzettel ansehen', 'Untersuchen']);
  expect(verbs.map(([, key]) => key)).toEqual(['E', '1', '2', 'Q']);

  // 1: the second verb, not the first one again (that one would switch the screen on).
  expect(await page.evaluate(() => window.__ka3.ui.dialogue.open)).toBe(false);
  await page.keyboard.press('1');
  await expect.poll(() => page.evaluate(() => window.__ka3.ui.dialogue.open)).toBe(true);
  expect(await page.locator('.terminal-view').count(), 'waving opens no screen').toBe(0);
  const said = await play(page);
  expect(said.join(' ').length, 'waving was answered').toBeGreaterThan(10);

  // 2: the third verb opens the slip. A digit nobody offers does nothing.
  await standAt(page, 'sensor');
  await page.keyboard.press('7');
  await page.waitForTimeout(250);
  expect(await page.evaluate(() => window.__ka3.ui.dialogue.open || window.__ka3.ui.blocking)).toBe(false);
  await page.keyboard.press('2');
  await expect.poll(() => page.evaluate(() => window.__ka3.ui.blocking || window.__ka3.ui.dialogue.open)).toBe(true);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('looking at a door shows what is written about it and leaves the player where they are', async ({ page }) => {
  const errors = collectErrors(page);
  await seedK0(page, 'pausenraum', HELL, STROM);
  await play(page);
  // Far from the door: the place it is used from lies inside the exit.
  await page.evaluate(() => window.__ka3.scene.player.teleport(97, 54));
  const before = await page.evaluate(() => ({ x: window.__ka3.scene.player.x, y: window.__ka3.scene.player.y }));
  await page.evaluate(() => void window.__ka3.scene.interact('door.gang', 'look'));
  await expect.poll(() => page.evaluate(() => window.__ka3.ui.dialogue.open)).toBe(true);
  const said = await play(page);
  expect(said.join(' ')).toContain('Tür');
  expect((await info(page)).room).toBe('pausenraum');
  const after = await page.evaluate(() => ({ x: window.__ka3.scene.player.x, y: window.__ka3.scene.player.y }));
  expect(Math.hypot(after.x - before.x, after.y - before.y), 'nobody walked anywhere').toBeLessThan(1);
  // Using it still goes through.
  await page.evaluate(() => void window.__ka3.scene.interact('door.gang'));
  await expect.poll(async () => (await info(page)).room, { timeout: 30_000 }).toBe('schleuse');
  expect(errors, errors.join('\n')).toEqual([]);
});

/** Kapitel 0 and 1 finished, the player still standing in Kapitel 1; Kapitel 2 not begun. */
function nachZwei(): string {
  const slot = (ch: 0 | 1) => ({ ...defaultSave(ch), chapterComplete: true, playTime: 3600 });
  return JSON.stringify({ v: 2, current: 1, slots: { 0: slot(0), 1: { ...slot(1), room: 'schleuse' } }, savedAt: 1765000000000 } as unknown as SaveFile);
}

test('the title screen leads on: after a finished chapter its first button opens the next one', async ({ page }) => {
  const errors = collectErrors(page);
  await seedStorage(page, nachZwei());
  await boot(page);
  const first = page.locator('#btn-continue');
  await expect(first).toBeFocused();
  await expect(first).toContainText('Weiter: Kapitel 2');
  await expect(page.locator('#main-menu')).toContainText('KAPITEL 2');
  await first.click();
  // Kapitel 2 begins with its film, like from the chapter list.
  await page.locator('.film-skip').click({ timeout: 30_000 });
  await page.waitForFunction(() => window.__ka3.mode === 'play' && !window.__ka3.transitioning, null, { timeout: 60_000 });
  expect(await page.evaluate(() => window.__ka3.state.chapter)).toBe(2);
  // Back at the title screen the chapter that is now being played is simply continued.
  await page.evaluate(() => window.__ka3.showMainMenu());
  await expect(page.locator('#btn-continue')).toContainText('Fortsetzen');
  await expect(page.locator('#btn-continue')).not.toContainText('Weiter:');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('a scene left half way through the main menu is over when one comes back, like after a reload', async ({ page }) => {
  const errors = collectErrors(page);
  await seedK0(page, 'wartungszelle', ['intro.done', 'k0.laufzettel', 'fuse.taken', 'fuse.inserted']);
  await play(page);
  // The board books its solution when it closes; the scene behind it opens the door only at its end.
  await page.evaluate(() => {
    const a = window.__ka3;
    a.state.data.k0.kaffee.solved = true;
    a.state.data.doors.schleuse01 = 'LOCKED';
    a.showMainMenu();
  });
  await expect(page.locator('#btn-continue')).toBeVisible();
  expect(await page.evaluate(() => window.__ka3.state.data.doors.schleuse01)).toBe('OPEN');
  await page.click('#btn-continue');
  await waitReady(page);
  await play(page);
  expect((await k0(page)).kaffee.solved).toBe(true);
  expect(await page.evaluate(() => window.__ka3.state.data.doors.schleuse01)).toBe('OPEN');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('a browser that keeps nothing is named, once, and on the title screen', async ({ page }) => {
  const errors = collectErrors(page);
  await seedK0(page, 'wartungszelle', ['intro.done']);
  await play(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
    window.__ka3.persistNow();
  });
  const toast = page.locator('.toast.show');
  await expect(toast).toContainText('Dieser Browser speichert nichts');
  // Said once: the next save, a few seconds later, does not repeat it.
  await expect(toast).toHaveCount(0, { timeout: 15_000 });
  await page.evaluate(() => window.__ka3.persistNow());
  await page.waitForTimeout(400);
  await expect(toast).toHaveCount(0);
  await page.evaluate(() => window.__ka3.showMainMenu());
  await expect(page.locator('#main-menu')).toContainText('WIRD NICHT GESPEICHERT');
  expect(errors.filter((e) => !e.includes('QuotaExceededError')), errors.join('\n')).toEqual([]);
});

test('two windows: the one that did not save last takes over the newer save and never writes over it', async ({ context, page }) => {
  const errors = collectErrors(page);
  await seedK0(page, 'wartungszelle', ['intro.done']);
  await play(page);
  await page.evaluate(() => window.__ka3.persistNow());

  // The other window plays on: power is back, and it stands next door.
  const other = await context.newPage();
  await other.goto('./?e2e=1');
  await other.waitForFunction(() => window.__ka3 && window.__ka3.mode === 'menu', null, { timeout: 60_000 });
  await other.evaluate(() => {
    const a = window.__ka3;
    a.debugK0('schleuse', { flags: { 'intro.done': true, 'k0.laufzettel': true, 'fuse.taken': true, 'fuse.inserted': true, 'schleuse.seen': true }, k0: { kaffee: { solved: true } } });
  });
  await other.waitForFunction(() => window.__ka3.mode === 'play' && window.__ka3.scene?.ready, null, { timeout: 60_000 });
  await other.evaluate(() => window.__ka3.persistNow());
  const newer = await other.evaluate(() => localStorage.getItem('ka3.save.v2'));
  expect(JSON.parse(newer!).slots['0'].room).toBe('schleuse');

  // The first window hears of it, stops, and starts again from that save.
  await page.bringToFront();
  await expect(page.locator('.toast.show')).toContainText('In einem anderen Fenster wurde weitergespielt', { timeout: 15_000 });
  await expect(page.locator('#btn-continue')).toBeVisible();
  expect((await info(page)).room).toBe('schleuse');
  expect(await page.evaluate(() => localStorage.getItem('ka3.save.v2'))).toBe(newer);
  await other.close();
  expect(errors, errors.join('\n')).toEqual([]);
});

test.describe('a small phone', () => {
  // 360 px wide at three device pixels per CSS pixel: here the boards of Kapitel 0 are too small for
  // finger-sized targets, and the pad under the board has to do what the arrow keys do.
  test.use({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });

  test('the pad under a board steers it like the arrow keys', async ({ page }) => {
    const errors = collectErrors(page);
    await seedK0(page, 'pausenraum', [...HELL, 'k0.linse', 'k0.raum', 'k0.wand'], STROM);
    await play(page);
    await use(page, 'wand', undefined, { panel: true, touch: true });
    const board = page.locator('#k1-knick');
    await expect(board).toBeVisible({ timeout: 30_000 });
    const pad = board.locator('.cursor-pad');
    if (!(await pad.isVisible())) test.skip(true, 'this board has room for finger-sized targets here');
    await expect(pad.locator('.pad-btn.pick'), 'nothing to confirm where the arrows act by themselves').toHaveCount(0);
    const folds = async () => JSON.stringify((await k0(page)).knick);
    const before = await folds();
    await pad.getByRole('button', { name: 'Pfeiltaste nach rechts' }).tap();
    await expect.poll(folds, 'the right arrow of the pad moved the chosen fold').not.toBe(before);
    const moved = await folds();
    await pad.getByRole('button', { name: 'Pfeiltaste nach links' }).tap();
    await expect.poll(folds, 'and the left arrow moved it back').not.toBe(moved);
    expect(errors, errors.join('\n')).toEqual([]);
  });
});

/** Device pixels per art pixel of every visible canvas that matches; a whole number means even pixels. */
const scales = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const d = window.devicePixelRatio;
    return [...document.querySelectorAll<HTMLCanvasElement>(sel)]
      .filter((c) => c.offsetWidth > 0)
      .map((c) => {
        const r = c.getBoundingClientRect();
        return { was: `${c.parentElement?.className ?? ''} ${c.className}`.trim(), x: (r.width * d) / c.width, y: (r.height * d) / c.height };
      });
  }, selector);
const whole = (v: number) => Math.abs(v - Math.round(v)) < 0.02 && Math.round(v) >= 1;

for (const [name, screen] of [
  ['a desktop', {}],
  ['a phone with 2.625 device pixels per pixel', { viewport: { width: 412, height: 839 }, deviceScaleFactor: 2.625, hasTouch: true, isMobile: true }],
  ['a phone with 2 device pixels per pixel', { viewport: { width: 375, height: 667 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }],
  ['a window zoomed to 125 %', { viewport: { width: 1024, height: 576 }, deviceScaleFactor: 1.25 }],
] as const) {
  test.describe(name, () => {
    test.use(screen);

    test('portraits, emblems and banners are drawn in whole device pixels', async ({ page }) => {
      const errors = collectErrors(page);
      await boot(page);
      const title = await scales(page, '#main-menu .brand-mark canvas');
      expect(title.length, 'banner and emblem on the title screen').toBeGreaterThanOrEqual(2);
      for (const m of title) expect(whole(m.x) && whole(m.y), `title: ${m.was} at ${m.x.toFixed(3)} x ${m.y.toFixed(3)}`).toBe(true);

      await newGame(page);
      // Any line with a face: the frame holds exactly the picture, and the picture has even pixels.
      await page.evaluate(() => void window.__ka3.ui.dialogue.say([{ who: 'crow', text: '„Ein Satz, damit ein Gesicht zu sehen ist.“', mood: 'neutral' }]));
      await expect(page.locator('.dialogue.has-portrait .portrait canvas').first()).toBeVisible();
      const [face] = await scales(page, '.dialogue .portrait canvas:not(.hut)');
      expect(whole(face.x) && whole(face.y), `portrait at ${face.x.toFixed(3)} x ${face.y.toFixed(3)}`).toBe(true);
      const frame = await page.evaluate(() => {
        const f = document.querySelector<HTMLElement>('.dialogue .portrait')!;
        const c = f.querySelector('canvas')!.getBoundingClientRect();
        return { inner: f.clientWidth, canvas: c.width };
      });
      expect(Math.abs(frame.inner - frame.canvas), 'the line of the frame runs round the picture, not through it').toBeLessThan(0.6);
      await play(page);

      await page.evaluate(() => void window.__ka3.chapterComplete());
      await expect(page.locator('#ending .button-row.show')).toBeVisible({ timeout: 20_000 });
      const ending = await scales(page, '#ending .brand-mark canvas');
      expect(ending.length, 'banner and emblem on the ending card').toBe(2);
      for (const m of ending) expect(whole(m.x) && whole(m.y), `ending: ${m.was} at ${m.x.toFixed(3)} x ${m.y.toFixed(3)}`).toBe(true);
      // And the buttons are still inside the window.
      const row = (await page.locator('#ending .button-row').boundingBox())!;
      expect(row.y + row.height).toBeLessThanOrEqual(page.viewportSize()!.height + 0.5);
      expect(errors, errors.join('\n')).toEqual([]);
    });
  });
}
