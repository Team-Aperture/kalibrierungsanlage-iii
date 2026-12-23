import { expect, test } from '@playwright/test';
import { boot, clickObject, clickWorld, collectErrors, continueGame, info, newGame, waitIdle } from './helpers';
import { checkPanel, play, use, waitReady } from './k1helpers';
import { k0, playK0, seedK0 } from './k0helpers';

const said = (lines: string[]): string => lines.join(' ').replace(/\s+/g, ' ');
const touch = true;

test('Kapitel 0 is completable with touch only', async ({ page }) => {
  test.setTimeout(480_000);
  const errors = collectErrors(page);
  await boot(page);
  await newGame(page);

  await test.step('tap to move', async () => {
    const a = (await info(page)).player!;
    await clickWorld(page, 70, 110, touch);
    await waitIdle(page);
    const b = (await info(page)).player!;
    expect(Math.hypot(b.x - 70, b.y - 110)).toBeLessThan(2.5);
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeGreaterThan(5);
  });

  await test.step('long press inspects', async () => {
    // Long-press the shelf from close by (always on screen), but not so close that the first tap means it.
    await clickWorld(page, 46, 84, touch);
    await waitIdle(page);
    await page.waitForTimeout(600);
    const p = (await page.evaluate(() => window.__ka3.debugClickPoint('shelf')))!;
    // A long touch: dispatch touchstart, wait, touchend through CDP.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] });
    await page.waitForTimeout(650);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    // Looking is allowed before one has reported at the screen.
    const lines = said(await play(page, { touch }));
    expect(lines).toMatch(/Dosen/);
    expect(lines).not.toContain('BITTE ZUERST');
  });

  await test.step('all six stamps with taps', async () => {
    const lines = said(await playK0(page, { touch, entry: 1 }));
    expect(lines).toContain('WILLKOMMEN ZURÜCK');
    expect((await k0(page)).eintrag).toBe(1);
  });

  await test.step('chapter end', async () => {
    await expect(page.locator('#ending')).toContainText('KAPITEL 0 ABGESCHLOSSEN');
    await expect(page.locator('#btn-menu')).toBeVisible({ timeout: 10_000 });
    await page.waitForTimeout(1500);
    await page.locator('#btn-menu').tap();
    await expect(page.locator('#main-menu')).toBeVisible();
    await expect(page.locator('#btn-continue')).toBeVisible();
  });

  expect(errors, errors.join('\n')).toEqual([]);
});

test('Kapitel 0: every board fits a phone', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = collectErrors(page);
  const done = { solved: true };
  const START = ['intro.done', 'k0.laufzettel', 'k0.regal'];
  const POWER = [...START, 'fuse.taken', 'fuse.inserted', 'schleuse.seen', 'k0.linse', 'k0.raum', 'k0.wand', 'k0.kiste'];
  const CASES: Array<[board: string, room: string, prop: string, flags: string[], k: Record<string, unknown>]> = [
    ['regal', 'wartungszelle', 'shelf', START, { regal: { round: 1 } }],
    ['kaffee', 'wartungszelle', 'panel', [...START, 'fuse.taken', 'fuse.inserted'], { regal: done, kaffee: { round: 1 } }],
    ['knick', 'pausenraum', 'wand', POWER, { regal: done, kaffee: done, knick: { round: 1 } }],
    ['kiste', 'pausenraum', 'kiste', POWER, { regal: done, kaffee: done, knick: done, kiste: { round: 1 } }],
    ['welle', 'schleuse', 'gateBox', [...POWER, 'locker.open', 'crank.taken', 'crank.in'], { regal: done, kaffee: done, knick: done, kiste: done, welle: { round: 1 } }],
  ];
  for (const [board, room, prop, flags, k] of CASES)
    await test.step(board, async () => {
      await seedK0(page, room, flags, k, room === 'schleuse' ? 'fromZelle' : 'start');
      await play(page, { touch });
      await use(page, prop, undefined, { touch, panel: true });
      await expect(page.locator(`#k1-${board}`)).toBeVisible();
      expect((await k0(page))[board as 'regal'].round).toBe(1);
      // Every move of the box is in sight without scrolling, above all the one that ends the turn.
      if (board === 'kiste') for (const b of await page.locator('.board-actions .btn').all()) await expect(b).toBeInViewport({ ratio: 1 });
      await checkPanel(page);
      await page.getByRole('button', { name: /Schließen/ }).tap();
      await expect(page.locator('.puzzle.k1')).toHaveCount(0);
    });
  expect(errors, errors.join('\n')).toEqual([]);
});

/*
 * Straight from the end of the prologue into Kapitel 1, the way a new game is played. The
 * signal leaves the hall in the dark, and the next chapter starts in the very same place.
 */
test('Kapitel 0 into Kapitel 1: the lights are back on and Schleuse 0-2 really opens', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = collectErrors(page);
  const done = { solved: true };
  await seedK0(
    page,
    'schleuse',
    ['intro.done', 'k0.laufzettel', 'k0.regal', 'fuse.taken', 'fuse.inserted', 'schleuse.seen', 'k0.linse', 'k0.raum', 'k0.wand', 'k0.kiste', 'k0.spind', 'locker.open', 'crank.taken', 'crank.in', 'crank.used', 'k0.akte'],
    { regal: done, kaffee: done, knick: done, kiste: done, welle: done },
    'fromZelle',
  );

  await test.step('the signal ends the prologue in the dark', async () => {
    const ended = () => page.evaluate(() => !!document.querySelector('#ending'));
    await use(page, 'desk', undefined, { touch, until: ended, timeout: 120_000 });
    await page.waitForTimeout(1500);
    await page.locator('#btn-next').tap({ timeout: 20_000 });
  });

  await test.step('the door opens and says so', async () => {
    await play(page, { touch, until: async () => (await info(page)).doors.schleuse02 === 'OPEN' });
    await play(page, { touch });
    expect(await page.evaluate(() => window.__ka3.scene.lightId)).toBe('hall');
    await expect(page.locator('.hud-goal')).toContainText('Die Schleuse 0-2 ist offen');
  });

  await test.step('and you can walk through it', async () => {
    await clickObject(page, 'door2', { touch });
    await page.waitForFunction(() => window.__ka3.scene?.room.id === 'vorraum', null, { timeout: 20_000 });
  });

  expect(errors, errors.join('\n')).toEqual([]);
});

test('Kapitel 1: leaving for the menu while Schleuse 0-2 is opening does not lock it', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);
  await page.evaluate(() => window.__ka3.debugK1('schleuse', { arrival: 'k1start' }));
  await waitReady(page);
  await play(page, { touch, until: async () => (await info(page)).doors.schleuse02 === 'UNLOCKED' });
  await expect(page.locator('.hud-goal')).not.toContainText('ist offen');
  await page.evaluate(() => window.__ka3.showMainMenu());
  await continueGame(page);
  await play(page, { touch, until: async () => (await info(page)).doors.schleuse02 === 'OPEN' });
  await play(page, { touch });
  await expect(page.locator('.hud-goal')).toContainText('Die Schleuse 0-2 ist offen');
  await clickObject(page, 'door2', { touch });
  await page.waitForFunction(() => window.__ka3.scene?.room.id === 'vorraum', null, { timeout: 20_000 });
  expect(errors, errors.join('\n')).toEqual([]);
});
