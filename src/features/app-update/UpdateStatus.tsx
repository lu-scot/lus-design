import type { AppUpdate, UpdateInstall } from '../../api';
import { useInstallUpdate, useRestartIntoUpdate } from '../../hooks/appUpdate';
import { ControlledUpdateStatus } from './ControlledUpdateStatus';

export function UpdateStatus(props: {
  update: AppUpdate;
  install: Exclude<UpdateInstall, { state: 'idle' }>;
}) {
  return <ControlledUpdateStatus {...props} start={useInstallUpdate()} restart={useRestartIntoUpdate()} />;
}
