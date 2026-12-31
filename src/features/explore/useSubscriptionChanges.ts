import { useEffect, useRef, type Dispatch, type RefObject, type SetStateAction } from 'react';
import { flushSync } from 'react-dom';

import type { ExploreSnapshot } from './exploreSnapshot';
import { explorePostKey } from './navSequence';
import { insertByDate } from './subscriptionFeed';

import { api, type ExplorePost } from '../../api';
import { EXPLORE_SCROLL_KEY, keepListPlace } from '../shell/windowScroll';

type Shown = NonNullable<ExploreSnapshot['subscriptions']>;

/**
 * Brings an open Subscriptions feed in line with changed subscriptions without loading it again:
 * the posts only a removed search brought leave the list, and the others keep their place. An
 * added search is read in the background; its posts that belong among the ones shown join them at
 * their dates without moving what the reader looks at, and the older ones come with Load more.
 * Loads the feed from its first page when the core has to read a site again, or when no post is
 * left.
 */
export function useSubscriptionChanges({
  ready,
  subscriptionKey,
  shownRef,
  preparePosts,
  keepPost,
  continueFeed,
  postsRef,
  setPosts,
  siteIds,
  unread,
  newestAt,
  progress,
  requestRef,
  reload
}: {
  /** False while the list loads, or an open post stands on it. */
  ready: boolean;
  subscriptionKey: string;
  /** The subscriptions the list shows. */
  shownRef: RefObject<Shown>;
  preparePosts: (next: ExplorePost[], earlier: ExplorePost[], signal: AbortSignal) => Promise<ExplorePost[]>;
  /** Whether a post may show; records it as offered. */
  keepPost: (post: ExplorePost) => boolean;
  /** Offers Load more again from a cursor, in a feed that had ended. */
  continueFeed: (cursor: string) => void;
  postsRef: RefObject<ExplorePost[]>;
  setPosts: Dispatch<SetStateAction<ExplorePost[]>>;
  siteIds: string[];
  unread: boolean;
  newestAt: number | null;
  progress: () => Pick<ExploreSnapshot, 'subscriptionCursor' | 'seen'>;
  /** Aborted when the list loads again or the view goes. */
  requestRef: RefObject<AbortController | null>;
  reload: () => Promise<void>;
}): void {
  const latest = { ready, subscriptionKey, siteIds, unread, newestAt, reload, preparePosts, keepPost, continueFeed };
  const latestRef = useRef(latest);
  latestRef.current = latest;
  const runningRef = useRef<AbortSignal | null>(null);

  useEffect(() => {
    const signal = requestRef.current?.signal;
    if (!ready || !signal || signal.aborted || runningRef.current === signal) return;
    if (shownRef.current.key === subscriptionKey && shownRef.current.caughtUp) return;

    /** Takes the posts of removed subscriptions off the list; false when the list loads again. */
    const removeGone = async (): Promise<boolean> => {
      const key = latestRef.current.subscriptionKey;
      const { seen } = progress();
      const { gone, restarted } = await api.subscriptionsChanged({
        siteIds: latestRef.current.siteIds,
        posts: [...seen.keys],
        signal
      });
      if (signal.aborted) return false;
      // Applied by the next run, once the post opened or the page asked for meanwhile is done.
      if (!restarted && !latestRef.current.ready) return false;
      const removed = new Set(gone);
      const stays = (post: ExplorePost) => !removed.has(explorePostKey(post));
      if (restarted || !postsRef.current.some(stays)) {
        await latestRef.current.reload();
        return false;
      }
      if (removed.size) {
        for (const post of removed) seen.keys.delete(post);
        keepListPlace(
          EXPLORE_SCROLL_KEY,
          (anchorId) => !removed.has(anchorId),
          () => flushSync(() => setPosts((current) => current.filter(stays)))
        );
      }
      shownRef.current = { key, caughtUp: false };
      return true;
    };
    const changedAgain = () => shownRef.current.key !== latestRef.current.subscriptionKey;
    const apply = async () => {
      for (;;) {
        if (changedAgain() && !(await removeGone())) return;
        const cursor = progress().subscriptionCursor;
        const { posts, more, failed, nextCursor } = await api.catchUpSubscriptions({
          siteIds: latestRef.current.siteIds,
          posts: [...progress().seen.keys],
          cursor,
          newestAt: latestRef.current.newestAt,
          unread: latestRef.current.unread,
          signal
        });
        const prepared = await latestRef.current.preparePosts(posts, postsRef.current, signal);
        // Asked again once the post opened or the page asked for meanwhile is done.
        if (signal.aborted || !latestRef.current.ready) return;
        if (changedAgain()) continue;
        const added = prepared.filter(latestRef.current.keepPost);
        if (added.length) {
          keepListPlace(
            EXPLORE_SCROLL_KEY,
            () => true,
            () => flushSync(() => setPosts((current) => insertByDate(current, added)))
          );
        }
        // Load more moved past a search still being read.
        if (more || cursor !== progress().subscriptionCursor) continue;
        if (cursor === null && nextCursor !== null) latestRef.current.continueFeed(nextCursor);
        // A site that failed is asked again after the next Load more or return.
        shownRef.current = { ...shownRef.current, caughtUp: !failed };
        return;
      }
    };

    runningRef.current = signal;
    apply()
      .catch((error: unknown) => {
        if (signal.aborted) return;
        console.error('[developer] The open Subscriptions feed did not take the changed subscriptions:', error);
        // Loading it again shows what failed, if it still does.
        if (shownRef.current.key !== latestRef.current.subscriptionKey) void latestRef.current.reload();
      })
      .finally(() => {
        if (runningRef.current === signal) runningRef.current = null;
      });
  }, [ready, subscriptionKey, postsRef, progress, requestRef, setPosts, shownRef]);
}
