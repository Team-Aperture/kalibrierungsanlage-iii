import { expect, test, type Page } from '@playwright/test';
import { collectErrors, finger, info } from './helpers';
import { afterPanel, checkPanel, flag, play, use } from './k1helpers';
import { k3, seedK3, solveDunkel, solveGruft, solveKontrast, solveMikro, solvePasswort, solveSpring, solveVerben, solveZuzweit, type BoardId } from './k3helpers';

/*
 * Touch-only checks of every Kapitel-3 board on phone viewports (portrait and landscape).
 * Each starts from a seeded story state (developer shortcut); everything after that is taps.
 */

const T = { touch: true, timeout: 180_000 } as const;
const DONE = { solved: true };
const IN = ['k3.intro', 'k3.geklopft', 'k3.tuer', 'k3.da'];
const TWO = [...IN, 'k3.tasche', 'k3.m1', 'k3.gruft', 'k3.m2', 'k3.zwei'];
const FOUR = [...TWO, 'k3.halle', 'k3.m3', 'k3.kulisse', 'k3.m4', 'k3.vier'];
const FIVE = [...FOUR, 'k3.mikro', 'k3.m5'];
const two = { kontrast: DONE, gruft: DONE };
const four = { ...two, spring: DONE, verben: DONE };
const five = { ...four, mikro: DONE };

async function open(page: Page, prop: string, board: BoardId): Promise<void> {
  await use(page, prop, undefined, { ...T, panel: true });
  await expect(page.locator(`#k1-${board}`)).toBeVisible();
  await checkPanel(page);
}

test.describe('Kapitel 3 on a phone, touch only', () => {
  test('the handheld and the crypt', async ({ page }) => {
    test.setTimeout(420_000);
    const errors = collectErrors(page);
    await seedK3(page, 'tasche', [...IN, 'k3.tasche'], {});
    await open(page, 'spiel', 'kontrast');
    await solveKontrast(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k3.m1')).toBe(true);
    expect((await info(page)).inventory).toEqual(['marken']);

    await seedK3(page, 'gruft', [...IN, 'k3.gruft'], {});
    await open(page, 'spiel', 'gruft');
    await solveGruft(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k3.m2')).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the painted eggs: a finger on one takes it, and so does a close look at the hiding place', async ({ page }) => {
    test.setTimeout(240_000);
    const errors = collectErrors(page);
    const flags = [...FOUR, 'k3.mikro'];
    for (const [room, egg, id] of [
      ['fluegelc', 'flur', 'ei'],
      ['spielhalle', 'spielhalle', 'greifer'],
      ['mikro', 'mikro', 'schuh'],
    ] as const) {
      await seedK3(page, room, flags, four);
      // Whoever has come along stands somewhere else for the moment.
      const at = await page.evaluate((i) => {
        const s = window.__ka3.scene;
        const def = s.propEntries.get(i).prop;
        const [p] = def.interact.points;
        s.player.teleport(p.x, p.y);
        for (const { actor } of s.actors.values()) actor.teleport(p.x > 120 ? 30 : 230, 70, 'sw');
        // Eggs lie low; everything else is touched right in the middle.
        const b = def.box;
        return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z: (b.z0 + b.z1) / 2 };
      }, id);
      const q = await finger(page, at);
      expect(q.id, room).toBe(id);
      await page.touchscreen.tap(q.x, q.y);
      await play(page, { touch: true, until: async () => (await k3(page)).eier.length > 0 });
      expect((await k3(page)).eier, room).toEqual([egg]);
    }
    expect(errors).toEqual([]);
  });

  test('the arcade and the stage', async ({ page }) => {
    test.setTimeout(420_000);
    const errors = collectErrors(page);
    await seedK3(page, 'spielhalle', [...TWO, 'k3.halle'], two);
    await open(page, 'spiel', 'spring');
    await solveSpring(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k3.m3')).toBe(true);

    await seedK3(page, 'kulisse', [...TWO, 'k3.kulisse'], two);
    await open(page, 'spiel', 'verben');
    await solveVerben(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k3.m4')).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the micro games and the dark cabinet', async ({ page }) => {
    test.setTimeout(420_000);
    const errors = collectErrors(page);
    await seedK3(page, 'mikro', [...FOUR, 'k3.mikro'], four);
    await open(page, 'spiel', 'mikro');
    await solveMikro(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k3.m5')).toBe(true);

    await seedK3(page, 'spielhalle', [...TWO, 'k3.halle', 'k3.dunkel.gefragt', 'k3.dunkel.auf'], two);
    await open(page, 'dunkel', 'dunkel');
    await solveDunkel(page, true);
    await afterPanel(page, T);
    expect((await k3(page)).dunkel.solved).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the password and the cabinet for two', async ({ page }) => {
    test.setTimeout(600_000);
    const errors = collectErrors(page);
    await seedK3(page, 'archiv', [...FIVE, 'k3.tuch'], five);
    await open(page, 'zuzweit', 'passwort');
    await solvePasswort(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k3.platz')).toBe(true);
    await open(page, 'zuzweit', 'zuzweit');
    await solveZuzweit(page, true);
    await expect(page.locator('.puzzle.k1')).toHaveCount(0);
    await afterPanel(page, { ...T, choose: ['drache'], panel: true });
    expect(await flag(page, 'k3.mitte')).toBe(true);
    await solveZuzweit(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k3.danach')).toBe(true);
    await use(page, 'fernseher', undefined, { ...T, choose: ['mehr'], until: async () => (await page.locator('#ending').count()) > 0 });
    await expect(page.locator('#ending')).toContainText('KAPITEL 3 ABGESCHLOSSEN');
    expect(errors).toEqual([]);
  });
});
