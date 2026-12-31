// @vitest-environment happy-dom
import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { View } from '../stories/sample';
import { router } from '../src/router';
import { expect, it, vi } from 'vitest';
import { actionsFor } from './fixtures';
import { needsDuplicateRescan } from '../src/features/library/galleryDuplicateStacks';
it('opens a file from the gallery fixture without triggering a duplicate scan', async () => {
  const actions = actionsFor('FileDetailPanel');
  const page = await actions.getFiles!();
  const file = await actions.getFile!('file-1');
  expect(file).toEqual(page.files[0]);
  expect(file?.thumbUrl).toBeTruthy();
  expect(needsDuplicateRescan(await actions.getDuplicateScanStatus!())).toBe(false);
  expect((await actionsFor('EmptyGallery').getFiles!()).files).toEqual([]);
});
it('keeps preferences local to each preview', async () => {
  const left = actionsFor('ExtraSettings'),
    right = actionsFor('ExtraSettings');
  await left.updateExtraSettings!({ starsEnabled: false });
  expect((await left.getExtraSettings!()).starsEnabled).toBe(false);
  expect((await right.getExtraSettings!()).starsEnabled).toBe(true);
});

it('keeps landmarks for deferred file comments and Settings support links', async () => {
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private callback: (entries: { isIntersecting: boolean; target: Element }[]) => void) {}
    observe(target: Element) { this.callback([{ isIntersecting: true, target }]); }
    disconnect() {}
    unobserve() {}
  });
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  try {
    root.render(createElement(View, {
      path: '/app/gallery?fileId=file-1',
      actions: actionsFor('FileDetailPanel')
    }));
    const comments = await vi.waitFor(() => {
      const section = host.querySelector('[data-test-id="explore-comments"]');
      expect(section).not.toBeNull();
      return section;
    });
    expect(host.querySelectorAll('main')).toHaveLength(1);
    expect(comments?.closest('main')).toBe(host.querySelector('main'));
    await router.navigate({ to: '/app/settings' });
    const support = await vi.waitFor(() => {
      const link = host.querySelector('a[href$="/support.html"]');
      expect(link).not.toBeNull();
      return link;
    });
    const section = support?.closest('main nav[aria-label="Support and credits"]');
    expect(section?.querySelectorAll('a')).toHaveLength(4);
  } finally {
    root.unmount();
    vi.unstubAllGlobals();
    host.remove();
  }
});
