import { expect, test } from '@playwright/test';
import { boot, collectErrors, info } from './helpers';
import { act, play, use, waitReady } from './k1helpers';
import { k2, savedAfterTwo, seedK2, seedStorage } from './k2helpers';

/**
 * The keyboard belongs to the window on top: from the moment it opens, and also after a
 * click that leaves the focus nowhere (beside the window, or on a button that is then gone).
 */
test('a board hears the very first key, and still listens after clicks on it and beside it', async ({ page }) => {
  const errors = collectErrors(page);
  await seedK2(page, 'vorablauf', ['k2.intro', 'k2.h1wach', 'k2.hatzzwach', 'k2.hebel', 'k2.lever', 'k2.vl'], { platte: { solved: true, round: 2 }, hebel: 'ja' });
  // The next frame after a window has opened stays away, as on a machine that is still busy.
  await page.evaluate(() => {
    const a = window.__ka3;
    const open = a.ui.openModal.bind(a.ui);
    a.late = [];
    a.ui.openModal = (m: unknown) => {
      const frame = window.requestAnimationFrame;
      window.requestAnimationFrame = (cb) => a.late.push(cb);
      try {
        open(m);
      } finally {
        window.requestAnimationFrame = frame;
      }
    };
  });
  await use(page, 'desk', undefined, { panel: true });
  await expect(page.locator('#k1-gleichschritt')).toBeVisible();

  let want = 0;
  const step = async (key: 'ArrowUp' | 'ArrowDown', after: string) => {
    await page.keyboard.press(key);
    want++;
    await expect.poll(async () => (await k2(page)).gleich.steps.length, `${key} ${after}`).toBe(want);
  };
  await step('ArrowUp', 'before the first frame');
  await page.evaluate(() => window.__ka3.late.splice(0).forEach((cb: FrameRequestCallback) => cb(performance.now())));
  await step('ArrowDown', 'after the first frame');

  const help = page.locator('.puzzle.k1').getByRole('button', { name: /Hilfe/ });
  await help.click();
  await step('ArrowUp', 'after asking for help');
  await step('ArrowDown', 'after the buttons were rebuilt');
  await help.click();
  await help.click();
  await expect(help).toBeDisabled();
  await step('ArrowUp', 'after the last help');
  await page.mouse.click(6, 360);
  await step('ArrowDown', 'after a click beside the board');
  await act(page, 'undo');
  want--;
  await step('ArrowDown', 'after a step back');
  expect(errors).toEqual([]);
});

test('menus preselect the button they mark: a second Enter never starts over', async ({ page }) => {
  const errors = collectErrors(page);
  await seedStorage(page, savedAfterTwo());
  await boot(page);
  const saved = () => page.evaluate(() => localStorage.getItem('ka3.save.v2'));
  const before = await saved();
  await expect(page.locator('#btn-continue')).toBeFocused();
  await page.locator('#btn-new').focus();
  await page.keyboard.press('Enter');
  const question = page.getByRole('alertdialog');
  await expect(question.getByRole('button', { name: 'Abbrechen' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(question).toHaveCount(0);
  await expect(page.locator('#btn-new')).toBeFocused();
  expect((await info(page)).mode).toBe('menu');
  expect(await saved()).toBe(before);
  // The list starts at the chapter that comes next, the settings at the top.
  await page.click('#btn-chapters');
  await expect(page.locator('#btn-chapter-2')).toBeFocused();
  await page.keyboard.press('Escape');
  await page.click('#btn-settings');
  await expect(page.getByRole('slider', { name: 'CRT-Intensität' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#settings')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('pressing on through a scene never closes a paper or the photo unread', async ({ page }) => {
  const errors = collectErrors(page);
  await seedK2(page, 'vorablauf', ['k2.intro', 'k2.h1wach', 'k2.hatzzwach', 'k2.hebel', 'k2.lever', 'k2.vl'], { platte: { solved: true, round: 2 }, hebel: 'ja' });
  const paper = page.locator('.terminal-view');
  /** The very moment something is there: the hasty key press after it has to come at once, also on a slow machine. */
  const soon = (sel: string) => page.waitForFunction((x) => !!document.querySelector(x), sel, { polling: 16, timeout: 60_000 });
  /** What follows from scrolling (the arrow at the bottom) is there one picture later. */
  const nextFrame = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const open = (lines: number) =>
    page.evaluate((n) => {
      const a = window.__ka3;
      a.closed = false;
      void a.openReader('PROBE', Array.from({ length: n }, (_, i) => `${i + 1}. Eine Zeile, die erst einmal getippt werden muss.`), true).then(() => (a.closed = true));
    }, lines);

  // Short: the first press shows everything, a hasty second one and a key that is held down do nothing.
  await open(8);
  await page.keyboard.press('Space');
  await soon('.terminal-view.done');
  await page.keyboard.press('Space');
  await expect(paper).toBeVisible();
  await page.waitForTimeout(700);
  await page.keyboard.down('Enter');
  await expect(paper).toHaveCount(0);
  expect(await page.evaluate(() => window.__ka3.closed)).toBe(true);
  // The same key, still held down, reaches the next paper, and must not close that one.
  await open(8);
  await expect(page.locator('.terminal-view.done')).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(700);
  await page.keyboard.down('Enter');
  await page.waitForTimeout(100);
  await expect(paper).toBeVisible();
  await page.keyboard.up('Enter');
  await page.keyboard.press('KeyE');
  await expect(paper).toHaveCount(0);

  // Long: it goes on further down first. The arrow keys scroll as well, and Tab still finds the button.
  await open(44);
  await page.keyboard.press('KeyE');
  await expect(page.locator('.terminal-view.done.below')).toBeVisible();
  const top = () => page.evaluate(() => document.querySelector('.terminal-view .screen')!.scrollTop);
  await page.keyboard.press('ArrowDown');
  await expect.poll(top).toBeGreaterThan(10);
  await page.waitForTimeout(700);
  let last = await top();
  for (let i = 0; i < 12 && (await page.locator('.terminal-view.below').count()); i++) {
    await page.keyboard.press('Space');
    await expect.poll(top).toBeGreaterThan(last);
    last = await top();
    await nextFrame();
  }
  await expect(page.locator('.terminal-view.below')).toHaveCount(0);
  await expect(paper).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: /Schließen/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(paper).toHaveCount(0);

  // The photo from the workshop comes up in the middle of a conversation, too.
  await page.evaluate(() => {
    const on = ['intro', 'door.opened', 'reunion', 'offer', 'title', 'rg.seen'];
    window.__ka3.debugK1('regie', { flags: Object.fromEntries(on.map((f) => [`k1.${f}`, true])), k1: { photo: { taken: true } }, arrival: 'saved' });
  });
  await waitReady(page);
  await play(page);
  await page.evaluate(() => void window.__ka3.scene.interact('desk', 'photo'));
  const photo = page.locator('#k1-photo');
  await soon('#k1-photo');
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  await expect(photo).toBeVisible();
  await page.waitForTimeout(700);
  await page.keyboard.press('Space');
  await expect(photo).toHaveCount(0);
  expect(errors).toEqual([]);
});
