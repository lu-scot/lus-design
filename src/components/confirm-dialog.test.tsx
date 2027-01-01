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

it('allows alerts to leave Enter to the focused control', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const root = createRoot(document.body.appendChild(document.createElement('div')));
  const answer = vi.fn();
  function Probe() {
    const choose = useChoose();
    return <button onClick={() => void choose('Continue?', {
      cancelLabel: 'Stop', actions: [{ value: 'yes', label: 'Proceed' }]
    }).then(answer)}>Open</button>;
  }
  try {
    await act(() => root.render(<ConfirmProvider role="alertdialog" shortcuts={null}><Probe /></ConfirmProvider>));
    const trigger = document.querySelector('button')!;
    trigger.focus();
    await act(async () => trigger.click());
    const buttons = document.querySelectorAll<HTMLButtonElement>('[role="alertdialog"] button');
    expect(Array.from(buttons, button => button.title).sort()).toEqual(['Proceed', 'Stop']);
    const cancel = Array.from(buttons).find(button => button.textContent === 'Stop')!;
    cancel.focus();
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    await act(async () => { cancel.dispatchEvent(event); });
    expect(event.defaultPrevented).toBe(false);
    expect(answer).not.toHaveBeenCalled();
    await act(async () => cancel.click());
    expect(answer).toHaveBeenCalledWith(null);
    await vi.waitFor(() => expect(document.activeElement === trigger).toBe(true));
    await act(async () => trigger.click());
    await act(async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    await vi.waitFor(() => expect(document.activeElement === trigger).toBe(true));
    expect(answer).toHaveBeenCalledTimes(2);
  } finally {
    await act(() => root.unmount());
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  }
});

it('shows a confirmation inside a native sheet and sends Back to the top dialog first', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const { installAndroidBack } = await import('../lib/androidBack');
  const stop = installAndroidBack();
  const root = createRoot(document.body.appendChild(document.createElement('div')));
  const answer = vi.fn();
  function Probe() {
    const confirm = useConfirm();
    return <dialog><button onClick={() => void confirm('Delete?').then(answer)}>Ask</button></dialog>;
  }
  const back = () => window.dispatchEvent(new Event('gooncave-back', { cancelable: true }));
  try {
    await act(() => root.render(<ConfirmProvider role="alertdialog"><Probe /></ConfirmProvider>));
    const sheet = document.querySelector('dialog')!;
    sheet.showModal();
    const ask = sheet.querySelector('button')!;
    ask.focus();
    await act(async () => ask.click());
    expect(sheet.querySelector('[role="alertdialog"]')?.textContent).toContain('Delete?');
    await act(async () => { expect(back()).toBe(false); });
    expect(answer).toHaveBeenCalledWith(false);
    expect(sheet.open).toBe(true);
    sheet.addEventListener('cancel', event => event.preventDefault(), { once: true });
    expect(back()).toBe(false);
    expect(sheet.open).toBe(true);
    expect(back()).toBe(false);
    expect(sheet.open).toBe(false);
    expect(back()).toBe(true);
  } finally {
    stop();
    await act(() => root.unmount());
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  }
});

it('copies the title of a choice menu without selecting an action', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
  const root = createRoot(document.body.appendChild(document.createElement('div')));
  const result = vi.fn();
  function Probe() {
    const choose = useChoose();
    return <button onClick={() => void choose('', {
      title: 'Lake', copyTitle: true,
      actions: ['view', 'save', 'remove'].map(value => ({ value, label: value }))
    }).then(result)}>Open</button>;
  }
  try {
    await act(() => root.render(<ConfirmProvider><Probe /></ConfirmProvider>));
    await act(async () => document.querySelector('button')!.click());
    await act(async () => document.querySelector<HTMLButtonElement>('[aria-label="Copy Lake"]')!.click());
    expect(write).toHaveBeenCalledWith('Lake');
    expect(result).not.toHaveBeenCalled();
  } finally {
    write.mockRestore();
    await act(() => root.unmount());
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  }
});

it('cancels the current prompt on platform Back and all queued prompts on navigation', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const watchers: EventTarget[] = [];
  const destroy = vi.fn();
  vi.stubGlobal('CloseWatcher', class extends EventTarget {
    destroy = destroy;
    constructor() {
      super();
      watchers.push(this);
    }
  });
  const root = createRoot(document.body.appendChild(document.createElement('div')));
  const answers = vi.fn();
  function Probe() {
    const confirm = useConfirm();
    return <button onClick={() => void confirm('Delete?', { destructive: true }).then(answers)}>Ask</button>;
  }
  try {
    await act(() => root.render(<ConfirmProvider role="alertdialog" shortcuts={null}><Probe /></ConfirmProvider>));
    const trigger = document.querySelector('button')!;
    const historySize = history.length;
    await act(async () => trigger.click());
    expect(watchers).toHaveLength(1);
    await act(async () => { watchers[0].dispatchEvent(new Event('close')); });
    expect(answers.mock.calls).toEqual([[false]]);
    expect(document.querySelector('[role="alertdialog"]')).toBeNull();
    expect(destroy).toHaveBeenCalledOnce();
    expect(history.length).toBe(historySize);
    await act(async () => { trigger.click(); trigger.click(); });
    await act(async () => { window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(answers.mock.calls).toEqual([[false], [false], [false]]);
    expect(document.querySelector('[role="alertdialog"]')).toBeNull();
    expect(destroy).toHaveBeenCalledTimes(2);
    await act(async () => { window.dispatchEvent(new PopStateEvent('popstate')); });
    expect(answers).toHaveBeenCalledTimes(3);
  } finally {
    await act(() => root.unmount());
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  }
});
