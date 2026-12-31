import { useState } from 'react';
import { Check, Star } from 'lucide-react';
import {
  Button,
  Switch,
  Input,
  WavyProgress,
  Select,
  SelectTrigger,
  SelectValue,
  SelectItem,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectSeparator,
  EyeToggleIcon,
  AubergineIcon
} from '../src';
import { PanelChoice, PanelMultiChoice, PanelToggle } from '../src/features/shell/SearchPanel';
import { TagCategorySelect } from '../src/features/file-detail/TagCategorySelect';
import { TagSearchInput } from '../src/features/library/TagSearchInput';
import { configureViews } from '../src';
import { suggestTags } from '../stories/suggestions';
configureViews({ actions: { suggestTags } });

export const variants = [
  'default',
  'outline',
  'secondary',
  'ghost',
  'link',
  'warning',
  'destructive'
] as const;
export type Settings = {
  variant: (typeof variants)[number];
  disabled: boolean;
  label: string;
  progress: number;
};
export const initial: Settings = { variant: 'default', disabled: false, label: 'Salva', progress: 64 };
export function Control({
  name,
  options = { ...initial, label: name === 'Input' ? 'Cerca tag' : initial.label }
}: {
  name: string;
  options?: Settings;
}) {
  const [search, find] = useState('');
  const [active, toggle] = useState(true);
  const [second, setSecond] = useState(false);
  const [value, setValue] = useState('general');
  const { disabled, variant, label, progress } = options;
  switch (name) {
    case 'Button':
      return (
        <div className="demo-row">
          <Button disabled={disabled} variant={variant} onClick={() => setSecond(!second)}>
            {second ? (
              <>
                <Check />
                Salvato
              </>
            ) : (
              label
            )}
          </Button>
          <Button disabled={disabled} variant="outline" onClick={() => setSecond(false)}>
            Annulla
          </Button>
        </div>
      );
    case 'Switch':
      return (
        <label className="demo-row">
          <Switch checked={active} disabled={disabled} onChange={() => toggle(!active)} />
          Anteprime
        </label>
      );
    case 'Input':
      return <Input disabled={disabled} placeholder={label} aria-label="Cerca tag" />;
    case 'WavyProgress':
      return (
        <div className="progress-demo">
          <WavyProgress read={progress} total={100} label="Avanzamento" />
          <span>{progress}%</span>
        </div>
      );
    case 'Select':
      return (
        <Select defaultValue="date" disabled={disabled}>
          <SelectTrigger aria-label="Ordina">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Ordina per</SelectLabel>
              <SelectItem value="date">Più recenti</SelectItem>
              <SelectItem value="old">Meno recenti</SelectItem>
              <SelectSeparator />
              <SelectItem value="star">Preferiti</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      );
    case 'TagSearchInput':
      return (
        <TagSearchInput value={search} onChange={find} placeholder="Cerca tag" recent={['sky', 'sea']} />
      );
    case 'TagCategorySelect':
      return <TagCategorySelect value={value} onChange={setValue} />;
    case 'PanelChoice':
      return (
        <PanelChoice
          label="Formato"
          options={[
            { label: 'Foto', value: 'general' },
            { label: 'Video', value: 'video' }
          ]}
          value={value}
          onChange={setValue}
        />
      );
    case 'PanelMultiChoice':
      return (
        <PanelMultiChoice
          label="Colori"
          options={[
            { label: 'Caldi', pressed: active, onToggle: () => toggle(!active) },
            { label: 'Freddi', pressed: second, onToggle: () => setSecond(!second) }
          ]}
        />
      );
    case 'PanelToggle':
      return (
        <PanelToggle pressed={active} icon={<Star size={16} />} onToggle={() => toggle(!active)}>
          Preferiti
        </PanelToggle>
      );
    case 'EyeToggleIcon':
      return (
        <Button size="icon" aria-label="Visibilità" onClick={() => toggle(!active)}>
          <EyeToggleIcon slashed={active} />
        </Button>
      );
    case 'AubergineIcon':
      return <AubergineIcon className="size-10" />;
  }
}
