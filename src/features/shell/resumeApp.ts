import type { AnyRouter } from '@tanstack/react-router';

import { EXPLORE_SCROLL_KEY, listPlace } from './windowScroll';

import { api } from '../../api';
import { explorePlace, resumeExplore, saveExploreList } from '../explore/exploreResume';
import { galleryPlace, resumeGallery } from '../library/galleryResume';
import { historyUnder, noteResumedEntry, recentPlace, resumesPlace, type SavedPlace } from '../../lib/resume';
import { logDeveloper } from '../../lib/windowErrorLog';

/** Reading the place must not hold the app back: past this it opens on the Library. */
const READ_LIMIT_MS = 3000;

const placeNow = (): SavedPlace => {
  const explore = explorePlace();
  return {
    savedAt: Date.now(),
    href: location.pathname + location.search,
    list: explore ? listPlace(EXPLORE_SCROLL_KEY) : null,
    explore,
    gallery: galleryPlace()
  };
};

/**
 * Keeps the page and the place in it each time a phone puts the app in the background, where it may
 * close it without a word. Returns what stops it.
 */
export const keepPlace = (): (() => void) => {
  if (!resumesPlace()) return () => undefined;
  const keep = () => {
    if (document.visibilityState !== 'hidden' || !location.pathname.startsWith('/app/')) return;
    saveExploreList();
    api.saveResumePlace(placeNow()).catch((error: unknown) =>
      logDeveloper(`The place was not kept for a reopening: ${error instanceof Error ? error.message : String(error)}`)
    );
  };
  document.addEventListener('visibilitychange', keep);
  return () => document.removeEventListener('visibilitychange', keep);
};

/** Without the open file or post's fullscreen, which is not reopened. */
const pageOf = (href: string) => historyUnder(href).at(-1);

/**
 * Before the first render on a phone, puts the app back where the reader was: when it starts again,
 * and when the system ended only the web page, which then loads again at its address.
 */
export const resumeApp = async (router: AnyRouter): Promise<void> => {
  if (!resumesPlace()) return;
  const starting = location.pathname === '/';
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (!starting && navigation?.type !== 'reload') return;
  try {
    const signal = AbortSignal.timeout(READ_LIMIT_MS);
    const place = recentPlace(await api.resumePlace(signal), Date.now());
    if (!place) return;
    const here = location.pathname + location.search;
    if (!starting && pageOf(here) !== pageOf(place.href)) return;
    const { pathname, searchParams } = new URL(place.href, location.origin);
    const list = pathname === '/app/explore' && place.list ? await api.resumeList(signal) : null;
    if (pathname === '/app/explore') resumeExplore(place, list);
    resumeGallery(place.gallery, pathname === '/app/gallery');
    if (!starting) return;
    const [base, ...pages] = historyUnder(place.href);
    router.history.replace(base);
    for (const page of pages) {
      // The router joins the changes of one tick into one entry; each page needs its own.
      router.history.flush();
      router.history.push(page);
    }
    router.history.flush();
    noteResumedEntry(searchParams.get('fileId') ?? searchParams.get('post'));
  } catch (error) {
    logDeveloper(`The app did not reopen where it was: ${error instanceof Error ? error.message : String(error)}`);
  }
};
