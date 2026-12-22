import { expect, test } from '@playwright/test';
import { boot, clickObject, clickWorld, collectErrors, holdKey, info, newGame, waitIdle, wakeUp } from './helpers';
import { act, afterPanel, checkPanel, flag, go, hit, play, reloadAndContinue, use, waitReady } from './k1helpers';
import { goal, k0, playK0, press, seedK0, solveNet, solveShelf } from './k0helpers';
import { ECHTE } from '../../src/state/k0';

const said = (lines: string[]): string => lines.join(' ').replace(/\s+/g, ' ');

test('Kapitel 0: moving, looking, the bag, and two boards that survive everything', async ({ page }) => {
  test.setTimeout(420_000);
  const errors = collectErrors(page);
  await boot(page);
  const t0 = Date.now();
  await newGame(page);
  expect(Date.now() - t0, 'first interactive moment').toBeLessThan(30_000);
  expect((await info(page)).renderer).toBe('webgl');

  await test.step('keyboard movement in all directions', async () => {
    const screen = async () => {
      const p = (await info(page)).player!;
      return { sx: p.x - p.y, sy: (p.x + p.y) / 2 };
    };
    for (const [key, axis, sign] of [
      ['KeyD', 'sx', 1],
      ['KeyA', 'sx', -1],
      ['KeyW', 'sy', -1],
      ['KeyS', 'sy', 1],
      ['ArrowRight', 'sx', 1],
      ['ArrowUp', 'sy', -1],
    ] as const) {
      const a = await screen();
      await holdKey(page, key, 350);
      const b = await screen();
      expect((b[axis] - a[axis]) * sign, key).toBeGreaterThan(4);
    }
    // Diagonal (two keys) follows an iso axis.
    // Measured only while both are down: on a slow machine the moment between two key events is a step of its own.
    await page.keyboard.down('KeyD');
    await page.keyboard.down('KeyS');
    await page.waitForTimeout(60);
    const a = (await info(page)).player!;
    await page.waitForTimeout(350);
    const b = (await info(page)).player!;
    await page.keyboard.up('KeyD');
    await page.keyboard.up('KeyS');
    expect(b.x - a.x).toBeGreaterThan(4);
    expect(Math.abs(b.y - a.y)).toBeLessThan(2);
  });

  await test.step('walking into walls is blocked', async () => {
    await holdKey(page, 'KeyA', 2500);
    await holdKey(page, 'KeyW', 2500);
    const p = (await info(page)).player!;
    expect(p.x).toBeGreaterThanOrEqual(4.4);
    expect(p.y).toBeGreaterThanOrEqual(4.4);
  });

  await test.step('click-to-move, rapid retargeting and unreachable targets', async () => {
    await clickWorld(page, 60, 140);
    await page.waitForTimeout(150);
    await clickWorld(page, 150, 60);
    await page.waitForTimeout(150);
    await clickWorld(page, 130, 140);
    await waitIdle(page);
    let p = (await info(page)).player!;
    expect(Math.hypot(p.x - 130, p.y - 140)).toBeLessThan(2.5);
    // Around the transformer (path finding, never through solids).
    await clickWorld(page, 140, 30);
    await waitIdle(page);
    p = (await info(page)).player!;
    expect(Math.hypot(p.x - 140, p.y - 30)).toBeLessThan(2.5);
    // Outside the room: walks to the closest reachable spot, no teleport, no crash.
    await clickWorld(page, 205, 120);
    await waitIdle(page);
    p = (await info(page)).player!;
    expect(p.x).toBeLessThanOrEqual(192);
    expect(p.y).toBeLessThanOrEqual(160);
  });

  await test.step('nobody touches anything here without having reported for duty', async () => {
    await expect(goal(page)).toContainText('piept ein Bildschirm');
    expect(said(await use(page, 'shelf'))).toContain('BITTE MELDEN SIE SICH ERST ZUM DIENST');
    expect(said(await use(page, 'panel'))).toContain('BITTE MELDEN SIE SICH ERST ZUM DIENST');
    await expect(page.locator('.puzzle.k1')).toHaveCount(0);
  });

  await test.step('T-01 has been expecting the late shift', async () => {
    const lines = said(await use(page, 'terminal'));
    for (const part of ['SIE SIND ZU SPÄT', '112 BESCHWERDEN', 'OB JEMAND DA IST', 'Ich geh dann mal an die Arbeit', 'SEIT 151 TAGEN NICHT GEHÖRT']) expect(lines).toContain(part);
    expect(await flag(page, 'k0.dienst')).toBe(true);
    await expect(goal(page)).toContainText('Regal R-2');
    await page.evaluate(() => void window.__ka3.scene.interact('terminal', 'list'));
    await expect(page.locator('.terminal-view')).toContainText(/3\. MILCH \.+ OFFEN/, { timeout: 20_000 });
    await page.keyboard.press('Escape');
    await play(page);
  });

  await test.step('right click = inspect; notes are read out once', async () => {
    await clickObject(page, 'machine', { right: true });
    expect(said(await play(page))).toContain('NICHT ABSCHALTEN');
    const again = said(await use(page, 'machine', 'look'));
    expect(again).not.toContain('NICHT ABSCHALTEN');
    expect(again).toContain('Die Anzeige ist dunkel');
  });

  await test.step('the shelf: what is wrong and why, hints one at a time, keyboard, closing and reloading', async () => {
    await use(page, 'shelf', undefined, { panel: true });
    const out = page.locator('#k1-regal .readout');
    // Early shift is happy already; late at night something would tip over.
    await expect(out).toContainText('Früh: alles richtig');
    await expect(out).toContainText('Die größere Dose gehört nach unten');
    await checkPanel(page);
    const before = (await k0(page)).regal.order;
    await hit(page, 'p.0');
    await expect(out).toContainText('ist ausgewählt');
    await hit(page, 'p.1');
    const after = (await k0(page)).regal.order;
    expect(after).toEqual([before[1], before[0], ...before.slice(2)]);
    await expect(out).toContainText('Im Alphabet ist es umgekehrt');
    await page.getByRole('button', { name: /Hilfe holen 1/ }).click();
    await expect(page.locator('#k1-regal')).toContainText('Zwei Dosen stehen oben');
    await expect(page.locator('#k1-regal')).not.toContainText('HAKEN (1) steht oben links');
    expect((await k0(page)).regal.help).toBe(1);
    // The keyboard swaps too.
    await page.locator('.puzzle.k1 .tile-btn').first().focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    expect((await k0(page)).regal.order).toEqual(before);
    await hit(page, 'p.2');
    await hit(page, 'p.3');
    const left = (await k0(page)).regal.order;
    await page.keyboard.press('Escape');
    await expect(page.locator('.puzzle.k1')).toHaveCount(0);
    await reloadAndContinue(page);
    expect((await k0(page)).regal).toMatchObject({ round: 0, order: left, help: 1, solved: false });
    // The two notes are not read out again.
    expect(await use(page, 'shelf', undefined, { panel: true })).toEqual([]);
    await solveShelf(page);
    expect(said(await afterPanel(page))).toContain('ORDNUNG NACH FRÜH: JA. ORDNUNG NACH NACHT: JA.');
    expect((await info(page)).inventory).toEqual(['sicherung']);
    // Going back does not hand out another one, but there is something on the backs of the notes.
    expect(said(await use(page, 'shelf'))).toContain('Muss ja');
    expect((await info(page)).inventory).toEqual(['sicherung']);
  });

  await test.step('use the fuse from the inventory on the panel', async () => {
    await clickWorld(page, 88, 18);
    await waitIdle(page);
    await page.keyboard.press('KeyI');
    await expect(page.locator('#inventory')).toBeVisible();
    await expect(page.locator('#inventory')).toContainText('Sicherung F3');
    await page.getByRole('button', { name: /Benutzen mit/ }).click();
    await play(page, { panel: true });
    await expect(page.locator('#k1-kaffee')).toBeVisible();
    expect((await info(page)).inventory).toEqual([]);
    expect(await flag(page, 'fuse.inserted')).toBe(true);
  });

  await test.step('the net: too much at once, everything off again, and half of it saved', async () => {
    const out = page.locator('#k1-kaffee .readout');
    await checkPanel(page);
    await expect(out).toContainText('Noch ist alles aus');
    // The first device leaves too little for the biggest one.
    await hit(page, 'd.0');
    await hit(page, 'd.2');
    await expect(out).toContainText('der Notstrom schafft nur 8');
    expect((await k0(page)).kaffee.on).toEqual([0]);
    await act(page, 'reset');
    await expect(out).toContainText('Noch ist alles aus');
    await hit(page, 'd.2');
    expect((await k0(page)).kaffee.on).toEqual([2]);
    await page.getByRole('button', { name: /Schließen/ }).click();
    await play(page);
    await reloadAndContinue(page);
    expect((await k0(page)).kaffee).toMatchObject({ round: 0, on: [2], solved: false });
    expect((await info(page)).doors.schleuse01).toBe('LOCKED');
    await expect(goal(page)).toContainText('Verteiler V-2');
  });

  await test.step('everything runs, and the room responds', async () => {
    await use(page, 'panel', undefined, { panel: true });
    await solveNet(page);
    const lines = said(await afterPanel(page));
    expect(lines).toContain('KAFFEEMASCHINE: LÄUFT');
    expect(lines).toContain('MESSWERK M-3 MELDET: 1.');
    const s = await info(page);
    expect(s.light).toBe('lit');
    expect(s.doors.schleuse01).toBe('OPEN');
    // Once is enough.
    expect(said(await use(page, 'panel'))).toContain('Sechs grüne Lämpchen');
    await expect(page.locator('.puzzle.k1')).toHaveCount(0);
    await reloadAndContinue(page);
    expect((await info(page)).doors.schleuse01).toBe('OPEN');
    expect((await info(page)).light).toBe('lit');
  });

  await test.step('out into the gallery, where the gate blocks the way', async () => {
    await go(page, 'exit', 'schleuse');
    await reloadAndContinue(page);
    expect((await info(page)).room).toBe('schleuse');
    await clickWorld(page, 240, 24);
    await waitIdle(page);
    expect((await info(page)).player!.x).toBeLessThan(176);
    // Somebody has the key to your own locker.
    expect(said(await use(page, 'locker'))).toContain('BESCHWERDEN');
    expect((await info(page)).inventory).toEqual([]);
  });

  expect(errors, errors.join('\n')).toEqual([]);
});

test('Kapitel 0: the whole late shift, with all seven complaints settled, and on into Kapitel 1', async ({ page }) => {
  test.setTimeout(600_000);
  const errors = collectErrors(page);
  await boot(page);
  await newGame(page);

  await test.step('from the first bell to the signal', async () => {
    const lines = said(await playK0(page, { all: true, entry: 3, comfort: 'bisschen' }));
    for (const part of [
      'AUSSTEHLICH‘ IST KEIN WORT',
      'WELCHES FORMULAR IST FÜR FREUNDLICHKEIT',
      'ICH LEGE ES NEBEN ‚AUSSTEHLICH‘',
      'DIE LAMPE HAT IHRE NACHRICHT BEENDET',
      'Netter Versuch',
      'NR. 58: ERLEDIGT',
      'ALLE SIEBEN BESCHWERDEN SIND ERLEDIGT',
      'WERKZEUG DARF LIEGEN BLEIBEN',
      'Falls du doch kommst',
      'Der dritte Stuhl ist für dich',
      'Kammer 7 hat heute vierzehnmal gedrückt',
      'ALLEIN WAR HIER NIEMAND',
      'WILLKOMMEN, SPÄTSCHICHT',
      'EINGEHENDES SIGNAL',
      'DIESE LAMPE LASSE ICH FÜR SIE AN',
      'DAS IST EIN MESSWERT',
    ])
      expect(lines).toContain(part);
    // The one who sent it stays unknown.
    expect(lines).toContain('QUELLE: NICHT ZUORDENBAR');
    expect((await k0(page)).erledigt).toEqual([...ECHTE]);
    expect((await k0(page)).eintrag).toBe(3);
  });

  await test.step('the chapter ends', async () => {
    await expect(page.locator('#ending')).toContainText('KAPITEL 0 ABGESCHLOSSEN');
    await expect(page.locator('#ending')).toContainText('DIE KALIBRIERUNGSANLAGE III');
    await expect(page.locator('#btn-replay')).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('#btn-next')).toBeFocused({ timeout: 10_000 });
    expect((await info(page)).playTime).toBeGreaterThan(5);
  });

  await test.step('Kapitel 1 starts in the light, and somebody has written back', async () => {
    await page.click('#btn-next');
    await waitReady(page);
    const lines = said(await play(page, { timeout: 120_000 }));
    expect(lines).toContain('MESSWERK M-3 ARBEITET EINWANDFREI');
    expect(await page.evaluate(() => window.__ka3.scene.lightId)).toBe('hall');
    expect((await info(page)).doors.schleuse02).toBe('OPEN');
    const answer = said(await use(page, 'desk'));
    expect(answer).toContain('Und du hast dich hingesetzt');
    expect(answer).toContain('Gleichzeitig');
    expect(await flag(page, 'k0.antwort')).toBe(true);
  });

  await test.step('starting Kapitel 0 again starts everything again', async () => {
    await page.evaluate(() => window.__ka3.showMainMenu());
    await page.click('#btn-chapters');
    await page.click('#btn-chapter-0-replay');
    // It asks first: the finished shift would be gone.
    await page.getByRole('alertdialog').getByRole('button', { name: /^Von vorn/ }).click();
    await wakeUp(page);
    const s = await info(page);
    expect(s.room).toBe('wartungszelle');
    expect(s.inventory).toEqual([]);
    expect(s.doors.schleuse01).toBe('LOCKED');
    expect(await k0(page)).toMatchObject({ erledigt: [], eintrag: null, regal: { solved: false }, welle: { solved: false } });
  });

  expect(errors, errors.join('\n')).toEqual([]);
});

test('Kapitel 0: a save from before the revision goes on in the gallery', async ({ page }) => {
  test.setTimeout(240_000);
  const errors = collectErrors(page);
  // The released game: power is on, nobody has ever heard of a late shift.
  const slot = {
    v: 1,
    chapter: 0,
    room: 'schleuse',
    player: { x: 60, y: 24, facing: 'E' },
    inventory: [],
    flags: { 'intro.done': true, 'fuse.taken': true, 'fuse.inserted': true, 'schleuse.seen': true },
    doors: { schleuse01: 'OPEN', schott02: 'LOCKED', schleuse02: 'LOCKED' },
    puzzles: { energiepfad: { rot: [1, 2, 2, 1, 0, 2, 1, 0, 3], solved: true, hints: 1, moves: 12 } },
    seen: ['terminal'],
    playTime: 700,
    chapterComplete: false,
    hintsUsed: 1,
    savedAt: 1765000000000,
  };
  await page.addInitScript((s) => {
    if (sessionStorage.getItem('seeded')) return;
    localStorage.clear();
    localStorage.setItem('ka3.save.v2', s);
    sessionStorage.setItem('seeded', '1');
  }, JSON.stringify({ v: 2, current: 0, slots: { 0: slot }, savedAt: 1 }));
  await boot(page);
  await page.click('#btn-continue');
  await waitReady(page);
  const lines = said(await play(page, { choose: ['bye'] }));
  expect(lines).toContain('SIE SIND ZU SPÄT');
  expect(lines).toContain('ZWEI DAVON HABEN SIE SCHON ERLEDIGT');
  expect(lines).toContain('SIE HABEN IHN NOCH NIE BENUTZT');
  await expect(goal(page)).toContainText('steht eine Tür offen');
  await go(page, 'pause', 'schichtraum');
  await expect(goal(page)).toContainText('Beschwerden');
  // The way back works as well, and nothing in the cell has been undone.
  await go(page, 'gang', 'schleuse');
  await go(page, 'back', 'wartungszelle');
  expect((await info(page)).light).toBe('lit');
  expect(said(await use(page, 'shelf'))).not.toContain('ORDENTLICHEN REGALEN');
  expect((await info(page)).inventory).toEqual([]);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('Kapitel 0: closing the game anywhere in the handover loses nothing', async ({ page }) => {
  test.setTimeout(300_000);
  const errors = collectErrors(page);
  const FLAGS = ['intro.done', 'k0.dienst', 'k0.regal', 'fuse.taken', 'fuse.inserted', 'schleuse.seen', 'k0.linse', 'k0.raum', 'k0.wand', 'k0.kiste', 'k0.spind', 'locker.open', 'crank.taken', 'crank.in'];
  const done = { solved: true };
  await seedK0(page, 'schleuse', FLAGS, { regal: done, kaffee: done, knick: done, kiste: done }, 'fromZelle');
  await play(page);

  await test.step('in the middle of the shaft', async () => {
    await expect(goal(page)).toContainText('drei Scheiben');
    await use(page, 'gateBox', undefined, { panel: true });
    await hit(page, 'r.1.l');
    const seats = (await k0(page)).welle.seats;
    await reloadAndContinue(page);
    expect((await k0(page)).welle.seats).toEqual(seats);
    await use(page, 'gateBox', undefined, { panel: true });
    // Too early: it jams, and the board says where.
    await press(page, 'crank');
    await expect(page.locator('#k1-welle .readout')).toContainText(/klemmt|hakt|hebt|niemand/i, { timeout: 15_000 });
  });

  await test.step('between the book and the signature, and between the signature and the signal', async () => {
    await page.evaluate(() => {
      const a = window.__ka3;
      a.state.data.k0.welle.solved = true;
      a.state.setFlag('crank.used');
      a.state.setDoor('schott02', 'OPEN');
      a.state.setFlag('k0.buch');
      a.persistNow();
    });
    await reloadAndContinue(page);
    await expect(goal(page)).toContainText('Trag dich');
    // The book is not read out again, and the film does not start again.
    const lines = said(await use(page, 'desk', undefined, { choose: ['eintrag2'], until: () => flag(page, 'signal.active') }));
    expect(lines).not.toContain('Die letzten Seiten');
    expect(lines).toContain('Was schreibst du in die freie Zeile');
    await page.evaluate(() => window.__ka3.persistNow());
    await page.reload();
    await page.waitForFunction(() => window.__ka3?.mode === 'menu', null, { timeout: 90_000 });
    await page.click('#btn-continue');
    // It comes in once more, by itself, and the chapter ends as it should.
    const rest = said(await play(page, { timeout: 120_000, until: () => page.evaluate(() => !!document.querySelector('#ending')) }));
    expect(rest).toContain('EINGEHENDES SIGNAL');
    expect((await k0(page)).eintrag).toBe(2);
    await expect(page.locator('#ending')).toContainText('KAPITEL 0 ABGESCHLOSSEN');
  });
  expect(errors, errors.join('\n')).toEqual([]);
});
