// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { Control, initial } from './controls';

it('restores the configured label on cancel and blocks disabled saves', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.createElement('div');
  const root = createRoot(host);
  const render = (disabled: boolean) =>
    act(() => root.render(<Control name="Button" options={{ ...initial, label: 'Invia', disabled }} />));
  try {
    await render(false);
    const [save, cancel] = host.querySelectorAll('button');
    await act(() => save!.click());
    expect(save!.textContent).toContain('Salvato');
    await act(() => cancel!.click());
    expect(save!.textContent).toBe('Invia');
    await render(true);
    await act(() => save!.click());
    expect(save!.textContent).toBe('Invia');
  } finally {
    await act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
