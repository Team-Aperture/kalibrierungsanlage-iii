import { expect, test, type Page } from '@playwright/test';
import { collectErrors } from './helpers';
import { act, afterPanel, flag, go, hit, lineIs, play, reloadAndContinue, use, waitReady } from './k1helpers';
import { k4, panelOf, seedK4, solveGirlande, solveKreuz, solveLeine, solveSchatten, solveStandpunkt, solveStichprobe, solveVersteck, solveZollstock, solveZwei, startK4, type BoardId } from './k4helpers';
import { darkroom, evening, handles, hiding, LONG, sector, signs, verdict, wall, type Said } from './k4route';
import { K4_STEPS } from '../unit/k4steps';
import { RUECKSEITEN } from '../../src/state/k4';
import { defaultSave } from '../../src/state/save';

const back = (page: Page, said: Said) => async (): Promise<void> => void said.push(...(await go(page, 'rueckgang', 'rueckgang', LONG)));

test('Kapitel 4: the whole chapter, from noon to midnight', async ({ page }) => {
  test.setTimeout(1_800_000);
  const errors = collectErrors(page);
  const said: Said = [];
  await startK4(page);
  await test.step('hiding, and the inspector', () => hiding(page, said));
  await test.step('the signs', () => signs(page, said));
  await back(page, said)();
  await test.step('the ruler', () => handles(page, said));
  expect(await flag(page, 'k4.zwei')).toBe(true);
  await test.step('the sector', () => sector(page, said));
  await back(page, said)();
  await test.step('the wall', () => wall(page, said));
  await test.step('light, sentence, eye', () => evening(page, said, { lamp: 'lampe', plan: 'turm' }));
  await test.step('red light', () => darkroom(page, said));
  await test.step('the verdict', () => verdict(page, said, 'uns'));
  // Whatever anybody guesses, the answer is always the same.
  expect(said.filter((l) => l.includes('Fast.')).length).toBeGreaterThanOrEqual(2);
  // The old picture and the new one hang next to each other twice, and the second time both have a date.
  expect(said.filter((l) => l.startsWith('<k4-paar>'))).toHaveLength(2);
  expect(errors).toEqual([]);
});

/** Looks at things that nobody has to look at; every one of them has something to say. */
async function look(page: Page, said: Said, ...ids: string[]): Promise<void> {
  for (const id of ids) {
    // Whoever has a board to offer opens that with a plain tap, so this asks for the conversation.
    const lines = await use(page, id, id.startsWith('actor:') ? 'talk' : 'look', LONG);
    expect(lines.length, `${id} has something to say`).toBeGreaterThan(0);
    said.push(...lines);
  }
}
/** The mirror goes behind something, and what is written there counts. */
async function behind(page: Page, said: Said, prop: string, id: string, choose: string[] = []): Promise<void> {
  const lines = await use(page, prop, 'back', { ...LONG, choose });
  expect(lines.length, `the back of ${prop}`).toBeGreaterThan(0);
  expect((await k4(page)).rueckseiten).toContain(id);
  said.push(...lines);
}
const here = (page: Page, ...ids: string[]) => page.evaluate((x) => x.filter((id) => !!window.__ka3.scene.actor(id)?.visible), ids);
const ALL = ['r3mi', 'vtgm', 'gun', 'zottl', 'h1', 'hatzz', 'crow'];

test('Kapitel 4: the other way round, with everything nobody has to do', async ({ page }) => {
  test.setTimeout(1_800_000);
  const errors = collectErrors(page);
  const said: Said = [];
  await startK4(page);
  await test.step('the foyer, while everybody is not there', () =>
    hiding(page, said, async () => {
      await look(page, said, 'blende.0', 'blende.1', 'blende.2', 'blende.3', 'blende.4', 'blende.5', 'blende.6', 'glastuer', 'plakat', 'tresen', 'tv', 'palme');
      said.push(...(await use(page, 'tresen', undefined, LONG)), ...(await use(page, 'tresen', 'ring', LONG)));
      // Without a mirror nothing has a back.
      expect(await page.evaluate(() => window.__ka3.state.data.inventory)).toEqual([]);
    }));
  await test.step('behind the flats: everything that is lying about, and everybody', async () => {
    await look(page, said, 'rueck.1', 'rueck.2', 'rueck.4', 'rueck.5', 'tisch', 'lehnt', 'rad', 'staender', 'verbot');
    for (const id of ['haufen.ordner', 'haufen.karton', 'haufen.nichts', 'haufen.nichts', 'lehnt', 'lehnt']) said.push(...(await use(page, id, 'use', LONG)));
    said.push(...(await use(page, 'rad', 'ring', LONG)));
    expect(await flag(page, 'k4.nichts')).toBe(true);
    await look(page, said, 'actor:r3mi', 'actor:gun', 'actor:pruefer');
    // H1 and HATZZ would like to show something at once. It can wait.
    said.push(...(await use(page, 'actor:h1', undefined, { ...LONG, panel: true })));
    await expect(page.locator(panelOf('zollstock'))).toBeVisible();
    await page.keyboard.press('Escape');
    await waitReady(page);
  });
  await test.step('back to the front: the garland, and three backs', async () => {
    said.push(...(await go(page, 'foyer', 'foyer', LONG)));
    await look(page, said, 'girlande', 'actor:vtgm', 'actor:crow');
    said.push(...(await use(page, 'girlande', undefined, { ...LONG, panel: true })));
    await solveGirlande(page);
    await afterPanel(page, LONG);
    expect((await k4(page)).girlande.solved).toBe(true);
    await behind(page, said, 'blende.0', 'saeule');
    await behind(page, said, 'plakat', 'plakat');
    await behind(page, said, 'palme', 'palme');
    await back(page, said)();
  });
  await test.step('the ruler first', async () => {
    await handles(page, said);
    expect(await flag(page, 'k4.zwei')).toBe(false);
    await look(page, said, 'actor:h1', 'actor:hatzz', 'actor:pruefer');
  });
  await test.step('the signs second', async () => {
    await signs(page, said);
    await look(page, said, 'regal', 'bank', 'eimer', 'staffelei', 'haufen', 'wand', 'regeln', 'hinweisschild', 'haengt.0', 'haengt.3', 'actor:zottl');
    await behind(page, said, 'hinweisschild', 'hinweisschild');
    await back(page, said)();
    expect(await flag(page, 'k4.zwei')).toBe(true);
  });
  await test.step('the wall before the ladder', async () => {
    await wall(page, said);
    expect(await flag(page, 'k4.alle')).toBe(false);
    await look(page, said, 'rueckwand', 'leinwand', 'loch', 'spiegel', 'leise', 'noten', 'kurbeln', 'turm', 'eimer', 'staender', 'lampe', 'dinge', 'bretter', 'ablauf', 'actor:crow', 'actor:zottl', 'actor:pruefer');
    await behind(page, said, 'spiegel', 'spiegel');
  });
  await test.step('Kammer 04 before it is finished', async () => {
    said.push(...(await go(page, 'kammer', 'kammer', LONG)));
    expect(await flag(page, 'k4.kammer')).toBe(true);
    await look(page, said, 'link.hinweis', 'link.anfang', 'ueberschrift', 'feld', 'anleitung', 'quelltext', 'zeiger', 'kasten', 'knopf.senden', 'knopf.zurueck', 'knopf.route', 'actor:vtgm');
    for (const id of ['link.hinweis', 'knopf.senden', 'knopf.zurueck', 'knopf.route']) said.push(...(await use(page, id, 'use', LONG)));
    await behind(page, said, 'zeiger', 'zeiger');
    await behind(page, said, 'knopf.senden', 'knopf');
    said.push(...(await go(page, 'buehne', 'buehne', LONG)));
    await back(page, said)();
  });
  await test.step('the sector, and the smallest cache of the house', async () => {
    await sector(page, said);
    await look(page, said, 'fass', 'pult', 'schild', 'lampe', 'pflanze', 'rohr', 'eimer', 'tafel', 'ort', 'ordner', 'striche', 'kasten', 'actor:pruefer');
    // One may leave it where it is.
    await behind(page, said, 'kasten', 'textkasten', ['zu']);
    expect(await flag(page, 'k4.dose')).toBe(false);
    await behind(page, said, 'kasten', 'textkasten', ['auf']);
    expect(await flag(page, 'k4.dose')).toBe(true);
    const again = await use(page, 'kasten', 'back', { ...LONG, choose: ['auf'] });
    expect(again.join(' ')).toContain('Heute hier. Mit Spiegel.');
    await back(page, said)();
  });
  await test.step('everybody is on the stage', async () => {
    said.push(...(await go(page, 'buehne', 'buehne', LONG)));
    expect(await here(page, 'r3mi', 'vtgm', 'gun', 'zottl', 'crow', 'pruefer')).toHaveLength(6);
    await look(page, said, 'actor:r3mi', 'actor:vtgm', 'actor:gun', 'actor:zottl', 'actor:crow', 'actor:pruefer', 'leiter');
    await evening(page, said, {
      lamp: 'actor:gun',
      plan: 'actor:pruefer',
      walk: true,
      between: async () => {
        // The rest of the audience is at the front, and from there one gets to the foyer now.
        said.push(...(await go(page, 'kammer', 'kammer', LONG)));
        expect(await here(page, 'h1', 'hatzz')).toHaveLength(2);
        await look(page, said, 'actor:h1', 'actor:hatzz');
        said.push(...(await go(page, 'foyer', 'foyer', LONG)), ...(await go(page, 'kammer', 'kammer', LONG)), ...(await go(page, 'buehne', 'buehne', LONG)));
      },
    });
  });
  await test.step('red light, and the ninth back', async () => {
    await darkroom(page, said);
    await look(page, said, 'tisch', 'leine', 'vergr', 'regal', 'uhr', 'schalter', 'hocker');
    await behind(page, said, 'uhr', 'uhr');
    expect((await k4(page)).rueckseiten).toHaveLength(RUECKSEITEN.length);
    expect(await flag(page, 'k4.rueck9')).toBe(true);
  });
  await test.step('the verdict', () => verdict(page, said, 'naechste'));
  await test.step('after the chapter: turn the card, stay, and look around', async () => {
    await page.click('#btn-wenden');
    await expect(page.locator('.k4-karte.gewendet')).toContainText('KAPITEL 5');
    await expect(page.locator('.k4-karte.gewendet')).toContainText('Das hier war die zehnte');
    await page.click('#btn-stay');
    await waitReady(page);
    expect(await here(page, ...ALL, 'pruefer')).toHaveLength(ALL.length);
    await look(page, said, ...ALL.map((id) => `actor:${id}`), 'blende.0', 'blende.6', 'ausst.heft', 'ausst.schild', 'ausst.karten', 'ausst.ordner', 'ausst.griff', 'ausst.karton', 'girlande', 'glastuer', 'tv');
    said.push(...(await use(page, 'tresen', undefined, LONG)));
    for (const [exit, room] of [['kammer', 'kammer'], ['buehne', 'buehne'], ['rueckgang', 'rueckgang'], ['foyer', 'foyer']]) said.push(...(await go(page, exit, room, LONG)));
    await use(page, 'glastuer', 'ende', { until: async () => (await page.locator('#ending').count()) > 0 });
    await expect(page.locator('#ending')).toContainText('KAPITEL 4 ABGESCHLOSSEN');
  });
  expect(errors).toEqual([]);
});

/** The state right after one of the steps of the story, as the unit tests use it. */
async function at(page: Page, step: string, room: string, arrival: string, mut: (d: ReturnType<typeof defaultSave>) => void = () => undefined): Promise<void> {
  const d = defaultSave(4);
  for (const s of K4_STEPS.slice(0, K4_STEPS.findIndex((x) => x.name === step) + 1)) s.apply(d);
  mut(d);
  await seedK4(page, room, Object.keys(d.flags), d.k4 as unknown as Record<string, unknown>, arrival);
  await page.evaluate(() => window.__ka3.persistNow());
}

/**
 * Every scene, left in the middle: the game is closed at `line` and opened again. Then the scene is
 * told once more from its beginning, and at its end the story has moved on. A board in between is solved.
 */
interface Middle {
  name: string;
  step: string;
  mut?: (d: ReturnType<typeof defaultSave>) => void;
  room: string;
  arrival: string;
  line: string;
  /** What starts the scene, if it doesn't start by itself. */
  start?: string;
  flag: string;
  board?: BoardId;
}
const NOON: Middle[] = [
  { name: 'one by one, by name', step: 'everybody hides', mut: (d) => (d.k4.versteck.solved = true), room: 'foyer', arrival: 'start', line: 'Ich bin NICHT DA', flag: 'k4.hinten' },
  { name: 'the inspector', step: 'found', room: 'rueckgang', arrival: 'fromFoyer', line: 'Fast.', flag: 'k4.treffen' },
  { name: 'the shelf', step: 'the inspector', room: 'schilder', arrival: 'fromRueckgang', line: 'Welche Schilder würden Sie umdrehen', flag: 'k4.schilder', board: 'stichprobe' },
  { name: 'a wet sign', step: 'the inspector', mut: (d) => ((d.k4.stichprobe.solved = true), (d.flags['k4.schilder'] = true)), room: 'schilder', arrival: 'fromRueckgang', line: 'Vielleicht steht er hinten drauf', flag: 'k4.schild' },
  { name: 'the table', step: 'the inspector', room: 'rueckgang', arrival: 'fromSchilder', line: 'Vom Radl habe ich nur eins', start: 'tisch', flag: 'k4.tuer', board: 'zollstock' },
];
const AFTERNOON: Middle[] = [
  { name: 'four handles', step: 'the ruler', room: 'rueckgang', arrival: 'fromSchilder', line: 'Er ist ganz KLEIN', flag: 'k4.griffe' },
  { name: 'half way', step: 'the handles', room: 'rueckgang', arrival: 'fromSchilder', line: 'Das hab ich jetzt LAUT gesagt', flag: 'k4.zwei' },
  { name: 'fourteen folders', step: 'half way', room: 'sektor', arrival: 'fromRueckgang', line: 'Welche TRITTLEITER', flag: 'k4.sektor', board: 'standpunkt' },
  { name: 'the ladder comes along', step: 'the sector', room: 'sektor', arrival: 'fromRueckgang', line: 'Das macht er immer', flag: 'k4.leiter' },
  { name: 'the boards', step: 'the ladder', room: 'buehne', arrival: 'fromRueckgang', line: 'die Hände gezittert', flag: 'k4.buehne', board: 'zwei' },
  { name: 'everybody', step: 'the boards', room: 'buehne', arrival: 'fromRueckgang', line: 'Kannst du verlieren', flag: 'k4.alle' },
];
const NIGHT: Middle[] = [
  { name: 'the rehearsal', step: 'shadows', room: 'buehne', arrival: 'fromRueckgang', line: 'Zwei Dinge, die sich verdecken', flag: 'k4.probe' },
  { name: 'who was it', step: 'the cross', room: 'buehne', arrival: 'fromRueckgang', line: 'Dafür ist es zu klein', flag: 'k4.kreuz' },
  { name: 'the picture', step: 'who was it', room: 'buehne', arrival: 'fromRueckgang', line: 'Ich steh noch', start: 'kreuz', flag: 'k4.foto' },
  { name: 'red light', step: 'the picture', room: 'dunkelkammer', arrival: 'fromRueckgang', line: 'Ich wollte nicht stören', flag: 'k4.dunkel', board: 'leine' },
  { name: 'the ring', step: 'the picture', mut: (d) => ((d.k4.leine.solved = true), (d.flags['k4.dunkel'] = true)), room: 'dunkelkammer', arrival: 'fromRueckgang', line: 'Ich nehme einen anderen Weg', flag: 'k4.ring' },
];

async function middles(page: Page, list: Middle[]): Promise<void> {
  const errors = collectErrors(page);
  for (const m of list)
    await test.step(m.name, async () => {
      await at(page, m.step, m.room, m.arrival, m.mut);
      const start = (o: Parameters<typeof play>[1]) => (m.start ? use(page, m.start, undefined, o) : play(page, o));
      await start({ ...LONG, until: lineIs(page, m.line) });
      const story = K4_STEPS.map((s) => s.name).indexOf(m.step);
      expect(story).toBeGreaterThanOrEqual(0);
      await reloadAndContinue(page);
      // Not only its end: nothing of what was still to come may be lost.
      expect(await page.evaluate((f) => window.__ka3.state.data.flags[f] === true, m.flag), `${m.name}: told to its end only once`).toBe(false);
      const again = await start({ ...LONG, until: () => page.evaluate((f) => window.__ka3.state.data.flags[f] === true, m.flag) });
      expect(again.join(' '), m.name).toContain(m.line);
      await play(page, { ...LONG, panel: true });
      if (m.board) {
        await expect(page.locator(panelOf(m.board))).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.locator(panelOf(m.board))).toHaveCount(0);
      }
      const s = await page.evaluate(() => ({ locked: window.__ka3.scene.inputLocked as boolean, cinematic: document.body.classList.contains('cinematic'), forced: window.__ka3.scene.overrideLight as string | null }));
      expect(s).toEqual({ locked: false, cinematic: false, forced: null });
    });
  expect(errors).toEqual([]);
}
test('Kapitel 4, reloaded in the middle: noon', async ({ page }) => {
  test.setTimeout(900_000);
  await middles(page, NOON);
});
test('Kapitel 4, reloaded in the middle: the afternoon', async ({ page }) => {
  test.setTimeout(900_000);
  await middles(page, AFTERNOON);
});
test('Kapitel 4, reloaded in the middle: the evening', async ({ page }) => {
  test.setTimeout(900_000);
  await middles(page, NIGHT);
});

test('Kapitel 4, reloaded: field nine is asked once, and the farewell is told to its end', async ({ page }) => {
  test.setTimeout(600_000);
  const errors = collectErrors(page);
  await at(page, 'the ring', 'foyer', 'fromRueckgang');
  await play(page, { ...LONG, choose: ['spieler3'], until: () => flag(page, 'k4.urteil') });
  await play(page, { ...LONG, until: lineIs(page, 'Und wo soll ich mich hinstellen') });
  await reloadAndContinue(page);
  const said = await play(page, { ...LONG, until: lineIs(page, 'Das habt ihr schön gemacht') });
  expect(said.filter((l) => l.startsWith('['))).toEqual([]);
  expect((await k4(page)).fuerWen).toBe('spieler3');
  await reloadAndContinue(page);
  await play(page, { ...LONG, until: async () => (await page.locator('#ending').count()) > 0 });
  await expect(page.locator('#ending')).toContainText('KAPITEL 4 ABGESCHLOSSEN');
  // Whoever closes the game now finds the chapter finished in the list.
  await page.reload();
  await page.waitForFunction(() => window.__ka3?.mode === 'menu', null, { timeout: 90_000 });
  await page.click('#btn-chapters');
  await expect(page.locator('#chapters')).toContainText('BITTE WENDEN');
  await expect(page.locator('#btn-chapter-4-replay')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the letter at the back of the page is there, and stays shut for the wrong words', async ({ page }) => {
  const errors = collectErrors(page);
  const console_: string[] = [];
  page.on('console', (m) => void (m.type() === 'info' && console_.push(m.text())));
  await page.goto('./');
  await expect.poll(() => console_.join(' ')).toContain('Quelltext');
  // The note survives the build: that is where people look.
  expect(await (await page.request.get('./')).text()).toContain('Ich mache es jedes Mal.');
  await page.evaluate(() => (window as unknown as { bw: (...w: string[]) => void }).bw('bitte', 'wenden'));
  await expect.poll(() => console_.join(' '), { timeout: 20_000 }).toContain('Fast.');
  await page.evaluate(() => (window as unknown as { bw: (...w: string[]) => void }).bw());
  await expect.poll(() => console_.join(' ')).toContain('Zwei Wörter, bitte.');
  await expect(page.locator('#reader, .reader')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Kapitel 4, reloaded: every board keeps its last move', async ({ page }) => {
  test.setTimeout(900_000);
  const errors = collectErrors(page);
  const boards: Array<{ id: BoardId; step: string; room: string; prop: string; verb?: string; move: () => Promise<void>; solve: (p: Page) => Promise<void>; flag: string }> = [
    { id: 'versteck', step: 'everybody hides', room: 'foyer', prop: 'blende.0', move: async () => (await hit(page, 'w.gun'), hit(page, 'k.1')), solve: solveVersteck, flag: 'k4.hinten' },
    { id: 'stichprobe', step: 'the inspector', room: 'schilder', prop: 'regal', move: () => hit(page, 's.1'), solve: solveStichprobe, flag: 'k4.schild' },
    { id: 'zollstock', step: 'the inspector', room: 'rueckgang', prop: 'tisch', move: () => act(page, 'g1'), solve: solveZollstock, flag: 'k4.griffe' },
    { id: 'standpunkt', step: 'half way', room: 'sektor', prop: 'tafel', move: async () => (await hit(page, 't.3.2'), hit(page, 't.1.0')), solve: solveStandpunkt, flag: 'k4.leiter' },
    { id: 'zwei', step: 'half way', room: 'buehne', prop: 'bretter', move: async () => (await hit(page, 'v.0'), hit(page, 'v.1')), solve: solveZwei, flag: 'k4.wand' },
    // A tap on the shelf puts the thing on the sheet; its shadow is dragged to its place afterwards.
    { id: 'schatten', step: 'everybody is there', room: 'buehne', prop: 'lampe', verb: 'use', move: () => hit(page, 'd.stab'), solve: solveSchatten, flag: 'k4.probe' },
    { id: 'kreuz', step: 'the rehearsal', room: 'buehne', prop: 'turm', verb: 'use', move: () => hit(page, 't.6.6'), solve: solveKreuz, flag: 'k4.kreuz' },
    { id: 'leine', step: 'the picture', room: 'dunkelkammer', prop: 'leine', move: async () => (await hit(page, 't.b'), hit(page, 'p.0')), solve: solveLeine, flag: 'k4.ring' },
  ];
  for (const b of boards)
    await test.step(b.id, async () => {
      const first: Record<string, string> = { stichprobe: 'k4.schilder', zollstock: 'k4.tuer', standpunkt: 'k4.sektor', zwei: 'k4.buehne', leine: 'k4.dunkel' };
      await at(page, b.step, b.room, 'saved', (d) => void (first[b.id] && (d.flags[first[b.id]] = true)));
      await use(page, b.prop, b.verb, { ...LONG, panel: true });
      await expect(page.locator(panelOf(b.id))).toBeVisible();
      const before = JSON.stringify((await k4(page))[b.id]);
      await b.move();
      const moved = JSON.stringify((await k4(page))[b.id]);
      expect(moved, `${b.id} took the move`).not.toBe(before);
      await page.keyboard.press('Escape');
      await expect(page.locator(panelOf(b.id))).toHaveCount(0);
      await reloadAndContinue(page);
      expect(JSON.stringify((await k4(page))[b.id])).toBe(moved);
      await use(page, b.prop, b.verb, { ...LONG, panel: true });
      await b.solve(page);
      await play(page, { ...LONG, until: () => flag(page, b.flag) });
    });
  expect(errors).toEqual([]);
});
