import { readLocks, useAppLockStore } from './appLock';
import { ControlledAppLockScreen } from './ControlledAppLockScreen';
import { useLockControls } from './useLockControls';
import { isAndroidApp } from '../../lib/platform';

export function AppLockScreen() {
  const { locked, pendingChecks, setLocked } = useAppLockStore();
  return (
    <ControlledAppLockScreen controls={useLockControls()} locked={locked} android={locked && isAndroidApp()}
      checking={pendingChecks > 0} readLocks={readLocks} onUnlocked={() => setLocked(false)} />
  );
}
