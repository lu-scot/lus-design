import { biometryName, CODE_MAX, CODE_MIN, lockApi, useAppLockStore } from './appLock';
import { logDeveloper } from '../../lib/windowErrorLog';

export function useLockControls() {
  const { known, code, face, biometry, setLocks } = useAppLockStore();
  return {
    known, code, face, setLocks, lockApi, logDeveloper,
    name: biometryName(biometry), minDigits: CODE_MIN, maxDigits: CODE_MAX
  };
}
