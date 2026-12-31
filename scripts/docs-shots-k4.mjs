// Captures the Kapitel 4 pictures for README and docs
// from a running preview server: npm run build && npm run preview, then node scripts/docs-shots-k4.mjs
import { mkdirSync } from 'node:fs';
import { devices } from '@playwright/test';
import { launch } from './start.mjs';

const BASE = process.env.URL || 'http://localhost:4173/kalibrierungsanlage-iii/?e2e=1';
const OUT = process.env.OUT || 'docs/images/k4';
const ONLY = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const flags = (...ids) => Object.fromEntries(ids.map((id) => [`k4.${id}`, true]));
const solved = (...ids) => Object.fromEntries(ids.map((id) => [id, { solved: true }]));
const FOUND = flags('intro', 'hinten');
const MET = { ...FOUND, ...flags('treffen') };
const HALF = { ...MET, ...flags('schilder', 'schild', 'tuer', 'griffe', 'zwei') };
const WALL = { ...HALF, ...flags('sektor', 'leiter', 'buehne', 'wand') };
const ALL = { ...WALL, ...flags('kammer', 'alle') };
const READY = { ...ALL, ...flags('probe', 'kreuz') };
const RING = { ...READY, ...flags('foto', 'dunkel', 'ring') };
const found = solved('versteck');
const half = { ...found, ...solved('stichprobe', 'zollstock') };
const wall = { ...half, ...solved('standpunkt', 'zwei') };
const ready = { ...wall, ...solved('bremsweg', 'kreuz') };
const ring = { ...ready, ...solved('leine') };
const BAG = ['spiegel', 'foto', 'plan'];

const WIDE = { viewport: { width: 1280, height: 720 } };
const PHONE = devices['Pixel 7'];
/** The boards halfway through: one more pair to swap, one more thing to hold up, two more prints to hang. */
const HANG = [0, 12, 3, 2, 4, 11, 6, 7, 8, 9, 20, 5, 1, 13, 14, 15, 16, 17, 18, 19, 10, 21, 22, 23];
/** The wet floor with everybody on it, three pushes in: R-3MI, GUN1-BANDE and N3-CR0W have slid, and only the penguins are home (cell = row × 6 + column). */
const FLOOR = [1, 8, 9, 20];
const LINE = ['k1', 's1', 'z1', 'r1', 'd1', null, null];

/** name → where to look and what to do there before the picture is taken. */
const SHOTS = {
  foyer: { ctx: WIDE, room: ['foyer', { arrival: 'start' }], line: 'Aber das dauert doch elf JAHRE' },
  rueckgang: { ctx: WIDE, room: ['rueckgang', { arrival: 'fromFoyer', flags: FOUND, k4: found }], line: 'hinten herum gegangen' },
  schilder: { ctx: WIDE, room: ['schilder', { arrival: 'saved', flags: { ...MET, ...flags('schilder') }, k4: found, inventory: BAG }], walk: [104, 96] },
  sektor: { ctx: WIDE, room: ['sektor', { arrival: 'saved', flags: { ...HALF, ...flags('sektor') }, k4: half, inventory: BAG }], walk: [132, 112] },
  kammer: { ctx: WIDE, room: ['kammer', { arrival: 'saved', flags: READY, k4: ready, inventory: BAG }], walk: [104, 100] },
  buehne: { ctx: WIDE, room: ['buehne', { arrival: 'saved', flags: ALL, k4: { ...wall, ...solved('bremsweg') }, inventory: BAG }], line: 'Es geht im Kreis' },
  dunkelkammer: { ctx: WIDE, room: ['dunkelkammer', { arrival: 'fromRueckgang', flags: { ...READY, ...flags('foto') }, k4: ready, inventory: BAG }], line: 'Es ist nur noch nicht alt' },
  'foyer-abend': { ctx: WIDE, room: ['foyer', { arrival: 'fromRueckgang', flags: RING, k4: ring, inventory: BAG }], line: 'Ist hier schon geöffnet' },
  foto: { ctx: WIDE, room: ['rueckgang', { arrival: 'saved', flags: MET, k4: found, inventory: BAG }], photo: true },
  zollstock: { ctx: WIDE, room: ['rueckgang', { arrival: 'saved', flags: { ...MET, ...flags('tuer') }, k4: { ...found, zollstock: { round: 1, falten: [false, true, false, true, false, false, false] } }, inventory: BAG }], use: 'tisch' },
  leine: { ctx: WIDE, room: ['dunkelkammer', { arrival: 'saved', flags: { ...READY, ...flags('foto', 'dunkel') }, k4: { ...ready, leine: { round: 1, klammern: LINE } }, inventory: BAG }], use: 'leine', tap: 'p.3' },
  'phone-zwei': { ctx: PHONE, room: ['buehne', { arrival: 'saved', flags: { ...HALF, ...flags('buehne') }, k4: { ...half, zwei: { round: 2, hang: HANG } }, inventory: BAG }], use: 'bretter' },
  'phone-bremsweg': { ctx: PHONE, room: ['buehne', { arrival: 'saved', flags: ALL, k4: { ...wall, bremsweg: { round: 2, stand: FLOOR, zuege: 3 } }, inventory: BAG }], use: 'lampe', tap: 's.3' },
  rundherum: { ctx: WIDE, film: ['rundherum', 1] },
};

const browser = await launch();
for (const [name, shot] of Object.entries(SHOTS)) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  const context = await browser.newContext(shot.ctx);
  const page = await context.newPage();
  // Keep the full CRT look for documentation screenshots.
  await page.addInitScript(() => localStorage.setItem('ka3.settings.v1', JSON.stringify({ v: 1, crt: 0.6, flicker: true, reducedMotion: false, volume: 0.7, muted: true, joystick: false, textSpeed: 55, lite: false, perfChecked: true })));
  await page.goto(BASE);
  await page.waitForFunction(() => window.__ka3?.mode === 'menu', null, { timeout: 90_000 });
  if (shot.film) {
    await page.evaluate(([id, beat]) => window.__ka3.debugFilm(id, beat), shot.film);
    await page.waitForTimeout(3500);
  } else {
    await page.evaluate(([room, o]) => window.__ka3.debugK4(room, o), shot.room);
    // A scene that begins at the door keeps the controls to itself.
    const own = !!shot.line && !shot.use;
    await page.waitForFunction((o) => window.__ka3.mode === 'play' && !window.__ka3.transitioning && window.__ka3.scene?.ready && (o || !window.__ka3.scene.inputLocked), own, { timeout: 60_000 });
    if (shot.walk) await page.evaluate(([x, y]) => window.__ka3.scene.walkTo(x, y), shot.walk);
    await page.waitForTimeout(own ? 300 : 2500);
    if (shot.use) await page.evaluate((id) => void window.__ka3.scene.interact(id, 'use'), shot.use);
    if (shot.use || shot.line) {
      // Whatever is said on the way to the board (or to the line) is skipped; of several answers it takes the first.
      for (let i = 0; i < 900 && !(shot.use && (await page.locator('.puzzle.k1').count())); i++) {
        const s = await page.evaluate(() => ({ open: window.__ka3.ui.dialogue.open, text: window.__ka3.ui.dialogue.text, pick: window.__ka3.ui.dialogue.choosing }));
        if (shot.line && s.text.includes(shot.line)) break;
        if (s.pick) await page.evaluate(() => document.querySelector('.dialogue .choices button')?.click());
        else if (s.open) await page.keyboard.press('Enter');
        // Photos that somebody holds out are put away again.
        else await page.evaluate(() => [...document.querySelectorAll('#k4-foto button, #k4-paar button')].pop()?.click());
        await page.waitForTimeout(90);
      }
      if (shot.tap) await page.locator(`.puzzle.k1 .tile-btn[data-hit="${shot.tap}"]`).click();
      await page.waitForTimeout(shot.line ? 3200 : 1200);
      // His face is a split-flap display: not in the middle of a word.
      await page.waitForFunction(() => window.__ka3.scene?.actor('pruefer')?.klappen?.reel.still ?? true);
    }
    if (shot.photo) {
      await page.keyboard.press('i');
      await page.locator('#inventory').getByRole('option', { name: 'Das alte Foto' }).click();
      await page.locator('#inventory').getByRole('button', { name: /Ansehen/ }).click();
      await page.locator('#k4-foto').waitFor();
      await page.waitForTimeout(900);
    }
  }
  await page.evaluate(() => document.querySelector('.hint-line')?.classList.remove('show'));
  await page.screenshot({ path: `${OUT}/${shot.file ?? `${name}.png`}` });
  console.log(name);
  await context.close();
}
await browser.close();
