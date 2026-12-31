import { z } from 'zod';

import {
  rememberExploreQuery,
  writeExploreSnapshot,
  type ExploreQuery,
  type ExploreSnapshot
} from './exploreSnapshot';
import { explorePostKey } from './navSequence';

import { api, type ExplorePost } from '../../api';
import { RESUME_MAX_POSTS, resumesPlace, type SavedPlace } from '../../lib/resume';
import { logDeveloper } from '../../lib/windowErrorLog';

/** What Explore shows, asked for when the app goes to the background; null while it shows nothing. */
type OnScreen = () => { snapshot: ExploreSnapshot; query: ExploreQuery } | null;

let onScreen: OnScreen | null = null;

/** Lets the app read the results on screen while they are; returns what stops it. */
export const offerExploreResults = (read: OnScreen): (() => void) => {
  onScreen = read;
  return () => {
    if (onScreen === read) onScreen = null;
  };
};

const post = z.custom<ExplorePost>(
  (value) => z.object({ siteId: z.string(), remoteId: z.string(), tags: z.array(z.unknown()) }).safeParse(value).success
);

const savedListSchema = z.object({
  key: z.string(),
  isHistory: z.boolean().optional(),
  posts: z.array(post).min(1),
  hasMore: z.boolean(),
  streams: z.array(
    z.tuple([
      z.string(),
      z.object({
        buffer: z.array(z.object({ post, rank: z.number() })),
        page: z.number(),
        /** null for Infinity, which JSON cannot hold: a site that never answered. */
        lastRank: z.number().nullable(),
        exhausted: z.boolean()
      })
    ])
  ),
  subscriptionCursor: z.string().nullable(),
  subscriptionNewestAt: z.number().nullable(),
  subscriptions: z.object({ key: z.string(), caughtUp: z.boolean() }).optional(),
  seen: z.array(z.string())
});

/** The posts of a list, without the place in it, as the core keeps them; null when too long to keep. */
export const listToSave = (snapshot: ExploreSnapshot): z.input<typeof savedListSchema> | null => {
  if (!snapshot.posts.length || snapshot.posts.length > RESUME_MAX_POSTS) return null;
  const { key, isHistory, posts, hasMore, subscriptionCursor, subscriptionNewestAt, subscriptions, seen } = snapshot;
  const shown = new Set(posts.map(explorePostKey));
  return {
    key,
    isHistory,
    posts,
    hasMore,
    streams: [...snapshot.streams].map(([site, stream]) => [
      site,
      { ...stream, lastRank: Number.isFinite(stream.lastRank) ? stream.lastRank : null }
    ]),
    subscriptionCursor,
    subscriptionNewestAt,
    subscriptions,
    seen: [...seen.keys].filter((offered) => !shown.has(offered))
  };
};

/** The list the core kept, when it can still be read. */
export const savedList = (value: unknown): Omit<ExploreSnapshot, 'scrollY'> | null => {
  const parsed = savedListSchema.safeParse(value);
  if (!parsed.success) return null;
  const list = parsed.data;
  return {
    ...list,
    siteErrors: [],
    streams: new Map(
      list.streams.map(([site, stream]) => [site, { ...stream, lastRank: stream.lastRank ?? Number.POSITIVE_INFINITY }])
    ),
    seen: { keys: new Set([...list.seen, ...list.posts.map(explorePostKey)]) }
  };
};

let kept: { posts: ExplorePost[]; key: string } | null = null;
let saving: Promise<unknown> = Promise.resolve();

/** Hands the posts on screen to the core, one request at a time; nothing when it has them already. */
export const saveExploreList = (): void => {
  if (!resumesPlace()) return;
  const snapshot = onScreen?.()?.snapshot;
  if (!snapshot || (kept?.posts === snapshot.posts && kept.key === snapshot.key)) return;
  const list = listToSave(snapshot);
  if (!list) return;
  kept = { posts: snapshot.posts, key: snapshot.key };
  saving = saving
    .then(() => api.saveResumeList(list))
    .catch((error: unknown) => {
      kept = null;
      logDeveloper(`The posts on screen were not kept for a reopening: ${error instanceof Error ? error.message : String(error)}`);
    });
};

/** Explore's part of the place, when its list can be kept. */
export const explorePlace = (): SavedPlace['explore'] => {
  const shown = onScreen?.();
  return shown ? { key: shown.snapshot.key, query: shown.query } : null;
};

/** Makes the next opening of Explore show `list` at its place, or only its search when it is gone. */
export const resumeExplore = (place: SavedPlace, list: unknown): void => {
  if (!place.explore) return;
  rememberExploreQuery(place.explore.query);
  const saved = savedList(list);
  if (saved?.key !== place.explore.key || !place.list) return;
  const { scrollY, anchorId, viewportTop } = place.list;
  writeExploreSnapshot({ ...saved, scrollY, anchor: { anchorId, viewportTop } });
};
