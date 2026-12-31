import { z } from 'zod';

import { isAndroidApp, isIos } from './platform';

/**
 * How long a place is worth reopening. The longest the owner's phone kept the app closed within a
 * day of use was 4.5 hours; the next morning the app starts on the Library.
 */
export const RESUME_WITHIN_MS = 12 * 60 * 60_000;

/** Longer lists reopen from their top: 3000 posts are about 8 MB to write and to read. */
export const RESUME_MAX_POSTS = 3000;

/** Only phones close an app nobody closed; on a desktop closing the window is a choice. */
export const resumesPlace = (): boolean => isIos() || isAndroidApp();

const exploreWindow = z.enum(['day', 'week', 'month', 'year', 'all']);

export const savedPlaceSchema = z.object({
  savedAt: z.number(),
  /** The page, with the open file or post. */
  href: z.string().startsWith('/app/'),
  /** Where the list of Explore stood. */
  list: z.object({ scrollY: z.number(), anchorId: z.string().nullable(), viewportTop: z.number().nullable() }).nullable(),
  explore: z
    .object({
      /** The search the kept posts must answer. */
      key: z.string(),
      query: z.object({
        tagInput: z.string(),
        tagQuery: z.string(),
        sort: z.enum(['new', 'hot', 'popular', 'subscribed', 'history']),
        popularWindow: exploreWindow,
        popularDate: z.string(),
        disabledSiteIds: z.array(z.string()),
        history: z.object({ tags: z.string(), period: exploreWindow }).optional()
      })
    })
    .nullable(),
  gallery: z.object({
    sort: z.enum(['rated', 'mtime_desc', 'mtime_asc', 'random']),
    filters: z.object({ photos: z.boolean(), videos: z.boolean(), downloaded: z.boolean() }),
    randomSeed: z.string(),
    tagInput: z.string(),
    tagQuery: z.string(),
    /** The files around the first one on screen; null at the top. */
    anchor: z
      .object({ after: z.array(z.string()), before: z.array(z.string()), viewportTop: z.number() })
      .nullable()
  })
});

export type SavedPlace = z.infer<typeof savedPlaceSchema>;

/** The place the core kept, when it can be read and is recent enough. */
export const recentPlace = (value: unknown, now: number): SavedPlace | null => {
  const place = savedPlaceSchema.safeParse(value).data;
  if (!place) return null;
  const age = now - place.savedAt;
  return age >= 0 && age <= RESUME_WITHIN_MS ? place : null;
};

/**
 * The history to rebuild under `href`, so Back works as it did: the Library, the page's parents in
 * Settings, the page, and the open file or post on top. Fullscreen is not reopened.
 */
export const historyUnder = (href: string): string[] => {
  const url = new URL(href, 'http://app');
  url.searchParams.delete('fs');
  const open = url.searchParams.has('fileId') ? 'fileId' : 'post';
  const list = new URL(url);
  list.searchParams.delete(open);
  const pages = ['/app/gallery'];
  if (url.pathname.startsWith('/app/settings/')) {
    const parts = url.pathname.split('/').filter(Boolean);
    for (let length = 2; length < parts.length; length += 1) pages.push(`/${parts.slice(0, length).join('/')}`);
  }
  for (const page of [list, url]) {
    const path = page.pathname + page.search;
    if (pages.at(-1) !== path) pages.push(path);
  }
  return pages;
};

let openEntry: string | null = null;

/** Notes that the open file or post `id` has its list under it in the history. */
export const noteResumedEntry = (id: string | null): void => {
  openEntry = id;
};

/** Whether closing the open `id` goes back to its list, as when it was opened from there. */
export const resumedEntry = (id: string | undefined): boolean => id !== undefined && id === openEntry;
