// Shared by the helper scripts: the browser they use, and the way from the title screen into Kapitel 0.
import { chromium } from '@playwright/test';

/** PW_CHROMIUM_PATH points to a browser that is already installed (see README, "Tests"). */
export const launch = (...extra) =>
  chromium.launch({
    executablePath: process.env.PW_CHROMIUM_PATH || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...extra],
  });

/** Starts Kapitel 0, skips the opening film and clicks through the first lines until the player can move. */
export async function newGame(page) {
  await page.click('#btn-new');
  await page.click('.film-skip');
  await page.waitForFunction(() => window.__ka3.state.flag('intro.done') && window.__ka3.ui.dialogue.open, null, { timeout: 120000 });
  while (await page.evaluate(() => window.__ka3.ui.dialogue.open)) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
  }
  await page.waitForFunction(() => !window.__ka3.scene?.inputLocked, null, { timeout: 20000 });
}
