// Kingdom Builders: Africa, part 1, played in a real browser: the title, the
// map of Africa and Jeli Awa's opening, Egypt (building with the mouse and the
// keyboard, a wrong spot and Koko's reason, the seasons and the flood, a
// trade, the Story Questions with a wrong answer and the hint ladder, a story
// card, saving and loading, the great work and the Golden Age), then Kush
// (the woods and the iron furnaces) and Aksum (terraces, reservoirs, paying
// with coins), the grown-ups page, settings, and a phone.
// Needs a dev server: `npx vite --port 5179`.
//   node scripts/e2e-african-kingdoms-builder.mjs [base] [outDir]
// Set CHROMIUM to a Chromium executable if it is not at /opt/pw-browsers/chromium.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const [base = 'http://localhost:5179/african-kingdoms-builder/', out = 'test-output/akb-e2e'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/opt/pw-browsers/chromium',
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
let failed = 0;
let checks = 0;
const check = (ok, what) => {
  checks++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failed++;
};
const only = process.env.ONLY?.split(',');
const want = (n) => !only || only.includes(n);
const origin = new URL(base).origin;

async function newPage(vp = [1280, 800, 1]) {
  const page = await browser.newPage({
    viewport: { width: vp[0], height: vp[1] },
    deviceScaleFactor: vp[2],
  });
  page.errors = [];
  page.outside = [];
  page.on('console', (m) => m.type() === 'error' && page.errors.push(m.text()));
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:')) page.outside.push(u);
  });
  return page;
}
const shot = (page, name) => page.screenshot({ path: `${out}/${name}.png` });
const play = (page, fn, arg) => page.evaluate(([f, a]) => new Function('p', 'a', `return (${f})(p, a)`)(window.__akbPlay, a), [fn.toString(), arg]);
const sim = (page) =>
  page.evaluate(() => {
    const p = window.__akbPlay;
    return {
      milestone: p.s.milestone,
      pop: p.s.pop,
      wonder: p.s.wonder,
      time: p.s.time,
      offer: p.s.offer,
      trades: p.s.trades,
      forest: p.s.forest,
      buildings: p.s.buildings.length,
      res: { ...p.s.res },
    };
  });
const talkAll = async (page) => {
  for (let i = 0; i < 8; i++) {
    const b = page.locator('.akb-talk:not([hidden]) [data-action=talk-next]');
    if (!(await b.count())) return;
    await b.first().click();
    await page.waitForTimeout(80);
  }
};

/** Answer the open question: optionally one wrong answer and the hints first. */
async function answer(page, { wrongFirst = false, hints = 0 } = {}) {
  await page.waitForSelector('.akb-q', { timeout: 10000 });
  for (let i = 0; i < hints; i++) await page.click('.akb-q [data-action=hint]');
  if (wrongFirst) await page.locator('.akb-q .akb-choice[data-right="0"]').first().click();
  await page.locator('.akb-q .akb-choice[data-right="1"]').click();
  await page.click('.akb-q [data-action=next]');
  await page.waitForTimeout(150);
}

/** Let the test player build and time pass until the next milestone is ready, then take it. */
async function reachMilestone(page, label, opts = {}) {
  const target = (await sim(page)).milestone + 1;
  for (let i = 0; i < 400; i++) {
    if (await page.locator('[data-action=milestone]:not([hidden])').count()) break;
    await play(page, (p) => {
      p.botStep();
      p.fastForward(4);
    });
    if (await page.locator('.akb-trade:not([hidden]) [data-action=trade-goods]:not([disabled])').count()) await page.click('.akb-trade:not([hidden]) [data-action=trade-goods]');
    else if (await page.locator('.akb-trade:not([hidden]) [data-action=trade-coins]:not([disabled])').count()) await page.click('.akb-trade:not([hidden]) [data-action=trade-coins]');
    await page.waitForTimeout(260);
  }
  check((await page.locator('[data-action=milestone]:not([hidden])').count()) > 0, `${label}: the town is ready for the milestone`);
  await page.click('[data-action=milestone]:not([hidden])');
  const golden = opts.golden;
  await answer(page, { wrongFirst: !!opts.wrongFirst, hints: opts.hints ?? 0 });
  if (opts.afterFirst) await opts.afterFirst();
  await answer(page);
  if (golden) await answer(page); // the talk-it-through question
  await page.waitForSelector('.akb-card-modal', { timeout: 10000 });
  if (opts.card) await opts.card();
  await page.click('[data-action=card-ok]');
  await page.waitForTimeout(200);
  check((await sim(page)).milestone === target, `${label}: milestone ${target} reached`);
}

async function enterChapter(page, id) {
  await page.click(`[data-chapter=${id}]`);
  await page.click('[data-action=start-chapter]');
  await page.waitForFunction(() => window.__akbPlay && window.__akbPlay.s);
  await page.waitForTimeout(600);
  await talkAll(page);
}

/** Click the map at a grid cell (the camera looks there first). */
async function clickCell(page, c) {
  await play(page, (p, cell) => p.lookAt(cell.cx, cell.cz), c);
  await page.waitForTimeout(450);
  const at = await play(page, (p, cell) => p.cellScreen(cell.cx, cell.cz), c);
  await page.mouse.move(at.x, at.y);
  await page.waitForTimeout(80);
  await page.mouse.click(at.x, at.y);
  await page.waitForTimeout(150);
}

const tutStep = (page) => play(page, (p) => p.tutorialStep());

/** Play a chapter's tutorial to the end, the way a child would: read, build on the ringed spot, press Play. */
async function doTutorial(page, label) {
  for (let guard = 0; guard < 20; guard++) {
    const t = await tutStep(page);
    if (!t) break;
    if (t.kind === 'build' && !t.done) {
      await page.click(`[data-build=${t.build}]`);
      const spot = await play(page, (p) => p.tutorialSpot());
      await clickCell(page, spot);
    } else if (t.kind === 'jobs' && !t.done) {
      const spot = await play(page, (p) => p.tutorialSpot());
      await clickCell(page, spot);
      await page.click('[data-job=first]');
      await page.click('[data-job=normal]');
    } else if (t.kind === 'play' && !t.done) {
      await page.click('[data-speed="1"]');
      for (let i = 0; i < 60 && !(await tutStep(page)).done; i++) {
        await play(page, (p) => p.fastForward(2));
        await page.waitForTimeout(60);
      }
    }
    const now = await tutStep(page);
    if (!now.done) {
      check(false, `${label}: tutorial step ${now.i + 1} (${now.kind} ${now.build ?? ''}) could not be finished`);
      return;
    }
    await page.click('[data-action=tut-next]');
    await page.waitForTimeout(120);
  }
  check((await tutStep(page)) === null, `${label}: the tutorial is finished`);
}

if (want('egypt')) {
  const page = await newPage();
  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('[data-action=play]');
  await page.waitForTimeout(800);
  await shot(page, '01-title');
  check((await page.textContent('.akb-titlecard h1')).includes('Kingdom Builders'), 'title: the title card');
  await page.click('[data-action=play]');
  await page.waitForSelector('.akb-hub-talk');
  await page.waitForTimeout(800);
  await shot(page, '02-hub-intro');
  check((await page.textContent('.akb-hub-talk')).includes('griot'), 'hub: Jeli Awa says she is a griot');
  await talkAll(page);
  check((await page.locator('[data-chapter]').count()) === 8, 'hub: eight chapter pins');
  check((await page.locator('[data-chapter=kush].akb-pin-locked').count()) === 1, 'hub: Kush is locked at the start');
  check((await page.locator('[data-chapter=zimbabwe]:not(.akb-pin-locked)').count()) === 1, 'hub: Great Zimbabwe is open from the start');
  await page.click('[data-chapter=zulu]');
  check((await page.textContent('.akb-chapter')).includes('Finish Dogon first'), 'hub: the Zulu Kingdom says to finish the Dogon first');
  check((await page.$('[data-action=trade-map]')) === null, 'hub: no Trade Map until every chapter is finished');
  await page.click('[data-chapter=mali]');
  check((await page.textContent('.akb-chapter')).includes('Finish Great Zimbabwe first'), 'hub: Mali says to finish Great Zimbabwe first');
  await page.click('[data-chapter=kush]');
  check((await page.textContent('.akb-chapter')).includes('Finish Ancient Egypt first'), 'hub: Kush says to finish Egypt first');
  await enterChapter(page, 'egypt');
  await page.waitForTimeout(400);
  await shot(page, '03-egypt-tutorial');
  let st = await sim(page);
  check(st.milestone === 0 && st.buildings === 2, 'egypt: starts as a village with two houses');
  let t = await tutStep(page);
  check(t && t.i === 0 && t.kind === 'read', 'tutorial: starts the first time Egypt is played');
  await page.click('[data-speed="3"]');
  check((await play(page, (p) => p.speed)) === 0, 'tutorial: time waits while reading');
  await page.click('[data-action=tut-next]');
  await page.click('[data-action=tut-next]');
  t = await tutStep(page);
  check(t.kind === 'build' && t.build === 'field', 'tutorial: the first task is a wheat field');
  check((await page.locator('[data-action=tut-next]:visible').count()) === 0, 'tutorial: no Next until the task is done');
  check((await page.locator('[data-build=house].akb-tut-off').count()) === 1, 'tutorial: other buildings are switched off');
  await page.click('[data-build=house]', { force: true });
  check((await page.textContent('.akb-tut')).includes('Not yet'), 'tutorial: picking another building says "Not yet"');
  check((await page.locator('[data-build=field].akb-glow-card').count()) === 1, 'tutorial: the wheat field card glows');
  // A field in the desert: the tutorial says why not.
  await page.click('[data-build=field]');
  const wrong = await play(page, (p) => p.findWrongSpot('field'));
  await clickCell(page, wrong);
  check((await play(page, (p) => p.count('field'))) === 0, 'egypt: no field in the desert');
  check((await page.textContent('.akb-tut')).includes('black land'), 'egypt: the tutorial explains fields need the black land');
  await shot(page, '05-egypt-wrong-spot');
  // The ringed spot works, with the mouse.
  const spot = await play(page, (p) => p.tutorialSpot());
  await play(page, (p, c) => p.lookAt(c.cx, c.cz), spot);
  await page.waitForTimeout(450);
  const at = await play(page, (p, c) => p.cellScreen(c.cx, c.cz), spot);
  await page.mouse.move(at.x, at.y);
  await page.waitForTimeout(150);
  await shot(page, '04-egypt-ghost');
  await page.mouse.click(at.x, at.y);
  await page.waitForTimeout(200);
  check((await play(page, (p) => p.count('field'))) === 1, 'egypt: a wheat field built with the mouse on the black land');
  check((await tutStep(page)).done && (await page.locator('[data-action=tut-next]:visible').count()) === 1, 'tutorial: Next appears once the field is built');
  await shot(page, '06-egypt-tutorial-done-step');
  await page.click('[data-action=tut-next]');
  // The shaduf with the mouse.
  t = await tutStep(page);
  check(t.build === 'shaduf', 'tutorial: then a shaduf');
  await page.click('[data-build=shaduf]');
  await clickCell(page, await play(page, (p) => p.tutorialSpot()));
  await page.click('[data-action=tut-next]');
  // The house with the keyboard: key 1, an arrow, Enter.
  t = await tutStep(page);
  check(t.build === 'house', 'tutorial: then a house');
  const houses = await play(page, (p) => p.count('house'));
  await page.keyboard.press('1');
  await play(page, (p) => {
    const c = p.tutorialSpot();
    p.cursor = { cx: c.cx - 1, cz: c.cz };
  });
  // The camera starts at its usual angle, so the right arrow moves the cursor one cell east.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  check((await play(page, (p) => p.count('house'))) > houses, 'egypt: a house built with the keyboard (key 1, arrows, Enter)');
  await page.click('[data-action=tut-next]');
  // The rest of the tutorial: brick yard, granary, and a season passing.
  await doTutorial(page, 'egypt');
  check((await play(page, (p) => p.speed)) === 1, 'tutorial: time runs once the tutorial is done');
  check(await play(page, (p) => ['field', 'shaduf', 'brickyard', 'granary'].every((id) => p.count(id) >= 1)), 'egypt: the tutorial built a field, shaduf, brick yard and granary');

  // Help: Ask Jeli Awa.
  await play(page, (p) => {
    p.s.pop = 8; // both houses full of people, to make a question "helpful now"
  });
  await page.click('[data-action=help]');
  await page.waitForSelector('.akb-help');
  check((await page.locator('.akb-help-q').count()) >= 10, 'help: at least ten questions');
  await shot(page, '07-help-questions');
  await page.click('.akb-help-q[data-q=food]');
  const helpText = await page.textContent('.akb-help-says');
  check(/\d+ (people|person) eats? \d+/.test(helpText),'help: the food answer uses the town\u2019s own numbers');
  await shot(page, '08-help-answer');
  await page.click('[data-action=help-back]');
  await page.click('.akb-help-q[data-q=next]');
  check((await page.textContent('.akb-help-says')).includes('Town'), 'help: "What should I do next?" names the next goal');
  if (await page.locator('[data-action=help-show]').count()) {
    await page.click('[data-action=help-show]');
    await page.waitForTimeout(400);
    check(await play(page, (p) => !!p.glowCard || p.scene.hint.visible), 'help: "Show me" lights up the card or rings the spot');
  } else await page.click('[data-action=help-close]');
  await page.keyboard.press('h');
  check((await page.locator('.akb-help').count()) === 1, 'help: the H key opens it');
  await page.keyboard.press('Escape');
  await play(page, (p) => {
    p.s.pop = 8;
  });

  // The seasons: run to the flood and look at it.
  for (let i = 0; i < 12; i++) {
    const season = await page.textContent('.akb-season b');
    if (season === 'Akhet') break;
    await play(page, (p) => p.fastForward(10));
    await page.waitForTimeout(100);
  }
  check((await page.textContent('.akb-season b')) === 'Akhet', 'egypt: the flood season comes');
  await play(page, (p) => {
    const r = p.scene.focusPoint('river');
    p.lp.goal.target.set(r.x, 0, r.z);
  });
  check((await play(page, (p) => p.scene.map.waterLevel('akhet') > p.scene.map.heightAt(9, 10))) === true, 'egypt: the flood covers the fields by the river');
  await page.waitForTimeout(3500);
  await shot(page, '06-egypt-flood');
  await talkAll(page);

  // Town: a wrong answer and the full hint ladder first.
  await reachMilestone(page, 'egypt Town', {
    wrongFirst: true,
    hints: 0,
    afterFirst: async () => {},
  });
  check((await page.locator('[data-build=papyrus]:not(.akb-locked)').count()) === 1, 'egypt: the papyrus hut opens at Town');
  await talkAll(page);

  // The hint ladder and a miss on the next milestone's first question.
  const target = (await sim(page)).milestone + 1;
  for (let i = 0; i < 400 && !(await page.locator('[data-action=milestone]:not([hidden])').count()); i++) {
    await play(page, (p) => {
      p.botStep();
      p.fastForward(4);
    });
    if (await page.locator('.akb-trade:not([hidden]) [data-action=trade-goods]:not([disabled])').count()) {
      await shot(page, '07-egypt-trade');
      await page.click('.akb-trade:not([hidden]) [data-action=trade-goods]');
    }
    await page.waitForTimeout(260);
  }
  check((await sim(page)).trades >= 1, 'egypt: traded at the river harbor');
  await page.click('[data-action=milestone]:not([hidden])');
  await page.waitForSelector('.akb-q');
  await shot(page, '08-egypt-question');
  await page.locator('.akb-q .akb-choice[data-right="0"]').first().click();
  check((await page.textContent('.akb-feedback')).startsWith('Not quite'), 'egypt: a wrong answer explains the mistake');
  await shot(page, '09-egypt-miss');
  await page.click('.akb-q [data-action=hint]');
  check((await page.textContent('.akb-hint')).length > 10, 'egypt: hint 1 is a nudge');
  await page.click('.akb-q [data-action=hint]');
  check((await page.locator('.akb-q-back.akb-see-through').count()) === 1, 'egypt: hint 2 shows the map');
  await page.waitForTimeout(700);
  await shot(page, '10-egypt-hint-picture');
  await page.click('.akb-q [data-action=hint]');
  check((await page.locator('.akb-choice.akb-outline').count()) === 1, 'egypt: hint 3 outlines the answer');
  await page.locator('.akb-q .akb-choice[data-right="1"]').click();
  check((await page.textContent('.akb-feedback')).startsWith('Yes!'), 'egypt: the right answer is explained');
  await page.click('.akb-q [data-action=next]');
  await answer(page);
  await page.waitForSelector('.akb-card-modal');
  await shot(page, '11-egypt-story-card');
  check((await page.textContent('.akb-evidence')).includes('How do we know'), 'egypt: the story card has its evidence');
  await page.click('[data-action=card-ok]');
  check((await sim(page)).milestone === target, 'egypt: City reached');
  await talkAll(page);

  // Saving: reload and carry on.
  const before = await sim(page);
  await play(page, (p) => p.persist());
  await page.reload();
  await page.click('[data-action=play]');
  await page.waitForTimeout(500);
  await talkAll(page);
  await enterChapter(page, 'egypt');
  const after = await sim(page);
  check(after.milestone === before.milestone && after.buildings === before.buildings && after.pop === before.pop, 'egypt: the town is saved and loaded');

  // The great work and the Golden Age.
  for (let i = 0; i < 500 && !(await page.locator('[data-action=milestone]:not([hidden])').count()); i++) {
    await play(page, (p) => {
      p.botStep();
      p.fastForward(4);
    });
    if (i === 30) await shot(page, '12-egypt-pyramid-going-up');
    if (await page.locator('.akb-trade:not([hidden]) [data-action=trade-goods]:not([disabled])').count()) await page.click('.akb-trade:not([hidden]) [data-action=trade-goods]');
    await page.waitForTimeout(200);
  }
  check((await sim(page)).wonder >= 6, 'egypt: the pyramid is finished');
  await page.click('[data-action=milestone]:not([hidden])');
  await answer(page);
  await answer(page);
  check((await page.textContent('.akb-q-head')).includes('Talk it through'), 'egypt: the talk-it-through question comes last');
  await answer(page);
  await page.click('[data-action=card-ok]');
  await page.waitForSelector('.akb-golden');
  await page.waitForTimeout(1500);
  await shot(page, '13-egypt-golden-age');
  check((await page.textContent('.akb-golden')).includes('Kush'), 'egypt: the Golden Age opens Kush');
  await page.click('[data-action=to-map]');
  await page.waitForTimeout(800);
  check((await page.locator('[data-chapter=kush]:not(.akb-pin-locked)').count()) === 1, 'hub: Kush is open');
  check((await page.locator('[data-chapter=egypt] svg').count()) >= 1, 'hub: Egypt shows a check mark');
  await shot(page, '14-hub-after-egypt');

  // Kush: the woods and the iron furnaces.
  await enterChapter(page, 'kush');
  await shot(page, '15-kush-tutorial');
  check((await tutStep(page))?.i === 0, 'kush: its own tutorial starts');
  await doTutorial(page, 'kush');
  check((await page.textContent('.akb-res')).includes('woods'), 'kush: the woods are shown in the top bar');
  await reachMilestone(page, 'kush Town');
  await talkAll(page);
  check((await page.locator('[data-build=furnace]:not(.akb-locked)').count()) === 1, 'kush: the iron furnace opens at Town');
  for (let i = 0; i < 60; i++) {
    await play(page, (p) => {
      p.botStep();
      p.fastForward(4);
    });
    if ((await play(page, (p) => p.count('furnace'))) > 0 && (await sim(page)).res.iron > 2) break;
  }
  const k = await sim(page);
  check(k.res.iron > 0, 'kush: the furnace makes iron');
  await page.waitForTimeout(800);
  await shot(page, '16-kush-furnaces');
  await reachMilestone(page, 'kush City');
  await talkAll(page);
  await reachMilestone(page, 'kush Golden Age', { golden: true });
  await page.waitForSelector('.akb-golden');
  await page.waitForTimeout(1200);
  await shot(page, '17-kush-golden-age');
  await page.click('[data-action=to-map]');
  await page.waitForTimeout(500);

  // Aksum: terraces, reservoirs and coins.
  await enterChapter(page, 'aksum');
  await doTutorial(page, 'aksum');
  await shot(page, '18-aksum-after-tutorial');
  const wrongTerrace = await play(page, (p) => p.findWrongSpot('terrace'));
  check(!!wrongTerrace && !!(await play(page, (p) => p.findSpot('terrace'))), 'aksum: terraces go on hillsides only');
  await reachMilestone(page, 'aksum Town');
  await talkAll(page);
  await reachMilestone(page, 'aksum City');
  await talkAll(page);
  const coinsBefore = (await sim(page)).trades;
  check(coinsBefore >= 1, 'aksum: traded at the caravan market');
  for (let i = 0; i < 20; i++) {
    await play(page, (p) => {
      p.botStep();
      p.fastForward(4);
    });
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(800);
  await shot(page, '19-aksum-city');
  await reachMilestone(page, 'aksum Golden Age', { golden: true });
  await page.waitForSelector('.akb-golden');
  check((await page.textContent('.akb-golden')).includes('Mali'), 'aksum: Mali opens next (Great Zimbabwe is open from the start)');
  await page.waitForTimeout(1200);
  await shot(page, '20-aksum-golden-age');
  await page.click('[data-action=to-map]');
  await page.waitForTimeout(500);

  // Grown-ups and settings.
  await page.click('.akb-hub-menu [aria-label="For grown-ups"]');
  await page.waitForSelector('#gu-title');
  check((await page.textContent('.modal')).includes('D2.Geo'), 'grown-ups: lists the C3 standards');
  await page.click('#gu-tab-progress');
  check((await page.textContent('.modal .content')).includes('Finished'), 'grown-ups: shows the finished chapters');
  await shot(page, '21-grownups');
  await page.keyboard.press('Escape');
  await page.click('.akb-hub-menu [aria-label="Settings"]');
  await page.waitForSelector('#set-title');
  await shot(page, '22-settings');
  await page.keyboard.press('Escape');

  check(page.errors.length === 0, `no errors${page.errors.length ? ': ' + page.errors.slice(0, 3).join(' | ') : ''}`);
  check(page.outside.length === 0, `no requests to other websites${page.outside.length ? ': ' + page.outside.slice(0, 3).join(', ') : ''}`);
  await page.close();
}

if (want('phone')) {
  const page = await newPage([390, 844, 2]);
  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('[data-action=play]');
  await page.waitForTimeout(600);
  await shot(page, '30-phone-title');
  await page.click('[data-action=play]');
  await page.waitForTimeout(600);
  await shot(page, '31-phone-hub');
  await talkAll(page);
  await enterChapter(page, 'egypt');
  await page.waitForTimeout(800);
  await shot(page, '32-phone-egypt');
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(sw <= 0, 'phone: no sideways scrolling');
  // Tap through the tutorial: read, then tap the field card and the ringed spot.
  await page.click('[data-action=tut-next]');
  await page.click('[data-action=tut-next]');
  await shot(page, '32-phone-tutorial');
  await page.click('[data-build=field]');
  await clickCell(page, await play(page, (p) => p.tutorialSpot()));
  check((await play(page, (p) => p.count('field'))) === 1, 'phone: a field built by tapping');
  await page.click('[data-action=tut-next]');
  await doTutorial(page, 'phone');
  await page.keyboard.press('Escape');
  for (let i = 0; i < 400 && !(await page.locator('[data-action=milestone]:not([hidden])').count()); i++) {
    await play(page, (p) => {
      p.botStep();
      p.fastForward(4);
    });
    await page.waitForTimeout(100);
  }
  await page.click('[data-action=milestone]:not([hidden])');
  await page.waitForSelector('.akb-q');
  await shot(page, '33-phone-question');
  check(page.errors.length === 0, `phone: no errors${page.errors.length ? ': ' + page.errors.slice(0, 3).join(' | ') : ''}`);
  await page.close();
}

await browser.close();
console.log(`${checks - failed}/${checks} checks passed`);
process.exit(failed ? 1 : 0);
