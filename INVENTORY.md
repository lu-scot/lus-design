# React modules

GoonCave 4830c132 · 120 modules. Paths match frontend/src. The application bootstrap main.tsx stays in the host.

Import from `lus-design/<path without .tsx>`. App is the default export. Internal components live with their parent.

| Module | Runtime exports |
| --- | --- |
| [App.tsx](src/App.tsx) | `default App` |
| [BooruSitesPanel.tsx](src/BooruSitesPanel.tsx) | `BooruSitesPanel` |
| [components/FoldedBox.tsx](src/components/FoldedBox.tsx) | `FoldedBox` |
| [components/HelpPopover.tsx](src/components/HelpPopover.tsx) | `HelpPopover` |
| [components/MarqueeText.tsx](src/components/MarqueeText.tsx) | `MarqueeText` |
| [components/ThumbnailMotion.tsx](src/components/ThumbnailMotion.tsx) | `ThumbnailMotion`, `MAX_PLAYING_TILES`, `MAX_PREVIEW_DOWNLOADS` |
| [components/WavyProgress.tsx](src/components/WavyProgress.tsx) | `WavyProgress` |
| [components/confirm-dialog.tsx](src/components/confirm-dialog.tsx) | `ConfirmProvider`, `useDialogOpen`, `useChoose`, `useConfirm` |
| [components/forms/Controls.tsx](src/components/forms/Controls.tsx) | `Action`, `ActionLink`, `Field`, `TextArea`, `SegmentedRadio`, `ProgressBar`, `SurfaceList`, `SettingsGroup`, `SwitchList`, `Sheet`, `MediaDialog` |
| [components/icons/AubergineIcon.tsx](src/components/icons/AubergineIcon.tsx) | `AubergineIcon` |
| [components/icons/EyeToggleIcon.tsx](src/components/icons/EyeToggleIcon.tsx) | `EyeToggleIcon` |
| [components/ui/button.tsx](src/components/ui/button.tsx) | `Button`, `buttonVariants` |
| [components/ui/dialog.tsx](src/components/ui/dialog.tsx) | `Dialog`, `DialogClose`, `DialogContent`, `DialogDescription`, `DialogFooter`, `DialogHeader`, `DialogOverlay`, `DialogPortal`, `DialogTitle`, `DialogTrigger` |
| [components/ui/input.tsx](src/components/ui/input.tsx) | `Input` |
| [components/ui/popover.tsx](src/components/ui/popover.tsx) | `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverAnchor`, `PopoverHeader`, `PopoverTitle`, `PopoverDescription` |
| [components/ui/select.tsx](src/components/ui/select.tsx) | `Select`, `SelectContent`, `SelectGroup`, `SelectItem`, `SelectLabel`, `SelectScrollDownButton`, `SelectScrollUpButton`, `SelectSeparator`, `SelectTrigger`, `SelectValue` |
| [components/ui/sonner.tsx](src/components/ui/sonner.tsx) | `Toaster` |
| [components/ui/switch.tsx](src/components/ui/switch.tsx) | `Switch` |
| [features/app-lock/AppLockScreen.tsx](src/features/app-lock/AppLockScreen.tsx) | `AppLockScreen` |
| [features/app-lock/AppLockSetting.tsx](src/features/app-lock/AppLockSetting.tsx) | `AppLockSetting` |
| [features/app-lock/CodeSheet.tsx](src/features/app-lock/CodeSheet.tsx) | `CodeSheet`, `CodePad` |
| [features/app-lock/ControlledAppLockScreen.tsx](src/features/app-lock/ControlledAppLockScreen.tsx) | `ControlledAppLockScreen` |
| [features/app-lock/ControlledAppLockSetting.tsx](src/features/app-lock/ControlledAppLockSetting.tsx) | `ControlledAppLockSetting` |
| [features/app-lock/ControlledUnlockForm.tsx](src/features/app-lock/ControlledUnlockForm.tsx) | `ControlledUnlockForm` |
| [features/app-lock/UnlockForm.tsx](src/features/app-lock/UnlockForm.tsx) | `UnlockForm` |
| [features/app-update/ControlledUpdateCard.tsx](src/features/app-update/ControlledUpdateCard.tsx) | `ControlledUpdateCard` |
| [features/app-update/ControlledUpdateDialog.tsx](src/features/app-update/ControlledUpdateDialog.tsx) | `ControlledUpdateDialog` |
| [features/app-update/ControlledUpdateStatus.tsx](src/features/app-update/ControlledUpdateStatus.tsx) | `ControlledUpdateStatus` |
| [features/app-update/ReleaseNotes.tsx](src/features/app-update/ReleaseNotes.tsx) | `ReleaseNotes` |
| [features/app-update/UpdateCard.tsx](src/features/app-update/UpdateCard.tsx) | `UpdateCard` |
| [features/app-update/UpdateDialog.tsx](src/features/app-update/UpdateDialog.tsx) | `UpdateDialog` |
| [features/app-update/UpdateStatus.tsx](src/features/app-update/UpdateStatus.tsx) | `UpdateStatus` |
| [features/booru-sites/AddSitePage.tsx](src/features/booru-sites/AddSitePage.tsx) | `presetsToOffer`, `siteOffers`, `AddSitePicker`, `presetByChoice`, `AddSiteStep` |
| [features/booru-sites/BooruSiteCredentialForm.tsx](src/features/booru-sites/BooruSiteCredentialForm.tsx) | `BooruSiteCredentialForm` |
| [features/booru-sites/ConfiguredSiteCard.tsx](src/features/booru-sites/ConfiguredSiteCard.tsx) | `ConfiguredSiteCard` |
| [features/booru-sites/SiteAccessBadges.tsx](src/features/booru-sites/SiteAccessBadges.tsx) | `AccessIcon`, `SiteAccessBadges` |
| [features/booru-sites/SitePage.tsx](src/features/booru-sites/SitePage.tsx) | `SitePage` |
| [features/booru-sites/SiteSuggestions.tsx](src/features/booru-sites/SiteSuggestions.tsx) | `SiteSuggestions` |
| [features/duplicates/DuplicatesView.tsx](src/features/duplicates/DuplicatesView.tsx) | `DuplicatesView` |
| [features/duplicates/ThumbnailMatching.tsx](src/features/duplicates/ThumbnailMatching.tsx) | `ThumbnailMatching` |
| [features/explore/ExploreCard.tsx](src/features/explore/ExploreCard.tsx) | `ExploreCard` |
| [features/explore/ExploreCardActions.tsx](src/features/explore/ExploreCardActions.tsx) | `favoriteHint`, `ExploreCardActions` |
| [features/explore/ExploreComments.tsx](src/features/explore/ExploreComments.tsx) | `ExploreComments`, `FileComments` |
| [features/explore/ExploreDetailPanel.tsx](src/features/explore/ExploreDetailPanel.tsx) | `ExploreDetailPanel` |
| [features/explore/ExploreDetailParts.tsx](src/features/explore/ExploreDetailParts.tsx) | `groupPostTags`, `usePostDetails`, `PostMedia`, `FullMediaStatus`, `PostTagsSection`, `useCopiedPostLink`, `PostInfoSection` |
| [features/explore/ExploreFeedGrid.tsx](src/features/explore/ExploreFeedGrid.tsx) | `ExploreFeedGrid` |
| [features/explore/ExploreFeedStatus.tsx](src/features/explore/ExploreFeedStatus.tsx) | `showsSubscriptionSetup`, `ExploreFeedStatus`, `ExploreFeedNotices` |
| [features/explore/ExploreOpenPost.tsx](src/features/explore/ExploreOpenPost.tsx) | `ExploreOpenPost` |
| [features/explore/ExploreReadFooter.tsx](src/features/explore/ExploreReadFooter.tsx) | `ExploreReadFooter` |
| [features/explore/ExploreSearchPanel.tsx](src/features/explore/ExploreSearchPanel.tsx) | `exploreNarrowing`, `ExploreSearchPanel` |
| [features/explore/ExploreVideo.tsx](src/features/explore/ExploreVideo.tsx) | `ExploreVideo` |
| [features/explore/ExploreView.tsx](src/features/explore/ExploreView.tsx) | `ExploreView` |
| [features/explore/PopularPeriodNote.tsx](src/features/explore/PopularPeriodNote.tsx) | `PopularPeriodNote` |
| [features/explore/PostMoreMenu.tsx](src/features/explore/PostMoreMenu.tsx) | `PostMoreMenu` |
| [features/explore/RemoteImage.tsx](src/features/explore/RemoteImage.tsx) | `RemoteImage` |
| [features/explore/postLayer.tsx](src/features/explore/postLayer.tsx) | `postLayerMedia`, `layerTags`, `NeighbourThumb` |
| [features/favorites-accounts/FavoritesAccountsSettings.tsx](src/features/favorites-accounts/FavoritesAccountsSettings.tsx) | `FavoritesAccountsSettings` |
| [features/favorites-source/SourceFavoritesSettings.tsx](src/features/favorites-source/SourceFavoritesSettings.tsx) | `SourceFavoritesSettings` |
| [features/file-detail/DetailLayer.tsx](src/features/file-detail/DetailLayer.tsx) | `DetailFrame`, `EmptyLayer`, `LoadingLayer`, `DetailLayer`, `OpenItemSections`, `FileInfoSection` |
| [features/file-detail/DetailSections.tsx](src/features/file-detail/DetailSections.tsx) | `OverlayButton`, `FullscreenButton`, `WindowBarBack`, `FileInfoList` |
| [features/file-detail/FileDetailPanel.tsx](src/features/file-detail/FileDetailPanel.tsx) | `FileDetailPanel` |
| [features/file-detail/FileMoreMenu.tsx](src/features/file-detail/FileMoreMenu.tsx) | `FileMoreMenu` |
| [features/file-detail/FileTagsSection.tsx](src/features/file-detail/FileTagsSection.tsx) | `FileTagsSection` |
| [features/file-detail/MarkdownText.tsx](src/features/file-detail/MarkdownText.tsx) | `MarkdownText` |
| [features/file-detail/MoreActionsPanel.tsx](src/features/file-detail/MoreActionsPanel.tsx) | `ClosesPanel`, `MoreActionsPanel` |
| [features/file-detail/OriginalMedia.tsx](src/features/file-detail/OriginalMedia.tsx) | `OriginalMedia` |
| [features/file-detail/PhoneActions.tsx](src/features/file-detail/PhoneActions.tsx) | `PhoneActions` |
| [features/file-detail/RelatedPostsSection.tsx](src/features/file-detail/RelatedPostsSection.tsx) | `RelatedPostsSection` |
| [features/file-detail/SourceTextSection.tsx](src/features/file-detail/SourceTextSection.tsx) | `useFileSourceText`, `useExplorePostText`, `SourcePicks`, `SourceTextSection` |
| [features/file-detail/SourcesDialog.tsx](src/features/file-detail/SourcesDialog.tsx) | `SiteLogo`, `sourceCards`, `SourcesDialog` |
| [features/file-detail/StarControls.tsx](src/features/file-detail/StarControls.tsx) | `StarOverlay`, `StarUndo`, `NavArrows` |
| [features/file-detail/TagCategorySelect.tsx](src/features/file-detail/TagCategorySelect.tsx) | `TAG_CATEGORIES`, `TagCategorySelect` |
| [features/file-detail/TagPills.tsx](src/features/file-detail/TagPills.tsx) | `TagPills` |
| [features/file-detail/VideoPlayer.tsx](src/features/file-detail/VideoPlayer.tsx) | `sliderProgress`, `VideoPlayer` |
| [features/games/GamesView.tsx](src/features/games/GamesView.tsx) | `GamesView` |
| [features/library/CardVideo.tsx](src/features/library/CardVideo.tsx) | `CardVideo` |
| [features/library/ControlledVirtualGalleryMasonry.tsx](src/features/library/ControlledVirtualGalleryMasonry.tsx) | `useGalleryMasonry`, `ControlledVirtualGalleryMasonry` |
| [features/library/EmptyGallery.tsx](src/features/library/EmptyGallery.tsx) | `EmptyGallery`, `CollectionLogos` |
| [features/library/GalleryCard.tsx](src/features/library/GalleryCard.tsx) | `cardRatio`, `cardLabel`, `GalleryCard` |
| [features/library/GalleryQuickActions.tsx](src/features/library/GalleryQuickActions.tsx) | `galleryPanelActions`, `galleryFloatingAction` |
| [features/library/GallerySourceIcon.tsx](src/features/library/GallerySourceIcon.tsx) | `GallerySourceIcon`, `GallerySourceIconList` |
| [features/library/GalleryView.tsx](src/features/library/GalleryView.tsx) | `GalleryView` |
| [features/library/TagSearchInput.tsx](src/features/library/TagSearchInput.tsx) | `TagSearchInput` |
| [features/library/VirtualGalleryMasonry.tsx](src/features/library/VirtualGalleryMasonry.tsx) | `VirtualGalleryMasonry` |
| [features/pools/PoolHeaderActions.tsx](src/features/pools/PoolHeaderActions.tsx) | `poolBack`, `PoolBackButton`, `PoolHeaderActions` |
| [features/pools/PoolNavigators.tsx](src/features/pools/PoolNavigators.tsx) | `PoolNavigators` |
| [features/pools/PoolTile.tsx](src/features/pools/PoolTile.tsx) | `PoolTile` |
| [features/pools/PoolView.tsx](src/features/pools/PoolView.tsx) | `PoolView` |
| [features/selection/SelectionBar.tsx](src/features/selection/SelectionBar.tsx) | `SelectionBar` |
| [features/selection/SelectionLayer.tsx](src/features/selection/SelectionLayer.tsx) | `fillOrigin`, `cornerRoom`, `joins`, `SelectionLayer` |
| [features/selection/TagPromptDialog.tsx](src/features/selection/TagPromptDialog.tsx) | `TagPromptDialog` |
| [features/settings/AppearanceSettings.tsx](src/features/settings/AppearanceSettings.tsx) | `AppearanceColours`, `AppearanceSettings` |
| [features/settings/AutomaticTagging.tsx](src/features/settings/AutomaticTagging.tsx) | `AutomaticTagging` |
| [features/settings/BackupSettings.tsx](src/features/settings/BackupSettings.tsx) | `BackupFile` |
| [features/settings/BestQualityProgress.tsx](src/features/settings/BestQualityProgress.tsx) | `BestQualityProgress` |
| [features/settings/BlacklistSettings.tsx](src/features/settings/BlacklistSettings.tsx) | `BlacklistSettings` |
| [features/settings/EditableList.tsx](src/features/settings/EditableList.tsx) | `PILL_ROWS`, `byName`, `ListItem`, `ListGroup`, `ListTextEditor`, `offerUndo`, `putBack`, `useRemoveWithUndo` |
| [features/settings/ExtraSettings.tsx](src/features/settings/ExtraSettings.tsx) | `StatisticsSetting`, `ExtraSettings` |
| [features/settings/OriginalsSettings.tsx](src/features/settings/OriginalsSettings.tsx) | `OriginalsSettings` |
| [features/settings/ReportIssueSettings.tsx](src/features/settings/ReportIssueSettings.tsx) | `reportHead`, `reportBody`, `issueAddress`, `ReportIssueSettings` |
| [features/settings/SettingsLoadGate.tsx](src/features/settings/SettingsLoadGate.tsx) | `SettingsLoadGate` |
| [features/settings/SettingsMenu.tsx](src/features/settings/SettingsMenu.tsx) | `SettingsMenu` |
| [features/settings/SettingsSubpage.tsx](src/features/settings/SettingsSubpage.tsx) | `SettingsSubpage` |
| [features/settings/ShortcutSettings.tsx](src/features/settings/ShortcutSettings.tsx) | `ShortcutSettings` |
| [features/settings/SubscriptionsSettings.tsx](src/features/settings/SubscriptionsSettings.tsx) | `SubscriptionsSettings` |
| [features/settings/SyncSettings.tsx](src/features/settings/SyncSettings.tsx) | `SyncSettings` |
| [features/settings/TrashSettings.tsx](src/features/settings/TrashSettings.tsx) | `TrashToggle`, `TrashSettings` |
| [features/shell/AppMenu.tsx](src/features/shell/AppMenu.tsx) | `AppMenu` |
| [features/shell/AppRoutes.tsx](src/features/shell/AppRoutes.tsx) | `GalleryRouteView`, `ExploreRouteView`, `PoolRouteView`, `GamesRouteView`, `SettingsRouteView`, `SettingsIndexRouteView`, `SettingsFileSourcesRouteView`, `SettingsDuplicatesRouteView`, `SettingsAppearanceRouteView`, `SettingsSyncRouteView`, `SettingsTrashRouteView`, `SettingsReportRouteView`, `SettingsExtraRouteView`, `SettingsBlacklistRouteView`, `SettingsShortcutsRouteView`, `SettingsAccountsRouteView`, `SettingsAccountSiteRouteView`, `SettingsAddSiteRouteView`, `SettingsAddSiteStepRouteView`, `SettingsSubscriptionsRouteView` |
| [features/shell/AppShell.tsx](src/features/shell/AppShell.tsx) | `useAppShellContext`, `AppShell` |
| [features/shell/ControlledAppMenu.tsx](src/features/shell/ControlledAppMenu.tsx) | `ControlledAppMenu` |
| [features/shell/FeatureUnavailable.tsx](src/features/shell/FeatureUnavailable.tsx) | `FeatureUnavailable` |
| [features/shell/LibraryRepairNotice.tsx](src/features/shell/LibraryRepairNotice.tsx) | `LibraryRepairNotice` |
| [features/shell/OfflineChip.tsx](src/features/shell/OfflineChip.tsx) | `OfflineChip` |
| [features/shell/OfflineNotice.tsx](src/features/shell/OfflineNotice.tsx) | `OfflineNotice` |
| [features/shell/PageTitle.tsx](src/features/shell/PageTitle.tsx) | `PageTitle` |
| [features/shell/SearchPanel.tsx](src/features/shell/SearchPanel.tsx) | `SearchPanel`, `PanelSection`, `PanelChoice`, `PanelMultiChoice`, `PanelToggle` |
| [features/shell/SetupTip.tsx](src/features/shell/SetupTip.tsx) | `noteFileImport`, `SetupTip`, `ExtraTip`, `FileSourcesTip`, `BackupTip` |
| [features/shell/Welcome.tsx](src/features/shell/Welcome.tsx) | `Welcome` |
| [router.tsx](src/router.tsx) | `router`, `AppRouter` |

## Svelte 5 modules

Import the default export from `lus-design/svelte/Name`. See [integration](INTEGRATION.md) for styles.

- [Button](src/svelte/Button.svelte)
- [Card](src/svelte/Card.svelte)
- [Chart](src/svelte/Chart.svelte)
- [Clock](src/svelte/Clock.svelte)
- [Figures](src/svelte/Figures.svelte)
- [Group](src/svelte/Group.svelte)
- [Icon](src/svelte/Icon.svelte)
- [Input](src/svelte/Input.svelte)
- [Logo](src/svelte/Logo.svelte)
- [Notice](src/svelte/Notice.svelte)
- [PageBar](src/svelte/PageBar.svelte)
- [ReorderList](src/svelte/ReorderList.svelte)
- [Search](src/svelte/Search.svelte)
- [Segments](src/svelte/Segments.svelte)
- [Select](src/svelte/Select.svelte)
- [Sheet](src/svelte/Sheet.svelte)
- [Status](src/svelte/Status.svelte)
- [Switch](src/svelte/Switch.svelte)
- [Toast](src/svelte/Toast.svelte)
