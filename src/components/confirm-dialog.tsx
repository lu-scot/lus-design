import { activeSheet } from '../lib/dialog';
import { Copy } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';

import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from './ui/dialog';
import {
  actionForKey,
  isBindableEvent,
  withShortcutHint
} from '../features/shortcuts/shortcuts';
import { DEFAULT_SHORTCUTS, type ShortcutBindings } from '../features/shortcuts/shortcuts';

type ButtonVariant = React.ComponentProps<typeof Button>['variant'];

export interface ChoiceAction<T extends string> {
  value: T;
  label: string;
  variant?: ButtonVariant;
  /** In a menu, sits apart from the actions above it, as a full button of its own. */
  separated?: boolean;
}

interface ChoiceOptions<T extends string> {
  title?: string;
  actions: ChoiceAction<T>[];
  cancelLabel?: string;
  /** Shown under the message, set apart: the values the action acts on. */
  details?: string;
  /** A small button beside the title copies it, as the tag actions do with their tag. */
  copyTitle?: boolean;
}

/**
 * Resolves to the chosen action, or null when the dialog is dismissed. An
 * empty `message` is a dialog whose title says everything — the tag actions
 * are titled with the tag itself.
 */
type ChooseFn = <T extends string>(
  message: string,
  options: ChoiceOptions<T>
) => Promise<T | null>;

interface PendingChoice {
  sheet?: HTMLDialogElement;
  title: string;
  message: string;
  details?: string;
  copyTitle: boolean;
  actions: ChoiceAction<string>[];
  cancelLabel: string;
  resolve: (answer: string | null) => void;
}

const copyText = async (text: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`Copied ${text}`);
  } catch {
    toast.error(`Could not copy ${text}`);
  }
};

const ChoiceContext = React.createContext<ChooseFn | null>(null);
const DialogOpenContext = React.createContext(false);

/**
 * Replaces `window.confirm`. The native dialog blocks the main thread and
 * only offers two answers; the tag actions need three, and everything here
 * has to look like the rest of the app.
 */
export function ConfirmProvider({
  children, shortcuts = DEFAULT_SHORTCUTS, role = 'dialog'
}: {
  shortcuts?: ShortcutBindings | null;
  role?: 'dialog' | 'alertdialog';
  children: React.ReactNode;
}): React.ReactElement {
  const [pending, setPending] = React.useState<PendingChoice | null>(null);
  // Radix keeps the content mounted until the exit animation finishes.
  const [closing, setClosing] = React.useState<PendingChoice | null>(null);
  const visible = pending ?? closing;
  const queue = React.useRef<PendingChoice[]>([]);
  // Programmatic dialogs have no Radix trigger to receive focus after dismissal.
  const opener = React.useRef<Element | null>(null);
  React.useEffect(() => {
    const requests = queue.current;
    const cancelAll = () => {
      setPending(null);
      for (const request of requests.splice(0)) request.resolve(null);
    };
    const onNavigate = () => {
      if (!requests.length) return;
      setClosing(requests[0]);
      cancelAll();
    };
    window.addEventListener('popstate', onNavigate);
    return () => {
      window.removeEventListener('popstate', onNavigate);
      cancelAll();
    };
  }, []);
  // Three actions or more read as a menu: one per row, top to bottom, with
  // Cancel last and quiet. Fewer are a question, answered side by side.
  const isMenu = visible !== null && visible.actions.length >= 3;

  const choose = React.useCallback<ChooseFn>(
    (message, options) =>
      new Promise((resolve) => {
        const request: PendingChoice = {
          sheet: activeSheet(),
          message,
          details: options.details,
          title: options.title ?? 'Are you sure?',
          copyTitle: options.copyTitle ?? false,
          actions: options.actions as ChoiceAction<string>[],
          cancelLabel: options.cancelLabel ?? 'Cancel',
          resolve: resolve as (answer: string | null) => void
        };
        if (queue.current.push(request) === 1) setPending(request);
      }),
    []
  );

  const settle = (answer: string | null): void => {
    if (queue.current[0] !== pending) return;
    queue.current.shift();
    pending.resolve(answer);
    setClosing(queue.current.length ? null : pending);
    setPending(queue.current[0] ?? null);
  };

  // Radix answers Escape on its own, but confirm and dismiss have to work
  // wherever the focus happens to be — Enter would otherwise only fire the
  // button the focus ring is on, which is Cancel as often as not. Capture
  // phase so the binding wins over whatever has focus.
  React.useEffect(() => {
    if (!pending) return;
    const handler = (event: KeyboardEvent) => {
      if (!isBindableEvent(event)) return;
      const action = shortcuts && actionForKey(shortcuts, 'dialog', event.key);
      if (event.repeat && (action || ['Enter', 'Escape', ' '].includes(event.key))) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (!action) return;
      event.preventDefault();
      event.stopPropagation();
      if (action === 'dialogConfirm') {
        // The first action is the affirmative one; Cancel is separate.
        const primary = pending.actions[0];
        if (primary) settle(primary.value);
      } else {
        settle(null);
      }
    };
    // Handle a platform Back request before it navigates away from the caller.
    const { CloseWatcher } = window as Window & {
      CloseWatcher?: new () => EventTarget & { destroy(): void };
    };
    const watcher = typeof CloseWatcher === 'function' ? new CloseWatcher() : null;
    watcher?.addEventListener('close', () => settle(null));
    window.addEventListener('keydown', handler, true);
    return () => {
      watcher?.destroy();
      window.removeEventListener('keydown', handler, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending, shortcuts]);

  return (
    <ChoiceContext.Provider value={choose}>
      <DialogOpenContext.Provider value={pending !== null}>
        {children}
      </DialogOpenContext.Provider>
      <Dialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) settle(null);
        }}
      >
        <DialogContent
          container={visible?.sheet}
          role={role}
          onOpenAutoFocus={() => { opener.current = document.activeElement; }}
          onCloseAutoFocus={() => {
            setClosing(null);
            const target = opener.current;
            opener.current = null;
            if (target instanceof HTMLElement && document.activeElement === document.body) target.focus({ preventScroll: true });
          }}
          showCloseButton={false}
          className={`max-h-[calc(100dvh-2rem)] overflow-y-auto [overflow-wrap:anywhere]${isMenu ? ' sm:max-w-xs' : ' grid-rows-[minmax(0,1fr)_auto]'}`}
        >
          <DialogHeader className="min-h-0 overflow-y-auto">
            <DialogTitle className={visible?.copyTitle ? 'confirm-title-copy' : undefined}>
              {visible?.title}
              {visible?.copyTitle ? (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Copy ${visible.title}`}
                  title="Copy"
                  onClick={() => void copyText(visible.title)}
                >
                  <Copy aria-hidden="true" />
                </Button>
              ) : null}
            </DialogTitle>
            {visible?.message ? (
              <DialogDescription>{visible.message}</DialogDescription>
            ) : null}
            {visible?.details ? (
              <div className="rounded-md bg-secondary px-3 py-2 text-sm font-semibold text-foreground">
                {visible.details}
              </div>
            ) : null}
          </DialogHeader>
          <div
            className={
              isMenu
                ? 'confirm-menu flex min-w-0 flex-col'
                : 'flex flex-col gap-2 sm:flex-row-reverse sm:flex-wrap sm:justify-start'
            }
          >
            {visible?.actions.map((action, index) => (
              <Button
                key={action.value}
                variant={action.variant ?? 'default'}
                className={
                  isMenu
                    ? action.separated
                      ? 'confirm-menu-separated'
                      : `confirm-menu-item${action.variant === 'destructive' ? ' is-destructive' : ''}`
                    : undefined
                }
                onClick={() => settle(action.value)}
                title={
                  index === 0
                    ? withShortcutHint(action.label, shortcuts?.dialogConfirm)
                    : action.label
                }
              >
                {action.label}
              </Button>
            ))}
            <Button
              variant={isMenu ? 'ghost' : 'outline'}
              size={isMenu ? 'sm' : 'default'}
              // The ghost hover puts dark ink on a half-strength fill, which
              // is hard to read here; a faint fill under light ink is not.
              className={
                isMenu
                  ? 'hover:bg-destructive/20 hover:text-destructive dark:hover:bg-destructive/20'
                  : undefined
              }
              onClick={() => settle(null)}
              title={withShortcutHint(
                visible?.cancelLabel ?? 'Cancel',
                shortcuts?.dialogCancel
              )}
            >
              {visible?.cancelLabel}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </ChoiceContext.Provider>
  );
}

/**
 * Whether a dialog is up. Global key handlers read it so a shortcut cannot
 * fire behind the dialog that is holding the user's attention.
 */
export function useDialogOpen(): boolean {
  return React.useContext(DialogOpenContext);
}

export function useChoose(): ChooseFn {
  const choose = React.useContext(ChoiceContext);
  if (!choose) {
    throw new Error('useChoose must be used inside <ConfirmProvider>');
  }
  return choose;
}

interface ConfirmOptions {
  title?: string;
  confirmLabel?: string;
  destructive?: boolean;
  details?: string;
}

/** The yes/no case, which is most of them. */
export function useConfirm(): (
  message: string,
  options?: ConfirmOptions
) => Promise<boolean> {
  const choose = useChoose();
  return React.useCallback(
    async (message, options) => {
      const answer = await choose(message, {
        title: options?.title,
        details: options?.details,
        actions: [
          {
            value: 'confirm' as const,
            label: options?.confirmLabel ?? 'Confirm',
            variant: options?.destructive ? 'destructive' : 'default'
          }
        ]
      });
      return answer === 'confirm';
    },
    [choose]
  );
}
