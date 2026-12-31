import { useState } from 'react';
import { toast } from 'sonner';
import {
  Button, Input, Switch, Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
  Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription,
  HelpPopover, FoldedBox, MarqueeText, WavyProgress, ConfirmProvider, useConfirm,
  EyeToggleIcon, AubergineIcon, Toaster, ThumbnailMotion
} from '../src';
import { CodePad, CodeSheet } from '../src/features/app-lock/CodeSheet';
import { AppearanceColours } from '../src/features/settings/AppearanceSettings';
import { GallerySourceIcon } from '../src/features/library/GallerySourceIcon';

export default { title: 'Controls' };

export const Buttons = () => <div className="flex flex-wrap gap-2">
  {(['default','secondary','destructive','outline','ghost','link'] as const).map(variant =>
    <Button key={variant} variant={variant}>{variant}</Button>)}
  <Button disabled>Unavailable</Button>
</div>;

export const Fields = () => <div className="grid gap-4">
  <Input aria-label="Search" placeholder="Search" />
  <label><Switch defaultChecked /> Show previews</label>
  <Select defaultValue="new"><SelectTrigger aria-label="Order"><SelectValue /></SelectTrigger>
    <SelectContent><SelectItem value="new">Newest first</SelectItem><SelectItem value="old">Oldest first</SelectItem></SelectContent>
  </Select>
</div>;

export const Overlays = () => <>
  <Dialog><DialogTrigger asChild><Button>Open dialog</Button></DialogTrigger>
    <DialogContent><DialogTitle>Library</DialogTitle><DialogDescription>No files selected.</DialogDescription></DialogContent>
  </Dialog>
  <HelpPopover interactive text="Select a file to see its details." />
</>;

function Ask() {
  const confirm = useConfirm();
  return <Button onClick={async () => {
    const ok = await confirm('Remove this filter?');
    toast(ok ? 'Filter removed' : 'Filter kept');
  }}>Clear filter</Button>;
}
export const Confirmation = () => <ConfirmProvider><Ask /><Toaster /></ConfirmProvider>;

export const Progress = () => <>
  <WavyProgress label="Importing" read={3} total={5} />
  <WavyProgress label="Loading" />
</>;
export const Text = () => <div style={{maxWidth:'18rem'}}>
  <MarqueeText>Summer photographs from a weekend by the sea</MarqueeText>
  <FoldedBox>{Array.from({length:20},(_,i) => <p key={i}>Photograph {i+1}</p>)}</FoldedBox>
</div>;
export const Icons = () => <div className="flex gap-2">
  <Button aria-label="Hide"><EyeToggleIcon slashed /></Button>
  <Button aria-label="Games"><AubergineIcon /></Button>
  <GallerySourceIcon icon={{key:'local',label:'Local',iconUrl:null}} />
</div>;
export const Keypad = () => {
  const [value,set] = useState('');
  const [open,show] = useState(false);
  return open ? <CodeSheet title="Enter sample code" onCancel={() => show(false)}>
    <CodePad value={value} onChange={set} onSubmit={() => {set('');show(false);}} submitLabel="Done" />
  </CodeSheet> : <Button onClick={() => show(true)}>Open keypad</Button>;
};
export const Colours = () => <AppearanceColours />;
export const Motion = {
  args: {src:''},
  render: ({src}:{src:string}) => src ? <ThumbnailMotion poster={null} src={src} /> :
    <Input aria-label="Preview URL" placeholder="Set src in Controls to preview a video" disabled />
};
