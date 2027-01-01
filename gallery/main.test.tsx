// @vitest-environment happy-dom
import { act } from 'react';
import { expect, it, vi } from 'vitest';

it('restores the standalone update import after clearing a controlled search', async () => {
  const originalHash = location.hash;
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  document.body.innerHTML = '<div id="root"></div>';
  location.hash = 'UpdateCard';
  await act(async () => { await import('./main'); });
  expect(document.querySelector('h1')?.textContent).toBe('UpdateCard');
  expect(document.querySelector('pre')?.textContent).toContain('import { UpdateCard }');
  expect(document.querySelector('.parts-label')).toBeNull();
  const search = document.querySelector<HTMLInputElement>('[aria-label="Cerca componente"]')!;
  await act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(search, 'ControlledUpdateCard');
    search.dispatchEvent(new Event('input', { bubbles: true }));
    window.dispatchEvent(new Event('hashchange'));
  });
  await act(() => {
    document.querySelector<HTMLElement>('.tile-title')!.click();
    window.dispatchEvent(new Event('hashchange'));
  });
  expect(document.querySelector('pre')?.textContent).toContain('import { ControlledUpdateCard }');
  await act(() => document.querySelector<HTMLElement>('[aria-label="Cancella ricerca"]')!.click());
  expect(document.querySelector('pre')?.textContent).toContain('import { UpdateCard }');
  expect(document.querySelector('.parts-label')).toBeNull();
  await act(() => {
    location.hash = '';
    window.dispatchEvent(new Event('hashchange'));
  });
  await act(() => {
    document.querySelector<HTMLButtonElement>('.framework-link button')!.click();
    window.dispatchEvent(new Event('hashchange'));
  });
  expect(document.querySelector('[aria-label="Framework"]')).not.toBeNull();
  await act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(search, 'reorder');
    search.dispatchEvent(new Event('input', { bubbles: true }));
    window.dispatchEvent(new Event('hashchange'));
  });
  const result = document.querySelector<HTMLButtonElement>('.framework-link button')!;
  expect(result.textContent).toBe('ReorderList');
  await act(() => {
    result.click();
    window.dispatchEvent(new Event('hashchange'));
  });
  expect(document.querySelector('iframe')!.title).toBe('ReorderList');
  expect(location.hash).toBe('#Frameworks/Svelte/ReorderList');
  await act(() => {
    location.hash = 'Frameworks/React/Field';
    window.dispatchEvent(new Event('hashchange'));
  });
  expect(document.querySelector('h1')?.textContent).toBe('Field');
  await act(() => {
    location.hash = 'Frameworks/Svelte/ReorderList';
    window.dispatchEvent(new Event('hashchange'));
  });
  expect(document.querySelector('iframe')!.title).toBe('ReorderList');
  history.replaceState(null, '', location.pathname + originalHash);
  vi.unstubAllGlobals();
});
