import { Link } from '@tanstack/react-router';
import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';

import { OfflineChip } from '../shell/OfflineChip';
import { isAndroidApp } from '../../lib/platform';

const BACK = {
  settings: ['/app/settings', 'Back to Settings'],
  accounts: ['/app/settings/accounts', 'Back to Accounts'],
  'add-site': ['/app/settings/accounts/add', 'Back to Add a site']
} as const;

export function SettingsSubpage({
  title,
  back = 'settings',
  children
}: {
  title: string;
  /** The page the back link returns to. */
  back?: keyof typeof BACK;
  children: ReactNode;
}) {
  return (
    <div className="page-chrome">
      <div className="settings-subpage-back mb-3">
        <Link data-android-back="" replace={isAndroidApp()} to={BACK[back][0]} className="btn btn-link">
          <ChevronLeft className="size-4" aria-hidden="true" />
          {BACK[back][1]}
        </Link>
      </div>
      <div className="settings-subpage-head flex items-center gap-2 mb-4">
        <h1 className="uppercase font-semibold file-detail-section-title">
          {title}
        </h1>
        <OfflineChip />
      </div>
      {children}
    </div>
  );
}
