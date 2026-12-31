import { GalleryCard } from '../src/features/library/GalleryCard';
import { SearchPanel, PanelChoice, PanelSection } from '../src/features/shell/SearchPanel';
import type { FileItem } from '../src/api';
import icon from '../src/app-icon-512.png';
import { EXTRA_SETTINGS_DEFAULTS, BLACKLIST_DEFAULTS } from '../src/api';
import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory } from '@tanstack/react-router';
import { ConfirmProvider, configureViews, Toaster } from '../src';
import { TagSearchInput } from '../src/features/library/TagSearchInput';
import { AppRouter, router } from '../src/router';

export default { title: 'Views', parameters: {layout:'fullscreen'} };

function sample(welcome = false) {
  configureViews({actions:{
    getDeviceProfile: async () => ({
      id:'sample',username:'Sample',libraryRoot:'',createdAt:'',updatedAt:'',lastLoginAt:null,
      capabilities:{library:true,boorus:true},statistics:welcome ? null : false
    }),
    getExtraSettings:async () => EXTRA_SETTINGS_DEFAULTS,
    updateExtraSettings:async patch => ({...EXTRA_SETTINGS_DEFAULTS,...patch}),
    getBlacklist:async () => BLACKLIST_DEFAULTS,
    getSubscriptions:async () => ({tags:[],artists:[],siteHits:{},artistErrors:[],targets:[]}),
    getBooruEngineCatalog:async () => ({engines:[],presets:[]}),
    getRecentSearches:async () => [],
    updateShortcuts:async bindings => ({bindings}),
    exploreTotals:async () => ({totals:{}}),
    getFiles:async () => ({files:[],total:0}),
    getFolders:async () => [], getBooruSites:async () => [],
    getLibraryVersion:async () => 1,
    getLibraryRepair:async () => ({running:false,percent:0}),
    getAppUpdate:async () => ({current:'1',latest:null,newer:false,notes:'',installs:false,url:''}),
    getUpdateInstall:async () => ({state:'idle'}),
    getShortcuts:async () => ({bindings:{}}),
    setStatistics:async value => value,
    reportWindowError:async message => console.warn(message),
    suggestTags:async query => ({suggestions:['sea','seaside','sunset','shore']
      .filter(tag => tag.startsWith(query)).map(tag => ({tag,files:1}))})
  }});
}

function View({path,welcome}:{path:string;welcome?:boolean}) {
  const [client] = useState(() => {
    sample(welcome);
    const queryClient = new QueryClient({defaultOptions:{queries:{retry:false,staleTime:Infinity}}});
    router.update({context:{queryClient},history:createMemoryHistory({initialEntries:[path]})});
    return queryClient;
  });
  return <QueryClientProvider client={client}><ConfirmProvider>
    <AppRouter queryClient={client}/><Toaster />
  </ConfirmProvider></QueryClientProvider>;
}
export const Welcome = () => <View path="/app/gallery" welcome />;
export const Library = () => <View path="/app/gallery" />;
export const Explore = () => <View path="/app/explore" />;
export const Settings = () => <View path="/app/settings/" />;
export const Appearance = () => <View path="/app/settings/appearance" />;
export const Shortcuts = () => <View path="/app/settings/shortcuts" />;
export const Accounts = () => <View path="/app/settings/accounts" />;
export const AddSite = () => <View path="/app/settings/accounts/add" />;
export const Search = () => {
  const [value,set] = useState('');
  sample();
  return <TagSearchInput value={value} onChange={set} placeholder="Search tags" recent={['sky','sea']} />;
};

const file = (overrides: Partial<FileItem> = {}): FileItem => ({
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


export const Card = () => {
  const [selected, select] = useState(false);
  const [stars, setStars] = useState(0);
  const item = file({stars});
  return <div style={{width:'min(100%, 20rem)'}}>
    <GalleryCard stack={{anchor:item,members:[item]}} selected={selected}
      sourceSites={[]} starsEnabled onFileOpen={() => select(!selected)}
      onGiveStar={async () => setStars(stars + 1)} />
  </div>;
};

export const Filters = () => {
  const [value,set] = useState('new');
  return <SearchPanel title="Filters" filters={[]}>
    <PanelSection label="Order">
      <PanelChoice label="Order" value={value} onChange={set}
        options={[{value:'new',label:'Newest'},{value:'old',label:'Oldest'}]} />
    </PanelSection>
  </SearchPanel>;
};
