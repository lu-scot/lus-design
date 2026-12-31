import { KeyRound, ScanFace } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';

import { CodePad, CodeSheet } from './CodeSheet';
import { ControlledUnlockForm, type UnlockControls } from './ControlledUnlockForm';

import { Switch } from '../../components/ui/switch';

export type LockSettings = UnlockControls & {
  lockAfterMs: number;
  setLocks: (changes: { code?: boolean; face?: boolean }) => void;
  lockApi: {
    set: (code: string) => Promise<void>;
    clear: () => Promise<void>;
    setFace: (on: boolean) => Promise<void>;
  };
};

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

function Failure({ error }: { error: string | null }) {
  return error ? (
    <p className="text-destructive text-sm" role="alert">
      {error}
    </p>
  ) : null;
}

/** One lock's row: a switch that opens what turning it on or off needs. */
function LockRow({
  id,
  icon: Icon,
  label,
  description,
  on,
  onToggle,
  error,
  children
}: {
  id: string;
  icon: LucideIcon;
  label: string;
  description: string;
  on: boolean;
  onToggle: () => void;
  error: string | null;
  children: ReactNode;
}) {
  return (
    <div className="list-group-item flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <Icon className="size-5 text-muted-foreground shrink-0" aria-hidden="true" />
        <span className="flex-1 min-w-0">
          <label className="block font-medium" htmlFor={id}>
            {label}
          </label>
          <span className="block text-muted-foreground text-xs">{description}</span>
        </span>
        <Switch
          className="shrink-0"
          id={id}
          name={id}
          checked={on}
          onChange={onToggle}
        />
      </div>
      {children}
      <Failure error={error} />
    </div>
  );
}

/** Face ID alone unlocks: turning it on asks for it once, so it cannot shut the person out. */
function FaceLock({ name, controls }: { name: string; controls: LockSettings }) {
  const { code, face, setLocks, lockApi } = controls;
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const close = () => {
    setEditing(false);
    setError(null);
  };
  const change = async () => {
    setEditing(false);
    try {
      if (!face) {
        const answer = await lockApi.biometric();
        if (!answer.ok) return setError(`${name} did not work, so it stays off.`);
      }
      await lockApi.setFace(!face);
      setLocks({ face: !face });
      setError(null);
    } catch (err) {
      setError(message(err));
    }
  };
  // With no lock on there is nothing to unlock first.
  const toggle = () => (code || face ? setEditing(true) : void change());
  return (
    <LockRow
      id="extra-faceLock"
      icon={ScanFace}
      label={name}
      description={`Asks for ${name} when GoonCave opens, or after ${controls.lockAfterMs / 60_000} minutes away.`}
      on={face}
      onToggle={toggle}
      error={error}
    >
      {editing ? (
        <CodeSheet title={face ? `Turn off ${name}` : `Turn on ${name}`} onCancel={close}>
          <ControlledUnlockForm controls={controls} submitLabel="Continue" onUnlocked={() => void change()} />
        </CodeSheet>
      ) : null}
    </LockRow>
  );
}

/** Choosing a code: once, then again, on the same keypad as the lock. */
function NewCode({ controls, onDone, onCancel }: { controls: LockSettings; onDone: (code: string) => Promise<void>; onCancel: () => void }) {
  const [first, setFirst] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const next = async () => {
    if (first === null) {
      setFirst(code);
      setCode('');
      return setError(null);
    }
    if (code !== first) {
      setFirst(null);
      setCode('');
      return setError('The codes did not match. Choose a new one.');
    }
    setBusy(true);
    try {
      await onDone(code);
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  };
  return (
    <CodeSheet title={first === null ? 'Choose a code' : 'Enter it again'} onCancel={onCancel}>
      <p className="app-lock-message" role={error ? 'alert' : undefined}>
        {error ?? (first === null ? `${controls.minDigits} to ${controls.maxDigits} digits.` : 'The same code, to be sure.')}
      </p>
      <CodePad
        // A new pad per step, so the second starts empty for screen readers too.
        key={first === null ? 'first' : 'again'}
        minDigits={controls.minDigits}
        maxDigits={controls.maxDigits}
        value={code}
        onChange={setCode}
        onSubmit={() => void next()}
        submitLabel={first === null ? 'Next' : 'Turn on the code'}
        busy={busy}
      />
    </CodeSheet>
  );
}

function CodeLock({ controls }: { controls: LockSettings }) {
  const { code: enabled, face, lockApi, setLocks } = controls;
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const close = () => {
    setEditing(false);
    setError(null);
  };

  const turnOn = async (code: string) => {
    // Changing the locks while Face ID is on needs Face ID first.
    if (face && !(await lockApi.biometric()).ok) {
      throw new Error(`${controls.name ?? 'Face ID'} did not unlock.`);
    }
    await lockApi.set(code);
    setLocks({ code: true });
    close();
  };

  const turnOff = async () => {
    setEditing(false);
    try {
      await lockApi.clear();
      setLocks({ code: false });
      setError(null);
    } catch (err) {
      setError(message(err));
    }
  };

  return (
    <LockRow
      id="extra-appLock"
      icon={KeyRound}
      label="Code"
      description={`Asks for your code when GoonCave opens, or after ${controls.lockAfterMs / 60_000} minutes away.`}
      on={enabled}
      onToggle={() => setEditing(true)}
      error={error}
    >
      {!editing ? null : enabled ? (
        <CodeSheet title="Turn off the code" onCancel={close}>
          <ControlledUnlockForm controls={controls} submitLabel="Turn off the code" onUnlocked={() => void turnOff()} />
        </CodeSheet>
      ) : (
        <NewCode controls={controls} onDone={turnOn} onCancel={close} />
      )}
    </LockRow>
  );
}

/** Settings → Extra → Privacy, on the iPhone: Face ID and the code lock the app separately. */
export function ControlledAppLockSetting({ controls }: { controls: LockSettings }) {
  // A Face ID lock stays listed after Face ID goes away, so it can still be turned off.
  const name = controls.name ?? (controls.face ? 'Face ID' : null);
  return (
    <>
      {name ? <FaceLock controls={controls} name={name} /> : null}
      <CodeLock controls={controls} />
    </>
  );
}
