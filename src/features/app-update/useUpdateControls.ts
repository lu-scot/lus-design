import { useAppUpdate, useInstallUpdate, useRestartIntoUpdate, useUpdateInstall } from '../../hooks/appUpdate';
import { useUpdateNoticeStore } from './updateNoticeStore';

export function useUpdateControls() {
  return {
    ...useUpdateNoticeStore(),
    update: useAppUpdate().data,
    install: useUpdateInstall().data,
    start: useInstallUpdate(),
    restart: useRestartIntoUpdate()
  };
}
