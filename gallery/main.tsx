import { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight,
  ArrowLeft,
  Search,
  SlidersHorizontal,
  PanelsTopLeft,
  Layers,
  Images,
  Compass,
  Monitor,
  Sun,
  Moon,
  RotateCcw,
  Copy,
  Check,
  Smartphone,
  X,
  Palette
} from 'lucide-react';
import {
  Button,
  Input,
  Switch,
  Popover,
  PopoverTrigger,
  PopoverContent,
  useAppearanceStore,
  applyAppearance,
  ACCENT_IDS,
  accentLabel,
  accentSwatch
} from '../src';
import '../dist/styles.css';
import './style.css';
import { categories, formNames, svelteNames, playgroundEntry, filterEntries, type Entry, type Group } from './catalog';
import { Control, initial, variants } from './controls';
import { Frameworks, frameworkPath } from './Frameworks';
import examples from 'virtual:examples';

const icons = [SlidersHorizontal, Layers, PanelsTopLeft, Images, Compass, Monitor];
const params = new URLSearchParams(location.search);
const root = createRoot(document.getElementById('root')!);
const requested = params.get('example');
if (requested)
  document.addEventListener(
    'click',
    (event) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (link && (link.origin !== location.origin || link.target === '_blank')) event.preventDefault();
    },
    true
  );
const accent = ACCENT_IDS.find((a) => a === params.get('accent')) ?? 'tint-2';
useAppearanceStore.setState({ mode: params.get('mode') === 'light' ? 'light' : 'dark', accent });
applyAppearance();
useAppearanceStore.subscribe(applyAppearance);

function Theme() {
  const { mode, accent } = useAppearanceStore();
  const dark = mode === 'dark';
  return (
    <div className="demo-row">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Colore accento">
            <Palette style={{ color: 'hsl(var(--primary))' }} />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end">
          <strong>Colore accento</strong>
          <div className="swatches">
            {ACCENT_IDS.map((a) => (
              <Button
                size="icon"
                aria-label={accentLabel(a)}
                aria-pressed={a === accent}
                style={{ background: accentSwatch(a), color: '#161616' }}
                key={a}
                onClick={() => useAppearanceStore.setState({ accent: a })}
              >
                {a === accent && <Check />}
              </Button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
      <label className="demo-row">
        {dark ? <Moon size={16} /> : <Sun size={16} />}
        <Switch
          aria-label="Tema scuro"
          checked={dark}
          onChange={() => useAppearanceStore.setState({ mode: dark ? 'light' : 'dark' })}
        />
      </label>
    </div>
  );
}

function Frame({ entry, large = false, part = '' }: { entry: Entry; large?: boolean; part?: string }) {
  const { mode, accent } = useAppearanceStore();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, set] = useState(large);
  useEffect(() => {
    if (large || !ref.current) return;
    const observer = new IntersectionObserver(([record]) => set(record.isIntersecting), {
      rootMargin: '200px'
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [large]);
  return (
    <div className={'frame ' + (large ? 'full' : '')} ref={ref}>
      {visible && (
        <iframe
          title={entry.title}
          src={'?' + new URLSearchParams({ example: entry.title, mode, accent, part })}
        />
      )}
    </div>
  );
}

function Tile({ entry, open }: { entry: Entry; open: () => void }) {
  return (
    <article
      className="tile"
      onClick={(e) => {
        if (e.target === e.currentTarget) open();
      }}
    >
      <button type="button" className="tile-title" onClick={open}>
        <span>{entry.title}</span>
        <ArrowUpRight size={18} />
      </button>
      {entry.group === 'Controlli' ? (
        <div
          className="stage"
          onClick={(e) => {
            if (e.target === e.currentTarget) open();
          }}
        >
          <Control name={entry.title} />
        </div>
      ) : (
        <Frame entry={entry} />
      )}
    </article>
  );
}

function Playground({ entry, close, query }: { entry: Entry; close: () => void; query: string }) {
  const [options, set] = useState({
    ...initial,
    label: entry.title === 'Input' ? 'Cerca tag' : initial.label
  });
  const [mobile, resize] = useState(false);
  const [version, reset] = useState(0);
  const key = query.trim().toLowerCase();
  const [part, select] = useState(
    entry.parts.find((p) => p.name.toLowerCase() === key) ??
      (key ? entry.parts.find((p) => p.name.toLowerCase().includes(key)) : undefined) ??
      entry.parts.find((p) => p.name === entry.title) ??
      entry.parts[0]
  );
  const [copied, notify] = useState('');
  useEffect(() => notify(''), [options, part]);
  const title = entry.title;
  const path = 'lus-design/' + part.path;
  const tag = part.name;
  const usage: Record<string, string> = {
    Button:
      '<Button variant="' +
      options.variant +
      '"' +
      (options.disabled ? ' disabled' : '') +
      '>{' +
      JSON.stringify(options.label) +
      '}</Button>',
    Switch: '<Switch aria-label="Anteprime" defaultChecked' + (options.disabled ? ' disabled' : '') + ' />',
    Input:
      '<Input aria-label="Cerca tag" placeholder={' +
      JSON.stringify(options.label) +
      '}' +
      (options.disabled ? ' disabled' : '') +
      ' />',
    WavyProgress: '<WavyProgress label="Avanzamento" read={' + options.progress + '} total={100} />',
    UnlockForm: '<UnlockForm submitLabel="Unlock" askAtOnce onUnlocked={() => setLocked(false)} />',
    UpdateStatus: '<UpdateStatus update={update} install={install} />',
    App: '<App />'
  };
  const code =
    'import ' +
    (tag === 'App' ? 'App' : '{ ' + tag + ' }') +
    " from '" +
    path +
    "';" +
    (usage[tag] || examples[tag] ? '\n\n' + (usage[tag] || examples[tag]) : '');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      notify('Copiato');
    } catch {
      notify('Seleziona il codice e copialo manualmente');
    }
  };
  const control = entry.group === 'Controlli';
  return (
    <>
      <button className="return" type="button" onClick={close}>
        <ArrowLeft size={17} /> {entry.group}
      </button>
      <div className="heading">
        <h1>{title}</h1>
        <div className="demo-row">
          <Button
            size="icon"
            variant="outline"
            aria-pressed={mobile}
            aria-label="Larghezza telefono"
            onClick={() => resize(!mobile)}
          >
            <Smartphone />
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label="Ripristina esempio"
            onClick={() => {
              reset(version + 1);
              set({ ...initial, label: entry.title === 'Input' ? 'Cerca tag' : initial.label });
            }}
          >
            <RotateCcw />
          </Button>
        </div>
      </div>
      <div key={version} className={'play ' + (mobile ? 'narrow' : '')}>
        {control ? (
          <div className="stage">
            <Control name={title} options={options} />
          </div>
        ) : (
          <Frame entry={entry} large part={part.name} />
        )}
      </div>
      <div className="properties">
        {title === 'Button' && (
          <div className="demo-row wrap">
            {variants.map((variant) => (
              <Button
                size="sm"
                key={variant}
                variant={options.variant === variant ? 'default' : 'outline'}
                onClick={() => set({ ...options, variant })}
              >
                {variant}
              </Button>
            ))}
          </div>
        )}
        {['Button', 'Input'].includes(title) && (
          <label>
            Testo
            <Input value={options.label} onChange={(e) => set({ ...options, label: e.target.value })} />
          </label>
        )}
        {['Button', 'Switch', 'Input', 'Select'].includes(title) && (
          <label className="demo-row">
            <Switch
              checked={options.disabled}
              onChange={() => set({ ...options, disabled: !options.disabled })}
            />
            Disabilitato
          </label>
        )}
        {title === 'WavyProgress' && (
          <label className="demo-row">
            Avanzamento{' '}
            <Input
              type="range"
              min="0"
              max="100"
              value={options.progress}
              onChange={(e) => set({ ...options, progress: e.target.valueAsNumber })}
            />
          </label>
        )}
      </div>
      {entry.parts.length > 1 && <p className="parts-label">Parti dell’esempio</p>}
      {entry.parts.length > 1 && (
        <div className="demo-row wrap">
          {entry.parts.map((p) => (
            <Button
              size="sm"
              key={p.name}
              aria-pressed={p === part}
              variant={p === part ? 'default' : 'ghost'}
              onClick={() => {
                select(p);
                notify('');
              }}
            >
              {p.name}
            </Button>
          ))}
        </div>
      )}
      <div className="code">
        <div className="heading">
          <b>{usage[tag] || examples[tag] ? 'Esempio JSX' : 'Import'}</b>
          <Button variant="outline" size="sm" onClick={copy}>
            <Copy />
            Copia
          </Button>
        </div>
        <output>{copied}</output>
        <pre>{code}</pre>
      </div>
    </>
  );
}

function Gallery() {
  const [group, change] = useState<Group>('Controlli');
  const [search, find] = useState('');
  const term = search.trim().toLowerCase();
  const matches = term ? [...new Set([...formNames, ...svelteNames])].filter(name => name.toLowerCase().includes(term)) : [];
  const [selected, show] = useState(() => location.hash.slice(1));
  const selectedEntry = playgroundEntry(selected, search);
  const items = filterEntries(group, search);
  const total = items.length + matches.length;
  useEffect(() => {
    if (!selectedEntry) return;
    const back = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('[data-state="open"]')) location.hash = '';
    };
    window.addEventListener('keydown', back);
    return () => window.removeEventListener('keydown', back);
  }, [selectedEntry]);
  useEffect(() => {
    const sync = () => {
      show(location.hash.slice(1));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const navigate = (name = '') => {
    if (location.hash.slice(1) !== name) location.hash = name;
    window.scrollTo(0, 0);
  };
  const choose = (g: Group) => {
    change(g);
    find('');
    navigate();
  };
  const current = selectedEntry?.group ?? group;
  const comparing = selected === 'Frameworks' || selected.startsWith('Frameworks/');
  return (
    <div className="catalog">
      <div className="theme">
        <Theme />
      </div>
      <aside>
        <div className="brand">
          <div className="signature">
            <span className="mark">
              <i />
              <i />
              <i />
              <i />
            </span>
            Lu’s Design
          </div>
        </div>
        <div className="find">
          <Search size={17} />
          <Input
            aria-label="Cerca componente"
            placeholder="Cerca componente"
            value={search}
            onChange={(e) => {
              find(e.target.value);
              navigate();
            }}
          />
          {search && (
            <button type="button" aria-label="Cancella ricerca" onClick={() => find('')}>
              <X size={15} />
            </button>
          )}
        </div>
        <nav>
          {categories.map((g, i) => {
            const Icon = icons[i];
            return (
              <Button
                key={g}
                variant={current === g && (!search || selectedEntry) ? 'default' : 'ghost'}
                onClick={() => choose(g)}
              >
                <Icon />
                {g}
              </Button>
            );
          })}
        </nav>
      </aside>
      <main>
        <div className="mast">
          <span>{selectedEntry ? 'Playground' : 'Componenti'}</span>
        </div>
        {comparing ? (
          <Frameworks path={selected} navigate={navigate} />
        ) : selectedEntry ? (
          <Playground
            key={selectedEntry.title + ':' + selectedEntry.parts.length}
            entry={selectedEntry}
            query={search}
            close={() => {
              change(current);
              navigate();
            }}
          />
        ) : (
          <>
            <div className="heading">
              <h1>{search.trim() ? 'Risultati' : group}</h1>
              <span>
                {total} {total === 1 ? 'esempio' : 'esempi'}
              </span>
            </div>
            <div className="demo-row wrap framework-link">
              {matches.map(name => (
                <Button key={name} onClick={() => navigate(frameworkPath(name))}>{name}</Button>
              ))}
              <Button variant="outline" onClick={() => navigate(frameworkPath('Button'))}>
                <Layers /> React / Svelte
              </Button>
            </div>
            <div className="tiles">
              {items.map((entry) => (
                <Tile key={entry.title} entry={entry} open={() => navigate(entry.title)} />
              ))}
            </div>
            {!total && (
              <p>
                Nessun componente trovato.{' '}
                <Button variant="link" onClick={() => find('')}>
                  Mostra tutti
                </Button>
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
if (requested)
  void import('./preview')
    .then(({ Preview }) => root.render(<Preview name={requested} part={params.get('part') ?? ''} />))
    .catch((error) => {
      console.error(error);
      root.render(<p>Anteprima non disponibile. Ricarica la pagina.</p>);
    });
else root.render(<Gallery />);
