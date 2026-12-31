
import { readLocks, useAppLockStore } from './appLock';
import { CodeSheet } from './CodeSheet';
import { UnlockForm } from './UnlockForm';

import { isAndroidApp } from '../../lib/platform';

/** Covers the whole app while it is locked. */
export function AppLockScreen() {
  const locked = useAppLockStore((state) => state.locked);
  const setLocked = useAppLockStore((state) => state.setLocked);
  const known = useAppLockStore((state) => state.known);
  const checking = useAppLockStore((state) => state.pendingChecks > 0);
  if (!locked) return null;
  if (!known && isAndroidApp()) {
    return (
      <CodeSheet title={checking ? 'Opening your library' : 'GoonCave is locked'}>
        {!checking && (
          <>
            <p className="app-lock-message" role="alert">Could not read the lock settings.</p>
            <button type="button" className="btn btn-primary" onClick={readLocks}>Try again</button>
          </>
        )}
      </CodeSheet>
    );
  }
  return (
    <CodeSheet title="GoonCave is locked">
      <UnlockForm submitLabel="Unlock" askAtOnce onUnlocked={() => setLocked(false)} />
    </CodeSheet>
  );
}
