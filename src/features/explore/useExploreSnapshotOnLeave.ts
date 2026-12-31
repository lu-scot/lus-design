import { useEffect, useRef } from 'react';

import { offerExploreResults, saveExploreList } from './exploreResume';
import {
  rememberExploreQuery,
  writeExploreSnapshot,
  type ExploreQuery,
  type ExploreSnapshot
} from './exploreSnapshot';

import { EXPLORE_SCROLL_KEY, takeListScrollY } from '../shell/windowScroll';

type Shown = Pick<
  ExploreSnapshot,
  'isHistory' | 'posts' | 'siteErrors' | 'hasMore' | 'subscriptionNewestAt'
> & { searchKey: string; query: ExploreQuery; history: NonNullable<ExploreQuery['history']> };

type Progress = Pick<ExploreSnapshot, 'streams' | 'subscriptionCursor' | 'subscriptions' | 'seen'>;

/** How long after a page loads its list is kept for a reopening. */
const SAVE_AFTER_MS = 1000;

const snapshotOf = (
  shown: Shown,
  progress: Progress,
  scrollY: number
): ExploreSnapshot => ({
  key: shown.searchKey,
  isHistory: shown.isHistory,
  posts: shown.posts,
  siteErrors: shown.siteErrors,
  hasMore: shown.hasMore,
  subscriptionNewestAt: shown.subscriptionNewestAt,
  ...progress,
  scrollY
});

/**
 * Keeps the search on screen for the reader's return when the view unmounts: the query
 * always, the results and the place in them when there are any. `progress` says where its sites
 * and feed have got to, and `leave` stops the search. While the view shows, a phone keeps the same
 * for an app the system closes.
 */
export function useExploreSnapshotOnLeave(
  shown: Shown,
  progress: () => Progress,
  leave: () => void
): void {
  // Read at unmount: the cleanup would otherwise close over the first render.
  const latestRef = useRef({ shown, progress, leave });
  latestRef.current = { shown, progress, leave };

  useEffect(
    () =>
      offerExploreResults(() => {
        const { shown: latest, progress: reached } = latestRef.current;
        return {
          snapshot: snapshotOf(latest, reached(), 0),
          query: { ...latest.query, history: latest.history }
        };
      }),
    []
  );
  const { searchKey } = shown;
  const count = shown.posts.length;
  useEffect(() => {
    if (!count) return;
    // After the page has drawn: a long list takes a moment to write.
    const timer = window.setTimeout(saveExploreList, SAVE_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [count, searchKey]);

  useEffect(
    () => () => {
      const { shown: latest, progress: reached, leave: stop } = latestRef.current;
      stop();
      const scrollY = takeListScrollY(EXPLORE_SCROLL_KEY);
      rememberExploreQuery(latest.query);
      // An empty list is not worth coming back to, and would only stop the
      // next visit from searching.
      if (!latest.posts.length) return;
      writeExploreSnapshot(snapshotOf(latest, reached(), scrollY));
    },
    []
  );
}
