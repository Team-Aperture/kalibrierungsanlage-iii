import { expect, test } from '@playwright/test';
import { boot, collectErrors } from './helpers';

/* The opening film: every caption fits, it moves on by tap or key, and it can be skipped. */

test('opening film: every beat fits the screen and leads into the game', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);
  const touch = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  await page.click('#btn-new');
  await expect(page.locator('.film')).toBeVisible();
  const seen: string[] = [];
  for (let i = 0; i < 60; i++) {
    if (!(await page.locator('.film').count())) break;
    const cap = page.locator('.film-cap p');
    if (await cap.count()) {
      const text = (await cap.textContent()) ?? '';
      if (text && seen[seen.length - 1] !== text) {
        seen.push(text);
        const box = await cap.boundingBox();
        const vp = page.viewportSize()!;
        if (box) {
          expect(box.x, text).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width, text).toBeLessThanOrEqual(vp.width + 1);
          expect(box.y + box.height, text).toBeLessThanOrEqual(vp.height + 1);
        }
      }
    }
    if (touch) await page.locator('.film-stage').tap();
    else await page.keyboard.press('Enter');
    await page.waitForTimeout(140);
    // Between two shots the picture dissolves for a moment.
    if (i % 3 === 2) await page.waitForTimeout(560);
  }
  await expect(page.locator('.film')).toHaveCount(0);
  const all = seen.join(' ');
  for (const part of ['Zweimal warst du schon', 'das Radio an', 'HINWEIS', 'niemand', 'Grüßen Sie den Fisch', 'RIESENWELS', 'The door is not locked', 'die Leiter ist kalt', 'vermutlich die Sicherung']) expect(all).toContain(part);
  await page.waitForFunction(() => window.__ka3.mode === 'play' && window.__ka3.state.room === 'wartungszelle', null, { timeout: 20_000 });
  expect(errors).toEqual([]);
});

test('opening film: can be skipped, and watched again from the chapter list', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);
  await page.click('#btn-new');
  await page.click('.film-skip');
  await expect(page.locator('.film')).toHaveCount(0);
  await page.waitForFunction(() => window.__ka3.mode === 'play', null, { timeout: 20_000 });
  await page.evaluate(() => {
    const s = window.__ka3.state;
    s.data.chapterComplete = true;
    window.__ka3.persistNow();
    window.__ka3.showMainMenu();
  });
  await page.click('#btn-chapters');
  await page.click('#btn-film');
  await expect(page.locator('.film-cap p')).toContainText('Zweimal');
  await page.keyboard.press('Escape');
  await expect(page.locator('.film')).toHaveCount(0);
  await expect(page.locator('#chapters')).toBeVisible();
  expect(errors).toEqual([]);
});
