import { useCallback, useEffect, useRef, useState } from 'react';

import { API_BASE } from '../api';
import { ANIMATED_PICTURE } from '../lib/freezePictures';
export function ThumbnailMotion({ poster, remote, knownGif, src }: { src?: string; poster: string | null; remote?: string | null; knownGif?: boolean }) {
  if (src) return <NearViewportMotion key={src} src={src} />;
  const url = poster?.startsWith('/thumbnails/') ? `${API_BASE}${poster}` : poster;
  if (url?.startsWith(`${API_BASE}/thumbnails/`) && (url.endsWith('-motion.jpg') || (knownGif && url.endsWith('.jpg')))) {
    // Fetched like Explore's previews: the video element's own request gives up on a GIF that
    // takes seconds to convert.
    return <NearViewportMotion key={url} src={`${url}?motion=1`} fetchPreview />;
  }
  if (remote?.startsWith('/explore/media/')) {
    return <NearViewportMotion key={remote} src={`${API_BASE}${remote}`} fetchPreview />;
  }
  return null;
}

function releaseOnDetach(video: HTMLVideoElement | null) {
  if (!video) return;
  return () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  };
}

/** Calls `grant` once one of `limit` places is free; the returned function gives the place back
    or leaves the queue, and does nothing when called again. */
function places(limit: number) {
  let free = limit;
  const waiting: Array<() => void> = [];
  return (grant: () => void): (() => void) => {
    let held = false;
    let left = false;
    const take = () => {
      held = true;
      free -= 1;
      grant();
    };
    if (free > 0) take();
    else waiting.push(take);
    return () => {
      if (left) return;
      left = true;
      if (held) {
        free += 1;
        waiting.shift()?.();
      } else {
        waiting.splice(waiting.indexOf(take), 1);
      }
    };
  };
}

/** Tiles that may play at once. Each one holds a video decoder, and the iPhone web view is
    closed and reloaded when too many run together. */
export const MAX_PLAYING_TILES = 6;
const claimSlot = places(MAX_PLAYING_TILES);

/** Previews downloading at once. The browser opens at most 6 connections to the core; six slow
    GIF conversions held all of them, and the open post's video waited for one to end. The core
    converts 2 GIFs at a time, so more downloads would only wait there too. */
export const MAX_PREVIEW_DOWNLOADS = 2;
const claimDownload = places(MAX_PREVIEW_DOWNLOADS);

function NearViewportMotion({ src, fetchPreview = false }: { src: string; fetchPreview?: boolean }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  const [slot, setSlot] = useState(false);
  const fail = useCallback(() => setFailed(true), []);

  useEffect(() => {
    if (!near || failed) return;
    const release = claimSlot(() => setSlot(true));
    return () => {
      release();
      setSlot(false);
    };
  }, [near, failed]);

  useEffect(() => {
    const element = anchor.current;
    if (!element) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let intersecting = false;
    const update = () => setNear(intersecting && !reduced.matches);
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    }, { rootMargin: '64px 0px' });
    observer.observe(element);
    reduced.addEventListener('change', update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', update);
    };
  }, []);

  return (
    <span ref={anchor} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {near && !failed && slot ? (
        <MotionPreview src={src} fetchPreview={fetchPreview} onError={fail} />
      ) : null}
    </span>
  );
}

function MotionPreview({ src, fetchPreview, onError }: { src: string; fetchPreview: boolean; onError: () => void }) {
  const [blob, setBlob] = useState<{ url: string; gif: boolean } | null>(null);
  useEffect(() => {
    if (!fetchPreview) return;
    const controller = new AbortController();
    let url: string | undefined;
    const release = claimDownload(() => {
      void fetch(src, { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error(`Preview request failed (${response.status})`);
          return response.blob();
        })
        .then((preview) => {
          if (controller.signal.aborted) return;
          url = URL.createObjectURL(preview);
          setBlob({ url, gif: preview.type === 'image/gif' });
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          console.warn('[developer] Cannot load the animated thumbnail.', error);
          onError();
        })
        .finally(() => release());
    });
    return () => {
      controller.abort();
      release();
      if (url) URL.revokeObjectURL(url);
    };
  }, [fetchPreview, onError, src]);
  if (blob?.gif) {
    return (
      <img src={blob.url} alt="" {...{ [ANIMATED_PICTURE]: '' }}
        className="gallery-thumb-img size-full"
        onLoad={(event) => event.currentTarget.classList.add('is-loaded')}
        onError={onError} />
    );
  }
  const source = fetchPreview ? blob?.url : src;
  return source ? (
    <video
      ref={releaseOnDetach}
      src={source}
      muted
      loop
      autoPlay
      playsInline
      className="gallery-thumb-img size-full"
      onPlaying={(event) => event.currentTarget.classList.add('is-loaded')}
      onError={onError}
    />
  ) : null;
}
