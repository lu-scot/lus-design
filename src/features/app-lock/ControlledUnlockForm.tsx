import { ScanFace } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { secondsLeft } from './codeCooldown';
import { CodePad } from './CodeSheet';

export type UnlockControls = {
  known: boolean;
  /** End of the native code cooldown in Unix milliseconds. */
  retryAt?: number;
  code: boolean;
  face: boolean;
  name: string | null;
  minDigits: number;
  maxDigits: number;
  logDeveloper: (message: string) => void;
  lockApi: {
    state: () => Promise<{ wait: number }>;
    check: (code: string) => Promise<{ ok: boolean; wait: number }>;
    biometric: () => Promise<{ ok: boolean; fallback?: boolean; trace?: string }>;
  };
};

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** A wait in whole minutes, the shortest one being a minute: the alert then changes once a minute. */
const waitText = (seconds: number) => `${Math.ceil(seconds / 60)} min`;

/**
 * Face ID and the code keypad, each shown when its lock is on, to unlock the app or to change a
 * lock. It fills a `CodeSheet`. Face ID is asked at once when `askAtOnce` is set; after five wrong codes each try waits
 * longer, from a minute up to an hour (`AppLock.swift`).
 */
export function ControlledUnlockForm({
  controls,
  submitLabel,
  askAtOnce = false,
  onUnlocked
}: {
  controls: UnlockControls;
  submitLabel: string;
  askAtOnce?: boolean;
  onUnlocked: () => void;
}) {
  const { known, face: faceLock, lockApi, logDeveloper, minDigits, maxDigits } = controls;
  const codeLock = controls.code || !known;
  const name = controls.name ?? 'Face ID';
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { retryAt = 0 } = controls;
  const [previousRetry, setPreviousRetry] = useState(retryAt);
  const [deadline, setDeadline] = useState(retryAt);
  const [wait, setWait] = useState(() => secondsLeft(retryAt));
  const updateDeadline = (next: number) => {
    setDeadline(next);
    setWait(secondsLeft(next));
  };
  if (previousRetry !== retryAt) {
    setPreviousRetry(retryAt);
    updateDeadline(retryAt);
  }
  const [busy, setBusy] = useState(false);
  const asked = useRef(false);

  const waiting = codeLock && wait > 0;
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setInterval(() => setWait(secondsLeft(deadline)), 1000);
    return () => window.clearInterval(timer);
  }, [waiting, deadline]);
  useEffect(() => {
    if (!waiting) return;
    // iOS freezes the page's timers while the app is away; the iPhone's clock keeps counting.
    let generation = 0;
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      const current = ++generation;
      setWait(secondsLeft(deadline));
      lockApi
        .state()
        .then((state) => {
          if (current === generation) updateDeadline(Date.now() + state.wait * 1000);
        })
        .catch((err: unknown) => logDeveloper(`The app lock did not say how long the wait still lasts: ${message(err)}`));
    };
    document.addEventListener('visibilitychange', refresh);
    return () => {
      generation++;
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [waiting, deadline, lockApi, logDeveloper]);

  const askBiometry = async () => {
    setError(null);
    try {
      const asked = performance.now();
      const answer = await lockApi.biometric();
      const answered = performance.now();
      const trace = answer.trace ? ` (${answer.trace})` : '';
      if (answer.ok) {
        onUnlocked();
        // Two frames: the first after unlocking is drawn, the second shows it reached the screen.
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            logDeveloper(
              `${name} unlocked: it answered ${Math.round(answered - asked)} ms after asking, ` +
                `and the app was drawn ${Math.round(performance.now() - answered)} ms later${trace}.`
            )
          )
        );
        return;
      }
      logDeveloper(
        `${name} did not unlock: it answered ${Math.round(answered - asked)} ms after asking` +
          `${answer.fallback ? ', and the code was chosen' : ''}${trace}.`
      );
      if (!answer.fallback) setError(`${name} did not unlock. Try again${codeLock ? ' or enter your code' : ''}.`);
    } catch (err) {
      logDeveloper(`${name} did not unlock: ${message(err)}`);
      setError(message(err));
    }
  };

  const askWhenDrawn = useEffectEvent(askBiometry);
  useEffect(() => {
    if (!askAtOnce || !faceLock) return;
    let frame: number | undefined;
    const cancel = () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
    const ask = () => {
      cancel();
      if (asked.current || document.visibilityState !== 'visible') return;
      // Two frames: the iPhone's cover goes when Face ID is asked, so the lock must be drawn by then.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          frame = undefined;
          asked.current = true;
          void askWhenDrawn();
        });
      });
    };
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      cancel();
      document.removeEventListener('visibilitychange', ask);
    };
  }, [askAtOnce, faceLock]);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const answer = await lockApi.check(code);
      setCode('');
      if (answer.ok) return onUnlocked();
      updateDeadline(Date.now() + answer.wait * 1000);
      // A wait says how long it lasts; it can run up to an hour.
      setError(answer.wait > 0 ? null : 'Wrong code.');
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };

  const faceButton = faceLock || !known ? (
    <button
      type="button"
      className={codeLock ? 'app-lock-key is-quiet' : 'btn btn-primary app-lock-submit'}
      aria-label={`Unlock with ${name}`}
      onClick={() => void askBiometry()}
    >
      {codeLock ? <ScanFace aria-hidden="true" /> : `Unlock with ${name}`}
    </button>
  ) : null;

  return (
    <>
      <p className="app-lock-message" role={error || waiting ? 'alert' : undefined}>
        {error}
        {error && waiting && ' '}
        {waiting && `Too many wrong codes. Try again in ${waitText(wait)}.`}
        {!error && !waiting && codeLock && 'Enter your code.'}
      </p>
      {codeLock ? (
        <CodePad
          minDigits={minDigits}
          maxDigits={maxDigits}
          value={code}
          onChange={setCode}
          onSubmit={() => void submit()}
          submitLabel={submitLabel}
          busy={busy || wait > 0}
          corner={faceButton}
        />
      ) : (
        faceButton
      )}
    </>
  );
}
