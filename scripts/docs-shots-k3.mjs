// Captures the Kapitel 3 pictures for README and docs
// from a running preview server: npm run build && npm run preview, then node scripts/docs-shots-k3.mjs
import { mkdirSync } from 'node:fs';
import { devices } from '@playwright/test';
import { launch } from './start.mjs';

const BASE = process.env.URL || 'http://localhost:4173/kalibrierungsanlage-iii/?e2e=1';
const OUT = process.env.OUT || 'docs/images/k3';
const ONLY = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const flags = (...ids) => Object.fromEntries(ids.map((id) => [`k3.${id}`, true]));
const done = { solved: true };
const IN = flags('intro', 'geklopft', 'tuer', 'da');
const TWO = { ...IN, ...flags('tasche', 'luft', 'm1', 'eins', 'gruft', 'besuch', 'm2', 'zwei') };
const FOUR = { ...TWO, ...flags('halle', 'm3', 'drei', 'kulisse', 'zottl', 'm4', 'vier') };
const FIVE = { ...FOUR, ...flags('mikro', 'm5', 'fuenf', 'tuch') };
const EVENING = { ...FIVE, ...flags('platz', 'mitte', 'abend', 'danach', 'post') };
const two = { kontrast: done, gruft: done };
const four = { ...two, spring: done, verben: done };
const five = { ...four, mikro: done };
const all = { ...five, passwort: done, zuzweit: done };

const WIDE = { viewport: { width: 1280, height: 720 } };
const PHONE = devices['Pixel 7'];

/** name → where to look and what to do there before the picture is taken. */
const SHOTS = {
  archiv: { ctx: WIDE, room: ['archiv', { arrival: 'saved', flags: TWO, k3: two }], walk: [150, 170] },
  tasche: { ctx: WIDE, room: ['tasche', { arrival: 'saved', flags: { ...IN, ...flags('tasche') } }], walk: [84, 104] },
  gruft: { ctx: WIDE, room: ['gruft', { arrival: 'saved', flags: { ...IN, ...flags('gruft', 'besuch') } }], walk: [96, 112] },
  spielhalle: { ctx: WIDE, room: ['spielhalle', { arrival: 'saved', flags: { ...TWO, ...flags('halle') }, k3: two }], walk: [150, 72] },
  kulisse: { ctx: WIDE, room: ['kulisse', { arrival: 'saved', flags: { ...TWO, ...flags('kulisse', 'zottl') }, k3: two }], walk: [120, 120] },
  mikro: { ctx: WIDE, room: ['mikro', { arrival: 'saved', flags: { ...FOUR, ...flags('mikro') }, k3: four }], walk: [92, 100] },
  wald: { ctx: WIDE, room: ['tasche', { arrival: 'saved', flags: { ...IN, ...flags('tasche') }, k3: { kontrast: { round: 1 } } }], use: 'spiel' },
  zuzweit: { ctx: WIDE, room: ['archiv', { arrival: 'saved', flags: { ...FIVE, ...flags('platz', 'mitte') }, k3: { ...five, passwort: done, zuzweit: { round: 3 } } }], use: 'zuzweit' },
  'phone-verben': { ctx: PHONE, room: ['kulisse', { arrival: 'saved', flags: { ...TWO, ...flags('kulisse', 'zottl') }, k3: { ...two, verben: { round: 1 } } }], use: 'spiel' },
  abend: { ctx: WIDE, room: ['archiv', { arrival: 'saved', flags: EVENING, k3: all }], use: 'fernseher', line: 'Dann haben wir trotzdem geklopft' },
  aussentuer: { ctx: WIDE, film: ['aussentuer', 0] },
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
    await page.evaluate(([room, o]) => window.__ka3.debugK3(room, o), shot.room);
    await page.waitForFunction(() => window.__ka3.mode === 'play' && !window.__ka3.transitioning && window.__ka3.scene?.ready && !window.__ka3.scene.inputLocked, null, { timeout: 60_000 });
    if (shot.walk) await page.evaluate(([x, y]) => window.__ka3.scene.walkTo(x, y), shot.walk);
    await page.waitForTimeout(2500);
    if (shot.use) {
      await page.evaluate((id) => void window.__ka3.scene.interact(id), shot.use);
      // Whatever is said on the way to the board (or to the line) is skipped; of several answers it takes the first.
      for (let i = 0; i < 400 && !(await page.locator('.puzzle.k1').count()); i++) {
        const s = await page.evaluate(() => ({ open: window.__ka3.ui.dialogue.open, text: window.__ka3.ui.dialogue.text, pick: window.__ka3.ui.dialogue.choosing }));
        if (shot.line && s.text.includes(shot.line)) break;
        if (s.pick) await page.evaluate(() => document.querySelector('.dialogue .choices button')?.click());
        else if (s.open) await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
      }
      await page.waitForTimeout(shot.line ? 2800 : 1200);
    }
  }
  await page.evaluate(() => document.querySelector('.hint-line')?.classList.remove('show'));
  await page.screenshot({ path: `${OUT}/${shot.file ?? `${name}.png`}` });
  console.log(name);
  await context.close();
}
await browser.close();
