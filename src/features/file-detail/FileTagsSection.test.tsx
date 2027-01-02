// @vitest-environment happy-dom
import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TagSearchInput } from '../library/TagSearchInput';
import { expect, it, vi } from 'vitest';
import { configureViews } from '../../api';
import { FileTagsSection } from './FileTagsSection';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('completes a file tag from the vocabulary without submitting it or changing category', async () => {
  const suggestTags = vi.fn(async () => ({ suggestions: [{ tag: 'blue_sky', files: 0 }] }));
  configureViews({ actions: { suggestTags } });
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const change = vi.fn();
  const submit = vi.fn();
  const category = vi.fn();
  const client = new QueryClient();
  function Editor() {
    const [value, set] = useState('blue');
    return <QueryClientProvider client={client}>
      <FileTagsSection active groups={[]} sourceSummary="" implied={[]} editing={false}
        loading={false} refreshStatus={null} manualTagInput={value} manualTagCategory="character"
        onManualTagInputChange={(next) => { set(next); change(next); }} onManualTagCategoryChange={category}
        onAddManualTag={submit} onToggleEditing={vi.fn()} onRefresh={vi.fn()}
        onRemoveTag={vi.fn()} onSelectTag={vi.fn()} />
    </QueryClientProvider>;
  }
  vi.useFakeTimers();
  try {
    act(() => root.render(<Editor />));
    act(() => host.querySelector('input')?.focus());
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    expect(suggestTags).toHaveBeenCalledWith('blue', expect.objectContaining({ scope: 'vocabulary' }));
    const option = host.querySelector<HTMLElement>('[role="option"]');
    expect(option?.tabIndex).toBe(-1);
    expect(option?.textContent).toContain('blue_sky');
    act(() => option?.click());
    expect(change).toHaveBeenCalledWith('blue_sky');
    expect(submit).not.toHaveBeenCalled();
    expect(category).not.toHaveBeenCalled();
    const input = host.querySelector('input')!;
    const enter = () => act(() => { input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
    const type = (text: string) => act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, text);
      input.setSelectionRange(text.length, text.length);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    enter();
    expect(submit).toHaveBeenCalledOnce();
    type('blue bl');
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    enter();
    expect(input.value).toBe('blue_sky');
    type('blue');
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    type('blueb');
    enter();
    expect(input.value).toBe('blueb');
    expect(submit).toHaveBeenCalledTimes(2);
    configureViews({ actions: {} });
    type('manual');
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    expect(host.textContent).not.toContain('Suggestions unavailable');
    enter();
    expect(submit).toHaveBeenCalledTimes(3);
  } finally {
    act(() => root.unmount());
    client.clear();
    host.remove();
    vi.useRealTimers();
  }
});

it('ignores a late response and keeps other terms in a library search', async () => {
  const late = Promise.withResolvers<{ suggestions: { tag: string; files: number }[] }>();
  configureViews({ actions: { suggestTags: async (term) => term === 'sea'
    ? late.promise : { suggestions: [{ tag: 'sky', files: 1 }] } } });
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const change = vi.fn();
  const render = (value: string) => act(() => root.render(
    <TagSearchInput value={value} onChange={change} placeholder="Search" />
  ));
  vi.useFakeTimers();
  try {
    render('sea fox');
    act(() => host.querySelector('input')?.focus());
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    render('sk fox');
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    await act(async () => { late.resolve({ suggestions: [{ tag: 'seagull', files: 1 }] }); });
    act(() => host.querySelector<HTMLElement>('[role="option"]')?.click());
    expect(change).toHaveBeenCalledWith('sky fox');
  } finally {
    act(() => root.unmount());
    host.remove();
    vi.useRealTimers();
  }
});
