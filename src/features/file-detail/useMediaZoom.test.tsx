// @vitest-environment happy-dom
import { act, type CSSProperties, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { useMediaZoom } from './useMediaZoom';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('moves the image during each touch event without rendering the panel for every move', () => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const renders = vi.fn();
  function MoveAtCommit({ move }: { move?: () => void }) {
    useLayoutEffect(() => { move?.(); }, [move]);
    return null;
  }
  function Viewer({ id, move }: { id: string; move?: () => void }) {
    renders();
    const zoom = useMediaZoom(true, id);
    return <div ref={zoom.wrapRef} style={{ '--file-detail-zoom': zoom.transform ?? 'none' } as CSSProperties} data-zoomed={zoom.zoomed} {...zoom.handlers}>
      <MoveAtCommit move={move} />
      <button onClick={zoom.reset}>Reset</button>
      <button onClick={() => zoom.zoomInOn({ x: 200, y: 200 })}>Zoom</button>
    </div>;
  }
  try {
    act(() => root.render(<Viewer id="one" />));
    const box = host.firstElementChild as HTMLElement;
    box.getBoundingClientRect = () => new DOMRect(0, 0, 400, 400);
    const transform = () => box.style.getPropertyValue('--file-detail-zoom');
    const touch = (type: string, id: number, x: number) => box.dispatchEvent(new PointerEvent(type, {
      bubbles: true, pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: 200
    }));
    act(() => {
      touch('pointerdown', 1, 150);
      touch('pointerdown', 2, 250);
      touch('pointermove', 2, 350);
      expect(transform()).toContain('scale(2)');
      touch('pointerup', 2, 350);
    });
    expect(box.dataset.zoomed).toBe('true');
    const before = renders.mock.calls.length;
    for (let x = 151; x <= 180; x++) {
      act(() => { touch('pointermove', 1, x); });
      expect(transform()).toContain(`translate(${x - 100}px, 0px)`);
    }
    expect(renders).toHaveBeenCalledTimes(before);
    act(() => root.render(<Viewer id="one" move={() => {
      touch('pointermove', 1, 190);
      box.style.setProperty('--file-detail-zoom', 'translate(80px, 0px) scale(2)');
    }} />));
    expect(transform()).toContain('translate(90px, 0px)');
    act(() => root.render(<Viewer id="two" />));
    expect(transform()).toBe('none');
    expect(box.dataset.zoomed).toBe('false');
    const [reset, zoom] = box.querySelectorAll('button');
    act(() => zoom.click());
    expect(transform()).toContain('scale(2.5)');
    act(() => reset.click());
    expect(transform()).toBe('none');
    const wheel = (deltaY: number) => act(() => {
      // happy-dom's WheelEvent omits mouse coordinates.
      const event = new WheelEvent('wheel', { deltaX: 0, deltaY, cancelable: true });
      box.dispatchEvent(Object.assign(event, { clientX: 200, clientY: 200 }));
    });
    wheel(-120);
    expect(transform()).toContain('scale(1.28');
    wheel(3);
    expect(transform()).toContain('-3px');
    act(() => root.render(<Viewer id="two" move={() => reset.click()} />));
    expect(transform()).toBe('none');
  } finally {
    act(() => root.unmount());
    host.remove();
  }
});
