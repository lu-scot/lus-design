import { readFileSync, writeFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { growth } from './policy.js';

const width = Number(process.env.WIDTH || 390);
const mode = process.env.MODE || 'light';
const url = port => 'http://127.0.0.1:'+port+'/?mode='+mode;
test.use({ viewport: {width, height: 900}, hasTouch: width < 1000 });

test('keyboard, touch, accessible controls and responsive layout', async ({page}) => {
  await page.goto(url(6100)+'#Button');
  const save = page.locator('.play button').first();
  await expect(save).toHaveText('Salva');
  await save.focus();
  await page.keyboard.press('Enter');
  await expect(save).toHaveText('Salvato');
  if (width < 1000) await save.tap();
  else await save.click();
  await expect(save).toHaveText('Salva');
  const result = await new AxeBuilder({page}).include('.play').analyze();
  expect(result.violations).toEqual([]);
  await page.getByLabel('Disabilitato').click();
  await expect(save).toBeDisabled();
  for (const w of [390, 790, 1280]) {
    await page.setViewportSize({width:w,height:900});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  }
  await page.setViewportSize({width,height:900});
  await page.goto(url(6100)+'#Input');
  const field = page.locator('.play input');
  await field.fill('Cerca immagini');
  await expect(field).toHaveValue('Cerca immagini');
  await page.goto(url(6100)+'#Select');
  await page.locator('.play [role=combobox]').click();
  await page.getByRole('option', {name:'Preferiti'}).click();
  await expect(page.locator('.play [role=combobox]')).toContainText('Preferiti');
  await page.goto(url(6100)+'&example=Dialog');
  await page.getByText('Apri finestra').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('compare every gallery entry with the base revision', async ({page}, info) => {
  if (!process.env.BASE_DIR || !process.env.TIMING_FILE)
    throw Error('Set BASE_DIR and TIMING_FILE and run the reference first. See INTEGRATION.md.');
  test.setTimeout(900_000);
  await page.clock.setFixedTime(new Date('2025-01-15T12:00:00Z'));
  await page.addInitScript(() => {
    document.addEventListener('playing', event => {
      if (event.target instanceof HTMLVideoElement) {
        event.target.pause();
        event.target.currentTime = 0;
      }
    }, true);
  });
  const reference = process.env.REFERENCE === 'yes';
  const base = url(reference ? 6101 : 6100);
  await page.goto(base);
  await page.locator('.tile-title').first().waitFor();
  const names = [];
  for (const button of await page.locator('nav button').all()) {
    await button.click();
    names.push(...await page.locator('.tile-title span').allTextContents());
  }
  expect(names.length).toBeGreaterThan(0);
  expect.soft(names.join('\n')).toMatchSnapshot('gallery-entries.txt');
  const snap = async name => {
    const failures = info.errors.length;
    await page.evaluate(() => document.fonts.ready);
    await expect.soft(page).toHaveScreenshot(encodeURIComponent(name)+'.png', {
      animations:'disabled', caret:'hide', maxDiffPixels:0, timeout:8000
    });
    if (info.errors.length > failures)
      await page.screenshot({path:info.outputPath(encodeURIComponent(name)+'-candidate.png')});
  };
  const timings = [];
  const violations = {};
  const accessibilityFile = process.env.TIMING_FILE + '.axe.json';
  const previousIssues = reference ? {} : JSON.parse(readFileSync(accessibilityFile, 'utf8'));
  for (const name of names) {
    const start = Date.now();
    await page.goto(base+'#'+encodeURIComponent(name));
    await expect(page.locator('h1')).toHaveText(name);
    const frame = page.locator('.play iframe');
    if (await frame.count()) {
      await frame.contentFrame().locator('#root > *').first().waitFor({state:'attached'});
      await frame.contentFrame().locator('body').evaluate(el => el.ownerDocument.fonts.ready);
    }
    timings.push(Date.now()-start);
    await snap(name);
    const audit = await new AxeBuilder({page}).include('.play').analyze();
    violations[name] = audit.violations.flatMap(rule =>
      rule.nodes.map(node => rule.id + ':' + JSON.stringify(node.target)));
    if (!reference) {
      const known = previousIssues[name] || [];
      expect.soft(violations[name].filter(issue => !known.includes(issue)), name).toEqual([]);
    }
    if (name === 'Dialog' || name === 'Popover') {
      const example = frame.contentFrame();
      await example.getByText(name === 'Dialog' ? 'Apri finestra' : 'Dettagli').click();
      await expect(example.getByText('Raccolta')).toBeVisible();
      await snap(name+'-open');
    }
    if (name === 'Button') {
      const save = page.locator('.play button').first();
      for (const variant of await page.locator('.properties button').all()) {
        await variant.click();
        await save.hover();
        await snap('hover-'+await variant.innerText());
      }
      await page.getByLabel('Testo').fill('Save changes · Salva tutte le modifiche');
      await save.focus();
      await snap('focus-long');
      await page.getByLabel('Disabilitato').click();
      await snap('disabled');
    }
  }
  if (reference) writeFileSync(accessibilityFile, JSON.stringify(violations));
  const median = timings.sort((a,b)=>a-b)[Math.floor(timings.length/2)];
  await info.attach('median-ms',{body:String(median)});
  console.log('Median render ms:', median);
  if (reference) writeFileSync(process.env.TIMING_FILE, String(median));
  else {
    const previous = Number(readFileSync(process.env.TIMING_FILE, 'utf8'));
    expect(previous).toBeGreaterThan(0);
    expect(growth(previous,median,1.5)).toBe(false);
  }
});
