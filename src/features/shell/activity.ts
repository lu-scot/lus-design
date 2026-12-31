import { useMutation, useQueryClient } from '@tanstack/react-query';


import type { DeviceProfile } from '../../api';
import { api } from '../../api';
import { useDeviceProfile } from '../../hooks/device';
import { queryKeys } from '../../lib/query-keys';

export const STATISTICS_HELP = 'With your permission, GoonCave sends the UTC date and a daily installation code to Cloudflare. ' +
  'The report also says whether it is your first that week, so weekly users can be counted. ' +
  'Synced devices also send a matching daily code to count them together. ' +
  'Individual reports are removed from the live database within 48 hours. ' +
  'Cloudflare can restore earlier data for up to 7 days. Daily totals are kept. ' +
  'Change your choice in Settings → Extra → Privacy.';

export const STATISTICS_SAVE_ERROR = 'Could not save your choice. Check free disk space and try again.';

export function useStatistics() {
  const client = useQueryClient();
  const { data } = useDeviceProfile();
  const save = useMutation({
    networkMode: 'always',
    mutationFn: (allowed: boolean) => api.setStatistics(allowed),
    onSuccess: statistics => {
      client.setQueryData<DeviceProfile>(queryKeys.device, current => current && { ...current, statistics });
    }
  });
  return { allowed: data?.statistics ?? null, save };
}
