// @vitest-environment happy-dom
import { act, StrictMode, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { DEFAULT_SHORTCUTS } from '../features/shortcuts/shortcuts';
import { ConfirmProvider, useChoose, useConfirm } from './confirm-dialog';

it('answers concurrent prompts in order and cancels outstanding requests on unmount', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const root = createRoot(document.body.appendChild(document.createElement('div')));
  const answers = vi.fn();
  function Probe() {
    const confirm = useConfirm();
    const choose = useChoose();
    return <button onClick={() => {
      void confirm('First?').then(answers);
      void choose('Second?', { actions: [{ value: 'go', label: 'Go' }] }).then(answers);
    }}>Open</button>;
  }
  const open = () => act(async () => document.querySelector('button')!.click());
  const enter = (repeat = false) => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat }));
  try {
    await act(() => root.render(<ConfirmProvider><Probe /></ConfirmProvider>));
    await open();
    expect(document.body.textContent).toContain('First?');
    await act(async () => { enter(); enter(); });
    expect(document.body.textContent).toContain('Second?');
    await act(async () => { enter(true); });
    expect(answers.mock.calls).toEqual([[true]]);
    await act(async () => { enter(); });
    expect(answers.mock.calls).toEqual([[true], ['go']]);
    await open();
    await act(async () => root.render(null));
    expect(answers.mock.calls.slice(2).flat()).toEqual(expect.arrayContaining([false, null]));
  } finally {
    await act(() => root.unmount());
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  }
});

it('clears the visible request when effects restart and blocks native key repeats', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const root = createRoot(document.body.appendChild(document.createElement('div')));
  const answer = vi.fn();
  function Once() {
    const confirm = useConfirm();
    const asked = useRef(false);
    useEffect(() => {
      if (!asked.current) void confirm('Once?').then(answer);
      asked.current = true;
    }, [confirm]);
    return <button onClick={() => void confirm('Next?')}>Open</button>;
  }
  try {
    await act(async () => root.render(<StrictMode>
      <ConfirmProvider shortcuts={{ ...DEFAULT_SHORTCUTS, dialogConfirm: 'y' }}><Once /></ConfirmProvider>
    </StrictMode>));
    expect(answer).toHaveBeenCalledWith(false);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    await act(async () => document.querySelector('button')!.click());
    for (const key of ['Enter', 'Escape', ' ', 'y', 'x']) {
      const event = new KeyboardEvent('keydown', { key, repeat: true, cancelable: true });
      window.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(key !== 'x');
    }
  } finally {
    await act(() => root.unmount());
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  }
});
