import { expect, test, type Page } from '@playwright/test';
import { fairArrangements } from '../../src/game/puzzles/versuch';
import { defaultSave } from '../../src/state/save';
import { atK2, K2_STEPS } from '../unit/k2steps';
import { atK3, K3_STEPS } from '../unit/k3steps';
import { boot, collectErrors, info } from './helpers';
import { flag, play, use, waitReady } from './k1helpers';
import { arrive, LONG } from './k3route';

/**
 * From the end of one chapter straight into the next, without a reload in between. Whatever the last
 * scene leaves behind (its light, its camera, somebody on the way, locked controls) must not come along.
 */
const PRESS = { timeout: 30_000 };
const ended = (page: Page) => async (): Promise<boolean> => (await page.locator('#ending').count()) > 0;

/** You can move, and the room has the light that belongs to it. */
async function free(page: Page): Promise<void> {
  const s = await page.evaluate(() => {
    const a = window.__ka3;
    return { cinematic: document.body.classList.contains('cinematic'), locked: a.scene.inputLocked as boolean, forced: a.scene.overrideLight as string | null, known: a.scene.lightId in a.scene.room.lighting };
  });
  expect(s).toEqual({ cinematic: false, locked: false, forced: null, known: true });
}

test('one chapter after the other in a single sitting: 1 into 2, 2 into 3, 3 into 4, and 3 from the start again', async ({ page }) => {
  test.setTimeout(900_000);
  const errors = collectErrors(page);
  await boot(page);

  await test.step('the shift ends, and Kapitel 2 begins', async () => {
    await page.evaluate((slots) => {
      const on = ['intro', 'door.opened', 'reunion', 'offer', 'title', 'rg.seen', 'sample', 'rehearsal'];
      window.__ka3.debugK1('regie', {
        flags: Object.fromEntries(on.map((f) => [`k1.${f}`, true])),
        k1: { reply: 'hiii', order: ['west', 'ost'], doppel: { solved: true }, sperr: { docked: true }, reihe: { solved: true }, bench: { slots, fair: true, rehearsals: 1, plate: 'Nach dir' }, hint: { target: 2, sent: true }, live: { target: 1, done: true } },
      });
    }, fairArrangements()[0]);
    await waitReady(page);
    await use(page, 'desk', undefined, { until: ended(page), ...LONG });
    await expect(page.locator('#ending')).toContainText('KAPITEL 1 ABGESCHLOSSEN');
    await page.click('#btn-next', PRESS);
    await play(page, LONG);
    expect((await info(page)).room).toBe('werkstatt');
    expect(await flag(page, 'k2.intro')).toBe(true);
    await free(page);
    // The first thing one does there works.
    await use(page, 'plate', undefined, { panel: true });
    await expect(page.locator('.puzzle.k1')).toBeVisible();
    await page.keyboard.press('Escape');
  });

  await test.step('the sun comes up, and Kapitel 3 begins', async () => {
    const d = atK2(K2_STEPS.findIndex((s) => s.name === 'the tin')).data;
    await page.evaluate(([f, k]) => window.__ka3.debugK2('dach', { flags: f, k2: k, arrival: 'saved' }), [d.flags, d.k2] as const);
    await waitReady(page);
    await use(page, 'bench', undefined, { until: ended(page), ...LONG });
    await expect(page.locator('#ending')).toContainText('KAPITEL 2 ABGESCHLOSSEN');
    await page.click('#btn-next', PRESS);
    await arrive(page, [], 'drei');
    await free(page);
  });

  await test.step('the television goes off, and Kapitel 4 begins', async () => {
    const d = atK3(K3_STEPS.findIndex((s) => s.name === 'evening')).data;
    await page.evaluate(([f, k]) => window.__ka3.debugK3('archiv', { flags: f, k3: k, arrival: 'saved' }), [d.flags, d.k3] as const);
    await waitReady(page);
    await use(page, 'fernseher', undefined, { choose: ['mehr'], until: ended(page), ...LONG });
    await expect(page.locator('#ending')).toContainText('KAPITEL 3 ABGESCHLOSSEN');
    await page.click('#btn-next', PRESS);
    // Until the opening scene has been told to its end: while the first room of a chapter is still being drawn
    // behind its loading note nothing is said and nobody is busy, which is not the same as being done.
    await play(page, { ...LONG, until: () => flag(page, 'k4.intro') });
    // … and until the scene has let go of the camera.
    await play(page, LONG);
    expect((await info(page)).room).toBe('foyer');
    expect(await flag(page, 'k4.intro')).toBe(true);
    await free(page);
    // The first thing one does there works, and there is no way past it.
    await use(page, 'blende.3', undefined, { panel: true });
    await expect(page.locator('#k1-versteck')).toBeVisible();
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => window.__ka3.scene.room.exits.filter((e: { active?: (s: unknown) => boolean }) => !e.active || e.active(window.__ka3.state)).length)).toBe(0);
  });

  await test.step('Kapitel 3 from the start: nothing of the last time is left', async () => {
    // The jumps above left no trace of the first two chapters; whoever gets this far has finished them.
    await page.evaluate((done) => Object.assign(window.__ka3.state.file.slots, done), { 0: { ...defaultSave(0), chapterComplete: true }, 1: { ...defaultSave(1), chapterComplete: true } });
    await page.evaluate(() => window.__ka3.showMainMenu());
    await page.click('#btn-chapters', PRESS);
    await page.click('#btn-chapter-3-replay', PRESS);
    await page.getByRole('alertdialog').getByRole('button', { name: /^Von vorn/ }).click(PRESS);
    await arrive(page, [], 'muster');
    await free(page);
    expect(await page.evaluate(() => Object.keys(window.__ka3.state.data.flags).filter((f) => f.startsWith('k3.m')))).toEqual([]);
  });
  expect(errors, errors.join('\n')).toEqual([]);
});
