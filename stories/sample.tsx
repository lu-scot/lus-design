import { suggestTags } from './suggestions';
import type { FileItem } from '../src/api';
import icon from '../src/app-icon-512.png';
import { EXTRA_SETTINGS_DEFAULTS, BLACKLIST_DEFAULTS } from '../src/api';
import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory } from '@tanstack/react-router';
import { ConfirmProvider, configureViews, Toaster } from '../src';
import { AppRouter, router } from '../src/router';

export function sample(welcome = false, actions: Partial<import('../src/api').Actions> = {}) {
  configureViews({
    actions: {
      getDeviceProfile: async () => ({
        id: 'sample',
        username: 'Sample',
        libraryRoot: '',
        createdAt: '',
        updatedAt: '',
        lastLoginAt: null,
        capabilities: { library: true, boorus: true },
        statistics: welcome ? null : false
      }),
      getExtraSettings: async () => EXTRA_SETTINGS_DEFAULTS,
      updateExtraSettings: async (patch) => ({ ...EXTRA_SETTINGS_DEFAULTS, ...patch }),
      getBlacklist: async () => BLACKLIST_DEFAULTS,
      getSubscriptions: async () => ({ tags: [], artists: [], siteHits: {}, artistErrors: [], targets: [] }),
      getBooruEngineCatalog: async () => ({ engines: [], presets: [] }),
      getRecentSearches: async () => [],
      updateShortcuts: async (bindings) => ({ bindings }),
      exploreTotals: async () => ({ totals: {} }),
      getFiles: async () => ({ files: [], total: 0 }),
      getFolders: async () => [],
      getBooruSites: async () => [],
      getLibraryVersion: async () => 1,
      getLibraryRepair: async () => ({ running: false, percent: 0 }),
      getAppUpdate: async () => ({
        current: '1',
        latest: null,
        newer: false,
        notes: '',
        installs: false,
        url: ''
      }),
      getUpdateInstall: async () => ({ state: 'idle' }),
      getShortcuts: async () => ({ bindings: {} }),
      setStatistics: async (value) => value,
      reportWindowError: async (message) => console.warn(message),
      suggestTags,
      ...actions
    }
  });
}

export function View({
  path,
  welcome,
  actions
}: {
  path: string;
  welcome?: boolean;
  actions?: Partial<import('../src/api').Actions>;
}) {
  const [client] = useState(() => {
    sample(welcome, actions);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } }
    });
    router.update({ context: { queryClient }, history: createMemoryHistory({ initialEntries: [path] }) });
    return queryClient;
  });
  return (
    <QueryClientProvider client={client}>
      <ConfirmProvider>
        <AppRouter queryClient={client} />
        <Toaster />
      </ConfirmProvider>
    </QueryClientProvider>
  );
}
export const file = (overrides: Partial<FileItem> = {}): FileItem => ({
  id: 'file-1',
  folderId: 'folder',
  path: '/library/1.jpg',
  locationType: 'LOCAL',
  sizeBytes: 1,
  mtime: '2026-01-01T00:00:00.000Z',
  sha256: '1',
  phash: null,
  mediaType: 'IMAGE',
  width: 800,
  height: 600,
  durationMs: null,
  thumbPath: null,
  thumbUrl: icon,
  stars: 0,
  nextStarAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides
});
