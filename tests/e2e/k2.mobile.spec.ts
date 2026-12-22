import { expect, test, type Page } from '@playwright/test';
import { collectErrors, info } from './helpers';
import { act, afterPanel, checkPanel, flag, hit, lineIs, play, use, waitReady } from './k1helpers';
import { k2, seedK2, solveChandelier, solveCourse, solveLockers, solvePins, solvePlatform, solvePrints, solveScrews } from './k2helpers';

/*
 * Touch-only checks of every Kapitel-2 board on phone viewports (portrait and landscape).
 * Each starts from a seeded story state (developer shortcut); everything after that is taps.
 */

const LEVER = ['k2.intro', 'k2.h1wach', 'k2.hatzzwach', 'k2.hebel', 'k2.lever'];
const AWAKE = { platte: { solved: true, round: 2 }, hebel: 'ja' };
const GOODS = { gleich: { solved: true, round: 2 }, fach: { solved: true, round: 1 } };
const SEEN = [...LEVER, 'k2.vl', 'k2.siegel', 'k2.fb', 'k2.linsen', 'k2.lh'];
const T = { touch: true } as const;

async function open(page: Page, prop: string, board: string): Promise<void> {
  await use(page, prop, undefined, { ...T, panel: true });
  await expect(page.locator(`#k1-${board}`)).toBeVisible();
  await checkPanel(page);
}

test.describe('Kapitel 2 on a phone, touch only', () => {
  test('the rest plate: both keys wake up', async ({ page }) => {
    test.setTimeout(300_000);
    const errors = collectErrors(page);
    await seedK2(page, 'werkstatt', ['k2.intro'], {});
    await open(page, 'plate', 'schrauben');
    await solveScrews(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k2.h1wach')).toBe(true);
    await open(page, 'plate', 'schrauben');
    await solveScrews(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k2.hatzzwach')).toBe(true);
    expect((await k2(page)).platte.solved).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the track and the lockers', async ({ page }) => {
    test.setTimeout(300_000);
    const errors = collectErrors(page);
    await seedK2(page, 'vorablauf', [...LEVER, 'k2.vl'], AWAKE);
    await open(page, 'desk', 'gleichschritt');
    await solveCourse(page, true);
    await afterPanel(page, T);
    expect((await info(page)).inventory).toEqual(['siegel']);

    await seedK2(page, 'fundbuero', [...LEVER, 'k2.vl', 'k2.siegel', 'k2.fb'], { ...AWAKE, gleich: GOODS.gleich });
    await open(page, 'lockers', 'faecher');
    await solveLockers(page, true);
    await afterPanel(page, T);
    expect((await info(page)).inventory).toEqual(['siegel', 'linsen']);
    expect(errors).toEqual([]);
  });

  test('the chandelier and the round door', async ({ page }) => {
    test.setTimeout(300_000);
    const errors = collectErrors(page);
    await seedK2(page, 'lichthof', SEEN, { ...AWAKE, ...GOODS });
    await open(page, 'chandelier', 'leuchter');
    await solveChandelier(page, true);
    await afterPanel(page, T);
    await use(page, 'leaf', undefined, { ...T, panel: true });
    if (!(await page.locator('#k1-stifte').count())) await use(page, 'leaf', undefined, { ...T, panel: true });
    await expect(page.locator('#k1-stifte')).toBeVisible();
    await checkPanel(page);
    // The pencil: a note is not a pin.
    await act(page, 'pencil', true);
    await hit(page, 'c.0', true);
    await act(page, 'n2', true);
    expect((await k2(page)).schloss.pins[0]).toBe(0);
    expect((await k2(page)).schloss.notes[0]).toBeGreaterThan(0);
    await act(page, 'pencil', true);
    await solvePins(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k2.tuer')).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the tall hats stick out of the text box, and nothing else moves because of it', async ({ page }) => {
    test.setTimeout(240_000);
    const errors = collectErrors(page);
    await seedK2(page, 'fundbuero', [...LEVER, 'k2.vl', 'k2.siegel', 'k2.fb', 'k2.linsen'], { ...AWAKE, ...GOODS });
    const dock = () => page.evaluate(() => {
      const r = (s: string) => document.querySelector(s)?.getBoundingClientRect();
      const [box, hat, face] = [r('.dialogue'), r('.dialogue .portrait canvas.hut'), r('.dialogue .portrait')];
      return { box: box && { top: box.top, bottom: box.bottom, left: box.left, right: box.right }, hat: hat && { top: hat.top, left: hat.left }, face: face && { top: face.top, bottom: face.bottom } };
    });
    await use(page, 'shelf', undefined, { ...T, until: lineIs(page, 'Und? Steht er mir?') });
    const before = await dock();
    await play(page, { ...T, until: lineIs(page, 'WIE HOCH BIN ICH') });
    const after = await dock();
    const vp = page.viewportSize()!;
    // The hat starts above the picture and well above the box; the box stays where it was.
    expect(after.hat!.top).toBeLessThan(after.box!.top - 30);
    expect(after.hat!.top).toBeGreaterThan(-5);
    expect(after.face!.top).toBeGreaterThanOrEqual(after.box!.top);
    expect(after.box!.bottom).toBeLessThanOrEqual(vp.height + 0.5);
    expect(Math.abs(after.box!.left - before.box!.left)).toBeLessThan(1);
    expect(Math.abs(after.box!.right - before.box!.right)).toBeLessThan(1);
    await play(page, { ...T, timeout: 120_000 });
    expect(await flag(page, 'k2.hut')).toBe(true);
    await use(page, 'actor:h1', 'hut', T);
    expect(await flag(page, 'hut.ab')).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the platform and the plaster prints', async ({ page }) => {
    test.setTimeout(420_000);
    const errors = collectErrors(page);
    await seedK2(page, 'werkstatt', LEVER, AWAKE);
    await open(page, 'bench', 'abdruck');
    await solvePrints(page, true);
    await afterPanel(page, T);
    expect((await info(page)).inventory).toEqual(['rohling']);

    await seedK2(page, 'lichthof', [...SEEN, 'k2.leuchter', 'k2.linsen.drin', 'k2.tuer', 'k2.remi', 'k2.alle'], { ...AWAKE, ...GOODS, leuchter: { solved: true, round: 1 }, schloss: { solved: true, round: 2 } });
    await open(page, 'stage', 'buehne');
    await solvePlatform(page, true);
    await afterPanel(page, { ...T, until: async () => (await info(page)).room === 'dach', timeout: 180_000 });
    await waitReady(page);
    await page.waitForTimeout(500);
    await play(page, { ...T, timeout: 180_000 });
    expect(await flag(page, 'k2.da')).toBe(true);
    expect(errors).toEqual([]);
  });
});
