import { expect, test, type Page } from '@playwright/test';
import { boot, collectErrors, continueGame, info } from './helpers';
import { LEGACY_DONE, act, afterPanel, flag, go, hit, k1, play, use, waitReady } from './k1helpers';
import { cellIndex, trueLayout } from '../../src/game/puzzles/doppelblick';
import { helpfulMove, type DeskState } from '../../src/game/puzzles/sperrgut';
import { trayStatus, type End } from '../../src/game/puzzles/letzteReihe';
import { START, solve } from '../../src/game/puzzles/wuerfel';
import { decoys, fairArrangements, fittingArrangements, isFair, type Head } from '../../src/game/puzzles/versuch';

/** Starts chapter 1 the way a returning player does: old v1 save → chapter select. */
async function startFromLegacySave(page: Page): Promise<void> {
  await page.addInitScript((save) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.clear();
      localStorage.setItem('ka3.save.v1', save);
      sessionStorage.setItem('seeded', '1');
    }
  }, LEGACY_DONE);
  await boot(page);
  await page.click('#btn-chapters');
  await page.click('#btn-chapter-1');
  await waitReady(page);
}

async function opening(page: Page, reply = 'hiii'): Promise<string[]> {
  const lines = await play(page);
  expect((await info(page)).room).toBe('schleuse');
  expect((await info(page)).doors.schleuse02).toBe('OPEN');
  lines.push(...(await go(page, 'door2', 'vorraum')));
  lines.push(...(await go(page, 'hall', 'musterhalle', { choose: [reply] })));
  expect(await flag(page, 'k1.offer')).toBe(true);
  return lines;
}

/** West wing: evidence (optionally the rear one via the Rücksteg), rehearsal probe, four handles, pull. */
async function westWing(page: Page, o: { ruecksteg: boolean }): Promise<void> {
  await go(page, 'mag', 'magazin');
  await use(page, 'rack');
  expect(await flag(page, 'k1.shoe')).toBe(true);
  if (o.ruecksteg) {
    await go(page, 'rs', 'ruecksteg');
    await use(page, 'guide', undefined, { choose: ['mark'] });
    expect(await flag(page, 'k1.chalk')).toBe(true);
    // The latch only opens from this side – afterwards it is a shortcut to the hall.
    await use(page, 'latch');
    expect(await flag(page, 'k1.latch')).toBe(true);
    await go(page, 'hall', 'musterhalle');
    await go(page, 'mag', 'magazin');
  }
  await use(page, 'eyepiece', undefined, { panel: true });
  await expect(page.locator('#k1-doppelblick')).toBeVisible();
  // Rehearsal: move the probe once, then retract it.
  await hit(page, `c${cellIndex({ x: 3, d: 1 })}`);
  await act(page, 'done');
  for (const c of trueLayout()) await hit(page, `c${cellIndex(c)}`);
  await act(page, 'pull');
  await afterPanel(page);
  expect((await k1(page)).doppel.solved).toBe(true);
}

/** East wing: drive the desk to the lift with the six keys (one blocked try first). */
async function eastWing(page: Page, o: { photoOnLift?: boolean } = {}): Promise<void> {
  await go(page, 'rangier', 'rangierboden');
  if (o.photoOnLift) {
    // Taken before the desk came: the photo waits in a clip on the lift.
    const seen = await use(page, 'lift');
    expect(seen.join('\n')).toContain('<photo>');
  }
  await use(page, 'console', undefined, { panel: true });
  await expect(page.locator('#k1-sperrgut')).toBeVisible();
  for (let n = 0; n < 40; n++) {
    const st = (await k1(page)).sperr as DeskState;
    const m = helpfulMove({ h: st.h, d: st.d });
    if (!m) break;
    await hit(page, `k.${m}`);
    await page.waitForTimeout(120);
    if ((await page.locator('.puzzle.k1').count()) === 0) break;
  }
  await afterPanel(page);
  expect((await k1(page)).sperr.docked).toBe(true);
}

/** Hauspost: one refuted opening (counterexample), then the proof. */
async function hauspost(page: Page, o: { early?: boolean } = {}): Promise<void> {
  await go(page, 'post', 'hauspost');
  if (o.early) {
    // The booth has its window and its desk: the Regie can be seen before the birds arrive.
    await go(page, 'regie', 'regie');
    expect(await flag(page, 'k1.rg.early')).toBe(true);
    expect((await use(page, 'desk')).join('\n')).toContain('noch in der Hauspost');
    await go(page, 'stairs', 'hauspost');
  }
  await use(page, 'table', undefined, { panel: true });
  await expect(page.locator('#k1-reihe')).toBeVisible();
  const good = (['L', 'R'] as End[]).find((e) => trayStatus(e, 'L', null) !== 'lost' && trayStatus(e, 'R', null) !== 'lost')!;
  const bad: End = good === 'L' ? 'R' : 'L';
  await hit(page, `rail.${bad}`);
  await expect(page.locator('.puzzle.k1 .readout')).not.toBeEmpty();
  await hit(page, `rail.${good}`);
  for (const r of ['L', 'R'] as End[]) {
    const second = (['L', 'R'] as End[]).find((e) => trayStatus(good, r, e) === 'proven')!;
    await hit(page, `tray.${r}.${second}`);
  }
  await afterPanel(page);
  expect((await k1(page)).reihe.solved).toBe(true);
}

/** Puts a full set of headgear on the six birds (from an empty bench). */
async function build(page: Page, heads: Head[]): Promise<void> {
  for (let i = 0; i < 6; i++) {
    await hit(page, `tray.${heads[i]}`);
    await hit(page, `slot.${i}`);
  }
}

/** Regie: sample gag, an ambiguous rehearsal, a fair test, the hint, the live test, the shift. */
async function regie(page: Page, o: { plate: string; visitHall?: boolean }): Promise<string[]> {
  const lines = await go(page, 'regie', 'regie');
  if (!(await flag(page, 'k1.sample'))) lines.push(...(await use(page, 'desk')));
  expect(await flag(page, 'k1.sample')).toBe(true);
  lines.push(...(await use(page, 'desk', undefined, { panel: true })));
  await expect(page.locator('#k1-werkbank')).toBeVisible();
  const unfair = fittingArrangements().find((b) => !isFair(b))!;
  await build(page, unfair);
  await act(page, 'rehearse');
  await expect(page.locator('.puzzle.k1 .readout')).toContainText(/Vogel|gleich|beide/i);
  await act(page, 'clear');
  await build(page, fairArrangements()[0]);
  await act(page, 'rehearse');
  lines.push(...(await afterPanel(page, { choose: [o.plate] })));
  expect((await k1(page)).bench.plate).toBe(o.plate);
  // Rehearsal with the practice target: the bell, the strip, HINWEIS ANGEFORDERT.
  lines.push(...(await use(page, 'desk')));
  expect(await flag(page, 'k1.rehearsal')).toBe(true);
  // The document camera: two decoys, never the target itself.
  lines.push(...(await use(page, 'desk', undefined, { panel: true })));
  await expect(page.locator('#k1-hintcam')).toBeVisible();
  const kk = await k1(page);
  const d = decoys(kk.bench.slots as Head[], kk.hint.target)!;
  await hit(page, 'stand.r');
  await hit(page, `bird.${d.r}`);
  await hit(page, 'stand.v');
  await hit(page, `bird.${d.v}`);
  await act(page, 'send');
  lines.push(...(await afterPanel(page)));
  expect((await k1(page)).hint.sent).toBe(true);
  // Live test on a new target, then the shift ends.
  lines.push(...(await use(page, 'desk')));
  expect((await k1(page)).live.done).toBe(true);
  if (o.visitHall) {
    // „Geh ruhig runter.“ – the quiet success happens in the hall, by the hosts.
    lines.push(...(await go(page, 'stairs', 'hauspost')));
    lines.push(...(await go(page, 'hall', 'musterhalle')));
    expect(await flag(page, 'k1.quiet')).toBe(true);
    lines.push(...(await go(page, 'post', 'hauspost')));
    lines.push(...(await go(page, 'regie', 'regie')));
  }
  return lines;
}

async function closeShift(page: Page): Promise<string[]> {
  const lines = await use(page, 'desk', undefined, { until: async () => (await page.locator('#ending').count()) > 0, timeout: 120_000 });
  await expect(page.locator('#ending')).toBeVisible();
  await expect(page.locator('#ending .k1-record')).toBeVisible();
  expect(await flag(page, 'k1.shift')).toBe(true);
  expect((await info(page)).flags['k1.shift']).toBe(true);
  return lines;
}

test('Kapitel 1: west wing first, shortcut, optional workshop skipped', async ({ page }) => {
  test.setTimeout(900_000);
  const errors = collectErrors(page);
  await startFromLegacySave(page);
  await test.step('opening and reunion', async () => {
    await opening(page);
  });
  await test.step('west wing via the Rücksteg shortcut', async () => {
    await westWing(page, { ruecksteg: true });
    await go(page, 'hall', 'musterhalle');
    expect(await flag(page, 'k1.shutter.seen')).toBe(true);
  });
  await test.step('east wing', async () => {
    await eastWing(page);
    expect(await flag(page, 'k1.call.post')).toBe(true);
    await go(page, 'hall', 'musterhalle');
  });
  await test.step('Hauspost', async () => {
    await hauspost(page);
  });
  let lines: string[] = [];
  await test.step('Regie: first test, first hint', async () => {
    lines = await regie(page, { plate: 'Nach dir' });
  });
  await test.step('shift ends, B-RADF1SH calls', async () => {
    lines.push(...(await closeShift(page)));
    const all = lines.join('\n');
    expect(all).toContain('Dass du mir nicht einfach den richtigen gezeigt hast.');
    expect(all).toContain('Hast du kurz Zeit?');
    // „… Hiii.“ at the reunion comes back as R-3MI's folded note on the visitor button.
    expect(all).toContain('zweimal gefaltet');
    await expect(page.locator('#ending .k1-record-plate')).toContainText('Nach dir');
  });
  expect(errors).toEqual([]);
});

/** Optional workshop: tip and turn the cube into the photo pose, press the shutter. */
async function photo(page: Page): Promise<string[]> {
  await go(page, 'lack', 'lacknische');
  await use(page, 'stand', undefined, { panel: true });
  await expect(page.locator('#k1-wuerfel')).toBeVisible();
  // One wrong move and its undo first.
  await act(page, 'yawLeft');
  await act(page, 'undo');
  for (const m of solve(START)) await act(page, m);
  await act(page, 'shutter');
  const lines = await afterPanel(page);
  const p = (await k1(page)).photo;
  expect(p.taken).toBe(true);
  return lines;
}

test('Kapitel 1: east wing first, photo early, reload mid-chapter', async ({ page }) => {
  test.setTimeout(900_000);
  const errors = collectErrors(page);
  await startFromLegacySave(page);
  await test.step('opening: the door stays open', async () => {
    const lines = await opening(page, 'tuer');
    expect(lines.join('\n')).toContain('Ein Keil. Die bleibt offen.');
    expect((await k1(page)).reply).toBe('tuer');
  });
  await test.step('photo before the desk arrives', async () => {
    const lines = await photo(page);
    expect(lines.join('\n')).toContain('Der ist immer noch nicht rund.');
    expect((await k1(page)).photo.before).toBe(true);
    await go(page, 'hall', 'musterhalle');
  });
  await test.step('east wing first; the photo waits on the lift', async () => {
    await eastWing(page, { photoOnLift: true });
    expect((await k1(page)).order).toEqual(['ost']);
    // The slip: first look, then the stamp.
    await use(page, 'lift');
    const again = await use(page, 'lift');
    expect(again.join('\n')).toContain('EMPFÄNGER KENNT DEN INHALT');
  });
  await test.step('reload in the middle of the chapter', async () => {
    await page.evaluate(() => window.__ka3.persistNow());
    await page.reload();
    await boot(page);
    await continueGame(page);
    const i = await info(page);
    expect(i.room).toBe('rangierboden');
    expect((await k1(page)).sperr.docked).toBe(true);
    expect((await k1(page)).photo.taken).toBe(true);
  });
  await test.step('west wing second, without the rear evidence', async () => {
    await go(page, 'hall', 'musterhalle');
    await westWing(page, { ruecksteg: false });
    expect((await k1(page)).order).toEqual(['ost', 'west']);
    expect(await flag(page, 'k1.call.post')).toBe(true);
    await go(page, 'hall', 'musterhalle');
  });
  await test.step('Hauspost and Regie, with the photo nameplate', async () => {
    await hauspost(page, { early: true });
    const lines = await regie(page, { plate: 'Amtlich unrund', visitHall: true });
    expect(lines.join('\n')).toContain('Dass du mir nicht einfach den richtigen gezeigt hast.');
    lines.push(...(await closeShift(page)));
    await expect(page.locator('#ending .k1-record-plate')).toContainText('Amtlich unrund');
  });
  await test.step('after the chapter: stay and look around', async () => {
    await page.click('#btn-stay');
    await waitReady(page);
    expect((await info(page)).room).toBe('regie');
  });
  expect(errors).toEqual([]);
});

test('old saves: a mid-prologue v1 save resumes chapter 0; its ending leads into chapter 1; 0-1 round trips', async ({ page }) => {
  test.setTimeout(300_000);
  const errors = collectErrors(page);
  const mid = JSON.parse(LEGACY_DONE);
  Object.assign(mid, {
    room: 'wartungszelle',
    player: { x: 60, y: 60, facing: 'SE' },
    flags: { 'intro.done': true, 'fuse.taken': true },
    doors: { schleuse01: 'LOCKED', schott02: 'LOCKED', schleuse02: 'LOCKED' },
    inventory: ['sicherung'],
    puzzles: { energiepfad: { rot: [1, 2, 2, 0, 0, 0, 1, 0, 3], solved: false, hints: 0, moves: 3 } },
    chapterComplete: false,
  });
  await page.addInitScript((save) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.clear();
      localStorage.setItem('ka3.save.v1', save);
      sessionStorage.setItem('seeded', '1');
    }
  }, JSON.stringify(mid));
  await boot(page);
  await test.step('the old save continues the prologue; chapter 1 is still locked', async () => {
    await expect(page.locator('#btn-chapters')).toHaveCount(0);
    await continueGame(page);
    const i = await info(page);
    expect(i.room).toBe('wartungszelle');
    expect(i.inventory).toEqual(['sicherung']);
    expect(await page.evaluate(() => window.__ka3.state.chapter)).toBe(0);
    // The original v1 save stays recoverable.
    expect(await page.evaluate(() => localStorage.getItem('ka3.save.v1'))).not.toBeNull();
  });
  await test.step('chapter 0 ends (developer shortcut) and its ending leads into chapter 1', async () => {
    await page.evaluate(() => void window.__ka3.chapterComplete());
    await expect(page.locator('#btn-next')).toBeVisible({ timeout: 20_000 });
    await page.click('#btn-next');
    await waitReady(page);
    await play(page);
    expect(await page.evaluate(() => window.__ka3.state.chapter)).toBe(1);
    expect((await info(page)).doors.schleuse02).toBe('OPEN');
  });
  await test.step('across Schleuse 0-2 and back, three times', async () => {
    for (let n = 0; n < 3; n++) {
      await go(page, 'door2', 'vorraum');
      await go(page, 'catwalk', 'schleuse');
    }
    expect(await flag(page, 'k1.lookback')).toBe(true);
    const file = await page.evaluate(() => JSON.parse(localStorage.getItem('ka3.save.v2') ?? 'null'));
    expect(file.slots[0].chapterComplete).toBe(true);
    expect(file.slots[1].room).toBe('schleuse');
  });
  expect(errors).toEqual([]);
});

/** The Regie just before the hint: both wings, the row, the bench and the rehearsal done. */
async function seedRegieBeforeHint(page: Page): Promise<void> {
  await boot(page);
  const slots = fairArrangements()[0];
  await page.evaluate((b) => {
    window.__ka3.debugK1('regie', {
      // A real save this far has seen the opening and opened Schleuse 0-2 (else loading moves it back).
      flags: { 'k1.intro': true, 'k1.door.opened': true, 'k1.reunion': true, 'k1.offer': true, 'k1.title': true, 'k1.rg.seen': true, 'k1.sample': true, 'k1.rehearsal': true },
      k1: {
        reply: 'hiii',
        order: ['west', 'ost'],
        doppel: { solved: true },
        sperr: { docked: true },
        reihe: { solved: true },
        bench: { slots: b, fair: true, rehearsals: 1, plate: 'Nach dir' },
        hint: { target: 2 },
      },
    });
  }, slots);
  await waitReady(page);
  await page.evaluate(() => window.__ka3.persistNow());
}

const lineIs = (page: Page, part: string) => async () => ((await page.evaluate(() => window.__ka3.ui.dialogue.text as string)) ?? '').includes(part);

async function reloadAndContinue(page: Page): Promise<void> {
  await page.reload();
  await page.waitForFunction(() => window.__ka3?.mode === 'menu', null, { timeout: 90_000 });
  await continueGame(page);
  await waitReady(page);
}

test('Kapitel 1: menu mid-cutscene, reloads during both calls and the live draw', async ({ page }) => {
  test.setTimeout(420_000);
  const errors = collectErrors(page);
  await seedRegieBeforeHint(page);

  // The hint call: send two decoys, reload while the camera call is still playing.
  await use(page, 'desk', undefined, { panel: true });
  await expect(page.locator('#k1-hintcam')).toBeVisible();
  const d = decoys(fairArrangements()[0], 2)!;
  await hit(page, 'stand.r');
  await hit(page, `bird.${d.r}`);
  await hit(page, 'stand.v');
  await hit(page, `bird.${d.v}`);
  await act(page, 'send');
  await play(page, { until: lineIs(page, 'Kamera surrt') });
  await reloadAndContinue(page);
  expect((await k1(page)).hint.sent).toBe(true);
  expect((await k1(page)).hint.r).toBe(d.r);
  expect(await page.evaluate(() => !document.body.classList.contains('cinematic') && !window.__ka3.scene.inputLocked)).toBe(true);

  // The live draw is stored before anything moves: a reload keeps the same bird.
  await use(page, 'desk', undefined, { until: lineIs(page, 'verdeckte Wähler') });
  const target = (await k1(page)).live.target;
  expect(target).not.toBeNull();
  await reloadAndContinue(page);
  expect((await k1(page)).live).toEqual({ target, done: false });
  const live = await use(page, 'desk');
  expect((await k1(page)).live).toEqual({ target, done: true });
  expect(live.join('\n')).toContain('Namensschild');

  // Quitting to the main menu in the middle of the closing scene stops that scene for good.
  await use(page, 'desk', undefined, { until: lineIs(page, 'Weißt du') });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Speichern & Hauptmenü/ }).click();
  await page.waitForFunction(() => window.__ka3.mode === 'menu');
  await page.waitForTimeout(3000);
  const quiet = await page.evaluate(() => ({
    dialogue: window.__ka3.ui.dialogue.open as boolean,
    ending: !!document.querySelector('#ending'),
    cinematic: document.body.classList.contains('cinematic'),
    shift: window.__ka3.state.flag('k1.shift') as boolean,
  }));
  expect(quiet).toEqual({ dialogue: false, ending: false, cinematic: false, shift: false });
  await continueGame(page);
  await waitReady(page);
  expect(await page.evaluate(() => window.__ka3.scene.inputLocked)).toBe(false);

  // The final call: reload while FERNLEITUNG waits to be answered. The call is not lost.
  await use(page, 'desk', undefined, { until: async () => (await page.locator('.dialogue .choices button[data-choice="take"]').count()) > 0 });
  expect(await flag(page, 'k1.quiet')).toBe(true);
  await reloadAndContinue(page);
  expect(await flag(page, 'k1.shift')).toBe(false);
  const hosts = await page.evaluate(() => ['r3mi', 'vtgm'].filter((id) => window.__ka3.scene.actor(id)));
  expect(hosts).toEqual([]);
  const call = await closeShift(page);
  expect(call.join('\n')).toContain('FERNLEITUNG');
  expect(call.join('\n')).toContain('ohne mich zu fragen');
  expect(errors).toEqual([]);
});
