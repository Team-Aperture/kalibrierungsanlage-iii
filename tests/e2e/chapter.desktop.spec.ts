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
    const at = async () => {
      const p = (await info(page)).player!;
      return { x: p.x, y: p.y, sx: p.x - p.y, sy: (p.x + p.y) / 2 };
    };
    // Held until the player has got somewhere, not for a fixed time: a slow machine draws few pictures.
    // Measured only while all keys are down: the moment between two key events can be a step of its own.
    const walk = async (keys: string[], axis: 'x' | 'sx' | 'sy', sign: 1 | -1) => {
      for (const k of keys) await page.keyboard.down(k);
      await page.waitForTimeout(60);
      const a = await at();
      await expect.poll(async () => ((await at())[axis] - a[axis]) * sign, { message: keys.join(' + '), intervals: [60], timeout: 15_000 }).toBeGreaterThan(4);
      const b = await at();
      for (const k of keys) await page.keyboard.up(k);
      await page.waitForTimeout(120);
      return Math.abs(b.y - a.y);
    };
    await walk(['KeyD'], 'sx', 1);
    await walk(['KeyA'], 'sx', -1);
    await walk(['KeyW'], 'sy', -1);
    await walk(['KeyS'], 'sy', 1);
    await walk(['ArrowRight'], 'sx', 1);
    await walk(['ArrowUp'], 'sy', -1);
    // Diagonal (two keys) follows an iso axis.
    expect(await walk(['KeyD', 'KeyS'], 'x', 1)).toBeLessThan(2);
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

  await test.step('nobody touches anything here without having reported at the screen', async () => {
    await expect(goal(page)).toContainText('piept ein Bildschirm');
    expect(said(await use(page, 'shelf'))).toContain('BITTE ZUERST AM BILDSCHIRM MELDEN');
    expect(said(await use(page, 'panel'))).toContain('BITTE ZUERST AM BILDSCHIRM MELDEN');
    await expect(page.locator('.puzzle.k1')).toHaveCount(0);
  });

  await test.step('whoever has never signed off is still there', async () => {
    const lines = said(await use(page, 'terminal'));
    for (const part of ['SIE SIND BEREITS IM GEBÄUDE', 'SEIT 151 TAGEN', 'SECHS STEMPEL UND EINE UNTERSCHRIFT', 'STEMPEL 1 GIBT ES IM LAGER', 'IHR TESTPROTOKOLL', 'Dann fange ich mal an', 'DAS BÜRO SCHLIESST UM 22 UHR']) expect(lines).toContain(part);
    expect(await flag(page, 'k0.laufzettel')).toBe(true);
    expect((await info(page)).inventory).toEqual(['ausweis']);
    await expect(goal(page)).toContainText('Regal R-2');
    await page.evaluate(() => void window.__ka3.scene.interact('terminal', 'list'));
    await expect(page.locator('.terminal-view')).toContainText(/3\. BESCHWERDEN \.+ WAND IM PAUSENRAUM/, { timeout: 20_000 });
    await expect(page.locator('.terminal-view')).toContainText(/ANWESEND \(MESSWERK M-3\) \.+ KEIN STROM/, { timeout: 20_000 });
    await page.keyboard.press('Escape');
    await play(page);
  });

  await test.step('right click = inspect; notes are read out once', async () => {
    await clickObject(page, 'machine', { right: true });
    expect(said(await play(page))).toContain('Auf eine halbe Person genau');
    const again = said(await use(page, 'machine', 'look'));
    expect(again).not.toContain('Auf eine halbe Person genau');
    expect(again).toContain('Die Anzeige ist dunkel');
  });

  await test.step('the shelf: what is wrong and why, hints one at a time, keyboard, closing and reloading', async () => {
    await use(page, 'shelf', undefined, { panel: true });
    const out = page.locator('#k1-regal .readout');
    // One regulation is happy already; the other one is not.
    await expect(out).toContainText('Vorschrift 12 (Alphabet): alles richtig');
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
    // The two regulations are not read out again.
    expect(await use(page, 'shelf', undefined, { panel: true })).toEqual([]);
    await solveShelf(page);
    const lines = said(await afterPanel(page));
    for (const part of ['BEIDE GLEICHZEITIG', 'NACHBESTELLT: 48 STÜCK', 'STEMPEL 1 VON 6']) expect(lines).toContain(part);
    expect((await info(page)).inventory).toEqual(['ausweis', 'sicherung']);
    // Going back does not hand out another one, but there is something on the backs of the regulations.
    expect(said(await use(page, 'shelf'))).toContain('Bei Widersprüchen gilt Vorschrift 13');
    expect((await info(page)).inventory).toEqual(['ausweis', 'sicherung']);
  });

  await test.step('use the fuse from the inventory on the panel', async () => {
    await clickWorld(page, 88, 18);
    await waitIdle(page);
    await page.keyboard.press('KeyI');
    await expect(page.locator('#inventory')).toBeVisible();
    // The badge is in there as well, with its photograph.
    await expect(page.locator('#inventory .desc')).toContainText('niesen');
    await page.locator('#inventory .item', { hasText: 'Sicherung F3' }).click();
    await page.getByRole('button', { name: /Benutzen mit/ }).click();
    await play(page, { panel: true });
    await expect(page.locator('#k1-kaffee')).toBeVisible();
    expect((await info(page)).inventory).toEqual(['ausweis']);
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
    for (const part of ['KAFFEE FÜR DIE TESTPERSON IST FERTIG. ZUM 151. MAL.', 'ANWESEND: 1.', 'STEMPEL 2 VON 6']) expect(lines).toContain(part);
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
    // It is the player's own locker, and the player has no key to it.
    expect(said(await use(page, 'locker'))).toContain('BEI DER RÜCKGABE IHRES TESTAUSWEISES');
    expect((await info(page)).inventory).toEqual(['ausweis']);
  });

  expect(errors, errors.join('\n')).toEqual([]);
});

test('Kapitel 0: all six stamps, with all seven complaints settled, and on into Kapitel 1', async ({ page }) => {
  test.setTimeout(600_000);
  const errors = collectErrors(page);
  await boot(page);
  await newGame(page);

  await test.step('from the first bell to the signal', async () => {
    const lines = said(await playK0(page, { all: true, entry: 3, praise: 'lampe' }));
    for (const part of [
      'SIE SIND BEREITS IM GEBÄUDE',
      '‚AUSSTEHLICH‘ IST KEIN WORT',
      '105 SIND LOB. SIEBEN SIND BESCHWERDEN',
      'Danke fürs Anlassen',
      'BITTE BEWERTEN SIE IHREN KAFFEE',
      'Technisch gesehen habe ich Hallo gesagt',
      'Netter Versuch',
      'NR. 58: ERLEDIGT',
      'ALLE SIEBEN BESCHWERDEN SIND ERLEDIGT',
      'DAS FOTO IST SEHR SCHLECHT',
      'Jetzt steht SPIND auf deinem Handrücken',
      'Danach weitergemacht: jedes Mal',
      'DRITTER ANTRIEB ERKANNT. BEZEICHNUNG: SIE',
      'STEMPEL 6 VON 6',
      'Hat beim Hinausgehen gewinkt. In die falsche Kamera',
      'NACHWEIS ANERKANNT',
      'ANWESEND: 0.',
      'WILLKOMMEN ZURÜCK',
      'EINGEHENDES SIGNAL',
      'Ich lasse das Licht für dich an',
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

  await test.step('Kapitel 1 starts in the light, and the sign-in has been confirmed in writing', async () => {
    await page.click('#btn-next');
    await waitReady(page);
    const lines = said(await play(page, { timeout: 120_000 }));
    expect(lines).toContain('M-3 ARBEITET EINWANDFREI');
    expect(await page.evaluate(() => window.__ka3.scene.lightId)).toBe('hall');
    expect((await info(page)).doors.schleuse02).toBe('OPEN');
    const answer = said(await use(page, 'desk'));
    for (const part of ['VERWECHSLUNGSGEFAHR: KEINE', 'IHR LOB AN: LAMPE ÜBER DER LEITER', 'Es haben sich 105 Geräte nach Ihnen erkundigt']) expect(answer).toContain(part);
    expect(await flag(page, 'k0.bestaetigung')).toBe(true);
  });

  await test.step('starting Kapitel 0 again starts everything again', async () => {
    await page.evaluate(() => window.__ka3.showMainMenu());
    await page.click('#btn-chapters');
    await page.click('#btn-chapter-0-replay');
    // It asks first: the finished chapter would be gone.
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
  // The released game: power is on, nobody has ever heard of a Laufzettel.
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
  expect(lines).toContain('SIE SIND BEREITS IM GEBÄUDE');
  expect(lines).toContain('ZWEI DAVON HABEN SIE SICH SCHON VERDIENT. OHNE ANTRAG');
  expect(lines).toContain('DAS GITTER IST DER AUSGANG FÜR TESTPERSONEN');
  await expect(goal(page)).toContainText('Stempel 3 gibt es im Pausenraum');
  await go(page, 'pause', 'pausenraum');
  await expect(goal(page)).toContainText('Lies die Beschwerden');
  // The way back works as well, and nothing in the cell has been undone.
  await go(page, 'gang', 'schleuse');
  await go(page, 'back', 'wartungszelle');
  expect((await info(page)).light).toBe('lit');
  expect(said(await use(page, 'shelf'))).not.toContain('ORDENTLICHEN REGALEN');
  expect((await info(page)).inventory).toEqual(['ausweis']);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('Kapitel 0: closing the game anywhere on the last few metres loses nothing', async ({ page }) => {
  test.setTimeout(300_000);
  const errors = collectErrors(page);
  const FLAGS = ['intro.done', 'k0.laufzettel', 'k0.regal', 'fuse.taken', 'fuse.inserted', 'schleuse.seen', 'k0.linse', 'k0.raum', 'k0.wand', 'k0.kiste', 'k0.spind', 'locker.open', 'crank.taken', 'crank.in'];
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

  await test.step('between the file and the signature, and between the signature and the signal', async () => {
    await page.evaluate(() => {
      const a = window.__ka3;
      a.state.data.k0.welle.solved = true;
      a.state.setFlag('crank.used');
      a.state.setDoor('schott02', 'OPEN');
      a.state.setFlag('k0.akte');
      a.persistNow();
    });
    await reloadAndContinue(page);
    await expect(goal(page)).toContainText('Unterschreib deinen Laufzettel');
    // The file is not read out again, and the film does not start again.
    const lines = said(await use(page, 'desk', undefined, { choose: ['eintrag2'], until: () => flag(page, 'signal.active') }));
    expect(lines).not.toContain('AKTE TESTPERSON');
    expect(lines).not.toContain('NACHWEIS ANERKANNT');
    expect(lines).toContain('Ich bin hier als');
    expect(lines).toContain('ANSPRÜCHE: KEINE. ERFAHRUNG: ERHEBLICH');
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
