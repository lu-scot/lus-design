// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';

import { VirtualGalleryMasonry } from './VirtualGalleryMasonry';
import { configureViews, type FileItem } from '../../api';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

it('bounds visible tiles, retains the hidden layout and forwards card selection and opens', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  configureViews({ mediaBase: '', actions: { getFileContentUrl: () => '/image' } });
  let measure = () => {};
  vi.stubGlobal('ResizeObserver', class {
    constructor(private callback: () => void) {}
    observe(element: Element) {
      if (element.classList.contains('gallery-masonry')) measure = this.callback;
    }
    disconnect() {}
    unobserve() {}
  });
  let width = 1000;
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, 0, width, 200));
  vi.spyOn(HTMLElement.prototype, 'getClientRects').mockImplementation(
    () => (width ? [new DOMRect(0, 0, width, 200)] : []) as unknown as DOMRectList
  );
  const files = Array.from({ length: 200 }, (_, index): FileItem => ({
    id: String(index), folderId: 'demo', path: index + '.jpg', locationType: 'LOCAL',
    sizeBytes: 1, mtime: '', sha256: String(index), phash: null, mediaType: 'IMAGE',
    width: 200, height: 200, durationMs: null, thumbPath: null, thumbUrl: '/thumb',
    stars: 0, nextStarAt: null, createdAt: '', updatedAt: ''
  }));
  const root = createRoot(document.body.appendChild(document.createElement('main')));
  const onFileOpen = vi.fn();
  const render = (maxGridColumns?: number, selected?: Set<string>) => act(() => root.render(
    <VirtualGalleryMasonry files={files} onFileOpen={onFileOpen} starsEnabled={false} onGiveStar={vi.fn()}
      maxGridColumns={maxGridColumns} selected={selected} />
  ));
  try {
    await render();
    const card = document.querySelector<HTMLElement>('[data-test-id="file-card"]')!;
    expect(document.querySelectorAll('[data-test-id="file-card"]').length).toBeLessThan(files.length);
    await act(() => card.click());
    expect(onFileOpen).toHaveBeenCalledWith(files[0]);
    const tile = card.closest<HTMLElement>('[data-index]')!;
    expect(tile.style.width).toBe('250px');
    await act(() => {
      measure();
      window.dispatchEvent(new Event('scroll'));
    });
    width = 0;
    await act(() => {
      measure();
      window.dispatchEvent(new Event('scroll'));
    });
    expect(tile.style.width).toBe('250px');
    width = 900;
    await render(3, new Set(['0']));
    expect(tile.style.width).toBe('300px');
    expect(card.closest('.gallery-thumb')?.classList.contains('is-selected')).toBe(true);
  } finally {
    await act(() => root.unmount());
  }
});
