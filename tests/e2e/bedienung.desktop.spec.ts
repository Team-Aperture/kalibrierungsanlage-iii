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
  await expect(page.locator('#main-menu .title-notice')).toContainText('In einem anderen Fenster wurde weitergespielt', { timeout: 15_000 });
  await expect(page.locator('#btn-continue')).toBeVisible();
  expect((await info(page)).room).toBe('schleuse');
  expect(await page.evaluate(() => localStorage.getItem('ka3.save.v2'))).toBe(newer);
  await other.close();
  expect(errors, errors.join('\n')).toEqual([]);
});

test('two windows: one that is still in an opening film takes the newer save over without touching it', async ({ context, page }) => {
  const errors = collectErrors(page);
  await seedStorage(page, nachZwei());
  await boot(page);
  await page.locator('#btn-continue').click();
  await expect(page.locator('.film-skip')).toBeVisible({ timeout: 30_000 });

  // Meanwhile the other window plays Kapitel 2 for half an hour.
  const other = await context.newPage();
  await other.goto('./?e2e=1');
  await other.waitForFunction(() => window.__ka3 && window.__ka3.mode === 'menu', null, { timeout: 60_000 });
  await other.evaluate(() => window.__ka3.debugK2('werkstatt', { flags: { 'k2.intro': true } }));
  await other.waitForFunction(() => window.__ka3.mode === 'play' && window.__ka3.scene?.ready, null, { timeout: 60_000 });
  await other.evaluate(() => {
    const a = window.__ka3;
    a.state.data.playTime = 1800;
    a.persistNow();
  });
  const played = () => page.evaluate(() => JSON.parse(localStorage.getItem('ka3.save.v2')!).slots['2']);
  // (What one window writes reaches the other a moment later: they are two processes.)
  await expect.poll(async () => (await played())?.playTime, { timeout: 10_000 }).toBe(1800);

  // The first window is told, leaves its film for the title screen and says why. It starts nothing and writes nothing.
  await page.bringToFront();
  await expect(page.locator('#main-menu .title-notice')).toContainText('In einem anderen Fenster wurde weitergespielt', { timeout: 15_000 });
  await expect(page.locator('.film')).toHaveCount(0);
  await page.waitForTimeout(1500);
  expect((await info(page)).mode).toBe('menu');
  const now = await played();
  expect(now.playTime, 'the half hour is still there').toBe(1800);
  expect(now.flags['k2.intro']).toBe(true);
  // And its first button continues that game.
  await expect(page.locator('#btn-continue')).toContainText('Fortsetzen');
  await other.close();
  expect(errors, errors.join('\n')).toEqual([]);
});

test('a key that is held down answers no question and fetches one stage of help, not three', async ({ page }) => {
  const errors = collectErrors(page);
  await seedK0(page, 'wartungszelle', ['intro.done', 'k0.laufzettel', 'fuse.taken', 'fuse.inserted']);
  await play(page);
  // A line, then a question. Enter goes down on the line and stays down while the keyboard repeats it.
  const answer = page.evaluate(async () => {
    const d = window.__ka3.ui.dialogue;
    await d.say([{ text: 'Eine Zeile vor der Frage.', style: 'system' }]);
    return d.choose([{ id: 'ja', label: 'Ja' }, { id: 'nein', label: 'Nein' }], { text: 'Wirklich?', style: 'system' });
  });
  await expect(page.locator('.dialogue.show')).toBeVisible();
  // The line has to stand there in full: a first press on a line that is still being typed only finishes it.
  await page.waitForFunction(() => !(window.__ka3.ui.dialogue as unknown as { typing: boolean }).typing);
  await page.waitForTimeout(300);
  await page.keyboard.down('Enter');
  for (let i = 0; i < 25; i++) {
    await page.waitForTimeout(40);
    await page.keyboard.down('Enter');
  }
  await expect(page.locator('.dialogue .choices button')).toHaveCount(2);
  expect(await page.evaluate(() => window.__ka3.ui.dialogue.choosing), 'the question is still open').toBe(true);
  await page.keyboard.up('Enter');
  // A fresh press on the second answer takes it.
  await page.waitForTimeout(350);
  await page.keyboard.press('2');
  expect(await answer).toBe('nein');

  // On a board: H held down for half a second is one request for help.
  await use(page, 'panel', undefined, { panel: true });
  await expect(page.locator('#k1-kaffee')).toBeVisible();
  await page.keyboard.down('h');
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(40);
    await page.keyboard.down('h');
  }
  await page.keyboard.up('h');
  expect((await k0(page)).kaffee.help).toBe(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('#k1-kaffee')).toHaveCount(0);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('Esc closes the window in front first, and Tab during a line does not move the keyboard to „Menü“', async ({ page }) => {
  const errors = collectErrors(page);
  await seedK0(page, 'wartungszelle', ['intro.done', 'k0.laufzettel', 'fuse.taken']);
  await play(page);
  // An item waits for its target, then the inventory is opened again: Esc belongs to the inventory.
  await page.evaluate(() => {
    const a = window.__ka3;
    a.ui.setPendingItem(a.state.data.inventory[0]);
  });
  expect(await page.evaluate(() => window.__ka3.ui.pendingItem)).not.toBeNull();
  await page.keyboard.press('i');
  await expect(page.locator('.inventory')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.inventory')).toHaveCount(0);
  expect(await page.evaluate(() => window.__ka3.ui.pendingItem), 'the item still waits').not.toBeNull();
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => window.__ka3.ui.pendingItem)).toBeNull();

  // Tab while a line is shown, then on through the line: Space afterwards belongs to the room, not to „Menü“.
  const line = page.evaluate(() => window.__ka3.ui.dialogue.say([{ text: 'Eine Zeile.', style: 'system' }]));
  await expect(page.locator('.dialogue.show')).toBeVisible();
  await page.waitForTimeout(450);
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.className ?? '')).not.toContain('menu-btn');
  await page.keyboard.press('e');
  await page.waitForTimeout(350);
  await page.keyboard.press('e');
  await line;
  await page.keyboard.press('Space');
  await page.waitForTimeout(300);
  expect((await info(page)).mode, 'no pause menu').toBe('play');
  await play(page);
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

test('a window that just stands open writes nothing; whatever changes is saved within seconds', async ({ page }) => {
  const errors = collectErrors(page);
  await seedK0(page, 'wartungszelle', ['intro.done']);
  await play(page);
  await page.evaluate(() => window.__ka3.persistNow());
  const stamp = () => page.evaluate(() => JSON.parse(localStorage.getItem('ka3.save.v2')!).savedAt as number);
  const first = await stamp();
  // Nobody touches anything for longer than two regular saves.
  await page.waitForTimeout(9500);
  expect(await stamp(), 'nothing was written').toBe(first);
  // Something changes that no script announces: the next regular save writes it.
  await page.evaluate(() => {
    window.__ka3.state.data.flags['test.nur.so'] = true;
  });
  await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('ka3.save.v2')!).slots['0'].flags['test.nur.so'] === true), { timeout: 12_000 }).toBe(true);
  expect(await stamp()).toBeGreaterThan(first);
  expect(errors, errors.join('\n')).toEqual([]);
});
