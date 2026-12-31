import { useEffect, type RefObject } from 'react';

import { togglePlayback } from './videoLoop';

import { useDialogOpen } from '../../components/confirm-dialog';
import { actionForKey, isBindableEvent, targetOwnsKey } from '../shortcuts/shortcuts';
import { dialogOwnsKey, useShortcuts } from '../shortcuts/useShortcuts';

type DetailAction = NonNullable<ReturnType<typeof actionForKey>>;

/**
 * The user's detail shortcuts while a file is open. Each handler is called for its key; a key
 * whose handler is missing is left to the page.
 */
export function useDetailKeyboard(
  open: boolean,
  videoRef: RefObject<HTMLVideoElement | null>,
  handlers: Partial<Record<DetailAction, () => void>>
) {
  const dialogOpen = useDialogOpen();
  const shortcuts = useShortcuts();
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      // A dialog owns the keyboard while it is up: without this, Esc would
      // dismiss the dialog and close the file behind it in one press.
      if (dialogOpen || dialogOwnsKey(e) || !isBindableEvent(e)) return;
      if (targetOwnsKey(e.target instanceof HTMLElement ? e.target : null, e.key)) return;
      const action = actionForKey(shortcuts, 'detail', e.key);
      if (!action) return;
      if (action === 'playPause') {
        // Swallow the key only when there was a video to toggle: on a
        // picture, space must still scroll the panel.
        if (togglePlayback(videoRef.current)) e.preventDefault();
        return;
      }
      const run = handlers[action];
      if (!run) return;
      e.preventDefault();
      run();
    };
    const back = (event: Event) => {
      if (event.defaultPrevented || !handlers.close) return;
      event.preventDefault();
      handlers.close();
    };
    window.addEventListener('gooncave-back', back);
    window.addEventListener('keydown', handler);
    return () => {
      window.removeEventListener('gooncave-back', back);
      window.removeEventListener('keydown', handler);
    };
  }, [open, dialogOpen, shortcuts, videoRef, handlers]);
}
