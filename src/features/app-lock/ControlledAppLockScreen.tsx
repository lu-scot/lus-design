import { CodeSheet } from './CodeSheet';
import { ControlledUnlockForm, type UnlockControls } from './ControlledUnlockForm';

export function ControlledAppLockScreen({ controls, locked, android, checking, readLocks, onUnlocked }: {
  controls: UnlockControls;
  locked: boolean;
  android: boolean;
  checking: boolean;
  readLocks: () => void;
  onUnlocked: () => void;
}) {
  if (!locked) return null;
  if (!controls.known && android) {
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
      <ControlledUnlockForm controls={controls} submitLabel="Unlock" askAtOnce onUnlocked={onUnlocked} />
    </CodeSheet>
  );
}
