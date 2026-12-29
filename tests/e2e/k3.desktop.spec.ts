import { expect, test, type Page } from '@playwright/test';
import { collectErrors, info } from './helpers';
import { afterPanel, flag, go, hit, lineIs, play, reloadAndContinue, use, waitReady } from './k1helpers';
import { darkPlan, k3, seedK3, solveDunkel, solveKulisseMove, solvePasswort, solveSpring, solveVerben, solveZuzweit, startK3 } from './k3helpers';
import { arrive, evening, game, GRUFT, HALLE, KULISSE, LONG, MIKRO, TASCHE, type Said } from './k3route';
import { K3_STEPS, NEW_FLAGS } from '../unit/k3steps';
import { defaultSave } from '../../src/state/save';

test('Kapitel 3: the whole chapter, in the order of the numbers', async ({ page }) => {
  test.setTimeout(1_800_000);
  const errors = collectErrors(page);
  const said: Said = [];
  await startK3(page);
  await test.step('Flügel C and the hall', () => arrive(page, said, 'muster'));
  await test.step('Hosentasche', () => game(page, said, TASCHE));
  await test.step('Gruft', () => game(page, said, GRUFT));
  expect(await flag(page, 'k3.zwei')).toBe(true);
  await test.step('Spielhalle', () => game(page, said, HALLE));
  await test.step('Kulisse', () => game(page, said, KULISSE));
  expect(await flag(page, 'k3.vier')).toBe(true);
  await test.step('Mikro', () => game(page, said, MIKRO));
  await test.step('Zu zweit', () => evening(page, said, { half: 'vor', send: 'mehr' }));
  expect(errors).toEqual([]);
});

/** Looks at things that nobody has to look at; every one of them has something to say. */
async function look(page: Page, said: Said, ...ids: string[]): Promise<void> {
  for (const id of ids) {
    const lines = await use(page, id, undefined, LONG);
    expect(lines.length, `${id} has something to say`).toBeGreaterThan(0);
    said.push(...lines);
  }
}
/** Every egg is found by taking a close look at what it is hidden in, or by touching the egg itself. */
async function egg(page: Page, said: Said, id: string, at: string): Promise<void> {
  expect((await k3(page)).eier).not.toContain(id);
  await look(page, said, at);
  expect((await k3(page)).eier).toContain(id);
}

test('Kapitel 3: the other way round, with everything nobody has to do', async ({ page }) => {
  test.setTimeout(1_800_000);
  const errors = collectErrors(page);
  const said: Said = [];
  await startK3(page, { blank: true });
  await test.step('Flügel C: everything on the way, and HATZZ knocks', async () => {
    said.push(...(await play(page, LONG)));
    await look(page, said, 'sofa', 'automat', 'kisten', 'band', 'aushang');
    await egg(page, said, 'flur', 'pflanze');
    await arrive(page, said, 'hatzz');
  });
  await test.step('the hall: everything there is to look at, and something for the next one', async () => {
    await look(page, said, 'zuzweit', 'fernseher', 'sessel', 'buecher', 'werkbank', 'tafel', 'fenster', 'rollo.a3', 'rohrpost', 'actor:crow');
    expect(await flag(page, 'k3.briefe')).toBe(true);
    await egg(page, said, 'archiv', 'ei');
    await look(page, said, 'regal');
    said.push(...(await use(page, 'cache', undefined, { choose: ['zeichnung'], ...LONG })));
    expect((await k3(page)).gabe).toBe('zeichnung');
  });
  await test.step('Gruft first', async () => {
    await game(page, said, { ...GRUFT, back: false });
    // R-3MI and V-TGM came in after the first thunder, and they stay for the game.
    expect(await flag(page, 'k3.besuch')).toBe(true);
    expect(await here(page, 'r3mi', 'vtgm')).toHaveLength(2);
    await look(page, said, 'actor:r3mi', 'actor:vtgm', 'orgel', 'sarg', 'ritter', 'drama', 'schrift', 'actor:crow');
    await egg(page, said, 'gruft', 'truhe');
    said.push(...(await go(page, 'archiv', 'archiv', LONG)));
    expect(await flag(page, 'k3.eins')).toBe(true);
    expect(await flag(page, 'k3.zwei')).toBe(false);
  });
  await test.step('Hosentasche second', async () => {
    await game(page, said, { ...TASCHE, back: false });
    await look(page, said, 'rad', 'kreuz', 'batterien');
    await egg(page, said, 'tasche', 'knopf.b');
    said.push(...(await go(page, 'archiv', 'archiv', LONG)));
    expect(await flag(page, 'k3.zwei')).toBe(true);
    await look(page, said, 'actor:r3mi');
  });
  await test.step('Kulisse before the arcade', async () => {
    await game(page, said, { ...KULISSE, back: false });
    expect(await here(page, 'zottl')).toHaveLength(1);
    await look(page, said, 'actor:zottl', 'wirtshaus', 'stuehle', 'requisiten');
    await egg(page, said, 'kulisse', 'boot');
    said.push(...(await go(page, 'archiv', 'archiv', LONG)));
  });
  await test.step('Spielhalle, and DUNKELPROTOKOLL', async () => {
    await game(page, said, { ...HALLE, back: false });
    await look(page, said, 'wechsler', 'hockey', 'theke', 'preise', 'rekorde');
    await egg(page, said, 'spielhalle', 'greifer');
    // No is a perfectly good answer, and it can be changed later.
    said.push(...(await use(page, 'dunkel', undefined, { choose: ['zu'], ...LONG })));
    expect(await flag(page, 'k3.dunkel.auf')).toBe(false);
    const open = await use(page, 'dunkel', undefined, { choose: ['auf'], ...LONG });
    expect(open.join(' ')).toContain('Rohling');
    expect(await flag(page, 'k3.dunkel.auf')).toBe(true);
    said.push(...open, ...(await use(page, 'dunkel', undefined, { panel: true })));
    await solveDunkel(page);
    said.push(...(await afterPanel(page, LONG)));
    expect((await k3(page)).dunkel.solved).toBe(true);
    expect(await flag(page, 'k3.dunkel.ende')).toBe(true);
    said.push(...(await go(page, 'archiv', 'archiv', LONG)));
    expect(await flag(page, 'k3.vier')).toBe(true);
  });
  await test.step('Mikro, and the last egg', async () => {
    await game(page, said, { ...MIKRO, back: false });
    await look(page, said, 'stuehlchen', 'loeffel', 'uhr');
    await egg(page, said, 'mikro', 'schuh');
    expect((await k3(page)).eier).toHaveLength(7);
    said.push(...(await go(page, 'archiv', 'archiv', LONG)));
    await look(page, said, 'actor:crow', 'actor:vtgm', 'actor:r3mi');
  });
  await test.step('the evening', () => evening(page, said, { half: 'halt', send: 'hatzz' }));
  await test.step('after the chapter: stay and look around', async () => {
    await expect(page.locator('#ending')).toContainText('alle sieben Eier');
    await expect(page.locator('#ending')).toContainText('eine Zeichnung');
    await page.click('#btn-stay');
    await waitReady(page);
    await look(page, said, 'zuzweit', 'cache', 'tafel', 'fenster', 'actor:crow', 'actor:h1', 'actor:hatzz', 'actor:gun', 'actor:zottl', 'actor:r3mi', 'actor:vtgm');
    await use(page, 'fernseher', 'ende', { until: async () => (await page.locator('#ending').count()) > 0 });
    await expect(page.locator('#ending')).toContainText('KAPITEL 3 ABGESCHLOSSEN');
  });
  expect(errors).toEqual([]);
});

/** The state right after one of the steps of the story, as the unit tests use it; `old`: saved before the visitors had scenes of their own. */
async function at(page: Page, step: string, room: string, arrival: string, old = false): Promise<void> {
  const d = defaultSave(3);
  for (const s of K3_STEPS.slice(0, K3_STEPS.findIndex((x) => x.name === step) + 1)) s.apply(d);
  if (old) for (const f of NEW_FLAGS) delete d.flags[f];
  await seedK3(page, room, Object.keys(d.flags), d.k3 as unknown as Record<string, unknown>, arrival);
  await page.evaluate(() => window.__ka3.persistNow());
}
const here = (page: Page, ...ids: string[]) => page.evaluate((x) => x.filter((id) => !!window.__ka3.scene.actor(id)?.visible), ids);

test('Kapitel 3, reloaded: the meeting', async ({ page }) => {
  test.setTimeout(400_000);
  const errors = collectErrors(page);
  await at(page, 'somebody opened', 'archiv', 'fromFluegel');
  await play(page, { until: lineIs(page, 'Krähe'), ...LONG });
  await reloadAndContinue(page);
  expect(await flag(page, 'k3.da')).toBe(false);
  await play(page, { until: () => flag(page, 'k3.da'), ...LONG });
  await play(page, LONG);
  expect(await here(page, 'crow', 'h1', 'hatzz')).toHaveLength(3);
  // Somebody who came in with a scene can be talked to without leaving the room first.
  await use(page, 'actor:crow', undefined, LONG);
  expect(errors).toEqual([]);
});

test('Kapitel 3, reloaded: the visitors', async ({ page }) => {
  test.setTimeout(400_000);
  const errors = collectErrors(page);
  await at(page, 'crypt', 'archiv', 'fromGruft');
  await play(page, { until: lineIs(page, 'MEIN BROT'), ...LONG });
  expect(await here(page, 'r3mi', 'vtgm')).toHaveLength(2);
  await reloadAndContinue(page);
  expect(await flag(page, 'k3.zwei')).toBe(false);
  await play(page, { until: () => flag(page, 'k3.zwei'), ...LONG });
  await play(page, LONG);
  expect(await here(page, 'r3mi', 'crow')).toHaveLength(2);
  await use(page, 'actor:r3mi', undefined, LONG);
  expect(errors).toEqual([]);
});

test('Kapitel 3, an older save: the visitors still arrive, and nobody is missing in the evening', async ({ page }) => {
  test.setTimeout(400_000);
  const errors = collectErrors(page);
  // Both games were won before R-3MI and V-TGM knew the way into the crypt: they come through the front door.
  await at(page, 'crypt', 'archiv', 'fromGruft', true);
  expect(await here(page, 'r3mi', 'vtgm')).toEqual([]);
  const said = await play(page, { until: () => flag(page, 'k3.zwei'), ...LONG });
  expect(said.join(' ')).toContain('MEIN BROT');
  await play(page, LONG);
  await use(page, 'actor:r3mi', undefined, LONG);
  // The stage is still ahead, so Z0TTL-77 comes in there like in a new game.
  await go(page, 'kulisse', 'kulisse', LONG);
  expect(await flag(page, 'k3.zottl')).toBe(true);
  await use(page, 'actor:zottl', undefined, LONG);
  // And from half way through the last game on, everybody is there.
  await at(page, 'half way', 'archiv', 'saved', true);
  await use(page, 'zuzweit', undefined, { panel: true });
  await solveZuzweit(page);
  await play(page, { until: () => flag(page, 'k3.danach'), ...LONG });
  await play(page, LONG);
  expect(await flag(page, 'k3.post')).toBe(true);
  expect(await here(page, 'gun', 'zottl', 'r3mi', 'vtgm', 'crow', 'h1', 'hatzz')).toHaveLength(7);
  expect(errors).toEqual([]);
});

test('Kapitel 3, reloaded: HATZZ is still under the cloth', async ({ page }) => {
  test.setTimeout(400_000);
  const errors = collectErrors(page);
  await at(page, 'stage', 'archiv', 'fromKulisse');
  await play(page, { until: lineIs(page, 'Hier ist niemand'), ...LONG });
  expect(await here(page, 'hatzz')).toEqual([]);
  await reloadAndContinue(page);
  await play(page, { until: lineIs(page, 'Das letzte Rollo'), ...LONG });
  // The shutter is up and the story has moved on, but nobody disappears in the middle of a scene.
  expect(await here(page, 'hatzz', 'h1', 'vtgm', 'r3mi', 'crow')).toHaveLength(5);
  await play(page, LONG);
  expect(await here(page, 'hatzz', 'h1', 'r3mi', 'crow')).toHaveLength(4);
  // V-TGM has gone ahead to the arcade, on foot.
  await expect.poll(async () => (await here(page, 'vtgm')).length, { timeout: 30_000 }).toBe(0);
  expect(errors).toEqual([]);
});

test('Kapitel 3, reloaded: every board keeps its last move', async ({ page }) => {
  test.setTimeout(400_000);
  const errors = collectErrors(page);
  await at(page, 'N3-CR0W', 'kulisse', 'fromArchiv');
  await page.evaluate(() => window.__ka3.debugK3('kulisse', { flags: Object.fromEntries(['k3.intro', 'k3.geklopft', 'k3.tuer', 'k3.da', 'k3.tasche', 'k3.m1', 'k3.gruft', 'k3.m2', 'k3.zwei', 'k3.kulisse'].map((f) => [f, true])), k3: { kontrast: { solved: true }, gruft: { solved: true } }, arrival: 'saved' }));
  await waitReady(page);
  await use(page, 'spiel', undefined, { panel: true });
  const first = await solveKulisseMove(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#k1-verben')).toHaveCount(0);
  await reloadAndContinue(page);
  expect((await k3(page)).verben.moves).toEqual([first]);
  await use(page, 'spiel', undefined, { panel: true });
  await solveVerben(page);
  await play(page, { until: lineIs(page, 'Nummer vier'), ...LONG });
  await reloadAndContinue(page);
  // The board is won; what is missing is only the scene after it, and that comes by itself.
  await play(page, { until: () => flag(page, 'k3.m4'), ...LONG });
  await play(page, LONG);
  expect(errors).toEqual([]);
});

test('Kapitel 3, reloaded: the cloth, the password, and the tokens are spent once', async ({ page }) => {
  test.setTimeout(400_000);
  const errors = collectErrors(page);
  await at(page, 'micro', 'archiv', 'fromMikro');
  await play(page, { until: lineIs(page, 'Nicht jetzt, HATZZ'), ...LONG });
  await reloadAndContinue(page);
  await play(page, { until: () => flag(page, 'k3.fuenf'), ...LONG });
  await play(page, LONG);
  // Everybody walks back in at the same time, and R-3MI stops right in the player's way: the player goes around.
  await expect.poll(() => page.evaluate(() => Math.round(Math.hypot(window.__ka3.scene.player.x - 154, window.__ka3.scene.player.y - 166))), { timeout: 30_000 }).toBeLessThan(4);
  await use(page, 'zuzweit', undefined, { until: lineIs(page, 'Das Tuch rutscht'), ...LONG });
  await reloadAndContinue(page);
  if (!(await flag(page, 'k3.tuch'))) await use(page, 'zuzweit', undefined, LONG);
  await play(page, LONG);
  expect(await flag(page, 'k3.tuch')).toBe(true);
  await use(page, 'zuzweit', undefined, { panel: true });
  await hit(page, 's.0');
  await page.keyboard.press('Escape');
  await use(page, 'zuzweit', undefined, { panel: true });
  await solvePasswort(page);
  await play(page, { until: lineIs(page, 'kleine Krähe in einer Tür'), ...LONG });
  await reloadAndContinue(page);
  await play(page, LONG);
  await use(page, 'zuzweit', undefined, { until: async () => (await page.locator('#k1-zuzweit').count()) > 0, ...LONG });
  expect(await flag(page, 'k3.platz')).toBe(true);
  expect(errors).toEqual([]);
});

test('Kapitel 3, reloaded: half way, the last door, and the answer', async ({ page }) => {
  test.setTimeout(400_000);
  const errors = collectErrors(page);
  await at(page, 'half way', 'archiv', 'saved');
  await use(page, 'zuzweit', undefined, { panel: true });
  await solveZuzweit(page);
  await play(page, { until: lineIs(page, 'Kein Drache'), ...LONG });
  await reloadAndContinue(page);
  await play(page, { until: () => flag(page, 'k3.danach'), ...LONG });
  await play(page, LONG);
  expect(await here(page, 'gun', 'zottl', 'r3mi', 'vtgm', 'crow', 'h1', 'hatzz')).toHaveLength(7);
  await use(page, 'fernseher', undefined, { choose: ['gleich'], until: () => flag(page, 'k3.gesendet'), ...LONG });
  await reloadAndContinue(page);
  await play(page, { until: async () => (await page.locator('#ending').count()) > 0, ...LONG });
  await expect(page.locator('#ending')).toContainText('KAPITEL 3 ABGESCHLOSSEN');
  expect(errors).toEqual([]);
});

test('Kapitel 3: the dark can be left and entered again, and the lessons before it are kept', async ({ page }) => {
  test.setTimeout(300_000);
  const errors = collectErrors(page);
  const flags = ['k3.intro', 'k3.geklopft', 'k3.tuer', 'k3.da', 'k3.tasche', 'k3.m1', 'k3.gruft', 'k3.m2', 'k3.zwei', 'k3.halle', 'k3.dunkel.gefragt', 'k3.dunkel.auf'];
  await seedK3(page, 'spielhalle', flags, { kontrast: { solved: true }, gruft: { solved: true } });
  await use(page, 'dunkel', undefined, { panel: true });
  // Eighteen steps of standing at the door: it comes, and whoever has no papers is filed. After that the run starts again.
  for (let i = 0; i < 18; i++) await hit(page, 'a.warten');
  await expect(page.locator('#k1-dunkel .readout')).toContainText('abgeheftet');
  expect((await k3(page)).dunkel.visits).toBe(1);
  await page.waitForTimeout(1200);
  await page.locator('#k1-act-neu').click();
  await expect(page.locator('#k1-dunkel .readout')).not.toContainText('abgeheftet');
  for (const a of darkPlan().slice(0, 12)) await hit(page, `a.${a}`);
  await page.keyboard.press('Escape');
  await expect(page.locator('#k1-dunkel')).toHaveCount(0);
  expect((await k3(page)).dunkel.solved).toBe(false);
  // The next visit starts at the door again.
  await use(page, 'dunkel', undefined, { panel: true });
  await solveDunkel(page);
  await afterPanel(page, LONG);
  expect((await k3(page)).dunkel.solved).toBe(true);
  // The arcade itself is still unsolved and works as before.
  await use(page, 'spiel', undefined, { panel: true });
  await solveSpring(page);
  await afterPanel(page, LONG);
  expect((await info(page)).room).toBe('spielhalle');
  expect(await flag(page, 'k3.m3')).toBe(true);
  expect(errors).toEqual([]);
});
