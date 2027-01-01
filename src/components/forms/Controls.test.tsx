// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { FormExamples } from '../../../gallery/FormExamples';
import { Action, Sheet, SwitchList } from './Controls';

it('controls work in forms and expose selection and progress to assistive technology', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const show = async (name: string) => act(() => root.render(<FormExamples key={name} name={name} />));
  const click = async (selector: string) => act(async () => host.querySelector<HTMLElement>(selector)!.click());
  try {
    await show('Action');
    expect(host.querySelector('button')!.type).toBe('button');
    await click('button');
    expect(host.querySelector('button')!.getAttribute('aria-pressed')).toBe('true');
    await click('button:last-child');
    expect(host.querySelector('button')!.getAttribute('aria-pressed')).toBe('false');
    await act(() => root.render(<Action type="submit" />));
    expect(host.querySelector('button')!.type).toBe('submit');
    await show('ActionLink');
    expect(host.querySelector('a')!.download).toBeTruthy();
    await show('Field');
    expect(host.querySelector('input')!.getAttribute('aria-label')).toBeTruthy();
    await show('TextArea');
    expect(host.querySelector('textarea')!.getAttribute('aria-label')).toBeTruthy();
    await act(() => root.render(<form><FormExamples name="SegmentedRadio" /></form>));
    const form = host.querySelector('form')!;
    const radios = form.querySelectorAll('input');
    for (const [index, value] of ['25', '50', '75'].entries()) {
      await act(async () => radios[index].click());
      expect(form.querySelectorAll('input:checked')).toHaveLength(1);
      expect(new FormData(form).getAll(radios[index].name)).toEqual([value]);
    }
    await show('ProgressBar');
    await click('button');
    expect(host.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('75');
    await show('SettingsGroup');
    await click('input');
    expect(host.querySelector('input')!.checked).toBe(true);
    await show('SurfaceList');
    await click('button');
    expect(host.querySelectorAll('li')[1].textContent).toContain('1');
    await show('SwitchList');
    for (const [index, count] of [[1, 0], [1, 1], [0, 3], [0, 0]]) {
      await act(async () => host.querySelectorAll('input')[index].click());
      expect(host.querySelectorAll('input:checked')).toHaveLength(count);
    }
    await act(() => root.render(<SwitchList all="All" options={[{ id: 1, title: 'One', detail: '', icon: null }]} chosen={new Set([1])} onChange={vi.fn()} />));
    expect(host.querySelectorAll('input')).toHaveLength(1);
    await show('MediaDialog');
    await click('button');
    expect(host.querySelector('dialog')!.open).toBe(true);
    await click('dialog button');
    expect(host.querySelector('dialog')!.open).toBe(false);
    await show('Sheet');
    await click('button');
    expect(host.querySelector('dialog')!.open).toBe(true);
    const press = (selector: string) => host.querySelector(selector)!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    press('h2');
    await click('dialog');
    expect(host.querySelector('dialog')!.open).toBe(true);
    press('dialog');
    await click('h2');
    press('dialog');
    await click('dialog');
    expect(host.querySelector('dialog')).toBeNull();
    await click('button');
    await act(async () => { host.querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true })); });
    expect(host.querySelector('dialog')).toBeNull();
    const closed = vi.fn();
    const sheet = (onClosed?: () => void) => <Sheet closing onDismiss={vi.fn()} onClosed={onClosed} aria-labelledby="heading"><h2 id="heading">Heading</h2></Sheet>;
    const end = (selector: string, name = 'ls-sheet-out') => host.querySelector(selector)!.dispatchEvent(new AnimationEvent('animationend', { bubbles: true, animationName: name }));
    await act(() => root.render(sheet()));
    end('dialog > div');
    await act(() => root.render(sheet(closed)));
    end('h2');
    end('dialog > div', 'ls-sheet-in');
    expect(closed).not.toHaveBeenCalled();
    end('dialog > div');
    expect(closed).toHaveBeenCalledOnce();
  } finally {
    await act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
