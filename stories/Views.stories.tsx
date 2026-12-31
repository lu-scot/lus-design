import { GalleryCard } from '../src/features/library/GalleryCard';
import { SearchPanel, PanelChoice, PanelSection } from '../src/features/shell/SearchPanel';
import { useState } from 'react';
import { View, sample, file } from './sample';
import { TagSearchInput } from '../src/features/library/TagSearchInput';
export default { title: 'Views', parameters: { layout: 'fullscreen' } };

export const Welcome = () => <View path="/app/gallery" welcome />;
export const Library = () => <View path="/app/gallery" />;
export const Explore = () => <View path="/app/explore" />;
export const Settings = () => <View path="/app/settings/" />;
export const Appearance = () => <View path="/app/settings/appearance" />;
export const Shortcuts = () => <View path="/app/settings/shortcuts" />;
export const Accounts = () => <View path="/app/settings/accounts" />;
export const AddSite = () => <View path="/app/settings/accounts/add" />;
export const Search = () => {
  const [value, set] = useState('');
  sample();
  return <TagSearchInput value={value} onChange={set} placeholder="Search tags" recent={['sky', 'sea']} />;
};

export const Card = () => {
  const [selected, select] = useState(false);
  const [stars, setStars] = useState(0);
  const item = file({ stars });
  return (
    <div style={{ width: 'min(100%, 20rem)' }}>
      <GalleryCard
        stack={{ anchor: item, members: [item] }}
        selected={selected}
        sourceSites={[]}
        starsEnabled
        onFileOpen={() => select(!selected)}
        onGiveStar={async () => setStars(stars + 1)}
      />
    </div>
  );
};

export const Filters = () => {
  const [value, set] = useState('new');
  return (
    <SearchPanel title="Filters" filters={[]}>
      <PanelSection label="Order">
        <PanelChoice
          label="Order"
          value={value}
          onChange={set}
          options={[
            { value: 'new', label: 'Newest' },
            { value: 'old', label: 'Oldest' }
          ]}
        />
      </PanelSection>
    </SearchPanel>
  );
};
