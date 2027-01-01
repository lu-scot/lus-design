// @vitest-environment happy-dom
import { expect, it } from 'vitest';

it('opens a functioning default Svelte example without a React host', async () => {
  const target = document.body.appendChild(document.createElement('div'));
  target.id = 'root';
  await import('./svelte');
  const save = target.querySelector('button')!;
  expect(save.textContent).toBe('Salva');
  save.click();
  await Promise.resolve();
  expect(save.textContent).toBe('Salvato');
});

it('offers a live example for every public Svelte module', async () => {
  const { svelteNames } = await import('./catalog');
  const { mount, unmount } = await import('svelte');
  const { default: Examples } = await import('./SvelteExamples.svelte');
  const files = Object.keys(import.meta.glob('../src/svelte/*.svelte'));
  expect(svelteNames).toEqual(files.map(path => path.split('/').pop()!.slice(0, -7)).sort());
  for (const name of svelteNames) {
    const target = document.body.appendChild(document.createElement('div'));
    const demo = mount(Examples, { target, props: { name } });
    try {
      expect(target.childElementCount, name).toBeGreaterThan(0);
    } finally {
      await unmount(demo);
      target.remove();
    }
  }
});
