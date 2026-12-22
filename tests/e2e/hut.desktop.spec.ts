import { expect, test, type Page } from '@playwright/test';
import { boot, collectErrors, info } from './helpers';
import { flag, lineIs, play, use, waitReady } from './k1helpers';
import { rideTo, seedK2, seedStorage } from './k2helpers';
import { savedAfterThree } from './k3helpers';

/* The three hats from the lost-property office (optional, Kapitel 2). */

/** How much of a hat H1 and HATZZ have on their heads in the room right now (null: none). */
const worn = (page: Page): Promise<Array<number | null>> => page.evaluate(() => ['h1', 'hatzz'].map((id) => window.__ka3.scene.actor(id)?.hat?.worn ?? null));

test('the hats: found with everybody around, taken off, put on, and the catfish gets the third', async ({ page }) => {
  test.setTimeout(420_000);
  const errors = collectErrors(page);
  const done = { solved: true };
  await seedK2(page, 'fundbuero', ['k2.intro', 'k2.h1wach', 'k2.hatzzwach', 'k2.hebel', 'k2.lever', 'k2.vl', 'k2.siegel', 'k2.fb', 'k2.linsen', 'k2.fahrt.unten', 'k2.fahrt.oben', 'k2.fahrt.offen'], { platte: { ...done, round: 2 }, hebel: 'ja', gleich: { ...done, round: 2 }, fach: { ...done, round: 1 } });
  expect(await worn(page)).toEqual([null, null]);

  await test.step('one after the other they get their hats', async () => {
    const said = await use(page, 'shelf', undefined, { until: lineIs(page, 'WIE HOCH BIN ICH') });
    expect(said.join('\n')).toContain('Paragraf eins');
    // HATZZ wears one, H1 does not yet: in the room, and in the picture next to the text.
    expect(await worn(page)).toEqual([null, 1]);
    await expect(page.locator('.dialogue .portrait canvas.hut')).toHaveCount(1);
    await play(page, { until: lineIs(page, 'Gib mir bitte auch einen') });
    await expect(page.locator('.dialogue .portrait canvas.hut')).toHaveCount(0);
    const rest = (await play(page, { timeout: 120_000 })).join('\n');
    expect(rest).toContain('High hats');
    expect(rest).toContain('für den WELS');
    expect(await worn(page)).toEqual([1, 1]);
    expect(await flag(page, 'k2.hut')).toBe(true);
    // The shelf has a card now, and the scene does not start again.
    expect((await use(page, 'shelf')).join('\n')).toContain('ABGEHOLT');
  });

  await test.step('off and on again, as often as you like', async () => {
    await use(page, 'actor:hatzz', 'hut');
    expect(await worn(page)).toEqual([null, null]);
    await use(page, 'actor:h1', 'hut');
    expect(await worn(page)).toEqual([1, 1]);
    const asked = await use(page, 'actor:h1', undefined, { choose: ['h1.hut'] });
    expect(asked.join('\n')).toContain('guckt immer nach, wo er herkommt');
  });

  await test.step('the first ride with hats is watched to the end', async () => {
    const there = async (): Promise<boolean> => (await info(page)).room === 'lichthof';
    const film: string[] = [];
    await use(page, 'lift', undefined, { choose: ['lichthof'], watch: true, timeout: 60_000, until: async () => (await page.locator('.film').count()) > 0 });
    for (const end = Date.now() + 120_000; Date.now() < end; ) {
      const t = await page.evaluate(() => document.querySelector('.film-cap')?.textContent ?? null);
      if (t === null) break;
      if (t && film.at(-1) !== t) film.push(t);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(160);
    }
    const all = film.join('\n');
    expect(all).toContain('das letzte Stück von meinem');
    expect(all).toContain('FUTTER');
    expect(all).toContain('nur noch ohne Hut');
    expect(await flag(page, 'k2.hut.wels')).toBe(true);
    await play(page, { until: there, timeout: 60_000 });
    await waitReady(page);
    await play(page, { timeout: 120_000 });
    expect(await worn(page)).toEqual([1, 1]);
  });

  await test.step('the second ride is an ordinary one', async () => {
    let film = false;
    await use(page, 'lift', undefined, { choose: ['werkstatt'], timeout: 60_000, until: async () => ((film ||= (await page.locator('.film').count()) > 0), (await info(page)).room === 'werkstatt') });
    expect(film).toBe(false);
    await waitReady(page);
    expect(await worn(page)).toEqual([1, 1]);
  });
  expect(errors).toEqual([]);
});

test('the hats: a finished save goes back down for them and takes them into Kapitel 3', async ({ page }) => {
  test.setTimeout(420_000);
  const errors = collectErrors(page);
  await seedStorage(page, savedAfterThree());
  await boot(page);
  await page.click('#btn-chapters');
  await page.click('#btn-chapter-2');
  await waitReady(page);
  await play(page);
  expect((await info(page)).room).toBe('dach');

  await test.step('from the roof down to the empty office', async () => {
    const hint = await use(page, 'actor:hatzz', undefined, { choose: ['hz.vergessen'] });
    expect(hint.join('\n')).toContain('Die Hüte! Unten im Fundbüro');
    await use(page, 'hatch', 'use', { until: async () => (await info(page)).room === 'lichthof' });
    await waitReady(page);
    expect((await use(page, 'window2')).join('\n')).toContain('Aber sehr nah');
    await rideTo(page, 'fundbuero');
    const said = (await use(page, 'shelf', undefined, { timeout: 120_000 })).join('\n');
    // Everybody else is upstairs; the card says the same thing Z0TTL-77 would.
    expect(said).toContain('Paragraf eins');
    expect(said).toContain('Dann freu ich mich für ihn mit');
    expect(said).not.toContain('High hats');
    expect(await worn(page)).toEqual([1, 1]);
  });

  await test.step('and back up with the hats on', async () => {
    await rideTo(page, 'lichthof');
    expect(await flag(page, 'k2.hut.wels')).toBe(true);
    await use(page, 'stage', 'use', { until: async () => (await info(page)).room === 'dach' });
    await waitReady(page);
    expect(await worn(page)).toEqual([1, 1]);
    expect((await use(page, 'actor:vtgm', undefined, { choose: ['vt2.wort'] })).join('\n')).toContain('High hats');
    expect((await use(page, 'view')).join('\n')).toContain('Nur sein Hut ist schwarz geblieben');
  });

  await test.step('Kapitel 3 starts with them', async () => {
    await use(page, 'stairs', undefined, { until: async () => (await page.locator('#ending').count()) > 0 });
    await page.click('#btn-next');
    await play(page, { timeout: 180_000 });
    expect(await page.evaluate(() => window.__ka3.state.chapter)).toBe(3);
    expect(await worn(page)).toEqual([1, 1]);
    await use(page, 'actor:h1', 'hut');
    expect(await worn(page)).toEqual([null, null]);
  });
  expect(errors).toEqual([]);
});
