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

test('keyboard and pointer parity between React and Svelte', async ({page}) => {
  await page.goto(url(6100));
  await page.getByRole('button', {name:'React / Svelte'}).click();
  const frameworks = page.getByRole('group', {name:'Framework', exact:true});
  const controls = page.getByRole('group', {name:'Componenti del framework'});
  for (const framework of ['React', 'Svelte']) {
    await frameworks.getByRole('button', {name:framework}).click();
    const stage = framework === 'Svelte' ? page.frameLocator('.play iframe') : page.locator('.play');
    const select = name => controls.getByRole('button', {name, exact:true}).click();
    await select('Button');
    const save = stage.getByRole('button', {name:'Salva', exact:true});
    await save.press('Enter');
    const saved = stage.getByRole('button', {name:'Salvato', exact:true});
    if (width < 1000) await saved.tap();
    else await saved.click();
    await expect(save).toBeVisible();
    await select('Input');
    const input = stage.getByPlaceholder('Cerca tag');
    await input.fill('Test');
    await expect(input).toHaveValue('Test');
    await select('Switch');
    const toggle = stage.getByRole('switch', {name:'Anteprime'});
    const wasChecked = await toggle.isChecked();
    await toggle.press('Space');
    await expect(toggle).toBeChecked({checked:!wasChecked});
    await select('Select');
    const list = stage.getByRole('combobox');
    if (framework === 'Svelte') {
      await list.selectOption({label:'Preferiti'});
      await expect(list.locator('option:checked')).toHaveText('Preferiti');
    } else {
      await list.click();
      await page.getByRole('option', {name:'Preferiti'}).click();
      await expect(list).toContainText('Preferiti');
    }
    for (const name of await controls.getByRole('button').allTextContents()) {
      await select(name);
      await expect(stage.locator(framework === 'Svelte' ? '#root > *' : '.stage > *').first()).toBeVisible();
      await expect(page.locator('.code pre')).toContainText(name);
    }
  }
});

test('keyboard focus indicators and dialog actions stay visible', async ({page}) => {
  await page.goto(url(6100));
  await page.getByRole('button', {name:'React / Svelte'}).click();
  const controls = page.getByRole('group', {name:'Componenti del framework'});
  const select = name => controls.getByRole('button', {name, exact:true}).click();
  const stage = page.locator('.play');
  for (const name of ['Field', 'TextArea']) {
    await select(name);
    const input = stage.getByRole('textbox');
    await input.press('End');
    await expect(input).toBeFocused();
    await expect(input).not.toHaveCSS('outline-style', 'none');
    await expect(input).not.toHaveCSS('outline-width', '0px');
  }
  await select('SurfaceList');
  const row = stage.getByRole('listitem').first();
  await expect(row).toHaveCSS('border-top-width', '0px');
  await expect(row).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  const fill = await row.evaluate(element => getComputedStyle(element).backgroundColor);
  await select('SwitchList');
  await expect(stage.getByRole('listitem').first()).not.toHaveCSS('background-color', fill);
  await select('MediaDialog');
  await stage.getByRole('button', {name:'Apri anteprima'}).press('Enter');
  const dialog = page.getByRole('dialog', {name:'Anteprima'});
  const close = dialog.getByRole('button', {name:'Chiudi'});
  await expect(close).toHaveCSS('opacity', '1');
  await close.press('End');
  await expect(close).toBeFocused();
  await expect(close).not.toHaveCSS('outline-style', 'none');
  await expect(close).not.toHaveCSS('box-shadow', 'none');
  const focus = await close.evaluate(element => {
    const {outlineColor, boxShadow} = getComputedStyle(element);
    return {outlineColor, boxShadow};
  });
  expect(focus.boxShadow).not.toContain(focus.outlineColor);
  await close.click();
  await expect(dialog).toBeHidden();
  await select('Action');
  const danger = stage.getByRole('button', {name:'Annulla selezione'});
  const contrast = () => new AxeBuilder({page}).include('.play').withRules(['color-contrast']).analyze();
  await expect(danger).toBeVisible();
  expect((await contrast()).violations).toEqual([]);
  if (width >= 1000) {
    await danger.hover();
    expect((await contrast()).violations).toEqual([]);
  }
});

test('keyboard toggle respects reduced motion on switch track and handle', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(url(6100));
  await page.getByRole('button', {name:'React / Svelte'}).click();
  await page.getByRole('group', {name:'Componenti del framework'}).getByRole('button', {name:'Switch', exact:true}).click();
  const toggle = page.locator('.play').getByRole('switch', {name:'Anteprime'});
  await toggle.press('Space');
  await expect(toggle).toHaveCSS('transition-duration', '0s');
  expect(await toggle.evaluate(el => getComputedStyle(el, '::before').transitionDuration)).toBe('0s');
});

test('keyboard confirmation keeps the focused action visible under a long title', async ({page}) => {
  await page.goto(url(6100)+'&example=ConfirmProvider');
  await page.getByRole('button', {name:'Clear filter'}).press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('heading').evaluate(el => { el.textContent = 'https://example.test/' + 'x'.repeat(3000); });
  await expect(dialog.locator('button:focus')).toBeInViewport({ratio:1});
  await expect(dialog).toHaveCSS('animation-name', 'none');
  await expect(page.locator('body')).toHaveCSS('transition-duration','0s');
});
