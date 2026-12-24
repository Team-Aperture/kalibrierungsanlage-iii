import { expect, test, type Page } from '@playwright/test';
import { clickWorld, collectErrors, info } from './helpers';
import { act, afterPanel, flag, hit, lineIs, play, reloadAndContinue, use, waitReady } from './k1helpers';
import { PLATES, replay, solve as solveJumps } from '../../src/game/puzzles/k2/schrauben';
import { k2, rideTo, seedK2, solveChandelier, solveCourse, solveLockers, solvePins, solvePlatform, solvePrints, solveScrews, startK2 } from './k2helpers';

/** Everything the game says in one run, for the checks at the end. */
type Said = string[];

/** The rest plate: two clamps, H1; the third clamp, HATZZ; then the lever. */
async function workshop(page: Page, said: Said, lever: 'ja' | 'nein'): Promise<void> {
  said.push(...(await play(page, { timeout: 180_000 })));
  expect((await info(page)).room).toBe('werkstatt');
  expect(await flag(page, 'k2.intro')).toBe(true);
  said.push(...(await use(page, 'plate', undefined, { panel: true })));
  await solveScrews(page);
  said.push(...(await afterPanel(page)));
  expect(await flag(page, 'k2.h1wach')).toBe(true);
  expect((await k2(page)).platte.solved).toBe(false);
  said.push(...(await use(page, 'plate', undefined, { panel: true })));
  await solveScrews(page);
  said.push(...(await afterPanel(page)));
  expect((await k2(page)).platte.solved).toBe(true);
  expect(await flag(page, 'k2.hatzzwach')).toBe(true);
  said.push(...(await use(page, 'lever', undefined, { choose: [lever], timeout: 180_000 })));
  expect(await flag(page, 'k2.lever')).toBe(true);
  expect((await k2(page)).hebel).toBe(lever);
}

/** The track: one wrong step taken back, then all courses in step. */
async function track(page: Page, said: Said): Promise<void> {
  said.push(...(await use(page, 'desk', undefined, { panel: true })));
  await expect(page.locator('#k1-gleichschritt')).toBeVisible();
  await solveCourse(page);
  said.push(...(await afterPanel(page)));
  expect((await info(page)).inventory).toContain('siegel');
}

/** The lost-property office: a wrong locker first, then the right ones. */
async function lockers(page: Page, said: Said): Promise<void> {
  said.push(...(await use(page, 'lockers', undefined, { panel: true })));
  await expect(page.locator('#k1-faecher')).toBeVisible();
  await hit(page, 'l.1');
  await act(page, 'open');
  await expect(page.locator('.puzzle.k1 .readout')).not.toBeEmpty();
  await solveLockers(page);
  expect((await k2(page)).fach.tries).toBeGreaterThan(1);
  said.push(...(await afterPanel(page)));
  expect((await info(page)).inventory).toContain('linsen');
}

/** Chandelier, round door, R-3MI, everybody onto the roof. */
async function lichthof(page: Page, said: Said): Promise<void> {
  said.push(...(await use(page, 'chandelier', undefined, { panel: true })));
  await expect(page.locator('#k1-leuchter')).toBeVisible();
  await solveChandelier(page);
  said.push(...(await afterPanel(page)));
  expect((await k2(page)).leuchter.solved).toBe(true);
  // Seal and lenses go in, then the peepholes.
  said.push(...(await use(page, 'leaf', undefined, { panel: true })));
  if (!(await page.locator('#k1-stifte').count())) said.push(...(await use(page, 'leaf', undefined, { panel: true })));
  await expect(page.locator('#k1-stifte')).toBeVisible();
  await solvePins(page);
  said.push(...(await afterPanel(page)));
  expect(await flag(page, 'k2.tuer')).toBe(true);
  // Seal and lenses are in the door now; the blank from the plaster prints stays with you.
  expect((await info(page)).inventory.filter((i: string) => i !== 'rohling')).toEqual([]);
  if (!(await flag(page, 'k2.remi'))) {
    await clickWorld(page, 70, 46);
    await page.waitForTimeout(300);
    said.push(...(await play(page, { until: () => flag(page, 'k2.remi'), timeout: 180_000 })));
    said.push(...(await play(page)));
  }
  expect(await flag(page, 'k2.remi')).toBe(true);
  said.push(...(await use(page, 'stage', undefined, { panel: true, timeout: 180_000 })));
  if (!(await page.locator('#k1-buehne').count())) said.push(...(await use(page, 'stage', undefined, { panel: true })));
  await expect(page.locator('#k1-buehne')).toBeVisible();
  await solvePlatform(page);
  said.push(...(await afterPanel(page, { until: async () => (await info(page)).room === 'dach', timeout: 180_000 })));
  await waitReady(page);
  await page.waitForTimeout(500);
  said.push(...(await play(page, { timeout: 180_000 })));
}

/** The tin, the logbook, the sunrise, breakfast. */
async function roof(page: Page, said: Said, o: { entry: string; trade: string }): Promise<void> {
  expect(await flag(page, 'k2.da')).toBe(true);
  said.push(...(await use(page, 'tin', undefined, { choose: [o.entry, o.trade], timeout: 180_000 })));
  expect((await k2(page)).log).toEqual({ entry: Number(o.entry), trade: o.trade });
  expect(await flag(page, 'k2.dose')).toBe(true);
  said.push(...(await use(page, 'bench', undefined, { until: async () => (await page.locator('#ending').count()) > 0 || (await flag(page, 'k2.schluss')), timeout: 240_000 })));
  if (!(await page.locator('#ending').count())) {
    said.push(...(await play(page)));
    if (!(await page.locator('#ending').count())) said.push(...(await use(page, 'stairs', undefined, { until: async () => (await page.locator('#ending').count()) > 0 })));
  }
  await expect(page.locator('#ending')).toContainText('KAPITEL 2 ABGESCHLOSSEN');
}

test('Kapitel 2: the whole chapter, seal first', async ({ page }) => {
  test.setTimeout(1_500_000);
  const errors = collectErrors(page);
  const said: Said = [];
  await startK2(page);
  await test.step('Werkstatt: two keys wake up', () => workshop(page, said, 'ja'));
  await test.step('Prüfstrecke', async () => {
    said.push(...(await rideTo(page, 'vorablauf')));
    await track(page, said);
  });
  await test.step('Fundbüro', async () => {
    said.push(...(await rideTo(page, 'fundbuero')));
    await lockers(page, said);
  });
  await test.step('Lichthof', async () => {
    said.push(...(await rideTo(page, 'lichthof')));
    await lichthof(page, said);
  });
  await test.step('Dach', () => roof(page, said, { entry: '1', trade: 'schraube' }));
  expect(errors).toEqual([]);
});

/** One of the seven oddities; the second look has nothing new to say. */
async function oddity(page: Page, said: Said, prop: string, id: string): Promise<void> {
  said.push(...(await use(page, prop)));
  expect((await k2(page)).maengel).toContain(id);
  const n = (await k2(page)).maengel.length;
  said.push(...(await use(page, prop)));
  expect((await k2(page)).maengel).toHaveLength(n);
}

test('Kapitel 2: lenses first, lever left alone, reloads, everything there is to find', async ({ page }) => {
  test.setTimeout(1_500_000);
  const errors = collectErrors(page);
  const said: Said = [];
  await startK2(page);
  await test.step('Werkstatt: a board and a scene survive a reload', async () => {
    said.push(...(await play(page, { timeout: 180_000 })));
    // Before anybody is awake the calendar only gets a look.
    await oddity(page, said, 'calendar', 'kalender');
    said.push(...(await use(page, 'plate', undefined, { panel: true })));
    const [from, to] = [solveJumps(PLATES[0], replay(PLATES[0], [])!)![0][0], solveJumps(PLATES[0], replay(PLATES[0], [])!)![0][1]];
    await hit(page, `c.${from}`);
    await hit(page, `c.${to}`);
    await expect.poll(async () => (await k2(page)).platte.jumps).toEqual([[from, to]]);
    await page.keyboard.press('Escape');
    await expect(page.locator('#k1-schrauben')).toHaveCount(0);
    await reloadAndContinue(page);
    expect((await k2(page)).platte.jumps).toEqual([[from, to]]);
    said.push(...(await use(page, 'plate', undefined, { panel: true })));
    await solveScrews(page);
    await expect(page.locator('.puzzle.k1')).toHaveCount(0, { timeout: 20_000 });
    // The scene is cut short in the middle and plays again from its beginning.
    await play(page, { until: lineIs(page, 'Ein Auge geht auf') });
    expect(await flag(page, 'k2.h1wach')).toBe(false);
    await reloadAndContinue(page);
    said.push(...(await play(page, { timeout: 180_000 })));
    expect(await flag(page, 'k2.h1wach')).toBe(true);
    said.push(...(await use(page, 'plate', undefined, { panel: true })));
    await solveScrews(page);
    said.push(...(await afterPanel(page)));
    said.push(...(await use(page, 'lever', undefined, { choose: ['nein'], timeout: 180_000 })));
    expect((await k2(page)).hebel).toBe('nein');
    expect(await flag(page, 'k2.lever')).toBe(true);
  });
  await test.step('Werkstatt: the plaster prints, which nobody has to do', async () => {
    said.push(...(await use(page, 'bench', undefined, { panel: true })));
    await expect(page.locator('#k1-abdruck')).toBeVisible();
    await solvePrints(page);
    said.push(...(await afterPanel(page)));
    expect((await k2(page)).abdruck.solved).toBe(true);
    expect((await info(page)).inventory).toEqual(['rohling']);
  });
  await test.step('Fundbüro first', async () => {
    said.push(...(await rideTo(page, 'fundbuero')));
    await oddity(page, said, 'clock', 'uhr');
    await oddity(page, said, 'sign', 'schild');
    await lockers(page, said);
  });
  await test.step('the Lichthof without a seal', async () => {
    said.push(...(await rideTo(page, 'lichthof')));
    await oddity(page, said, 'arrows', 'pfeil');
    await oddity(page, said, 'step', 'stufe');
    await oddity(page, said, 'fake', 'fenster');
    // The door says what is missing and keeps what it already got.
    said.push(...(await use(page, 'leaf')));
    expect(await flag(page, 'k2.tuer')).toBe(false);
  });
  await test.step('Prüfstrecke second, with everything there is to look at', async () => {
    said.push(...(await rideTo(page, 'vorablauf')));
    await oddity(page, said, 'chambers', 'nummer');
    for (const id of ['tally', 'board', 'notice', 'crates', 'menu']) said.push(...(await use(page, id)));
    said.push(...(await use(page, 'shelf')));
    said.push(...(await use(page, 'shelf', 'use')));
    expect(await flag(page, 'k2.regal')).toBe(true);
    said.push(...(await use(page, 'arm')));
    // The cardboard button really opens the menu.
    await use(page, 'menu', 'use', { until: async () => (await page.locator('#pause-menu').count()) > 0 });
    await page.keyboard.press('Escape');
    await expect(page.locator('#pause-menu')).toHaveCount(0);
    await track(page, said);
    expect((await k2(page)).maengel).toHaveLength(7);
  });
  await test.step('back to the Lichthof and up', async () => {
    said.push(...(await rideTo(page, 'lichthof')));
    await lichthof(page, said);
  });
  await test.step('the roof', () => roof(page, said, { entry: '3', trade: 'tannenzapfen' }));
  await test.step('after the chapter: stay and look around', async () => {
    await expect(page.locator('#ending')).toContainText('7/7');
    await page.click('#btn-stay');
    await waitReady(page);
    expect((await info(page)).room).toBe('dach');
    for (const id of ['actor:h1', 'actor:hatzz', 'actor:brad', 'platte', 'bench', 'sign']) said.push(...(await use(page, id)));
    await use(page, 'stairs', undefined, { until: async () => (await page.locator('#ending').count()) > 0 });
    await expect(page.locator('#ending')).toContainText('KAPITEL 2 ABGESCHLOSSEN');
  });
  expect(errors).toEqual([]);
});

test('Kapitel 2: a reload in the middle of the rescue, the platform and the sunrise loses nothing', async ({ page }) => {
  test.setTimeout(1_200_000);
  const errors = collectErrors(page);
  const here = (...ids: string[]) => page.evaluate((x) => x.filter((id) => !!window.__ka3.scene.actor(id)?.visible), ids);
  const flags = ['k2.intro', 'k2.h1wach', 'k2.hatzzwach', 'k2.hebel', 'k2.lever', 'k2.vl', 'k2.siegel', 'k2.fb', 'k2.linsen', 'k2.lh', 'k2.leuchter', 'k2.linsen.drin', 'k2.tuer'];
  const done = { solved: true };
  await seedK2(page, 'lichthof', flags, { platte: { ...done, round: 2 }, hebel: 'ja', gleich: { ...done, round: 2 }, fach: { ...done, round: 1 }, leuchter: { ...done, round: 1 }, schloss: { ...done, round: 2 } });
  await page.evaluate(() => window.__ka3.persistNow());

  await test.step('R-3MI has just got off', async () => {
    await clickWorld(page, 70, 46);
    await play(page, { until: lineIs(page, 'Ich bin DRAUSSEN'), timeout: 180_000 });
    expect(await here('r3mi')).toEqual(['r3mi']);
    await reloadAndContinue(page);
    expect(await flag(page, 'k2.remi')).toBe(false);
    if (!(await page.evaluate(() => window.__ka3.scene.inputLocked))) await clickWorld(page, 70, 46);
    await play(page, { until: () => flag(page, 'k2.remi'), timeout: 180_000 });
    await play(page);
    expect(await here('r3mi', 'vtgm', 'h1', 'hatzz')).toHaveLength(4);
  });

  await test.step('Z0TTL-77 and GUN1-BANDE are on their way', async () => {
    await use(page, 'stage', undefined, { until: lineIs(page, 'Nicht ohne uns'), timeout: 120_000 });
    await reloadAndContinue(page);
    expect(await flag(page, 'k2.alle')).toBe(false);
    expect(await here('zottl', 'gun')).toEqual([]);
    await use(page, 'stage', undefined, { timeout: 180_000 });
    expect(await flag(page, 'k2.alle')).toBe(true);
    expect(await here('zottl', 'gun', 'r3mi', 'vtgm')).toHaveLength(4);
  });

  await test.step('everybody is upstairs, only you are not', async () => {
    await use(page, 'stage', undefined, { panel: true });
    // A ride ends by itself, even when the browser draws no picture right at its end.
    await page.evaluate(() => {
      const raf = window.requestAnimationFrame;
      const held: FrameRequestCallback[] = [];
      window.requestAnimationFrame = (f) => held.push(f);
      window.setTimeout(() => {
        window.requestAnimationFrame = raf;
        held.forEach((f) => raf(f));
      }, 2500);
    });
    await hit(page, 'p.du');
    await hit(page, 'p.gun');
    await act(page, 'ride');
    await expect(page.locator('.puzzle.k1 .tile-btn[data-hit="p.du"]')).toBeEnabled({ timeout: 2000 });
    await solvePlatform(page);
    await expect(page.locator('.puzzle.k1')).toHaveCount(0, { timeout: 20_000 });
    await play(page, { until: lineIs(page, 'ist unten niemand mehr') });
    await reloadAndContinue(page);
    expect((await info(page)).room).toBe('lichthof');
    expect(await here('zottl', 'gun', 'r3mi', 'vtgm')).toEqual([]);
    await use(page, 'stage', undefined, { until: lineIs(page, 'VIER STUNDEN'), timeout: 120_000 });
    // The platform's scene ended by leaving; it must not have released the one on the roof.
    expect(await page.evaluate(() => document.body.classList.contains('cinematic'))).toBe(true);
    await reloadAndContinue(page);
    expect((await info(page)).room).toBe('dach');
    const again = await play(page, { timeout: 180_000 });
    expect(again.join('\n')).toContain('Es gibt eine Treppe.');
    expect(await flag(page, 'k2.da')).toBe(true);
  });

  await test.step('the logbook keeps what was written', async () => {
    await use(page, 'tin', undefined, { choose: ['0'], until: lineIs(page, 'Fund, Dank, Punkt'), timeout: 120_000 });
    await reloadAndContinue(page);
    expect((await k2(page)).log).toEqual({ entry: 0, trade: null });
    const rest = await use(page, 'tin', undefined, { choose: ['fahrschein'], timeout: 120_000 });
    expect(rest.join('\n')).not.toContain('Fund, Dank, Punkt');
    expect((await k2(page)).log).toEqual({ entry: 0, trade: 'fahrschein' });
  });

  await test.step('the sun comes up, twice cut short', async () => {
    await use(page, 'bench', undefined, { watch: true, until: async () => (await page.locator('.film').count()) > 0 && (await flag(page, 'k2.morgen')), timeout: 120_000 });
    await reloadAndContinue(page);
    await play(page, { until: lineIs(page, 'Da drüben blinkt was'), timeout: 180_000 });
    await reloadAndContinue(page);
    await play(page, { until: async () => (await page.locator('#ending').count()) > 0, timeout: 240_000 });
    await expect(page.locator('#ending')).toContainText('KAPITEL 2 ABGESCHLOSSEN');
  });
  expect(errors).toEqual([]);
});
