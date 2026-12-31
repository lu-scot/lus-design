import { StarUndo } from '../src/features/file-detail/StarControls';
import { LoadingLayer } from '../src/features/file-detail/DetailLayer';
import { ExploreReadFooter } from '../src/features/explore/ExploreReadFooter';
import { FullMediaStatus } from '../src/features/explore/ExploreDetailParts';
import { NeighbourThumb } from '../src/features/explore/postLayer';
import { SourcePicks } from '../src/features/file-detail/SourceTextSection';
import { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterContextProvider, createMemoryHistory } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Tag, Images } from 'lucide-react';
import {
  Button,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogFooter,
  DialogClose,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  HelpPopover,
  Toaster,
  MarqueeText,
  ThumbnailMotion
} from '../src';
import { router } from '../src/router';
import { sample, View } from '../stories/sample';
import { Confirmation, Keypad, Text } from '../stories/Controls.stories';
import { Card, Filters } from '../stories/Views.stories';
import { actionsFor, post, site, posts, pool, sources, update } from './fixtures';
import { AppLockScreen } from '../src/features/app-lock/AppLockScreen';
import { AppLockSetting } from '../src/features/app-lock/AppLockSetting';
import { setLockAction, useAppLockStore } from '../src/features/app-lock/appLock';
import { ReleaseNotes } from '../src/features/app-update/ReleaseNotes';
import { UpdateDialog } from '../src/features/app-update/UpdateDialog';
import { UpdateStatus } from '../src/features/app-update/UpdateStatus';
import { UpdateCard } from '../src/features/app-update/UpdateCard';
import { useUpdateNoticeStore } from '../src/features/app-update/updateNoticeStore';
import { SiteAccessBadges } from '../src/features/booru-sites/SiteAccessBadges';
import { ExploreComments } from '../src/features/explore/ExploreComments';
import { ExploreVideo } from '../src/features/explore/ExploreVideo';
import { RemoteImage } from '../src/features/explore/RemoteImage';
import { PopularPeriodNote } from '../src/features/explore/PopularPeriodNote';
import { VideoPlayer } from '../src/features/file-detail/VideoPlayer';
import { PhoneActions } from '../src/features/file-detail/PhoneActions';
import { MoreActionsPanel, ClosesPanel } from '../src/features/file-detail/MoreActionsPanel';
import { RelatedPostsSection } from '../src/features/file-detail/RelatedPostsSection';
import { SourcesDialog } from '../src/features/file-detail/SourcesDialog';
import { SourceTextSection } from '../src/features/file-detail/SourceTextSection';
import { TagPills } from '../src/features/file-detail/TagPills';
import { MarkdownText } from '../src/features/file-detail/MarkdownText';
import { CardVideo } from '../src/features/library/CardVideo';
import { GallerySourceIconList } from '../src/features/library/GallerySourceIcon';
import { galleryPanelActions, galleryFloatingAction } from '../src/features/library/GalleryQuickActions';
import { PoolNavigators } from '../src/features/pools/PoolNavigators';
import { PoolTile } from '../src/features/pools/PoolTile';
import { SelectionBar } from '../src/features/selection/SelectionBar';
import { SelectionLayer } from '../src/features/selection/SelectionLayer';
import { TagPromptDialog } from '../src/features/selection/TagPromptDialog';
import { ListGroup, ListItem, ListTextEditor } from '../src/features/settings/EditableList';
import { OfflineChip } from '../src/features/shell/OfflineChip';
import { OfflineNotice } from '../src/features/shell/OfflineNotice';
import { FeatureUnavailable } from '../src/features/shell/FeatureUnavailable';
import { LibraryRepairNotice } from '../src/features/shell/LibraryRepairNotice';
import { SetupTip } from '../src/features/shell/SetupTip';
import { PageTitle } from '../src/features/shell/PageTitle';
import video from './swatch.webm';
import image from '../src/app-icon-512.png';

const choices = [sources[0], { ...sources[0], siteName: 'Album', sourceUrl: 'album' }];
const paths: Record<string, string> = {
  Welcome: 'gallery',
  GalleryView: 'gallery',
  EmptyGallery: 'gallery',
  VirtualGalleryMasonry: 'gallery',
  FileDetailPanel: 'gallery?fileId=file-1',
  AppMenu: 'gallery',
  ExploreCard: 'explore',
  ExploreFeedGrid: 'explore',
  ExploreView: 'explore',
  ExploreSearchPanel: 'explore',
  ExploreDetailPanel: 'explore?post=sample:1',
  PoolView: 'pool?site=sample&pool=1',
  PoolHeaderActions: 'pool?site=sample&pool=1',
  GamesView: 'games',
  SettingsMenu: 'settings/',
  AppearanceSettings: 'settings/appearance',
  ShortcutSettings: 'settings/shortcuts',
  FavoritesAccountsSettings: 'settings/accounts',
  SitePage: 'settings/accounts/sample',
  AddSitePicker: 'settings/accounts/add',
  DuplicatesView: 'settings/duplicates',
  SourceFavoritesSettings: 'settings/file-sources',
  SubscriptionsSettings: 'settings/subscriptions',
  BlacklistSettings: 'settings/blacklist',
  SyncSettings: 'settings/sync',
  TrashSettings: 'settings/trash',
  ExtraSettings: 'settings/extra',
  ReportIssueSettings: 'settings/report'
};

function Example({ name }: { name: string }) {
  const [open, show] = useState(false);
  const [value, set] = useState('');
  const [list, change] = useState(['Mare', 'Montagna', 'Città']);
  const [selected, select] = useState(new Set(['1']));
  const trigger = (label: string) => <Button onClick={() => show(true)}>{value || label}</Button>;
  const notice = () => set('Fatto');
  const locked = useAppLockStore((s) => s.locked);
  const notes = useUpdateNoticeStore((s) => s.setNotesOpen);
  switch (name) {
    case 'ListTextEditor':
      return (
        <ListTextEditor
          id="sample"
          label="Raccolte"
          saveLabel="Salva"
          saved={list}
          saving={false}
          parse={(text) => text.split('\n')}
          onSave={change}
        />
      );
    case 'LoadingLayer':
      return <LoadingLayer direction={null} />;
    case 'StarUndo':
      return value || <StarUndo onUndo={() => set('Annullato')} />;
    case 'FullMediaStatus':
      return (
        value || (
          <FullMediaStatus
            loading={false}
            error="Immagine non disponibile"
            onRetry={() => set('Immagine caricata')}
          />
        )
      );
    case 'NeighbourThumb':
      return <NeighbourThumb url={image} />;
    case 'SourcePicks':
      return (
        <SourcePicks
          label="Fonti"
          sources={choices}
          selected={choices.find((source) => source.sourceUrl === value) ?? choices[0]}
          onSelect={(source) => set(source.sourceUrl)}
        />
      );
    case 'ExploreReadFooter':
      return (
        value || (
          <ExploreReadFooter
            posts={posts}
            hasMore={!open}
            readHidden={false}
            readTrackingEnabled={false}
            unreadOnly
            loading={false}
            onLoadMore={async () => {
              show(true);
              return posts;
            }}
            onMarkLoadedRead={() => set('Letto')}
          />
        )
      );
    case 'galleryPanelActions':
      return (
        value ||
        galleryPanelActions({
          quick: 'none',
          online: true,
          favoritesSync: undefined,
          onAddFiles: notice,
          openFolderRoot: undefined,
          pickFiles: () => set('Aggiungi file')
        })?.(() => show(false))
      );
    case 'Dialog':
      return (
        <Dialog>
          <DialogTrigger asChild>
            <Button>Apri finestra</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Raccolta</DialogTitle>
              <DialogDescription>Salvare le modifiche?</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button>Salva</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );
    case 'Popover':
      return (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Dettagli</Button>
          </PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>Raccolta</PopoverTitle>
              <PopoverDescription>6 elementi selezionati</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      );
    case 'HelpPopover':
      return (
        <div className="demo-row">
          Anteprime <HelpPopover interactive text="Mostra una miniatura per ogni file." />
        </div>
      );
    case 'ConfirmProvider':
      return <Confirmation />;
    case 'Toaster':
      return (
        <>
          <Button onClick={() => toast.success('Modifiche salvate')}>Mostra notifica</Button>
          <Toaster />
        </>
      );
    case 'CodePad':
      return <Keypad />;
    case 'TagPromptDialog':
      return (
        <>
          {trigger('Aggiungi tag')}
          {open && (
            <TagPromptDialog
              withCategory
              title="Nuovo tag"
              confirmLabel="Aggiungi"
              onSubmit={(tags) => {
                set(tags.join(', '));
                show(false);
              }}
              onClose={() => show(false)}
            />
          )}
        </>
      );
    case 'SearchPanel':
      return <Filters />;
    case 'AppLockScreen':
      return (
        <>
          {!locked && (
            <Button onClick={() => useAppLockStore.setState({ locked: true })}>Simula blocco · 1234</Button>
          )}
          <AppLockScreen />
        </>
      );
    case 'AppLockSetting':
      return <AppLockSetting />;
    case 'UpdateDialog':
      return (
        <>
          <Button onClick={() => notes(true)}>Novità</Button>
          <UpdateDialog />
        </>
      );
    case 'UpdateCard':
      return (
        <>
          <UpdateCard place="page" />
          <UpdateCard place="menu" />
          <UpdateDialog />
        </>
      );
    case 'UpdateStatus':
      return <UpdateStatus update={update} install={{ state: 'installing', percent: 64 }} />;
    case 'SourcesDialog':
      return (
        <>
          {trigger('Fonti')}
          <SourcesDialog
            open={open}
            onOpenChange={show}
            highlights={[]}
            favoriteSources={sources}
            providerMeta={null}
            nextAutoScanText=""
            emptyLabel="Nessuna fonte"
            scanBusy={false}
            scanError={null}
            onRunAllProviders={notice}
            saveFile={{
              busy: false,
              shareSupported: false,
              onSave: () => {
                notice();
                show(false);
              }
            }}
          />
        </>
      );
    case 'MoreActionsPanel':
      return (
        <PhoneActions>
          <MoreActionsPanel item="demo" title="Azioni" open={open} setOpen={show}>
            <ClosesPanel close={() => show(false)}>
              <Button>Chiudi</Button>
            </ClosesPanel>
          </MoreActionsPanel>
        </PhoneActions>
      );
    case 'MarqueeText':
      return (
        <div style={{ width: 190 }}>
          <MarqueeText>Le fotografie del viaggio tra le isole del Mediterraneo</MarqueeText>
        </div>
      );
    case 'FoldedBox':
      return <Text />;
    case 'MarkdownText':
      return <MarkdownText text="**Raccolta** · Un viaggio tra *mare* e montagna." />;
    case 'ReleaseNotes':
      return <ReleaseNotes text={update.notes} />;
    case 'TagPills':
      return (
        <>
          <TagPills
            groups={[
              {
                category: 'general',
                tags: post.tags.map((t) => ({
                  ...t,
                  score: null,
                  originals: [t.tag],
                  sources: new Set<string>()
                }))
              }
            ]}
            sourceSummary=""
            onSelectTag={set}
          />
          {value}
        </>
      );
    case 'GallerySourceIcon':
      return (
        <GallerySourceIconList
          icons={[
            { key: 'local', label: 'Locale', iconUrl: null },
            { key: 'studio', label: 'Studio', iconUrl: image }
          ]}
        />
      );
    case 'SiteAccessBadges':
      return <SiteAccessBadges access={site.access} />;
    case 'ListGroup':
      return (
        <ListGroup title="Raccolte" className="" count={list.length} rows={2}>
          {list.map((item) => (
            <ListItem
              key={item}
              className=""
              open={item}
              removeLabel={'Rimuovi ' + item}
              removeDisabled={false}
              onRemove={() => change(list.filter((x) => x !== item))}
            />
          ))}
        </ListGroup>
      );
    case 'OfflineChip':
      return (
        <>
          <OfflineChip />
          <OfflineNotice />
        </>
      );
    case 'LibraryRepairNotice':
      return <LibraryRepairNotice hidden={false} />;
    case 'FeatureUnavailable':
      return <FeatureUnavailable feature="Sync" />;
    case 'SetupTip':
      return <SetupTip name="blacklist" />;
    case 'PopularPeriodNote':
      return (
        value || (
          <PopularPeriodNote
            window="week"
            date="2026-01-01"
            onAllTime={() => set('Tutto il periodo')}
            onNewest={() => set('Più recenti')}
          />
        )
      );
    case 'SourceTextSection':
      return <SourceTextSection sources={sources} failed={false} retrying={false} onRetry={notice} />;
    case 'ExploreComments':
      return <ExploreComments post={post} />;
    case 'RelatedPostsSection':
      return (
        <>
          <RelatedPostsSection
            posts={posts.map((p) => ({ ...p, isCurrent: false, isParent: false }))}
            loading={false}
            expected
            savedOpenInLibrary={false}
            onOpen={(p) => set(p.remoteId)}
          />
          {value}
        </>
      );
    case 'GalleryCard':
      return (
        <div style={{ width: 'min(70vw, 240px)' }}>
          <Card />
        </div>
      );
    case 'RemoteImage':
      return <RemoteImage src={image} alt="Studio" fallback={<span>Immagine non disponibile</span>} />;
    case 'ThumbnailMotion':
      return (
        <div className="media-demo">
          <img className="still" src={image} alt="Studio" />
          <ThumbnailMotion poster={null} src={video} />
        </div>
      );
    case 'VideoPlayer':
      return (
        <div className="media-demo">
          <VideoPlayer src={video} muted loop />
        </div>
      );
    case 'CardVideo':
      return (
        <div className="media-demo">
          <CardVideo src={video} testId="sample" onOpen={notice} />
        </div>
      );
    case 'ExploreVideo':
      return (
        <div className="media-demo">
          <ExploreVideo src={video} siteName="Studio" muted loop />
        </div>
      );
    case 'SelectionBar':
      return (
        <>
          <div className="pick-demo">
            <SelectionLayer selected={selected} />
            {posts.map((p) => (
              <button
                type="button"
                key={p.remoteId}
                data-select-key={p.remoteId}
                aria-pressed={selected.has(p.remoteId)}
                onClick={() => {
                  const s = new Set(selected);
                  if (s.has(p.remoteId)) s.delete(p.remoteId);
                  else s.add(p.remoteId);
                  select(s);
                }}
              >
                {p.remoteId}
              </button>
            ))}
          </div>
          <SelectionBar
            count={selected.size}
            actions={[{ key: 'tag', label: 'Tag', icon: Tag, run: async () => show(true) }]}
            onCancel={() => select(new Set())}
            onSelectAll={() => select(new Set(posts.map((p) => p.remoteId)))}
          />
          {open && (
            <TagPromptDialog
              title="Tag"
              confirmLabel="OK"
              onClose={() => show(false)}
              onSubmit={() => show(false)}
            />
          )}
        </>
      );
    case 'PoolTile':
      return (
        <div style={{ width: 160 }}>
          <PoolTile post={posts[0]} onOpen={notice} />
          {value}
        </div>
      );
    case 'PoolNavigators':
      return <PoolNavigators pools={[pool]} />;
    case 'PageTitle':
      return <PageTitle icon={<Images />}>Raccolta</PageTitle>;
    case 'GalleryQuickActions':
      return (
        <>
          {galleryFloatingAction({
            quick: 'add',
            online: true,
            favoritesSync: undefined,
            onAddFiles: notice,
            pickFiles: () => set('Aggiungi file')
          })}
          {value}
        </>
      );
    default:
      throw Error('Missing example ' + name);
  }
}

const separateParts = new Set([
  'ListTextEditor',
  'LoadingLayer',
  'StarUndo',
  'FullMediaStatus',
  'NeighbourThumb',
  'SourcePicks',
  'ExploreReadFooter',
  'galleryPanelActions'
]);
export function Preview({ name: parent, part }: { name: string; part: string }) {
  const name = separateParts.has(part) ? part : parent;
  const path =
    part === 'AddSiteStep' || part === 'SettingsAddSiteStepRouteView'
      ? 'settings/accounts/add/e621'
      : paths[name];
  useEffect(() => {
    const selector =
      name === 'AppMenu' ? '.app-menu-button' : name === 'ExploreSearchPanel' ? '.search-lens' : null;
    if (!selector) return;
    const reveal = () => {
      const button = document.querySelector<HTMLButtonElement>(selector);
      if (!button) return;
      observer.disconnect();
      button.click();
    };
    const observer = new MutationObserver(reveal);
    observer.observe(document.body, { childList: true, subtree: true });
    reveal();
    return () => observer.disconnect();
  }, [name]);
  const [client] = useState(() => {
    if (name === 'OfflineChip')
      Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } }
    });
    if (!path) {
      router.update({
        context: { queryClient },
        history: createMemoryHistory({ initialEntries: ['/app/gallery'] })
      });
      sample(false, actionsFor(name));
    }
    return queryClient;
  });
  useEffect(() => {
    setLockAction(async (action, code) =>
      action === 'check'
        ? { ok: code === '1234', wait: 0 }
        : { code: true, face: false, biometry: 'none', wait: 0 }
    );
    useAppLockStore.setState({ known: true, code: name === 'AppLockScreen' });
    useUpdateNoticeStore.setState({ closedVersion: null });
    return () => setLockAction();
  }, [name]);
  if (path) return <View path={'/app/' + path} actions={actionsFor(name)} />;
  return (
    <QueryClientProvider client={client}>
      <RouterContextProvider router={router}>
        <main className="sample">
          <div>
            <Example name={name} />
          </div>
        </main>
      </RouterContextProvider>
    </QueryClientProvider>
  );
}
