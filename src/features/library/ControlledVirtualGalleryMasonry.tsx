import { observeWindowOffset, useWindowVirtualizer } from '@tanstack/react-virtual';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { cardRatio, GalleryCard } from './GalleryCard';
import { stackGalleryFiles } from './galleryDuplicateStacks';

import type { BooruSite, DuplicateGroup, FileItem } from '../../api';
import { MIN_COLUMNS, THUMB_SIZE } from './masonry';
import { SelectionLayer } from '../selection/SelectionLayer';

const EMPTY_DUPLICATE_GROUPS: DuplicateGroup[] = [];
const EMPTY_SOURCE_SITES: BooruSite[] = [];

type MasonryMetrics = {
  columns: number;
  columnWidth: number;
  gap: number;
  scrollMargin: number;
};

const initialMetrics: MasonryMetrics = {
  columns: MIN_COLUMNS,
  columnWidth: THUMB_SIZE,
  gap: 0,
  scrollMargin: 0
};

function useMasonryMetrics(maxGridColumns: number) {
  const [metrics, setMetrics] = useState(initialMetrics);
  const masonryElement = useRef<HTMLDivElement | null>(null);
  const setMasonryElement = useCallback((element: HTMLDivElement) => {
    masonryElement.current = element;
    const measure = () => {
      const width = element.getBoundingClientRect().width;
      // A grid hidden under an open file has no width; it keeps its layout for the return.
      if (width === 0) return;
      const availableColumns = Math.max(
        MIN_COLUMNS,
        Math.floor(width / THUMB_SIZE)
      );
      const columns = maxGridColumns > 0
        ? Math.min(availableColumns, maxGridColumns)
        : availableColumns;
      const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
      const columnWidth = Math.max(
        0,
        (width - gap * (columns - 1)) / columns
      );
      const scrollMargin = element.getBoundingClientRect().top + window.scrollY;
      setMetrics((current) => {
        if (
          current.columns === columns &&
          current.columnWidth === columnWidth &&
          current.gap === gap &&
          current.scrollMargin === scrollMargin
        ) {
          return current;
        }
        return { columns, columnWidth, gap, scrollMargin };
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      masonryElement.current = null;
      observer.disconnect();
    };
  }, [maxGridColumns]);
  return { metrics, masonryElement, setMasonryElement };
}

type GalleryLayoutProps = {
  files: FileItem[];
  duplicateGroups?: DuplicateGroup[];
  stacksSettled?: boolean;
  maxGridColumns?: number;
};

type GalleryTileProps = {
  /** Selection mode (`useGridSelection`): the selected tiles, by anchor file id. */
  selected?: ReadonlySet<string>;
  gridProps?: React.HTMLAttributes<HTMLDivElement>;
  sourceSites?: BooruSite[];
  starsEnabled: boolean;
  onFileOpen: (file: FileItem) => void;
  onGiveStar: (fileId: string) => Promise<void>;
};

export type GalleryMasonryProps = GalleryLayoutProps & GalleryTileProps;

export function useGalleryMasonry({
  files,
  duplicateGroups = EMPTY_DUPLICATE_GROUPS,
  stacksSettled = true,
  maxGridColumns = 0
}: GalleryLayoutProps) {
  const { metrics, masonryElement, setMasonryElement } = useMasonryMetrics(maxGridColumns);
  const stacks = useMemo(
    () => stackGalleryFiles(files, duplicateGroups),
    [files, duplicateGroups]
  );
  const getItemKey = useCallback((index: number) => stacks[index].anchor.id, [stacks]);
  const estimateSize = useCallback(
    (index: number) => metrics.columnWidth / cardRatio(stacks[index].anchor),
    [stacks, metrics.columnWidth]
  );
  const virtualizer = useWindowVirtualizer({
    // The window scrolls the open file meanwhile; following it would swap the hidden tiles.
    observeElementOffset: (instance, callback) =>
      observeWindowOffset(instance, (offset, isScrolling) => {
        if (masonryElement.current?.getClientRects().length !== 0) {
          callback(offset, isScrolling);
        }
      }),
    count: stacks.length,
    lanes: metrics.columns,
    gap: metrics.gap,
    scrollMargin: metrics.scrollMargin,
    getItemKey,
    estimateSize,
    overscan: metrics.columns * 2
  });
  // The column width the tiles are laid out with; null until the grid has one.
  const [laidOutWidth, setLaidOutWidth] = useState<number | null>(null);
  useEffect(() => {
    virtualizer.measure();
    if (metrics !== initialMetrics) setLaidOutWidth(metrics.columnWidth);
    // Only a new width changes the sizes of the tiles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metrics.columnWidth, metrics === initialMetrics, virtualizer]);
  return {
    metrics,
    setMasonryElement,
    anchor: {
      virtualizer,
      stacks,
      scrollMargin: metrics.scrollMargin,
      laidOut: stacksSettled && laidOutWidth === metrics.columnWidth,
      masonryElement
    }
  };
}

export function ControlledVirtualGalleryMasonry({
  layout,
  selected,
  gridProps,
  sourceSites = EMPTY_SOURCE_SITES,
  starsEnabled,
  onFileOpen,
  onGiveStar
}: GalleryTileProps & { layout: ReturnType<typeof useGalleryMasonry> }) {
  const { metrics, setMasonryElement, anchor: { virtualizer, stacks } } = layout;
  const virtualItems = virtualizer.getVirtualItems();

  return (
    <div
      {...gridProps}
      className="gallery-masonry is-virtual"
      ref={setMasonryElement}
      style={{ height: virtualizer.getTotalSize() }}
    >
      {selected ? <SelectionLayer selected={selected} /> : null}
      {virtualItems.map((item) => {
        const stack = stacks[item.index];
        return (
          <div
            key={item.key}
            data-index={item.index}
            className="gallery-masonry-item"
            style={{
              width: metrics.columnWidth,
              transform: `translate(${item.lane * (metrics.columnWidth + metrics.gap)}px, ${item.start - metrics.scrollMargin}px)`
            }}
          >
            <GalleryCard
              key={stack.anchor.id}
              stack={stack}
              selected={selected?.has(stack.anchor.id) ?? false}
              sourceSites={sourceSites}
              starsEnabled={starsEnabled}
              onFileOpen={onFileOpen}
              onGiveStar={onGiveStar}
            />
          </div>
        );
      })}
    </div>
  );
}
