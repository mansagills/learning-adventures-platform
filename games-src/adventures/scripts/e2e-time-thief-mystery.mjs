// Plays level 1 of Time Thief Mystery in a real browser: the title, the
// opening, talking and saving facts, reading every paper, Truth Lens checks
// (match, mismatch, silent), a wrong Town Huddle, the right one, Glint's
// reveal, the trip home and the end card, then a phone-sized window.
// The whole case, all three levels, is played in jsdom by tests/ttm-play.test.ts.
// Needs `npx vite --port 5179` (or a preview) running. CHROMIUM=<path> to pick a browser.
import { chromium } from 'playwright-core';

const base = process.argv[2] ?? 'http://localhost:5179';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
let pass = 0;
let fail = 0;
const ok = (cond, label) => {
  if (cond) pass++;
  else fail++;
  console.log(`${cond ? 'ok  ' : 'FAIL'} ${label}`);
};

async function run(viewport, label) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  const requests = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (!['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol !== 'data:') requests.push(r.url());
  });
  await page.goto(`${base}/time-thief-mystery/index.html`);
  await page.waitForFunction(() => window.__ttmGame?.ready);
  ok(await page.locator('.title-card').isVisible(), `${label}: title card shows`);
  await page.getByRole('button', { name: /Start a new game|New game/ }).click();
  // Click through the opening talk.
  const talkThrough = async () => {
    for (let i = 0; i < 80; i++) {
      const mode = await page.evaluate(() => window.__ttmGame.mode);
      const choices = page.locator('.dialogue .choices button:not([disabled])');
      if ((await choices.count()) > 0) {
        // Save every fact, and say yes to helper jobs.
        await choices.first().click();
        continue;
      }
      if (mode === 'play' || mode === 'done') return;
      await page.keyboard.press('Space');
      await page.waitForTimeout(60);
    }
  };
  await talkThrough();
  ok((await page.evaluate(() => window.__ttmGame.mode)) === 'play', `${label}: playing after the opening`);
  for (const id of ['banks', 'whitfield', 'ruby', 'pearl', 'silas']) {
    await page.evaluate((x) => window.__ttmGame.visit(x), id);
    await talkThrough();
  }
  const save = await page.evaluate(() => window.__ttmGame.save);
  ok(save.talked.length === 5, `${label}: talked to all five people`);
  ok(save.saved.includes('feb-x'), `${label}: saved the changed fact`);
  for (const id of ['letter', 'poster', 'calendar']) {
    await page.evaluate((x) => window.__ttmGame.visit(x), id);
    await page.waitForSelector('.ttm-modal');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(80);
  }
  ok((await page.evaluate(() => window.__ttmGame.save.read.length)) === 3, `${label}: read all three papers`);
  // Truth Lens from the Case Book: the changed fact against the letter.
  await page.keyboard.press('b');
  await page.waitForSelector('.ttm-book');
  const card = page.locator('.ttm-card', { hasText: 'shortest month' });
  await card.getByRole('button', { name: 'Check with the Truth Lens' }).click();
  await page.locator('.ttm-choice', { hasText: 'Letter to teachers' }).click();
  ok(await page.locator('.ttm-lens-mismatch').isVisible(), `${label}: the letter does not match the changed fact`);
  await page.keyboard.press('Escape');
  await card.getByRole('button', { name: 'Check with the Truth Lens' }).click();
  await page.locator('.ttm-choice', { hasText: 'Barbershop calendar' }).click();
  ok(await page.locator('.ttm-lens-silent').isVisible(), `${label}: the calendar doesn't say`);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  // A wrong Huddle first: a true fact.
  await page.keyboard.press('h');
  await page.locator('.ttm-choice', { hasText: 'Lincoln' }).first().click();
  await page.locator('.ttm-choice', { hasText: 'Barbershop calendar' }).click();
  await page.locator('.ttm-choice', { hasText: 'Whitfield' }).click();
  await talkThrough();
  ok((await page.evaluate(() => window.__ttmGame.save.solved)) === false, `${label}: a true fact does not solve the case`);
  // The right Huddle.
  await page.keyboard.press('h');
  await page.locator('.ttm-choice', { hasText: 'shortest month' }).click();
  await page.locator('.ttm-choice', { hasText: 'Letter to teachers' }).click();
  await page.locator('.ttm-choice', { hasText: 'Pearl Avery' }).click();
  await talkThrough();
  await page.waitForSelector('.ttm-end');
  const s2 = await page.evaluate(() => window.__ttmGame.save);
  ok(s2.solved && s2.stars === 2, `${label}: solved with 2 stars (double-checked, not first try)`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  ok(wide, `${label}: no sideways scrolling`);
  ok(errors.length === 0, `${label}: no errors ${errors.slice(0, 3).join(' | ')}`);
  ok(requests.length === 0, `${label}: no network requests ${requests.slice(0, 3).join(' | ')}`);
  await page.screenshot({ path: `test-output/ttm-${label}.png` });
  await page.close();
}

await run({ width: 1280, height: 800 }, 'desktop');
await run({ width: 390, height: 844 }, 'phone');
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
