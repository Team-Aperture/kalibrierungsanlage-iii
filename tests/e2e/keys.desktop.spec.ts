import { expect, test } from '@playwright/test';
import { collectErrors } from './helpers';
import { act, use } from './k1helpers';
import { k2, seedK2 } from './k2helpers';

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
