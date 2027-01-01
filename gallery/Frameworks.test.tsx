// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { Frameworks } from './Frameworks';
import { formNames, svelteNames } from './catalog';

it('keeps the selected control across frameworks when both provide it and updates the import', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const target = document.body.appendChild(document.createElement('div'));
  const root = createRoot(target);
  const choose = (name: string) => act(() => {
    Array.from(target.querySelectorAll<HTMLButtonElement>('[role="group"] button'))
      .find(button => button.textContent === name)!.click();
  });
  const code = () => target.querySelector('pre')!.textContent;
  try {
    const render = (path: string) => root.render(<Frameworks path={path} navigate={render} />);
    await act(() => render('Frameworks'));
    expect(formNames).toContain('Field');
    await choose('Input');
    expect(code()).toContain("import { Input } from 'lus-design/components/ui/input'");
    await choose('Svelte');
    expect(code()).toContain("import Input from 'lus-design/svelte/Input'");
    for (const name of svelteNames) {
      await choose(name);
      expect(target.querySelector('iframe')!.title).toBe(name);
      expect(code()).toContain('svelte/' + name);
    }
    await choose('Chart');
    await choose('React');
    expect(code()).toContain('components/ui/button');
    for (const name of formNames) {
      await choose(name);
      expect(code()).toContain(`import { ${name} } from 'lus-design/components/forms/Controls'`);
      expect(target.querySelector('.stage')!.children.length).toBeGreaterThan(0);
    }
  } finally {
    await act(() => root.unmount());
    target.remove();
    vi.unstubAllGlobals();
  }
});
