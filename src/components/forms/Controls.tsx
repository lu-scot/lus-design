import { useId, useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import { Switch } from '../ui/switch';
import { cn } from '../../lib/utils';
import './controls.css';

const actions = {
  tonal: 'btn btn-outline-light',
  primary: 'btn btn-primary',
  danger: 'btn ls-danger',
  icon: 'ls-icon',
  plain: 'ls-plain',
  floating: 'search-lens ls-floating',
  media: 'ls-media-btn'
};
type ActionStyle = { variant?: keyof typeof actions };

export function Action({ variant = 'tonal', className, type = 'button', ...props }: ComponentProps<'button'> & ActionStyle) {
  return <button type={type} className={cn(actions[variant], className)} {...props} />;
}

export function ActionLink({ variant = 'tonal', className, ...props }: ComponentProps<'a'> & ActionStyle) {
  return <a className={cn(actions[variant], className)} {...props} />;
}

export function Field({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn('form-control ls-field', className)} {...props} />;
}

export function TextArea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn('form-control ls-lines', className)} {...props} />;
}

export function SegmentedRadio<T extends string | number>({ name, options, value, label, onChange }: {
  name: string;
  options: readonly T[];
  value: T;
  label: (option: T) => ReactNode;
  onChange: (option: T) => void;
}) {
  return (
    <div className="btn-group ls-segments">
      {options.map(option => (
        <label key={option} className={option === value ? 'btn btn-primary' : 'btn btn-outline-light'}>
          <input type="radio" name={name} value={option} className="sr-only" checked={option === value} onChange={() => onChange(option)} />
          {label(option)}
        </label>
      ))}
    </div>
  );
}

export function ProgressBar({ label, value }: { label: string; value: number }) {
  const percent = Math.min(100, Math.max(0, value));
  return (
    <div className="ls-bar" role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: percent + '%' }} />
    </div>
  );
}

export function SurfaceList({ inset, className, ...props }: ComponentProps<'ul'> & { inset?: boolean }) {
  return <ul className={cn('list-group-segmented ls-list', inset && 'ls-inset', className)} {...props} />;
}

export function SettingsGroup({ title, children }: { title: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section className="appearance-group" aria-labelledby={id}>
      <h2 id={id} className="appearance-group-title">{title}</h2>
      {children}
    </section>
  );
}

export function SwitchList<T extends string | number>({ options, all, chosen, onChange }: {
  options: readonly { id: T; icon: ReactNode; title: string; detail: string }[];
  all: string;
  chosen: ReadonlySet<T>;
  onChange: (chosen: Set<T>) => void;
}) {
  const full = options.every(option => chosen.has(option.id));
  const toggle = (id: T) => {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    onChange(next);
  };
  return (
    <SurfaceList inset className="ls-switch-list">
      {options.length > 1 && (
        <li className="list-group-item">
          <label>
            <strong>{all}</strong>
            <Switch checked={full} onChange={() => onChange(new Set(full ? [] : options.map(option => option.id)))} />
          </label>
        </li>
      )}
      {options.map(({ id, icon, title, detail }) => (
        <li key={id} className="list-group-item">
          <label>
            <span className="ls-option-icon" aria-hidden>{icon}</span>
            <span>
              <strong>{title}</strong>
              {detail && <small>{detail}</small>}
            </span>
            <Switch checked={chosen.has(id)} onChange={() => toggle(id)} />
          </label>
        </li>
      ))}
    </SurfaceList>
  );
}

export function Sheet({ children, closing, onDismiss, onClosed, 'aria-labelledby': labelledBy, ...props }: {
  children: ReactNode;
  closing?: boolean;
  onDismiss: () => void;
  onClosed?: () => void;
  'aria-labelledby': string;
} & Pick<ComponentProps<'dialog'>, 'onDragOver' | 'onDrop' | 'style'>) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  const pressedOutside = useRef(false);
  return (
    <dialog ref={dialog} {...props} className="ls-sheet-backdrop" aria-labelledby={labelledBy}
      onCancel={event => { event.preventDefault(); onDismiss(); }} data-closing={closing || undefined}
      onPointerDown={event => { pressedOutside.current = event.target === event.currentTarget; }}
      onClick={event => { if (pressedOutside.current && event.target === event.currentTarget) onDismiss(); }}>
      <div className="ls-sheet" onAnimationEnd={event => {
        if (event.target === event.currentTarget && event.animationName === 'ls-sheet-out') onClosed?.();
      }}>
        {children}
      </div>
    </dialog>
  );
}

export function MediaDialog({ className, ...props }: ComponentProps<'dialog'>) {
  return <dialog className={cn('ls-media', className)} {...props} />;
}
