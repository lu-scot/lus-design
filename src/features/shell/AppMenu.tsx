import { useLocation } from '@tanstack/react-router';
import { useLayoutEffect } from 'react';

import { ControlledAppMenu, type MenuItem } from './ControlledAppMenu';
import { ExtraTip } from './SetupTip';
import { handleViewReselect } from './viewReselect';

import type { ExploreFeed } from '../../api';
import { UpdateCard } from '../app-update/UpdateCard';
import { useAppUpdate } from '../../hooks/appUpdate';
import { useAppMenuStore } from '../../stores/appMenuStore';
import { useExploreUiStore } from '../../stores/exploreUiStore';
import { useGalleryUiStore } from '../../stores/galleryUiStore';

const useMenuLocation = () => {
  const { pathname, search } = useLocation();
  return { pathname, feed: (search as { feed?: ExploreFeed }).feed };
};

// Tapping the open view again starts it over: its search is cleared (and the
// page goes back to the top, see handleViewReselect).
const clearViewSearch = ({ to, feed }: MenuItem): void => {
  if (to === '/app/gallery') {
    const gallery = useGalleryUiStore.getState();
    gallery.setGalleryTagInput('');
    gallery.setGalleryTagQuery('');
  } else if (to === '/app/explore' && !feed) {
    // Explore takes a search handed to it; an empty one clears the box.
    useExploreUiStore.getState().setPendingSearch('');
  }
};

export function AppMenu({ detailOpen }: { detailOpen: boolean }) {
  const open = useAppMenuStore((state) => state.open);
  const setOpen = useAppMenuStore((state) => state.setOpen);
  const { pathname, feed } = useMenuLocation();
  const newer = useAppUpdate().data?.newer === true;
  const canSwipeOpen =
    !detailOpen &&
    ['/app/gallery', '/app/explore', '/app/games', '/app/settings'].includes(
      pathname.replace(/\/$/, '')
    );

  // Before the paint: the lens of the new page has to slide back with the page.
  useLayoutEffect(() => {
    setOpen(false);
  }, [pathname, feed, setOpen]);

  return (
    <ControlledAppMenu
      open={open}
      setOpen={setOpen}
      canSwipeOpen={canSwipeOpen}
      detailOpen={detailOpen}
      pathname={pathname}
      feed={feed}
      newer={newer}
      tip={<ExtraTip pathname={pathname} />}
      notice={<UpdateCard place="menu" />}
      onReselect={(event, item) => handleViewReselect(event, true, () => clearViewSearch(item))}
    />
  );
}
