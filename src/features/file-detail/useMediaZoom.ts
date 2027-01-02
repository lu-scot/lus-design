import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import {
  DOUBLE_TAP_ZOOM,
  isMouseNotch,
  isZoomed,
  NO_ZOOM,
  panBy,
  pinchWheelDelta,
  pinchZoom,
  zoomAtPointer,
  zoomInAt,
  zoomTransform,
  type ZoomState
} from './mediaZoom';

type Point = { x: number; y: number };

type Pinch = {
  start: ZoomState;
  distance: number;
  mid: Point;
};

const distanceBetween = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** The midpoint of two fingers, measured from the centre of the box. */
const midpoint = (a: Point, b: Point, rect: DOMRect): Point => ({
  x: (a.x + b.x) / 2 - rect.left - rect.width / 2,
  y: (a.y + b.y) / 2 - rect.top - rect.height / 2
});

const startPinch = (
  pointers: Map<number, Point>,
  start: ZoomState,
  rect: DOMRect
): Pinch => {
  const [a, b] = [...pointers.values()];
  return { start, distance: distanceBetween(a, b), mid: midpoint(a, b, rect) };
};

// Longer than the few milliseconds between a touchpad slide's steps.
const SLIDE_GAP_MS = 100;

/** On the media box while the last zoom step was a mouse notch: app.css glides the picture to it. */
const NOTCH = 'data-zoom-notch';

/**
 * Zoom for the fullscreen viewer: the wheel and a mouse drag on a computer,
 * a pinch and a one-finger drag on a touch screen.
 *
 * Only while fullscreen: everywhere else the wheel scrolls the page. The
 * picture is scaled inside the viewer rather than by the browser's own page
 * zoom, so the exit button stays on screen at any magnification. The state
 * resets whenever the viewer is left or the file changes, so a picture never
 * opens already half off screen.
 */
export const useMediaZoom = (enabled: boolean, resetKey: string | null) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const zoomRef = useRef<ZoomState>(NO_ZOOM);
  const transform = zoomed ? zoomTransform(zoomRef.current) : undefined;
  useLayoutEffect(() => {
    // A concurrent render can commit an older transform after a newer touch.
    const latest = isZoomed(zoomRef.current) ? zoomTransform(zoomRef.current) : undefined;
    if (latest !== transform) wrapRef.current?.style.setProperty('--file-detail-zoom', latest ?? 'none');
  });
  // A move must reach the media before React renders the surrounding panel.
  const setZoom = useCallback((update: ZoomState | ((state: ZoomState) => ZoomState)) => {
    const current = zoomRef.current;
    const next = typeof update === 'function' ? update(current) : update;
    const active = isZoomed(next);
    zoomRef.current = next;
    wrapRef.current?.style.setProperty('--file-detail-zoom', active ? zoomTransform(next) : 'none');
    if (active !== isZoomed(current)) setZoomed(active);
  }, []);
  // Every pointer pressed on the picture, by id, at its last position.
  const pointersRef = useRef(new Map<number, Point>());
  const pinchRef = useRef<Pinch | null>(null);

  useEffect(() => {
    setZoom(NO_ZOOM);
    pointersRef.current.clear();
    pinchRef.current = null;
    wrapRef.current?.removeAttribute(NOTCH);
  }, [enabled, resetKey, setZoom]);

  // The browser decodes a very large picture in full only once it is enlarged, which held the first
  // zoom for a tenth of a second. Computers only: a phone has less memory for the decoded copy.
  useEffect(() => {
    if (!enabled || !window.matchMedia('(pointer: fine)').matches) return;
    wrapRef.current?.querySelector<HTMLImageElement>('img.file-detail-media')?.decode().catch((error: unknown) => {
      console.debug('The picture was not decoded ahead of a zoom', error);
    });
  }, [enabled, resetKey]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!enabled || !wrap) return;
    // Registered by hand rather than through onWheel: React attaches wheel
    // listeners passively, and a passive listener cannot stop the page from
    // scrolling underneath the zoom.
    // A mouse wheel and a touchpad pinch (a wheel with Ctrl held) zoom on the point under the
    // pointer; two fingers sliding on a touchpad move a zoomed picture, as a left drag does.
    // A slide can pass a step that looks like a notch, so the whole slide stays a slide.
    let slidingUntil = 0;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      wrap.toggleAttribute(NOTCH, isMouseNotch(event));
      const rect = wrap.getBoundingClientRect();
      if (!event.ctrlKey && (event.timeStamp < slidingUntil || !isMouseNotch(event))) {
        slidingUntil = event.timeStamp + SLIDE_GAP_MS;
        setZoom((current) =>
          isZoomed(current) ? panBy(current, { x: -event.deltaX, y: -event.deltaY }, rect) : current
        );
        return;
      }
      setZoom((current) =>
        zoomAtPointer(
          current,
          pinchWheelDelta(event.deltaY),
          {
            x: event.clientX - rect.left - rect.width / 2,
            y: event.clientY - rect.top - rect.height / 2
          },
          rect
        )
      );
    };
    wrap.addEventListener('wheel', onWheel, { passive: false });
    return () => wrap.removeEventListener('wheel', onWheel);
  }, [enabled, setZoom]);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled || event.button > 0) return;
      // A mouse drag only pans; with nothing to pan it is left to the page.
      if (event.pointerType === 'mouse' && !isZoomed(zoomRef.current)) return;
      // Buttons keep their own taps.
      if ((event.target as HTMLElement).closest('button, input, a')) return;
      // The first finger of a new gesture: forget any finger whose lift
      // never reached us, or it would turn this touch into a pinch.
      if (event.isPrimary) pointersRef.current.clear();
      event.currentTarget.removeAttribute(NOTCH);
      pointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY
      });
      // Touch is captured to the touched element already; capturing it to
      // the wrap would move the tap's click onto the letterboxing, which
      // leaves fullscreen.
      if (event.pointerType === 'mouse') {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      if (pointersRef.current.size === 2) {
        pinchRef.current = startPinch(
          pointersRef.current,
          zoomRef.current,
          event.currentTarget.getBoundingClientRect()
        );
      }
    },
    [enabled]
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const pointers = pointersRef.current;
      const from = pointers.get(event.pointerId);
      if (!from) return;
      const to = { x: event.clientX, y: event.clientY };
      pointers.set(event.pointerId, to);
      const rect = event.currentTarget.getBoundingClientRect();
      const pinch = pinchRef.current;
      if (pinch && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        setZoom(
          pinchZoom(
            pinch.start,
            pinch.distance,
            distanceBetween(a, b),
            pinch.mid,
            midpoint(a, b, rect),
            rect
          )
        );
        return;
      }
      // One finger on a picture at 1:1 is a swipe to the next file, which
      // useDetailSwipe handles.
      if (!isZoomed(zoomRef.current)) return;
      setZoom((current) =>
        panBy(current, { x: to.x - from.x, y: to.y - from.y }, rect)
      );
    },
    [setZoom]
  );

  const onPointerEnd = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const pointers = pointersRef.current;
      if (!pointers.delete(event.pointerId)) return;
      // Two fingers left of three: carry on pinching from here.
      pinchRef.current =
        pointers.size === 2
          ? startPinch(
              pointers,
              zoomRef.current,
              event.currentTarget.getBoundingClientRect()
            )
          : null;
    },
    []
  );

  const reset = useCallback(() => setZoom(NO_ZOOM), [setZoom]);

  /** Zooms in on the point of the picture under `client` (screen coordinates), in fullscreen. */
  const zoomInOn = useCallback(
    (client: Point) => {
      const wrap = wrapRef.current;
      if (!enabled || !wrap) return;
      const rect = wrap.getBoundingClientRect();
      setZoom(
        zoomInAt(
          DOUBLE_TAP_ZOOM,
          { x: client.x - rect.left - rect.width / 2, y: client.y - rect.top - rect.height / 2 },
          rect
        )
      );
    },
    [enabled, setZoom]
  );

  return {
    wrapRef,
    zoomed,
    transform,
    reset,
    zoomInOn,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd
    }
  };
};
