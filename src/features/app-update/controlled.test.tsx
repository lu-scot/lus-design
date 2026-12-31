// @vitest-environment happy-dom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { queryKeys } from '../../lib/query-keys';
import { ControlledUpdateCard } from './ControlledUpdateCard';
import { ControlledUpdateDialog } from './ControlledUpdateDialog';
import type { UpdateControls } from './ControlledUpdateStatus';
import { UpdateCard } from './UpdateCard';
import { UpdateDialog } from './UpdateDialog';
import { UpdateStatus } from './UpdateStatus';

const update = {
  current: '1.0', latest: 'v1.1', newer: true, notes: 'Release notes',
  installs: true, url: 'https://example.org/releases'
};
const close = vi.fn();
const props: UpdateControls = {
  update, install: { state: 'idle' }, setNotesOpen: vi.fn(),
  start: { mutate: vi.fn(), isPending: false },
  restart: { mutate: vi.fn(), isPending: false, isSuccess: false }
};
let root: ReturnType<typeof createRoot>;
const button = (label: string) => {
  const match = Array.from(document.querySelectorAll('button')).find(
    el => el.textContent === label || el.getAttribute('aria-label') === label
  );
  if (!match) throw new Error('Missing ' + label);
  return match;
};
const click = (label: string) => act(() => button(label).click());
const text = () => document.body.textContent;
const dialog = (changes: Partial<UpdateControls> = {}) =>
  act(() => root.render(<ControlledUpdateDialog {...props} {...changes} notesOpen />));

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  root = createRoot(document.body.appendChild(document.createElement('main')));
  vi.clearAllMocks();
});
afterEach(async () => {
  await act(() => root.unmount());
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

it('avoids shifting the page while reading, while keeping the menu available', async () => {
  vi.spyOn(window, 'scrollY', 'get').mockReturnValue(100);
  await act(() => root.render(<ControlledUpdateCard {...props} place="page" close={close} closedVersion={null} />));
  expect(text()).toBe('');
  await act(() => root.render(<ControlledUpdateCard key="menu" {...props} place="menu" close={close} closedVersion="v1.0" />));
  await click("What's new");
  expect(props.setNotesOpen).toHaveBeenCalledWith(true);
  await click('Close the notice about 1.1');
  expect(close).toHaveBeenCalledWith('v1.1');
  await act(() => root.render(<ControlledUpdateCard {...props} place="menu" close={close} closedVersion="v1.1" />));
  expect(text()).toBe('');
});

it('shows progress at the page top only when a release is available', async () => {
  const card = (changes: Partial<UpdateControls>) => act(() => root.render(
    <ControlledUpdateCard {...props} {...changes} place="page" close={close} closedVersion={null} />
  ));
  await card({ update: undefined });
  expect(text()).toBe('');
  await card({ update: { ...update, newer: false } });
  expect(text()).toBe('');
  await card({ install: { state: 'installing', percent: 42 } });
  expect(document.querySelector('progress')?.value).toBe(42);
});

it('only starts installation on demand and delegates close to the host', async () => {
  await dialog({ update: undefined });
  expect(text()).toBe('');
  await dialog({ update: { ...update, latest: null } });
  expect(text()).toBe('');
  await dialog();
  expect(text()).toContain('Release notes');
  await click('Not now');
  expect(props.setNotesOpen).toHaveBeenCalledWith(false);
  await click('Update');
  expect(props.start.mutate).toHaveBeenCalledOnce();
  await dialog({ update: { ...update, notes: '', installs: false } });
  expect(text()).toContain('no notes');
  expect(document.querySelector('a')?.href).toBe(update.url);
});

it('retries failed installation and prevents a second restart', async () => {
  await dialog({ install: { state: 'failed' } });
  await click('Try again');
  expect(props.start.mutate).toHaveBeenCalledOnce();
  const install = { state: 'ready' } as const;
  await dialog({ install });
  await click('Restart');
  await dialog({ install, restart: { ...props.restart, isSuccess: true } });
  await click('Restart');
  expect(props.restart.mutate).toHaveBeenCalledOnce();
});

it('continues to render the existing entry points with a query client', async () => {
  const client = new QueryClient();
  client.setQueryData(queryKeys.appUpdate, { ...update, installs: false });
  await act(() => root.render(
    <QueryClientProvider client={client}>
      <UpdateCard place="menu" />
      <UpdateDialog />
      <UpdateStatus update={update} install={{ state: 'notReadyYet' }} />
    </QueryClientProvider>
  ));
  expect(text()).toContain('1.1 is out');
  expect(text()).toContain('not ready');
  client.clear();
});
