import inventory from '../INVENTORY.md?raw';

export const groups = {
  Controlli: {
    Button: 'Button',
    Switch: 'Switch',
    Input: 'Input',
    WavyProgress: 'WavyProgress',
    Select: 'Select',
    TagSearchInput: 'TagSearchInput',
    TagCategorySelect: 'TagCategorySelect',
    PanelChoice: 'PanelChoice',
    PanelMultiChoice: 'PanelMultiChoice',
    PanelToggle: 'PanelToggle',
    EyeToggleIcon: 'EyeToggleIcon',
    AubergineIcon: 'AubergineIcon'
  },
  Finestre: {
    Dialog: 'Dialog',
    Popover: 'Popover',
    HelpPopover: 'HelpPopover',
    ConfirmProvider: 'ConfirmProvider',
    Toaster: 'Toaster',
    CodePad: 'CodeSheet',
    TagPromptDialog: 'TagPromptDialog',
    SearchPanel: 'SearchPanel',
    AppLockScreen: 'AppLockScreen ControlledAppLockScreen UnlockForm ControlledUnlockForm',
    AppLockSetting: 'AppLockSetting ControlledAppLockSetting',
    UpdateDialog: 'UpdateDialog ControlledUpdateDialog',
    UpdateCard: 'UpdateCard ControlledUpdateCard',
    UpdateStatus: 'UpdateStatus ControlledUpdateStatus',
    SourcesDialog: 'SourcesDialog',
    MoreActionsPanel: 'MoreActionsPanel PhoneActions'
  },
  Contenuti: {
    MarqueeText: 'MarqueeText',
    FoldedBox: 'FoldedBox',
    MarkdownText: 'MarkdownText',
    ReleaseNotes: 'ReleaseNotes',
    TagPills: 'TagPills',
    GallerySourceIcon: 'GallerySourceIcon',
    SiteAccessBadges: 'SiteAccessBadges',
    ListGroup: 'EditableList',
    OfflineChip: 'OfflineChip OfflineNotice',
    LibraryRepairNotice: 'LibraryRepairNotice',
    FeatureUnavailable: 'FeatureUnavailable',
    SetupTip: 'SetupTip',
    PopularPeriodNote: 'PopularPeriodNote',
    SourceTextSection: 'SourceTextSection',
    ExploreComments: 'ExploreComments',
    RelatedPostsSection: 'RelatedPostsSection'
  },
  Media: {
    GalleryCard: 'GalleryCard',
    RemoteImage: 'RemoteImage',
    ThumbnailMotion: 'ThumbnailMotion',
    VideoPlayer: 'VideoPlayer',
    CardVideo: 'CardVideo',
    ExploreVideo: 'ExploreVideo',
    VirtualGalleryMasonry: 'VirtualGalleryMasonry ControlledVirtualGalleryMasonry',
    SelectionBar: 'SelectionBar SelectionLayer',
    ExploreCard: 'ExploreCard ExploreCardActions',
    PoolTile: 'PoolTile',
    PoolNavigators: 'PoolNavigators',
    FileDetailPanel:
      'FileDetailPanel DetailLayer DetailSections FileTagsSection FileMoreMenu OriginalMedia StarControls',
    ExploreDetailPanel: 'ExploreDetailPanel ExploreDetailParts ExploreOpenPost PostMoreMenu postLayer'
  },
  Navigazione: {
    AppMenu: 'AppMenu ControlledAppMenu App AppShell router',
    PageTitle: 'PageTitle',
    SettingsMenu: 'SettingsMenu SettingsSubpage',
    GalleryQuickActions: 'GalleryQuickActions',
    ExploreSearchPanel: 'ExploreSearchPanel',
    PoolHeaderActions: 'PoolHeaderActions',
    ExploreFeedGrid: 'ExploreFeedGrid ExploreReadFooter ExploreFeedStatus'
  },
  Schermate: {
    Welcome: 'Welcome',
    GalleryView: 'GalleryView',
    EmptyGallery: 'EmptyGallery',
    ExploreView: 'ExploreView',
    PoolView: 'PoolView',
    GamesView: 'GamesView',
    AppearanceSettings: 'AppearanceSettings',
    ShortcutSettings: 'ShortcutSettings SettingsLoadGate',
    FavoritesAccountsSettings: 'FavoritesAccountsSettings BooruSitesPanel ConfiguredSiteCard',
    AddSitePicker: 'AddSitePage SiteSuggestions',
    SitePage: 'SitePage BooruSiteCredentialForm',
    DuplicatesView: 'DuplicatesView ThumbnailMatching',
    SourceFavoritesSettings: 'SourceFavoritesSettings',
    SubscriptionsSettings: 'SubscriptionsSettings',
    BlacklistSettings: 'BlacklistSettings',
    SyncSettings: 'SyncSettings BackupSettings OriginalsSettings',
    TrashSettings: 'TrashSettings',
    ExtraSettings: 'ExtraSettings AutomaticTagging BestQualityProgress',
    ReportIssueSettings: 'ReportIssueSettings'
  }
};
export type Group = keyof typeof groups;
export const categories = Object.keys(groups) as Group[];
const inventoryModules = inventory.split('\n').flatMap((line) => {
  const path = line.match(/\(src\/(.*)\.tsx\)/)?.[1];
  if (!path) return [];
  const names = Array.from(
    line.matchAll(/`(?:default )?([A-Z][a-z]\w*|galleryFloatingAction|galleryPanelActions)`/g),
    (match) => match[1]
  );
  return [{ path, id: path.split('/').pop()!, names }];
});
export const modules = inventoryModules.filter(m => !m.path.startsWith('components/forms/'));
export const formNames = inventoryModules.filter(m => m.path.startsWith('components/forms/')).flatMap(m => m.names);
export const svelteNames = Array.from(inventory.matchAll(/\(src\/svelte\/(\w+)\.svelte\)/g), match => match[1]);
const routes: Record<string, string> = {
  Gallery: 'GalleryView',
  Explore: 'ExploreView',
  Pool: 'PoolView',
  Games: 'GamesView',
  Settings: 'SettingsMenu',
  SettingsIndex: 'SettingsMenu',
  SettingsAccounts: 'FavoritesAccountsSettings',
  SettingsAccountSite: 'SitePage',
  SettingsAddSite: 'AddSitePicker',
  SettingsAddSiteStep: 'AddSitePicker',
  SettingsAppearance: 'AppearanceSettings',
  SettingsFileSources: 'SourceFavoritesSettings',
  SettingsDuplicates: 'DuplicatesView',
  SettingsSync: 'SyncSettings',
  SettingsExtra: 'ExtraSettings',
  SettingsReport: 'ReportIssueSettings',
  SettingsTrash: 'TrashSettings',
  SettingsSubscriptions: 'SubscriptionsSettings',
  SettingsBlacklist: 'BlacklistSettings',
  SettingsShortcuts: 'ShortcutSettings'
};
export const entries = categories.flatMap((group) =>
  Object.entries(groups[group]).map(([title, ids]) => {
    const targets = ids.toLowerCase().split(' ');
    const parts = modules.flatMap((m) =>
      m.names
        .filter((name) => {
          if (m.id === 'AppRoutes') return routes[name.replace(/RouteView$/, '')] === title;
          if (m.id === 'SearchPanel')
            return (
              (['PanelChoice', 'PanelMultiChoice', 'PanelToggle'].includes(name) ? name : 'SearchPanel') ===
              title
            );
          return targets.includes(m.id.toLowerCase()) || targets.includes(name.toLowerCase());
        })
        .map((name) => ({ name, path: m.path }))
    );
    return { title, group, parts, keywords: [title, ...parts.map((p) => p.name)].join(' ').toLowerCase() };
  })
);
export type Entry = (typeof entries)[number];
export function filterEntries(group: Group, search: string) {
  const q = search.trim().toLowerCase();
  return entries.filter((item) => (q ? item.keywords.includes(q) : item.group === group));
}

/** One preview per UI. Search for a controlled export to see its host-driven usage. */
export function playgroundEntry(title: string, search: string) {
  const entry = entries.find((item) => item.title === title);
  if (!entry) return;
  const query = search.trim().toLowerCase();
  const parts = entry.parts.filter(({ name }) => {
    const base = name.replace(/^Controlled/, '');
    if (name === base || !entry.parts.some(part => part.name === base)) return true;
    return name.toLowerCase().includes(query) && !base.toLowerCase().includes(query);
  });
  return { ...entry, parts };
}
