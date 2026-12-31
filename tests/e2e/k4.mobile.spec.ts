import { expect, test, type Page } from '@playwright/test';
import { collectErrors, info } from './helpers';
import { afterPanel, checkPanel, flag, go, hit, play, use, waitReady } from './k1helpers';
import { k4, panelOf, seedK4, solveGirlande, solveKreuz, solveLeine, solveBremsweg, solveStandpunkt, solveStichprobe, solveVersteck, solveZollstock, solveZwei, startK4, type BoardId } from './k4helpers';
import { K4_STEPS } from '../unit/k4steps';
import { defaultSave } from '../../src/state/save';

/*
 * Touch-only checks of every Kapitel-4 board on phone viewports (portrait and landscape).
 * Each starts from a seeded story state (developer shortcut); everything after that is taps
 * and, on the sheet of shadows, a finger that really drags.
 */

const T = { touch: true, timeout: 240_000 } as const;

async function at(page: Page, step: string, room: string, ...more: string[]): Promise<void> {
  const d = defaultSave(4);
  for (const s of K4_STEPS.slice(0, K4_STEPS.findIndex((x) => x.name === step) + 1)) s.apply(d);
  for (const f of more) d.flags[f] = true;
  await seedK4(page, room, Object.keys(d.flags), d.k4 as unknown as Record<string, unknown>);
}
async function open(page: Page, prop: string, board: BoardId, verb?: string): Promise<void> {
  await use(page, prop, verb, { ...T, panel: true });
  await expect(page.locator(panelOf(board))).toBeVisible();
  await checkPanel(page);
}

/** Turns the phone. The page hears of it together with the next picture, and nobody can see or tap anything before that. */
async function turn(page: Page, size: { width: number; height: number }): Promise<void> {
  await page.setViewportSize(size);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

test.describe('Kapitel 4 on a phone, touch only', () => {
  test('from the chapter list to the first name tag, and the inspector', async ({ page }) => {
    test.setTimeout(600_000);
    const errors = collectErrors(page);
    await startK4(page, true);
    await play(page, T);
    expect(await flag(page, 'k4.intro')).toBe(true);
    await open(page, 'blende.0', 'versteck');
    await solveVersteck(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k4.hinten')).toBe(true);
    const said = await go(page, 'rueckgang', 'rueckgang', T);
    // The old photo is turned over with a tap.
    expect(said.filter((l) => l.startsWith('<k4-foto>'))).toHaveLength(1);
    expect((await info(page)).inventory).toEqual(['spiegel', 'foto', 'plan']);
    // And it can be taken out of the bag again at any time.
    await page.locator('#hud').getByRole('button', { name: /Inventar/ }).tap();
    await page.locator('#inventory').getByRole('option', { name: 'Das alte Foto' }).tap();
    await page.locator('#inventory').getByRole('button', { name: /Ansehen/ }).tap();
    const foto = page.locator('#k4-foto');
    await foto.getByRole('button', { name: /Umdrehen/ }).tap();
    await expect(foto.locator('.foto4.gedreht')).toBeVisible();
    await foto.getByRole('button', { name: /Einstecken/ }).tap();
    await expect(foto).toHaveCount(0);
    await page.locator('#inventory').getByRole('button', { name: /Schließen/ }).tap();
    await waitReady(page);
    expect(errors).toEqual([]);
  });

  test('the signs, the ruler, and the plan of the sector', async ({ page }) => {
    test.setTimeout(600_000);
    const errors = collectErrors(page);
    await at(page, 'the inspector', 'schilder', 'k4.schilder');
    await open(page, 'regal', 'stichprobe');
    await solveStichprobe(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k4.schild')).toBe(true);

    await at(page, 'the inspector', 'rueckgang', 'k4.tuer');
    await open(page, 'tisch', 'zollstock');
    await solveZollstock(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k4.griffe')).toBe(true);

    await at(page, 'half way', 'sektor', 'k4.sektor');
    await open(page, 'tafel', 'standpunkt');
    // The plan has two arrangements. Whoever turns the phone in the middle of it gets the other one, with everything still on it.
    const before = page.viewportSize()!;
    await turn(page, { width: before.height, height: before.width });
    await checkPanel(page);
    await hit(page, 't.2.5', true);
    await turn(page, before);
    await checkPanel(page);
    expect((await k4(page)).standpunkt.ort, 'the camera stands where it was put').toEqual({ x: 2, y: 5 });
    await solveStandpunkt(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k4.leiter')).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the boards, the wet floor, and the plan of the stage', async ({ page }) => {
    test.setTimeout(600_000);
    const errors = collectErrors(page);
    await at(page, 'half way', 'buehne', 'k4.buehne');
    await open(page, 'bretter', 'zwei');
    await solveZwei(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k4.wand')).toBe(true);

    await at(page, 'everybody is there', 'buehne');
    await open(page, 'lampe', 'bremsweg', 'use');
    await solveBremsweg(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k4.probe')).toBe(true);

    await open(page, 'turm', 'kreuz', 'use');
    await solveKreuz(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k4.kreuz')).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the washing line, and the garland', async ({ page }) => {
    test.setTimeout(600_000);
    const errors = collectErrors(page);
    await at(page, 'the picture', 'dunkelkammer', 'k4.dunkel');
    await open(page, 'leine', 'leine');
    await solveLeine(page, true);
    await afterPanel(page, T);
    expect(await flag(page, 'k4.ring')).toBe(true);

    await at(page, 'the inspector', 'foyer');
    await open(page, 'girlande', 'girlande');
    await solveGirlande(page, true);
    await expect(page.locator('.puzzle.k1')).toHaveCount(0, { timeout: 20_000 });
    expect((await k4(page)).girlande.solved).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the verdict, the farewell, and the back of the last card', async ({ page }) => {
    test.setTimeout(600_000);
    const errors = collectErrors(page);
    await at(page, 'the ring', 'rueckgang');
    await go(page, 'foyer', 'foyer', { ...T, choose: ['spieler3'], until: async () => (await page.locator('#ending').count()) > 0 });
    await expect(page.locator('#ending')).toContainText('KAPITEL 4 ABGESCHLOSSEN');
    await page.locator('#btn-wenden').tap();
    await expect(page.locator('.k4-karte.gewendet')).toContainText('KAPITEL 5');
    // The card and everything under it can be reached on the smallest screen.
    for (const id of ['#btn-wenden', '#btn-stay', '#btn-replay', '#btn-menu']) {
      const b = (await page.locator(id).boundingBox())!;
      expect(Math.min(b.width, b.height), id).toBeGreaterThanOrEqual(43.5);
      expect(b.x, id).toBeGreaterThanOrEqual(-1);
      expect(b.x + b.width, id).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
    }
    await page.locator('#btn-stay').tap();
    await waitReady(page);
    await use(page, 'actor:r3mi', undefined, T);
    expect(errors).toEqual([]);
  });
});
