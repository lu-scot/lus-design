// @vitest-environment happy-dom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ComponentProps } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { dialogOwnsKey } from '../shortcuts/useShortcuts';
import { AppMenu } from './AppMenu';
import { ControlledAppMenu } from './ControlledAppMenu';
import type { useFingerOpening } from '../../lib/fingerOpening';
import { queryKeys } from '../../lib/query-keys';
import { useExploreUiStore } from '../../stores/exploreUiStore';
import { useGalleryUiStore } from '../../stores/galleryUiStore';

let gesture: Parameters<typeof useFingerOpening>[0];
vi.mock('../../lib/fingerOpening', () => ({
  useFingerOpening: (options: typeof gesture) => {
    gesture = options;
    return { mounted: options.open };
  }
}));
const route = { pathname: '/app/gallery', search: {} };
vi.mock('@tanstack/react-router', () => ({
  useLocation: () => route,
  Link: ({ to, search: _search, ...props }: ComponentProps<'a'> & { to: string; search: unknown }) =>
    <a {...props} href={to} />
}));

let root: ReturnType<typeof createRoot>;
const mockSidebar = (permanent: boolean) => {
  const media = window.matchMedia('(min-width: 1024px)');
  const wide = vi.spyOn(media, 'matches', 'get').mockReturnValue(permanent);
  vi.spyOn(window, 'matchMedia').mockReturnValue(media);
  return { media, wide };
};
const setOpen = vi.fn();
const onReselect = vi.fn();
const render = (open: boolean, detailOpen = false) => act(() => root.render(
  <ControlledAppMenu
    open={open} setOpen={setOpen} canSwipeOpen={!detailOpen} detailOpen={detailOpen}
    pathname="/app/explore/" feed="history" newer tip="Hint" notice="Notice" onReselect={onReselect}
  />
));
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

it('limits the notice to the sidebar and closes on reselect without clearing a detail', async () => {
  mockSidebar(false);
  const button = document.body.appendChild(document.createElement('button'));
  button.className = 'app-menu-button';
  await render(true);
  const drawer = document.querySelector('.app-menu-drawer')!;
  expect(drawer.textContent).toContain('Hint');
  expect(drawer.textContent).not.toContain('Notice');
  expect(document.querySelector('aside')?.textContent).toContain('Notice');
  expect(drawer.querySelector('.update-dot')?.parentElement?.textContent).toContain('Settings');
  const current = drawer.querySelector<HTMLElement>('[aria-current]')!;
  expect(current.textContent).toBe('History');
  const click = (element: Element) => element.dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true }));
  click(drawer.querySelector('a')!);
  expect(setOpen).not.toHaveBeenCalled();
  click(current);
  expect(onReselect).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ feed: 'history' }));
  expect(setOpen).toHaveBeenCalledWith(false);
  await render(true, true);
  click(current);
  expect(onReselect).toHaveBeenCalledTimes(1);
  expect(setOpen).toHaveBeenCalledTimes(2);
  await render(false);
  await vi.waitFor(() => expect(document.activeElement).toBe(button));
});

it.each(['[role="alertdialog"]', '[role="dialog"]', 'dialog[open]'])('blocks background gestures and shortcuts behind %s', async selector => {
  mockSidebar(false);
  await render(false);
  const target = document.querySelector('aside')!;
  const modal = document.body.appendChild(document.createElement('dialog'));
  if (selector === 'dialog[open]') modal.open = true;
  else modal.setAttribute('role', selector.includes('alert') ? 'alertdialog' : 'dialog');
  const key = new KeyboardEvent('keydown', { key: 'ArrowRight' });
  try {
    expect(gesture.canDrag(target, false)).toBe(false);
    expect(dialogOwnsKey(key)).toBe(true);
  } finally {
    modal.remove();
  }
  expect(dialogOwnsKey(key)).toBe(false);
});

it('yields to sideways scrolling and releases the drawer when the sidebar takes over', async () => {
  const { media, wide } = mockSidebar(false);
  await render(false);
  const target = document.querySelector('aside')!;
  expect(gesture.canDrag(target, false)).toBe(true);
  target.scrollLeft = 1;
  expect(gesture.canDrag(target, false)).toBe(false);
  await render(true);
  expect(gesture.canDrag(target, true)).toBe(true);
  expect(gesture.canDrag(target, false)).toBe(false);
  const [drawer, page, lens, actions, scrim] = gesture.layers(200);
  expect(drawer.at(0.25)).toEqual({ transform: 'translateX(-150px)' });
  expect(page.at(0.25)).toEqual({ transform: 'translateX(50px)' });
  expect(lens.at(0.25)).toEqual(actions.at(0.25));
  expect(scrim.at(0.25)).toEqual({ opacity: 0.25 });
  await act(() => { media.dispatchEvent(new Event('change')); });
  expect(setOpen).not.toHaveBeenCalled();
  wide.mockReturnValue(true);
  await act(() => { media.dispatchEvent(new Event('change')); });
  expect(setOpen).toHaveBeenCalledWith(false);
});

it('keeps the connected menu wired to its own search reset', async () => {
  const client = new QueryClient();
  client.setQueryData(queryKeys.appUpdate, { newer: false });
  useGalleryUiStore.getState().setGalleryTagInput('sample');
  const showMenu = () => act(() => root.render(<QueryClientProvider client={client}><AppMenu detailOpen={false} /></QueryClientProvider>));
  const reselect = () => act(() => document.querySelector<HTMLElement>('aside [aria-current]')!.click());
  await showMenu();
  await reselect();
  expect(useGalleryUiStore.getState().galleryTagInput).toBe('');
  route.pathname = '/app/explore';
  route.search = { feed: 'history' };
  await showMenu();
  await reselect();
  expect(useExploreUiStore.getState().pendingSearch).toBeNull();
  route.search = {};
  await showMenu();
  await reselect();
  expect(useExploreUiStore.getState().pendingSearch).toBe('');
  route.pathname = '/app/settings';
  await showMenu();
  await reselect();
  expect(document.querySelector('aside [aria-current]')?.textContent).toBe('Settings');
});

it('never mounts the modal for a desktop open request, even on first render', async () => {
  mockSidebar(true);
  await render(true);
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(setOpen).toHaveBeenCalledWith(false);
  await render(false);
  await render(true);
  expect(document.querySelector('.app-menu-scrim')).toBeNull();
  expect(setOpen).toHaveBeenCalledTimes(2);
});

it('preserves selected tiles when Escape dismisses a native dialog', async () => {
  const { useGridSelection } = await import('../selection/useGridSelection');
  function Grid() {
    const { active, toggle } = useGridSelection();
    return <button aria-pressed={active} onClick={() => toggle('tile')} />;
  }
  await act(() => root.render(<Grid />));
  const tile = document.querySelector('button')!;
  await act(() => tile.click());
  const dialog = document.body.appendChild(document.createElement('dialog'));
  const escape = () => act(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
  try {
    dialog.showModal();
    await escape();
    expect(tile.getAttribute('aria-pressed')).toBe('true');
  } finally {
    dialog.remove();
  }
  await escape();
  expect(tile.getAttribute('aria-pressed')).toBe('false');
});
