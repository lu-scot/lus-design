import { LOCK_AFTER_MS } from './appLock';
import { ControlledAppLockSetting } from './ControlledAppLockSetting';
import { useLockControls } from './useLockControls';

export function AppLockSetting() {
  return <ControlledAppLockSetting controls={{ ...useLockControls(), lockAfterMs: LOCK_AFTER_MS }} />;
}
