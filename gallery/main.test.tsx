// @vitest-environment happy-dom
import { act } from 'react';
import { expect, it, vi } from 'vitest';

it('opens a single update preview for a direct gallery link', async () => {
  const originalHash = location.hash;
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  document.body.innerHTML = '<div id="root"></div>';
  location.hash = 'UpdateCard';
  await act(async () => { await import('./main'); });
  expect(document.querySelector('h1')?.textContent).toBe('UpdateCard');
  expect(document.querySelector('pre')?.textContent).toContain('import { UpdateCard }');
  expect(document.querySelector('.parts-label')).toBeNull();
  history.replaceState(null, '', location.pathname + originalHash);
  vi.unstubAllGlobals();
});
