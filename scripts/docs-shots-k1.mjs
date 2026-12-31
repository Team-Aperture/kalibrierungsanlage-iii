// Captures the Kapitel 1 pictures for README and docs
// from a running preview server: npm run build && npm run preview, then node scripts/docs-shots-k1.mjs
import { mkdirSync } from 'node:fs';
import { devices } from '@playwright/test';
import { launch } from './start.mjs';

const BASE = process.env.URL || 'http://localhost:4173/kalibrierungsanlage-iii/?e2e=1';
const OUT = process.env.OUT || 'docs/images/k1';
const ONLY = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const flags = (...ids) => Object.fromEntries(ids.map((id) => [`k1.${id}`, true]));
const IN = flags('intro', 'door.opened', 'vorraum.seen');
const MET = { ...IN, ...flags('reunion', 'offer', 'title') };
const WEST = { ...MET, ...flags('mag.seen', 'shoe', 'shutter.seen') };
const POST = { ...WEST, ...flags('rb.seen', 'zottl.east', 'call.post', 'post.seen') };
const UP = { ...POST, ...flags('rg.seen', 'sample', 'rehearsal') };
const wings = { doppel: { solved: true }, sperr: { docked: true, h: [7, 5], d: [5, 5] }, order: ['west', 'ost'] };
const row = { ...wings, reihe: { solved: true, opening: 'L', trayL: 'R', trayR: 'L' } };
// One of the fair builds of „Dein erster Versuch“ (see docs/KAPITEL1.md).
const bench = { slots: [2, 2, 3, 3, 1, 1], fair: true, rehearsals: 1, plate: 'Nach dir' };

const WIDE = { viewport: { width: 1280, height: 720 } };
const PHONE = devices['Pixel 7'];

/** name → where to look and what to do there before the picture is taken. */
const SHOTS = {
  reunion: { ctx: WIDE, room: ['musterhalle', { arrival: 'fromVorraum', flags: IN }], line: 'whole speech' },
  'hall-light': { ctx: WIDE, room: ['musterhalle', { arrival: 'saved', flags: WEST, k1: { doppel: { solved: true }, order: ['west'] } }], walk: [250, 190] },
  doppelblick: { ctx: WIDE, room: ['magazin', { arrival: 'saved', flags: WEST, k1: { doppel: { handles: [], rehearsed: true, pulls: 0, solved: false } } }], use: 'eyepiece' },
  sperrgut: { ctx: WIDE, room: ['rangierboden', { arrival: 'saved', flags: { ...WEST, ...flags('rb.seen', 'zottl.east') }, k1: { doppel: { solved: true }, order: ['west'] } }], use: 'console' },
  'phone-sperrgut': { ctx: PHONE, room: ['rangierboden', { arrival: 'saved', flags: { ...WEST, ...flags('rb.seen', 'zottl.east') }, k1: { doppel: { solved: true }, order: ['west'] } }], use: 'console' },
  'letzte-reihe': { ctx: WIDE, room: ['hauspost', { arrival: 'saved', flags: POST, k1: wings }], use: 'table' },
  regie: { ctx: WIDE, room: ['regie', { arrival: 'saved', flags: UP, k1: { ...row, bench, hint: { target: 2 } } }] },
  'hinweis-geben': { ctx: WIDE, room: ['regie', { arrival: 'saved', flags: UP, k1: { ...row, bench, hint: { target: 2 } } }], use: 'desk' },
  photo: { ctx: WIDE, room: ['regie', { arrival: 'saved', flags: { ...MET, ...flags('rg.seen') }, k1: { photo: { taken: true } } }], use: ['desk', 'photo'], wait: '#k1-photo' },
  'phone-cube': { ctx: PHONE, room: ['lacknische', { arrival: 'saved', flags: { ...MET, ...flags('ln.seen') } }], use: 'stand' },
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
  await page.evaluate(([room, o]) => window.__ka3.debugK1(room, o), shot.room);
  await page.waitForFunction(() => window.__ka3.mode === 'play' && !window.__ka3.transitioning && window.__ka3.scene?.ready, null, { timeout: 60_000 });
  const said = () => page.evaluate(() => ({ open: window.__ka3.ui.dialogue.open, text: window.__ka3.ui.dialogue.text, pick: window.__ka3.ui.dialogue.choosing }));
  if (shot.line) {
    // A scene that starts by itself: read on until the wanted line is on the screen.
    for (let i = 0; i < 600; i++) {
      const s = await said();
      if (s.text.includes(shot.line)) break;
      if (s.pick) await page.evaluate(() => document.querySelector('.dialogue .choices button')?.click());
      else if (s.open) await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(2800);
  } else {
    // Whatever the room says on the way in is read first.
    for (let i = 0; i < 400 && (await page.evaluate(() => window.__ka3.scene.inputLocked || window.__ka3.ui.dialogue.open)); i++) {
      const s = await said();
      if (s.pick) await page.evaluate(() => document.querySelector('.dialogue .choices button')?.click());
      else if (s.open) await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
    }
    if (shot.walk) await page.evaluate(([x, y]) => window.__ka3.scene.walkTo(x, y), shot.walk);
    await page.waitForTimeout(2500);
    if (shot.use) {
      const [id, verb] = Array.isArray(shot.use) ? shot.use : [shot.use];
      await page.evaluate(([i, v]) => void window.__ka3.scene.interact(i, v), [id, verb]);
      const want = shot.wait ?? '.puzzle.k1';
      // Whatever is said on the way to the board is skipped; of several answers it takes the first.
      for (let i = 0; i < 400 && !(await page.locator(want).count()); i++) {
        const s = await said();
        if (s.pick) await page.evaluate(() => document.querySelector('.dialogue .choices button')?.click());
        else if (s.open) await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
      }
      await page.waitForTimeout(1400);
    }
  }
  await page.evaluate(() => document.querySelector('.hint-line')?.classList.remove('show'));
  await page.screenshot({ path: `${OUT}/${shot.file ?? `${name}.png`}` });
  console.log(name);
  await context.close();
}
await browser.close();
