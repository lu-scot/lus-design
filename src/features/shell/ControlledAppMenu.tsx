import { openDialogs } from '../../lib/dialog';
import { Link } from '@tanstack/react-router';
import { Compass, History, Images, Rss, Settings, X, type LucideIcon } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useEffect, useSyncExternalStore, type MouseEvent, type ReactNode } from 'react';

import type { ExploreFeed } from '../../api';
import { DialogPortal, DialogOverlay } from '../../components/ui/dialog';
import { useFingerOpening } from '../../lib/fingerOpening';

export type MenuItem = {
  label: string;
  icon: LucideIcon;
  to: '/app/explore' | '/app/gallery' | '/app/settings';
  feed?: ExploreFeed;
};

const TOP_ITEMS: MenuItem[] = [
  { label: 'Library', icon: Images, to: '/app/gallery' },
  { label: 'Explore', icon: Compass, to: '/app/explore' },
  { label: 'Subscriptions', icon: Rss, to: '/app/explore', feed: 'subscribed' },
  { label: 'History', icon: History, to: '/app/explore', feed: 'history' }
];
const SETTINGS_ITEM: MenuItem = {
  label: 'Settings',
  icon: Settings,
  to: '/app/settings'
};

// Keep in step with the width at which app.css keeps the menu showing.
const PERMANENT_MENU = '(min-width: 1024px)';
const isPermanent = () => window.matchMedia(PERMANENT_MENU).matches;
const subscribe = (changed: () => void) => {
  const media = window.matchMedia(PERMANENT_MENU);
  media.addEventListener('change', changed);
  return () => media.removeEventListener('change', changed);
};

/** Scrolling drifts sideways too; the swipe has to lead by this. */
const SWIPE_DOMINANCE = 2;

/** A row scrolled along takes the swipe first, to scroll back. */
const startsInSidewaysScrolled = (target: Element): boolean => {
  for (let node: Element | null = target; node; node = node.parentElement) {
    if (node.scrollLeft > 0) return true;
  }
  return false;
};

type MenuContent = {
  pathname: string;
  feed?: ExploreFeed;
  detailOpen: boolean;
  onReselect: (event: MouseEvent, item: MenuItem) => void;
  newer: boolean;
  tip: ReactNode;
  notice?: ReactNode;
};

function MenuBody({
  pathname, feed, detailOpen, onReselect, newer, tip, notice, close
}: MenuContent & { close?: () => void }) {
  const link = (item: MenuItem, dot = false) => {
    const active = pathname.startsWith(item.to) && feed === item.feed;
    // A Settings page lights up Settings, whose link still leads back to the list.
    const onThisPage = active && pathname.replace(/\/$/, '') === item.to;
    const Icon = item.icon;
    return (
      <Link
        key={item.label}
        to={item.to}
        search={
          item.to === '/app/gallery'
            ? { fileId: undefined, fs: undefined }
            : item.to === '/app/explore'
              ? { post: undefined, feed: item.feed }
              : undefined
        }
        className={`app-menu-link${active ? ' is-active' : ''}`}
        aria-current={active ? 'page' : undefined}
        onClick={(event) => {
          // With a file or post open the link goes back to the list, so it is
          // not a reselect.
          if (onThisPage) {
            if (!detailOpen) onReselect(event, item);
            close?.();
          }
        }}
      >
        <Icon aria-hidden="true" />
        {item.label}
        {dot ? (
          <>
            <span className="update-dot" aria-hidden="true" />
            <span className="sr-only">, a new version is out</span>
          </>
        ) : null}
      </Link>
    );
  };
  return (
    <nav className="app-menu-body" aria-label="Main menu">
      <p className="app-menu-brand">GoonCave</p>
      {TOP_ITEMS.map((item) => link(item))}
      <div className="app-menu-end">
        {notice}
        {tip}
        {link(SETTINGS_ITEM, newer)}
      </div>
    </nav>
  );
}

/**
 * The views, in a column on the left. A wide screen keeps it showing. A narrow
 * one slides it in and pushes the page aside, from the button by the title or a
 * swipe to the right anywhere on the page, and a swipe to the left closes it.
 * Pages with a way back of their own keep the swipe for it.
 */
export function ControlledAppMenu({
  open, setOpen, canSwipeOpen, notice, ...content
}: MenuContent & {
  open: boolean;
  setOpen: (open: boolean) => void;
  canSwipeOpen: boolean;
}) {
  const permanent = useSyncExternalStore(subscribe, isPermanent);
  const { mounted, attach } = useFingerOpening({
    open: open && !permanent,
    setOpen,
    axis: 'x',
    opensToward: 1,
    dominance: SWIPE_DOMINANCE,
    canDrag: (target, isOpen) =>
      isOpen ||
      (canSwipeOpen &&
        !permanent &&
        !document.querySelector(openDialogs) &&
        !startsInSidewaysScrolled(target)),
    layers: (size) => {
      const pushed = (progress: number) => ({ transform: `translateX(${progress * size}px)` });
      return [
        {
          element: document.querySelector('.app-menu-drawer'),
          at: (progress) => ({ transform: `translateX(${(progress - 1) * size}px)` })
        },
        { element: document.querySelector('.page-shell'), at: pushed },
        { element: document.querySelector('.search-lens'), at: pushed },
        { element: document.querySelector('.search-lens-actions'), at: pushed },
        {
          element: document.querySelector('.app-menu-scrim'),
          at: (progress) => ({ opacity: progress })
        }
      ];
    }
  });

  // A phone turned sideways can cross the width: the drawer's trap would stay
  // on with the drawer itself gone.
  useEffect(() => {
    if (permanent && open) setOpen(false);
  }, [open, permanent, setOpen]);

  return (
    <>
      <aside className={`app-menu${content.detailOpen ? ' is-hidden' : ''}`}>
        <MenuBody {...content} notice={notice} />
      </aside>
      <DialogPrimitive.Root open={mounted} onOpenChange={setOpen}>
        <DialogPortal>
          <DialogOverlay className="app-menu-scrim" />
          <DialogPrimitive.Content
            ref={attach}
            className="app-menu-drawer"
            aria-describedby={undefined}
            // Radix hands focus back only to its own Trigger. The button sits at
            // the top of the page, and must not scroll the reader up to it.
            onCloseAutoFocus={() =>
              document
                .querySelector<HTMLElement>('.app-menu-button')
                ?.focus({ preventScroll: true })
            }
          >
            <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
            <MenuBody {...content} close={() => setOpen(false)} />
            <DialogPrimitive.Close className="app-menu-close" aria-label="Close menu">
              <X aria-hidden="true" />
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPortal>
      </DialogPrimitive.Root>
    </>
  );
}
