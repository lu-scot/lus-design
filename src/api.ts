import { type Folder, type FileItem, type SourceSettings, type SourceProgress, type CredentialProvider, type FilesResponse, type SourceResponse, type TagsResponse, type FileSiteInfo, type FileSourceText, type FileTagRefreshStatus, type ShortcutsResponse, type ExplorePost, type ProviderRunResponse, type FileStarResponse, type FavoriteSyncStatus, type FavoriteSyncResponse } from './apiSchemas';
export * from './apiSchemas';

export type Actions = {
    setStatistics: (allowed: boolean) => Promise<boolean>;
    startDuplicateScan: (options?: import("./apiSchemas").DuplicateScanOptions) => Promise<import("./apiSchemas").DuplicateScanStartResponse>;
    getDuplicateScanStatus: () => Promise<import("./apiSchemas").DuplicateScanStatus>;
    getDuplicateSettings: () => Promise<import("./apiSchemas").DuplicateSettings>;
    updateDuplicateSettings: (settings: {
        enabled: false;
    }) => Promise<import("./apiSchemas").DuplicateSettings>;
    getDuplicateThumbnails: () => Promise<{
        enabled: boolean;
    }>;
    updateDuplicateThumbnails: (enabled: boolean) => Promise<{
        enabled: boolean;
    }>;
    previewDuplicatePolicy: (input: {
        style: Exclude<import("./apiSchemas").DuplicateSettings["style"], null>;
        preferredProviders: string[];
    }) => Promise<import("./apiSchemas").DuplicatePolicyRun>;
    confirmDuplicatePolicy: (previewId: string) => Promise<{
        status: "queued";
    }>;
    getDuplicatePolicyStatus: () => Promise<{
        latestRun: import("./apiSchemas").DuplicatePolicyRun | null;
        queued: boolean;
    }>;
    retryDuplicatePolicy: () => Promise<{
        status: "queued";
    }>;
    getLibraryRepair: () => Promise<{
        running: boolean;
        percent: number;
    }>;
    getExtraSettings: () => Promise<import("./apiSchemas").ExtraSettings>;
    getCacheUsage: () => Promise<{
        bytes: number;
    }>;
    resumePlace: (signal: AbortSignal) => Promise<unknown>;
    saveResumePlace: (place: import("./lib/resume").SavedPlace) => Promise<void>;
    resumeList: (signal: AbortSignal) => Promise<unknown>;
    saveResumeList: (list: unknown) => Promise<void>;
    getRecentSearches: () => Promise<string[]>;
    setRecentSearches: (recentSearches: string[]) => Promise<string[]>;
    getBlacklist: () => Promise<import("./apiSchemas").BlacklistSettings>;
    getSubscriptions: () => Promise<import("./apiSchemas").SubscriptionSettings>;
    getSubscriptionTags: () => Promise<import("./apiSchemas").SubscriptionTargets>;
    updateSubscriptionTags: (tags: string[]) => Promise<{
        tags: string[];
    }>;
    addSubscriptionTag: (entry: {
        tag: string;
        artist?: boolean;
    } | {
        search: string;
    }) => Promise<import("./apiSchemas").SubscriptionTargets>;
    getSubscriptionPools: () => Promise<{
        pools: import("./apiSchemas").PoolSubscription[];
    }>;
    subscribePool: (siteId: string, poolId: string) => Promise<{
        pools: import("./apiSchemas").PoolSubscription[];
    }>;
    unsubscribePool: (siteId: string, poolId: string) => Promise<{
        pools: import("./apiSchemas").PoolSubscription[];
    }>;
    subscribeArtist: (artist: string) => Promise<import("./apiSchemas").SubscriptionSettings>;
    unsubscribeArtist: (artist: string) => Promise<import("./apiSchemas").SubscriptionSettings>;
    updateBlacklist: (patch: Partial<import("./apiSchemas").BlacklistSettings>) => Promise<import("./apiSchemas").BlacklistSettings>;
    updateExtraSettings: (settings: Partial<import("./apiSchemas").ExtraSettings>) => Promise<import("./apiSchemas").ExtraSettings>;
    getBooruSites: () => Promise<import("./apiSchemas").BooruSite[]>;
    getBooruEngineCatalog: () => Promise<import("./apiSchemas").BooruEngineCatalog>;
    detectBooruEngine: (baseUrl: string) => Promise<import("./apiSchemas").BooruDetectionResult>;
    createBooruSite: (payload: {
        name: string;
        engine: import("./apiSchemas").BooruEngineType;
        baseUrl: string;
        username?: string | null;
        apiKey?: string | null;
        sessionCookie?: string | null;
        siteAutoSyncMidnight?: boolean;
        siteReverseSyncEnabled?: boolean;
        siteAutoFavEnabled?: boolean;
        enabled?: boolean;
    }) => Promise<import("./apiSchemas").BooruSite>;
    updateBooruSite: (id: string, payload: Partial<{
        name: string;
        username: string | null;
        apiKey: string | null;
        sessionCookie: string | null;
        enabled: boolean;
        siteAutoSyncMidnight: boolean;
        siteReverseSyncEnabled: boolean;
        siteAutoFavEnabled: boolean;
        engine: import("./apiSchemas").BooruEngineType;
        baseUrl: string;
    }>) => Promise<import("./apiSchemas").BooruSite>;
    getBooruSiteRemoval: (id: string) => Promise<{
        onlineOnly: number;
        downloaded: number;
    }>;
    deleteBooruSite: (id: string, downloaded?: "keep" | "delete") => Promise<{
        ok: boolean;
    }>;
    refreshBooruSiteTags: (id: string) => Promise<{
        status: "started" | "busy";
        progress: import("./apiSchemas").TagRefreshProgress;
    }>;
    getBooruTagRefresh: () => Promise<import("./apiSchemas").TagRefreshProgress>;
    cancelBooruTagRefresh: () => Promise<{
        cancelled: boolean;
    }>;
    signInBooruSite: (id: string) => Promise<{
        sessionCookie: string | null;
        username: string | null;
    }>;
    testBooruSite: (id: string) => Promise<import("./apiSchemas").SiteAccess>;
    explorePosts: (params: {
        tags: string[];
        sort: import("./apiSchemas").ExploreSort;
        window: import("./apiSchemas").ExploreWindow;
        date?: string;
        siteIds?: string[];
        page: number;
        limit?: number;
        signal?: AbortSignal;
    }) => Promise<import("./apiSchemas").ExploreSearchResponse>;
    exploreTotals: (params: {
        tags: string[];
        sort: import("./apiSchemas").ExploreSort;
        window: import("./apiSchemas").ExploreWindow;
        date?: string;
        siteIds: string[];
        signal?: AbortSignal;
    }) => Promise<{
        totals: Record<string, number | null>;
    }>;
    exploreSubscriptions: (params: {
        siteIds?: string[];
        cursor?: string;
        limit?: number;
        unread?: boolean;
        signal?: AbortSignal;
    }) => Promise<import("./apiSchemas").SubscriptionFeedResponse>;
    newSubscriptionPosts: (params: {
        siteIds: string[];
        after: number;
        unread: boolean;
        signal?: AbortSignal;
    }) => Promise<{
        count: number;
    }>;
    subscriptionsChanged: (params: {
        siteIds: string[];
        posts: string[];
        signal: AbortSignal;
    }) => Promise<{
        gone: string[];
        restarted: boolean;
    }>;
    catchUpSubscriptions: (params: {
        siteIds: string[];
        posts: string[];
        cursor: string | null;
        newestAt: number | null;
        unread: boolean;
        signal: AbortSignal;
    }) => Promise<{
        posts: ExplorePost[];
        more: boolean;
        failed: boolean;
        nextCursor: string | null;
    }>;
    subscriptionProgress: () => Promise<{
        read: number | null;
        total: number | null;
        sites: string[] | null;
        slowSites: string[];
        slowConnection: boolean;
    }>;
    readHistory: (params: {
        siteIds: string[];
        cursor: string | null;
        limit: number;
        tags? /** Why a file's original does not load, from the core's error body; null when it loads now. */: string;
        since?: string | null;
        signal?: AbortSignal;
    }) => Promise<{
        posts: ExplorePost[];
        nextCursor: string | null;
    }>;
    removeHistory: (entries: string[]) => Promise<{
        removed: number;
    }>;
    exploreGalleryMatches: (posts: ExplorePost[], signal?: AbortSignal) => Promise<{
        keys: string[];
    }>;
    exploreCopies: (posts: ExplorePost[], earlier: ExplorePost[], signal?: AbortSignal) => Promise<{
        copies: [string, string][];
    }>;
    exploreVote: (payload: {
        siteId: string;
        remoteId: string;
        score: 1 | 0 | -1;
        previousScore?: 1 | -1;
    }) => Promise<{
        ok: boolean;
    }>;
    exploreFavorite: (payload: {
        siteId: string;
        remoteId: string;
        fileUrl?: string;
        autoVote?: boolean;
    }) => Promise<{
        ok: boolean;
        fileId: string | null;
        voteError: string | null;
    }>;
    explorePostText: (siteId: string, remoteId: string) => Promise<{
        title: string | null;
        description: string | null;
    }>;
    explorePostComments: (siteId: string, remoteId: string) => Promise<{
        supported: boolean;
        comments: import("./apiSchemas").ExploreComment[];
    }>;
    fileComments: (fileId: string) => Promise<{
        supported: boolean;
        sources: import("./apiSchemas").FileCommentSource[];
    }>;
    exploreDetailTags: (siteId: string, remoteId: string, signal?: AbortSignal) => Promise<{
        tags: ExplorePost["tags"];
        fileUrl: string | null;
    }>;
    exploreRelations: (post: Pick<ExplorePost, "siteId" | "remoteId" | "parentId" | "hasChildren">, signal?: AbortSignal) => Promise<{
        posts: import("./apiSchemas").RelatedPost[];
    }>;
    explorePostPools: (post: Pick<ExplorePost, "siteId" | "remoteId" | "poolIds">, signal?: AbortSignal) => Promise<{
        pools: import("./apiSchemas").PoolNavigator[];
    }>;
    filePools: (fileId: string, signal?: AbortSignal) => Promise<{
        pools: import("./apiSchemas").PoolNavigator[];
    }>;
    explorePost: (siteId: string, remoteId: string, signal?: AbortSignal) => Promise<{
        post: ExplorePost;
    }>;
    poolPage: (siteId: string, poolId: string, page: number, signal?: AbortSignal) => Promise<import("./apiSchemas").PoolPage>;
    fileRelations: (fileId: string, signal?: AbortSignal) => Promise<{
        posts: import("./apiSchemas").RelatedPost[];
    }>;
    exploreUnfavorite: (payload: {
        siteId: string;
        remoteId: string;
    }) => Promise<{
        ok: boolean;
        removedLocalFile: boolean;
    }>;
    getSyncSettings: () => Promise<{
        url: string | null;
        username: string | null;
        hasPassword: boolean;
        googleAccount: string | null;
        googleAvailable: boolean;
        onlyInFolder: number;
    }>;
    /** Checks the folder before saving. Leave `password` out to keep the saved one on the same server. */
    connectSync: (input: {
        url: string;
        username: string;
        password?: string;
    }) => Promise<{
        url: string | null;
        username: string | null;
        hasPassword: boolean;
        googleAccount: string | null;
        googleAvailable: boolean;
        onlyInFolder: number;
    }>;
    disconnectSync: () => Promise<{
        url: string | null;
        username: string | null;
        hasPassword: boolean;
        googleAccount: string | null;
        googleAvailable: boolean;
        onlyInFolder: number;
    }>;
    /** Starts the Google sign-in; `open` is the page to open, or null when the system shows it. */
    startGoogleSignIn: () => Promise<{
        open: string | null;
    }>;
    getGoogleSignIn: () => Promise<{
        waiting: boolean;
        error: string | null;
    }>;
    cancelGoogleSignIn: () => Promise<{
        waiting: boolean;
        error: string | null;
    }>;
    getSyncStatus: () => Promise<{
        state: "error" | "off" | "idle" | "syncing";
        lastSyncAt: string | null;
        error: string | null;
    }>;
    getOriginals: () => Promise<{
        upload: boolean;
        keepAll: boolean;
        defaultKeepAll: boolean;
        folderConnected: boolean;
        localBytes: number;
        status: {
            state?: "error" | "idle" | "uploading" | "downloading" | undefined;
            done?: number | undefined;
            total?: number | undefined;
            error?: string | null | undefined;
        };
    }>;
    updateOriginals: (input: {
        upload?: boolean;
        keepAll?: boolean;
    }) => Promise<{
        upload: boolean;
        keepAll: boolean;
        defaultKeepAll: boolean;
        folderConnected: boolean;
        localBytes: number;
        status: {
            state?: "error" | "idle" | "uploading" | "downloading" | undefined;
            done?: number | undefined;
            total?: number | undefined;
            error?: string | null | undefined;
        };
    }>;
    /** What `keepAll` would download, and at most what it would free on this device. */
    previewKeepAll: (keepAll: boolean) => Promise<{
        download: {
            files: number;
            bytes: number;
        };
        free: {
            files: number;
            bytes: number;
        };
        staying: {
            files: number;
            bytes: number;
        };
    }>;
    /** Whether this device keeps the file whatever the Keep every file setting says. */
    getKept: (fileId: string) => Promise<boolean>;
    /**
     * Keeping downloads the original when it is missing, so this resolves once it is here. Not
     * keeping a file this call downloaded frees it again, so the answer says where it is now.
     */
    setKept: (fileId: string, kept: boolean) => Promise<{
        kept: boolean;
        locationType: "LOCAL" | "REMOTE";
    }>;
    /**
     * Tells the core the person closed the file, so an original that opening it downloaded leaves
     * the device again unless it is kept.
     */
    releaseOriginal: (fileId: string) => Promise<void>;
    /** Why a file's original does not load, from the core's error body; null when it loads now. */
    contentError: (fileId: string) => Promise<string | null>;
    getTrash: () => Promise<{
        files: {
            sha256: string;
            path: string;
            thumbUrl: string | null;
            purgeAt: string;
        }[];
        days: number;
    }>;
    getTrashSettings: () => Promise<{
        enabled: boolean;
        days: number;
    }>;
    updateTrashSettings: (enabled: boolean) => Promise<{
        enabled: boolean;
        days: number;
    }>;
    restoreFile: (sha256: string) => Promise<void>;
    emptyTrash: () => Promise<void>;
    syncNow: () => Promise<void>;
    saveBackup: () => Promise<boolean>;
    downloadBackup: () => Promise<Blob>;
    getLibraryVersion: () => Promise<number>;
    /** Files in the library against files found on disk, and records still waiting for a file. */
    getLibraryProgress: () => Promise<{
        scanning: boolean;
        files: number;
        found: number;
        waiting: number;
    }>;
    /** Adds and updates records from a backup file; nothing on this device is deleted. */
    importBackup: (file: File) => Promise<{
        applied: number;
        waiting: number;
    }>;
    getTaggingStatus: () => Promise<{
        available: boolean;
        enabled: boolean;
        model: string;
        modelBytes: number;
        downloadedBytes: number;
        total: number;
        completed: number;
        failed: number;
        error: string | null;
        state: "idle" | "downloading" | "failed" | "starting" | "loading" | "tagging" | "ready";
    }>;
    setTaggingEnabled: (enabled: boolean) => Promise<{
        available: boolean;
        enabled: boolean;
        model: string;
        modelBytes: number;
        downloadedBytes: number;
        total: number;
        completed: number;
        failed: number;
        error: string | null;
        state: "idle" | "downloading" | "failed" | "starting" | "loading" | "tagging" | "ready";
    }>;
    getBestQualityStatus: () => Promise<{
        enabled: boolean;
        state: "waiting" | "idle" | "checking";
        nextRoundAt: number | null;
        waitingForWifi: boolean;
        pictures: number;
        compared: number;
        outcomes: {
            replaced: number;
            'not-better': number;
            'other-picture': number;
            unavailable: number;
            queued: number;
            failed: number;
            'no-size': number;
            'other-format': number;
            'other-length': number;
            'other-sound': number;
        };
        recent: {
            replacedAt: string;
            provider: string | null;
            fileId: string | null;
            before: {
                width: number;
                height: number;
                bytes: number;
                extension: string;
            } | null;
            after: {
                width: number;
                height: number;
                bytes: number;
                extension: string;
            } | null;
        }[];
    }>;
    getReport: () => Promise<{
        version: string;
        commit: string;
        platform: string;
        schema: string;
        jobs: string[];
        log: string;
        logging: boolean;
    }>;
    setLogging: (enabled: boolean) => Promise<boolean>;
    getAppUpdate: () => Promise<{
        current: string;
        latest: string | null;
        newer: boolean;
        notes: string;
        installs: boolean;
        url: string;
    }>;
    getUpdateInstall: () => Promise<{
        state: "idle";
    } | {
        state: "installing";
        percent: number;
    } | {
        state: "ready";
    } | {
        state: "notReadyYet";
    } | {
        state: "failed";
    }>;
    installUpdate: () => Promise<{
        state: "idle";
    } | {
        state: "installing";
        percent: number;
    } | {
        state: "ready";
    } | {
        state: "notReadyYet";
    } | {
        state: "failed";
    }>;
    restartIntoUpdate: () => Promise<void>;
    reportWindowError: (message: string) => Promise<void>;
    getDeviceProfile: () => Promise<{
        id: string;
        username: string;
        libraryRoot: string;
        createdAt: string;
        updatedAt: string;
        lastLoginAt: null;
        capabilities: {
            library: boolean;
            boorus: boolean;
            favorites?: boolean | undefined;
            favoritesAutoSync?: boolean | undefined;
            subscriptions?: boolean | undefined;
            sourceMatching?: boolean | undefined;
            tagging?: boolean | undefined;
            duplicates?: boolean | undefined;
            autoFavorite?: boolean | undefined;
            tagRefresh?: boolean | undefined;
            sync?: boolean | undefined;
            browserSignIn?: boolean | undefined;
            openFolder?: boolean | undefined;
            photoLibrary?: boolean | undefined;
            shareSheet?: boolean | undefined;
        };
        statistics?: boolean | null | undefined;
    }>;
    getFileContentUrl: (fileId: string, options?: {
        download?: boolean;
    }) => string;
    getFileContentBlob: (fileId: string, options?: {
        signal?: AbortSignal;
        download?: boolean;
    }) => Promise<Blob>;
    getFolders: () => Promise<Folder[]>;
    /** Copies files into a library folder; files it refuses come back with the reason. */
    uploadFiles: (folderId: string, files: File[]) => Promise<{
        uploaded: {
            name: string;
            fileId: string;
        }[];
        rejected: {
            name: string;
            reason: string;
        }[];
    }>;
    /**
     * Opens the iPhone's own share sheet with a library file (`shareSheet` capability). Resolves
     * once the person sends it somewhere (true) or closes the sheet (false).
     */
    shareFileNatively: (fileId: string) => Promise<boolean>;
    /** As shareFileNatively, with a web address. */
    shareLinkNatively: (url: string) => Promise<boolean>;
    /** Opens the iPhone photo picker and adds what the person picks; the picker stays open until they finish. */
    addFromPhotos: () => Promise<{
        uploaded: {
            name: string;
            fileId: string;
        }[];
        rejected: {
            name: string;
            reason: string;
        }[];
        deleted: number;
        deleteError?: string | undefined;
    }>;
    getFiles: (sort?: "mtime_desc" | "mtime_asc" | "random" | "rated", tags?: string, options?: {
        limit?: number;
        offset?: number;
        seed?: string;
        mediaType?: "IMAGE" | "VIDEO";
        location?: "LOCAL";
        fileId?: string;
        signal?: AbortSignal;
    }) => Promise<FilesResponse>;
    getFile: (fileId: string) => Promise<FileItem | null>;
    /** `posts` holds the post behind each key that has one, for History. */
    markRead: (scope: "post" | "opened", keys: string[], posts?: Record<string, Partial<ExplorePost>>) => Promise<{
        marked: number;
    }>;
    clearRead: (scope: "post" | "opened") => Promise<{
        cleared: number;
    }>;
    /** `ahead` asks for a queued file's place in the queue, which costs the core a read of all of it. */
    getProviders: (fileId: string, ahead?: boolean) => Promise<{
        providers: import("./apiSchemas").ProviderRun[];
        nextSearch: {
            state: "scheduled";
            at: string;
            ahead?: number | undefined;
        } | {
            state: "off" | "found" | "running" | "away" | "stopped";
        } | null;
    }>;
    deleteFile: (fileId: string) => Promise<{
        status: string;
        errors?: string[];
    }>;
    starFile: (fileId: string) => Promise<FileStarResponse>;
    runProvider: (fileId: string, provider: "saucenao" | "fluffle") => Promise<ProviderRunResponse>;
    getSources: () => Promise<SourceResponse>;
    updateSourceSettings: (settings: Partial<SourceSettings>) => Promise<{
        settings: SourceSettings;
    }>;
    searchSourcesAgain: () => Promise<{
        progress: SourceProgress;
    }>;
    syncFavorites: (payload?: {
        providers?: string[];
        deleteMissing?: boolean;
    }) => Promise<FavoriteSyncResponse>;
    cancelFavoritesSync: () => Promise<{
        status: "cancelling" | "idle";
        state: FavoriteSyncStatus;
    }>;
    getFavoritesSyncStatus: () => Promise<FavoriteSyncStatus>;
    getCredentials: () => Promise<import("./apiSchemas").CredentialSummary[]>;
    updateCredential: (payload: {
        provider: CredentialProvider;
        username?: string;
        apiKey?: string;
    }) => Promise<import("./apiSchemas").CredentialSummary>;
    /** Title and description of the posts a local file was saved from. */
    getFileSourceText: (fileId: string) => Promise<{
        sources: FileSourceText[];
    }>;
    getFileSiteInfo: (fileId: string) => Promise<{
        info: FileSiteInfo | null;
    }>;
    getFileTags: (fileId: string) => Promise<TagsResponse>;
    refreshFileTags: (fileId: string, onStatus?: (status: FileTagRefreshStatus) => void) => Promise<TagsResponse>;
    addManualTag: (fileId: string, tag: string, category: string) => Promise<{
        status: string;
    }>;
    suppressFileTags: (fileId: string, tags: string[]) => Promise<TagsResponse>;
    getShortcuts: () => Promise<ShortcutsResponse>;
    updateShortcuts: (bindings: Record<string, string>) => Promise<ShortcutsResponse>;
    suggestTags: (query: string, options?: {
        signal?: AbortSignal;
        /**
         * 'vocabulary' widens beyond the user's own files, for searches that
         * run against remote boorus rather than the library.
         */
        scope?: "library" | "vocabulary";
    }) => Promise<{
        suggestions: {
            tag: string;
            files: number;
        }[];
    }>;
};

export let API_BASE = '';
let actions: Partial<Actions> = {};
export let queueReads: ((body: Blob) => boolean) | undefined;

export function configureViews(options: {
  actions: Partial<Actions>;
  mediaBase?: string;
  queueReads?: (body: Blob) => boolean;
}) {
  actions = options.actions;
  API_BASE = options.mediaBase ?? '';
  queueReads = options.queueReads;
}

export const canSuggestTags = () => Boolean(actions.suggestTags);

export const api = new Proxy<Actions>({} as Actions, {
  get(_, key: keyof Actions) {
    return (...args: unknown[]) => {
      const action = actions[key];
      if (action) return Reflect.apply(action, actions, args);
      const error = new Error('Provide actions.' + String(key) + ' in configureViews before using this view.');
      if (key === 'getFileContentUrl') throw error;
      return Promise.reject(error);
    };
  }
});
