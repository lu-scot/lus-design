import { z } from 'zod';
import { create } from 'zustand';

import { createCodeCooldown } from './codeCooldown';
import { isAndroidApp, isIos } from '../../lib/platform';
import { logDeveloper } from '../../lib/windowErrorLog';

export type LockAction = (action: string, code?: string) => Promise<unknown>;
let lock: LockAction | undefined;
export const setLockAction = (action?: LockAction) => { lock = action; };

type Biometry = 'faceID' | 'touchID' | 'biometric' | 'none';

const stateSchema = z.object({
  code: z.boolean(),
  face: z.boolean(),
  biometry: z.enum(['faceID', 'touchID', 'biometric', 'none']),
  wait: z.number().int().min(0)
});
const checkSchema = z.object({ ok: z.boolean(), wait: z.number().int().min(0) });
const awaySchema = z.object({ away: z.number().int().min(0) });
const biometricSchema = z.object({ ok: z.boolean(), fallback: z.boolean().optional(), trace: z.string().optional() });

/** Lets the first frame at launch be locked already, before the iPhone answers. */
const HINT_KEY = 'lus-design.appLock';
export { CODE_MAX, CODE_MIN } from './codeLimits';

export const lockAvailable = (): boolean => !!lock && (isIos() || isAndroidApp());

const call = (action: string, code?: string) => lock ? lock(action, code) : Promise.reject(new Error('Provide a lock action first'));

const cooldown = createCodeCooldown(
  () => useAppLockStore.getState().retryAt ?? 0,
  retryAt => useAppLockStore.setState({ retryAt })
);

export const lockApi = {
  state: async () => cooldown.track(call('state').then(value => stateSchema.parse(value))),
  set: async (code: string) => {
    await call('set', code);
    cooldown.reset();
  },
  check: async (code: string) => cooldown.track(call('check', code).then(value => checkSchema.parse(value))),
  clear: async () => {
    await call('clear');
    cooldown.reset();
  },
  /** Turning Face ID on needs a Face ID that just worked: call `biometric` first. */
  setFace: async (on: boolean) => {
    await call(on ? 'faceOn' : 'faceOff');
  },
  biometric: async () => {
    const result = biometricSchema.parse(await call('biometric'));
    if (result.ok) cooldown.reset();
    return result;
  },
  /** Seconds the app last spent in the background, on a clock the person cannot set. */
  away: async () => awaySchema.parse(await call('away')).away
};

// Android can reopen the same protected library on a new loopback origin.
const hinted = (): boolean => lockAvailable() && (isAndroidApp() || localStorage.getItem(HINT_KEY) === '1');

type Locks = { code: boolean; face: boolean };

/** Face ID and the code lock the app separately; either one on locks it. */
export const useAppLockStore = create<
  Locks & {
    enabled: boolean;
    /** False until the iPhone says which locks are on; the lock screen then offers both. */
    known: boolean;
    locked: boolean;
    pendingChecks: number;
    retryAt?: number;
    biometry: Biometry;
    setLocks: (locks: Partial<Locks>) => void;
    setBiometry: (biometry: Biometry) => void;
    setLocked: (locked: boolean) => void;
  }
>((set, get) => ({
  // Until the iPhone answers, the hint locks the first frame; which lock is on is not known yet.
  code: false,
  face: false,
  enabled: hinted(),
  known: false,
  locked: hinted(),
  pendingChecks: 0,
  retryAt: 0,
  biometry: 'none',
  setLocks: (locks) => {
    const next = { code: locks.code ?? get().code, face: locks.face ?? get().face };
    const enabled = next.code || next.face;
    if (enabled) localStorage.setItem(HINT_KEY, '1');
    else localStorage.removeItem(HINT_KEY);
    set(enabled ? { ...next, enabled, known: true } : { ...next, enabled, known: true, locked: false });
  },
  setBiometry: (biometry) => set({ biometry }),
  setLocked: (locked) => set({ locked })
}));

export const biometryName = (biometry: Biometry): string | null =>
  biometry === 'faceID' ? 'Face ID' : biometry === 'touchID' ? 'Touch ID' : biometry === 'biometric' ? 'Biometrics' : null;

/** Away this long, the app asks again; a short switch to another app does not. */
export const LOCK_AFTER_MS = 5 * 60_000;

const beginCheck = () => useAppLockStore.setState(s => ({ pendingChecks: s.pendingChecks + 1 }));
const endCheck = () => useAppLockStore.setState(s => ({ pendingChecks: s.pendingChecks - 1 }));
export const readLocks = () => {
  const store = useAppLockStore.getState();
  beginCheck();
  lockApi
    .state()
    .then((state) => {
      // With the hint the app started locked; the person may have unlocked it since.
      const startedLocked = useAppLockStore.getState().enabled;
      store.setBiometry(state.biometry);
      store.setLocks({ code: state.code, face: state.face });
      if (!startedLocked && (state.code || state.face)) store.setLocked(true);
    })
    .catch((error: unknown) => {
      // Locked stays as the hint left it: an unreadable lock must not open the app.
      logDeveloper(`The app lock did not answer: ${error instanceof Error ? error.message : String(error)}`);
    })
    .finally(endCheck);
};

/**
 * Locks at launch, which includes iOS having closed the app, and on a return after
 * `LOCK_AFTER_MS` away. While the app is away the iPhone's cover hides it in the app switcher.
 * The page's clock locks at once when it already says so; the iPhone's count of the time away
 * catches a clock set back, since the page's follows the one the person can set.
 * Returns what removes the listener.
 */
export const installAppLock = (): (() => void) => {
  if (!lockAvailable()) return () => {};
  readLocks();
  let hiddenAt: number | null = null;
  const returned = () => {
    if (document.visibilityState === 'hidden') {
      hiddenAt = Date.now();
      return;
    }
    // iOS can launch the app while the phone is locked, when the Keychain does not answer.
    if (!useAppLockStore.getState().known) readLocks();
    const pageAway = hiddenAt === null ? 0 : Date.now() - hiddenAt;
    hiddenAt = null;
    if (!useAppLockStore.getState().enabled) return;
    // Before the iPhone answers: its cover lifts a moment after the return.
    if (pageAway >= LOCK_AFTER_MS) return useAppLockStore.getState().setLocked(true);
    beginCheck();
    lockApi
      .away()
      .then((seconds) => {
        if (seconds * 1000 >= LOCK_AFTER_MS) useAppLockStore.getState().setLocked(true);
      })
      .catch((error: unknown) => {
        // A time away that cannot be read must not open the app.
        logDeveloper(`The app lock could not tell how long the app was away: ${error instanceof Error ? error.message : String(error)}`);
        useAppLockStore.getState().setLocked(true);
      })
      .finally(endCheck);
  };
  document.addEventListener('visibilitychange', returned);
  return () => document.removeEventListener('visibilitychange', returned);
};
