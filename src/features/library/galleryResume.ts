import type { GalleryAnchor } from './useGalleryAnchor';

import { RESUME_MAX_POSTS, type SavedPlace } from '../../lib/resume';
import { useGalleryUiStore } from '../../stores/galleryUiStore';

/** Files kept on each side of the first one on screen: some may be deleted before the app reopens. */
const NEIGHBOURS = 50;

let read: (() => GalleryAnchor | null) | null = null;
let resumed: GalleryAnchor | null = null;

/** Lets the app read where the reader is while the grid shows; returns what stops it. */
export const offerGalleryAnchor = (current: () => GalleryAnchor | null): (() => void) => {
  read = current;
  return () => {
    if (read === current) read = null;
  };
};

/** The Library's search and place, as the app keeps them when it goes to the background. */
export const galleryPlace = (): SavedPlace['gallery'] => {
  const state = useGalleryUiStore.getState();
  const anchor = read?.() ?? null;
  return {
    sort: state.gallerySort,
    filters: state.galleryFilters,
    randomSeed: state.galleryRandomSeed,
    tagInput: state.galleryTagInput,
    tagQuery: state.galleryTagQuery,
    anchor:
      anchor && anchor.before.length < RESUME_MAX_POSTS
        ? { ...anchor, after: anchor.after.slice(0, NEIGHBOURS), before: anchor.before.slice(0, NEIGHBOURS) }
        : null
  };
};

/** Makes the Library open on a kept search; with `atPlace`, also on the file the reader was at. */
export const resumeGallery = (gallery: SavedPlace['gallery'], atPlace: boolean): void => {
  useGalleryUiStore.setState({
    gallerySort: gallery.sort,
    galleryFilters: gallery.filters,
    galleryRandomSeed: gallery.randomSeed,
    galleryTagInput: gallery.tagInput,
    galleryTagQuery: gallery.tagQuery
  });
  resumed = atPlace ? gallery.anchor : null;
};

/** The file a reopened Library has still to find; null once found or given up. */
export const resumedAnchor = (): GalleryAnchor | null => resumed;
export const forgetResumedAnchor = (): void => {
  resumed = null;
};
