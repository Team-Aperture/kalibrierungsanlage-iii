import { expect, test } from '@playwright/test';
import { boot, clickObject, clickWorld, collectErrors, continueGame, dismissDialogue, info, newGame, solvePuzzle, waitDialogue, waitIdle } from './helpers';
import { play, waitReady } from './k1helpers';

test('Kapitel 0 is completable with touch only', async ({ page }) => {
  test.setTimeout(360_000);
  const errors = collectErrors(page);
  await boot(page);
  await newGame(page);
  const touch = true;

  await test.step('tap to move', async () => {
    const a = (await info(page)).player!;
    await clickWorld(page, 70, 110, touch);
    await waitIdle(page);
    const b = (await info(page)).player!;
    expect(Math.hypot(b.x - 70, b.y - 110)).toBeLessThan(2.5);
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeGreaterThan(5);
  });

  await test.step('tap objects, tap to advance dialogue', async () => {
    await clickObject(page, 'shelf', { touch });
    await waitDialogue(page);
    await dismissDialogue(page, touch);
    expect((await info(page)).inventory).toEqual(['sicherung']);
  });

  await test.step('long press inspects', async () => {
    // Long-press the shelf the player is standing at (always on screen).
    const p = await page.evaluate(() => window.__ka3.debugHotspot('shelf'));
    // A long touch: dispatch touchstart, wait, touchend through CDP.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] });
    await page.waitForTimeout(650);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const t = await waitDialogue(page);
    expect(t).toMatch(/Metallregal|Kartons/);
    await dismissDialogue(page, touch);
  });

  await test.step('quick item strip (portrait) or object tap inserts the fuse', async () => {
    await clickObject(page, 'panel', { touch });
    await waitDialogue(page);
    await dismissDialogue(page, touch);
    await expect(page.locator('#puzzle')).toBeVisible({ timeout: 10_000 });
  });

  await test.step('solve the puzzle with taps', async () => {
    // Touch targets on the board are at least 44 CSS px.
    const box = await page.locator('.tile-btn').first().boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    await solvePuzzle(page, touch);
    await expect(page.locator('#puzzle')).toBeHidden({ timeout: 10_000 });
    await waitDialogue(page, 30_000);
    await dismissDialogue(page, touch);
    expect((await info(page)).doors.schleuse01).toBe('OPEN');
  });

  await test.step('through the door to the walkway', async () => {
    await clickObject(page, 'door', { touch });
    await page.waitForFunction(() => window.__ka3.scene?.room.id === 'schleuse', null, { timeout: 20_000 });
    await waitDialogue(page);
    await dismissDialogue(page, touch);
  });

  await test.step('crank via the inventory panel', async () => {
    await clickObject(page, 'locker', { touch });
    await waitDialogue(page);
    await dismissDialogue(page, touch);
    await clickObject(page, 'locker', { touch });
    await waitDialogue(page);
    await dismissDialogue(page, touch);
    expect((await info(page)).inventory).toEqual(['kurbel']);
    // Select the crank in the inventory, then tap the crank box as target.
    await page.locator('#hud .btn', { hasText: 'Inventar' }).tap();
    await expect(page.locator('#inventory')).toBeVisible();
    await page.getByRole('button', { name: /Benutzen mit/ }).tap();
    const focus = (await info(page)).focus;
    if (!(await page.evaluate(() => window.__ka3.ui.dialogue.open))) {
      // Not in reach of anything: the game asks for a target.
      expect(focus === null || focus === 'locker').toBe(true);
      await clickObject(page, 'gateBox', { touch });
    }
    await waitDialogue(page);
    await dismissDialogue(page, touch);
    await page.waitForFunction(() => window.__ka3.debugInfo().doors.schott02 === 'OPEN', null, { timeout: 20_000 });
    await waitDialogue(page);
    await dismissDialogue(page, touch);
  });

  await test.step('signal and chapter end', async () => {
    await clickWorld(page, 250, 26, touch);
    await page.waitForFunction(() => window.__ka3.state.flag('signal.started'), null, { timeout: 25_000 });
    await waitDialogue(page, 30_000);
    await dismissDialogue(page, touch);
    await waitDialogue(page, 15_000);
    await dismissDialogue(page, touch);
    await expect(page.locator('#ending')).toContainText('KAPITEL 0 ABGESCHLOSSEN', { timeout: 20_000 });
    await expect(page.locator('#btn-menu')).toBeVisible({ timeout: 10_000 });
    await page.locator('#btn-menu').tap();
    await expect(page.locator('#main-menu')).toBeVisible();
    await expect(page.locator('#btn-continue')).toBeVisible();
  });

  expect(errors, errors.join('\n')).toEqual([]);
});

/*
 * Straight from the end of the prologue into Kapitel 1, the way a new game is played. The
 * signal leaves the hall in the dark, and the next chapter starts in the very same place.
 */
test('Kapitel 0 into Kapitel 1: the lights are back on and Schleuse 0-2 really opens', async ({ page }) => {
  test.setTimeout(150_000);
  const errors = collectErrors(page);
  await boot(page);
  await page.evaluate(() => {
    const g = window.__ka3;
    g.debugWarp('schleuse');
    for (const f of ['schleuse.seen', 'locker.open', 'crank.taken', 'crank.used']) g.state.setFlag(f);
    g.state.setDoor('schott02', 'OPEN');
  });
  await waitReady(page);

  await test.step('the signal ends the prologue in the dark', async () => {
    // Too far for one tap on a phone: the point is off the screen from here.
    await page.evaluate(() => {
      window.__ka3.scene.refreshProps();
      void window.__ka3.scene.walkTo(250, 26);
    });
    await page.waitForFunction(() => window.__ka3.state.flag('signal.started'), null, { timeout: 25_000 });
    await waitDialogue(page, 30_000);
    await dismissDialogue(page, true);
    await waitDialogue(page, 15_000);
    await dismissDialogue(page, true);
    await page.locator('#btn-next').tap({ timeout: 20_000 });
  });

  await test.step('the door opens and says so', async () => {
    await play(page, { touch: true, until: async () => (await info(page)).doors.schleuse02 === 'OPEN' });
    await play(page, { touch: true });
    expect(await page.evaluate(() => window.__ka3.scene.lightId)).toBe('hall');
    await expect(page.locator('.hud-goal')).toContainText('Die Schleuse 0-2 ist offen');
  });

  await test.step('and you can walk through it', async () => {
    await clickObject(page, 'door2', { touch: true });
    await page.waitForFunction(() => window.__ka3.scene?.room.id === 'vorraum', null, { timeout: 20_000 });
  });

  expect(errors, errors.join('\n')).toEqual([]);
});

test('Kapitel 1: leaving for the menu while Schleuse 0-2 is opening does not lock it', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);
  await page.evaluate(() => window.__ka3.debugK1('schleuse', { arrival: 'k1start' }));
  await waitReady(page);
  await play(page, { touch: true, until: async () => (await info(page)).doors.schleuse02 === 'UNLOCKED' });
  await expect(page.locator('.hud-goal')).not.toContainText('ist offen');
  await page.evaluate(() => window.__ka3.showMainMenu());
  await continueGame(page);
  await play(page, { touch: true, until: async () => (await info(page)).doors.schleuse02 === 'OPEN' });
  await play(page, { touch: true });
  await expect(page.locator('.hud-goal')).toContainText('Die Schleuse 0-2 ist offen');
  await clickObject(page, 'door2', { touch: true });
  await page.waitForFunction(() => window.__ka3.scene?.room.id === 'vorraum', null, { timeout: 20_000 });
  expect(errors, errors.join('\n')).toEqual([]);
});
