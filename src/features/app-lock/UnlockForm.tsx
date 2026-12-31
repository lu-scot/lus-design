import { ControlledUnlockForm } from './ControlledUnlockForm';
import { useLockControls } from './useLockControls';

export function UnlockForm(props: {
  submitLabel: string;
  askAtOnce?: boolean;
  onUnlocked: () => void;
}) {
  return <ControlledUnlockForm controls={useLockControls()} {...props} />;
}
