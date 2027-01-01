import { biometryName, CODE_MAX, CODE_MIN, lockApi, useAppLockStore } from './appLock';
import { logDeveloper } from '../../lib/windowErrorLog';

export function useLockControls() {
  const { known, code, face, retryAt, biometry, setLocks } = useAppLockStore();
  return {
    known, code, face, retryAt, setLocks, lockApi, logDeveloper,
    name: biometryName(biometry), minDigits: CODE_MIN, maxDigits: CODE_MAX
  };
}
