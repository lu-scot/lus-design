import { type Actions, type BooruSite, type ExplorePost, EXTRA_SETTINGS_DEFAULTS } from '../src/api';
import { SUGGESTION_PRESETS } from '../src/features/booru-sites/BooruSitesPanelText';
import { file } from '../stories/sample';
import image from '../src/app-icon-512.png';

const date = '2026-01-01T12:00:00Z';
const access = { state: 'ok', message: null } as const;
export const site: BooruSite = {
  id: 'sample',
  name: 'Studio',
  engine: 'danbooru',
  baseUrl: 'https://example.invalid',
  username: null,
  hasApiKey: false,
  hasSessionCookie: false,
  isPreset: false,
  presetKey: null,
  enabled: true,
  siteAutoSyncMidnight: false,
  siteReverseSyncEnabled: false,
  siteAutoFavEnabled: false,
  sortOrder: 0,
  createdAt: date,
  updatedAt: date,
  engineCredentialSchema: 'username+apikey',
  engineSupportsSessionCookie: false,
  browserSignIn: null,
  access: { read: access, favorites: { state: 'missing', message: 'Demo' }, login: null }
};
export const post: ExplorePost = {
  remoteId: '1',
  previewUrl: image,
  sampleUrl: image,
  fileUrl: image,
  width: 512,
  height: 512,
  score: 42,
  rating: 's',
  md5: null,
  createdAt: date,
  tags: ['illustration', 'pink', 'portrait'].map((tag) => ({ tag, category: 'general' })),
  title: 'Studio',
  description: 'Illustrazione della raccolta di esempio.',
  commentCount: 1,
  favCount: 6,
  uploader: 'Studio',
  fileExt: 'png',
  fileSize: 512,
  favorited: false,
  voted: null,
  siteId: site.id,
  siteName: site.name,
  engine: site.engine,
  sourceUrl: site.baseUrl,
  parentId: null,
  hasChildren: false,
  poolIds: ['1']
};
export const posts = Array.from({ length: 6 }, (_, i) => ({
  ...post,
  remoteId: String(i + 1),
  position: i + 1
}));
export const pool = {
  poolId: '1',
  siteId: site.id,
  siteName: site.name,
  name: 'Ritratti',
  postCount: posts.length,
  position: 1,
  prevId: null,
  nextId: '2'
};
export const sources = [
  { siteName: 'Studio', sourceUrl: site.baseUrl, title: post.title!, description: post.description! }
];
export const update = {
  current: '1.0',
  latest: '1.1',
  newer: true,
  notes: '**Novità**\n- Colori personalizzabili\n- Ricerca rapida',
  installs: true,
  url: ''
};
const files = posts.map((p) => file({ id: 'file-' + p.remoteId, thumbUrl: image }));
const comments = [
  { id: 'sample', author: 'Studio', body: 'Una nuova illustrazione.', score: 2, createdAt: date }
];

export function actionsFor(name: string): Partial<Actions> {
  const empty = ['EmptyGallery', 'AddSitePicker', 'Welcome', 'SetupTip'].includes(name);
  const extra = { ...EXTRA_SETTINGS_DEFAULTS, starsEnabled: true, debugInfo: true, keepBestQuality: true };
  return {
    getDeviceProfile: async () => ({
      id: 'demo',
      username: 'Studio',
      libraryRoot: '',
      createdAt: date,
      updatedAt: date,
      lastLoginAt: null,
      capabilities: {
        library: true,
        boorus: true,
        subscriptions: true,
        sync: true,
        tagging: true,
        duplicates: true,
        sourceMatching: true,
        favorites: true
      },
      statistics: name === 'Welcome' ? null : false
    }),
    getExtraSettings: async () => extra,
    updateExtraSettings: async (patch) => Object.assign(extra, patch),
    getBooruTagRefresh: async () => ({
      status: 'idle',
      siteId: null,
      processed: 0,
      total: 0,
      updated: 0,
      unchanged: 0,
      failed: 0,
      startedAt: null,
      updatedAt: date,
      error: null
    }),
    installUpdate: async () => ({ state: 'ready' }),
    restartIntoUpdate: async () => undefined,
    getGoogleSignIn: async () => ({ waiting: false, error: null }),
    getCacheUsage: async () => ({ bytes: 1024 }),
    getSubscriptionTags: async () => ({ tags: [], artists: [] }),
    getSubscriptionPools: async () => ({ pools: [] }),
    getLibraryProgress: async () => ({ files: 6, found: 6, waiting: 0, scanning: false }),
    starFile: async () => ({ status: 'ok', stars: 1, nextStarAt: null }),
    setRecentSearches: async (recent) => recent,
    getLibraryRepair: async () => ({ running: name === 'LibraryRepairNotice', percent: 45 }),
    getFiles: async () => ({ files: empty ? [] : files, total: empty ? 0 : files.length }),
    getFile: async (id) => files.find((f) => f.id === id) ?? null,
    getFileContentUrl: () => image,
    releaseOriginal: async () => undefined,
    getFileSourceText: async () => ({ sources }),
    getFileSiteInfo: async () => ({ info: null }),
    getFileTags: async () => ({
      tags: post.tags.map((t) => ({
        ...t,
        canonicalTag: t.tag,
        source: 'manual',
        score: null,
        sourceUrl: null
      })),
      implied: []
    }),
    getProviders: async () => ({ providers: [], nextSearch: null }),
    getKept: async () => false,
    getBooruSites: async () => (empty ? [] : [site]),
    getBooruEngineCatalog: async () => ({
      presets: SUGGESTION_PRESETS,
      engines: ['danbooru', 'e621'].map((type) => ({
        type: type === 'e621' ? ('e621' as const) : ('danbooru' as const),
        credentialSchema: 'username+apikey' as const,
        defaultCapabilities: { favorites: true, tags: true, sourceMatch: true, search: true, vote: true },
        supportedExploreSorts: ['new', 'hot', 'popular'],
        supportsExploreTagSearch: true,
        supportsSessionCookie: false,
        supportsRelations: true,
        supportsPools: true
      }))
    }),
    testBooruSite: async () => site.access,
    explorePosts: async ({ page }) => ({ posts: page > 1 ? [] : posts, sites: [site.id], siteErrors: [] }),
    exploreTotals: async () => ({ totals: { sample: posts.length } }),
    exploreGalleryMatches: async () => ({ keys: [] }),
    exploreCopies: async () => ({ copies: [] }),
    explorePost: async (_, id) => ({ post: posts.find((p) => p.remoteId === id) ?? post }),
    exploreDetailTags: async () => ({ tags: post.tags, fileUrl: image }),
    explorePostPools: async () => ({ pools: [pool] }),
    filePools: async () => ({ pools: [pool] }),
    poolPage: async () => ({ ...pool, page: 1, pageSize: 6, posts, postIds: posts.map((p) => p.remoteId) }),
    exploreVote: async () => ({ ok: true }),
    exploreFavorite: async () => ({ ok: true, fileId: null, voteError: null }),
    explorePostComments: async () => ({ supported: true, comments }),
    fileComments: async () => ({
      supported: true,
      sources: [{ siteName: 'Studio', sourceUrl: site.baseUrl, comments }]
    }),
    exploreRelations: async () => ({ posts: [] }),
    fileRelations: async () => ({ posts: [] }),
    markRead: async (_, keys) => ({ marked: keys.length }),
    getSyncSettings: async () => ({
      url: null,
      username: null,
      hasPassword: false,
      googleAccount: null,
      googleAvailable: false,
      onlyInFolder: 0
    }),
    getSyncStatus: async () => ({ state: 'off', lastSyncAt: null, error: null }),
    getOriginals: async () => ({
      upload: false,
      keepAll: false,
      defaultKeepAll: false,
      folderConnected: false,
      localBytes: 0,
      status: {}
    }),
    getTrash: async () => ({ files: [], days: 30 }),
    getTrashSettings: async () => ({ enabled: true, days: 30 }),
    updateTrashSettings: async (enabled) => ({ enabled, days: 30 }),
    getReport: async () => ({
      version: '1.0',
      commit: 'demo',
      platform: 'Web',
      schema: '1',
      jobs: [],
      log: 'Demo',
      logging: false
    }),
    getDuplicateSettings: async () => ({ enabled: false, style: null, preferredProviders: [] }),
    getDuplicateThumbnails: async () => ({ enabled: true }),
    getDuplicateScanStatus: async () => ({
      status: 'done',
      startedAt: date,
      updatedAt: date,
      progress: null,
      result: {
        groups: [],
        stats: {
          totalFiles: 6,
          eligibleFiles: 6,
          comparedFiles: 6,
          comparisons: 15,
          skippedNoSignature: 0,
          pixelThreshold: 0
        }
      },
      error: null
    }),
    getDuplicatePolicyStatus: async () => ({ queued: false, latestRun: null }),
    getFavoritesSyncStatus: async () => ({
      status: 'idle',
      message: '',
      startedAt: null,
      updatedAt: date,
      progress: null,
      results: []
    }),
    getCredentials: async () => [],
    getSources: async () => ({
      sources: [],
      settings: { targets: [] },
      progress: { total: 6, matched: 4, failed: 0, pending: 2, queued: 0 }
    }),
    getTaggingStatus: async () => ({
      available: true,
      enabled: false,
      model: 'Studio',
      modelBytes: 0,
      downloadedBytes: 0,
      total: 6,
      completed: 0,
      failed: 0,
      error: null,
      state: 'idle'
    }),
    getBestQualityStatus: async () => ({
      enabled: true,
      state: 'checking',
      nextRoundAt: null,
      waitingForWifi: false,
      pictures: 6,
      compared: 3,
      recent: [],
      outcomes: {
        replaced: 1,
        'not-better': 2,
        'other-picture': 0,
        unavailable: 0,
        queued: 0,
        failed: 0,
        'no-size': 0,
        'other-format': 0,
        'other-length': 0,
        'other-sound': 0
      }
    }),
    ...(name.startsWith('Update') ? { getAppUpdate: async () => update } : {})
  };
}
