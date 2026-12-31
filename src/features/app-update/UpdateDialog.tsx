import { ControlledUpdateDialog } from './ControlledUpdateDialog';
import { useUpdateControls } from './useUpdateControls';

export function UpdateDialog() {
  return <ControlledUpdateDialog {...useUpdateControls()} />;
}
