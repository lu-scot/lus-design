// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { writable, fromStore } from 'svelte/store';
import Search from './Search.svelte';
import ReorderList from './ReorderList.svelte';
import Notice from './Notice.svelte';
import Card from './Card.svelte';
import Figures from './Figures.svelte';
import Chart from './Chart.svelte';
import Logo from './Logo.svelte';
import Sheet from './Sheet.svelte';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Examples from '../../gallery/SvelteExamples.svelte';
import { closeOutside } from './outside';

function example(name: string) {
  const instance = mount(Examples, { target: document.body, props: { name } });
  flushSync();
  return instance;
}

let app: object | undefined;
afterEach(async () => {
  if (app) await unmount(app);
  app = undefined;
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('ignores a drag that started inside a dialog and detaches both listeners', () => {
  const dialog = document.createElement('dialog');
  const inside = dialog.appendChild(document.createElement('input'));
  const close = vi.spyOn(dialog, 'close');
  const detach = closeOutside(dialog);
  inside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  dialog.click();
  expect(close).not.toHaveBeenCalled();
  dialog.dispatchEvent(new PointerEvent('pointerdown'));
  dialog.click();
  expect(close).toHaveBeenCalledOnce();
  detach();
  dialog.click();
  expect(close).toHaveBeenCalledOnce();
});

it.each([
  ['Button', 'button'], ['Input', 'input[aria-label]'], ['Select', 'select[aria-label]'],
  ['Clock', 'time[datetime]'], ['Icon', 'button[aria-label] svg'], ['Logo', 'span'],
  ['Card', '.block'], ['Figures', 'dd'], ['Group', 'li'], ['Notice', 'button'],
  ['PageBar', 'nav [aria-current]'], ['Status', '[title]']
])('%s renders its content', (name, selector) => {
  app = example(name);
  expect(document.querySelector(selector)).toBeTruthy();
});

it('switches the accessible selection', () => {
  app = example('Segments');
  const options = document.querySelectorAll('button');
  options[1]!.click();
  flushSync();
  expect([...options].map(option => option.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
});

it('changes the switch through its native control', () => {
  app = example('Switch');
  const toggle = document.querySelector<HTMLInputElement>('[role=switch]')!;
  expect(toggle.checked).toBe(false);
  toggle.click();
  flushSync();
  expect(toggle.checked).toBe(true);
});

it('announces new messages in a live region', () => {
  app = example('Toast');
  document.querySelector('button')!.click();
  flushSync();
  expect(document.querySelector('[role=status]')?.textContent).toContain('Salvato');
});

it('opens a modal with a linked title and a working close action', () => {
  app = example('Sheet');
  document.querySelector('button')!.click();
  flushSync();
  const dialog = document.querySelector('dialog')!;
  expect(dialog.open).toBe(true);
  expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)?.textContent).toBe('Preferenze');
  const name = dialog.querySelector('input')!;
  name.value = 'Ada';
  name.dispatchEvent(new Event('input', { bubbles: true }));
  flushSync();
  expect(name.value).toBe('Ada');
  dialog.querySelector('button')!.click();
  flushSync();
  expect(dialog.open).toBe(false);
});

it('searches by typing and respects keyboard selection', () => {
  app = example('Search');
  const open = vi.spyOn(window, 'open').mockReturnValue(null);
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'o' }));
  flushSync();
  const dialog = document.querySelector('dialog')!;
  expect(dialog.open).toBe(true);
  dialog.querySelector('input')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  dialog.querySelector('form')!.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
  flushSync();
  expect(open).toHaveBeenCalledWith('#Video', '_blank', 'noreferrer');
});

it('reads the sample underneath a pointer and returns to the newest', () => {
  app = example('Chart');
  const plot = document.querySelector<HTMLElement>('.plot')!;
  plot.getBoundingClientRect = () => new DOMRect(0, 0, 100, 50);
  plot.dispatchEvent(new PointerEvent('pointermove', { clientX: 25, bubbles: true }));
  flushSync();
  expect(document.querySelector('dd')?.textContent).toBe('8');
  plot.dispatchEvent(new PointerEvent('pointercancel'));
  flushSync();
  expect(document.querySelector('dd')?.textContent).toBe('7');
  plot.dispatchEvent(new PointerEvent('pointerdown', { clientX: 0, bubbles: true }));
  flushSync();
  expect(document.querySelector('dd')?.textContent).toBe('2');
  plot.dispatchEvent(new PointerEvent('pointerleave'));
  flushSync();
  expect(document.querySelector('dd')?.textContent).toBe('7');
});

it('keeps focus on a moved entry and protects the last selection', async () => {
  app = example('ReorderList');
  const grip = document.querySelector('button')!;
  grip.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  await vi.waitFor(() => expect(document.activeElement).toBe(grip));
  const options = document.querySelectorAll('input');
  expect(options[0]!.value).toBe('Video');
  options[0]!.click();
  flushSync();
  expect(options[1]!.disabled).toBe(true);
});

it('advances the clock on resume', () => {
  vi.useFakeTimers();
  app = example('Clock');
  const before = document.querySelector('time')!.dateTime;
  vi.advanceTimersByTime(60_000);
  flushSync();
  const afterMinute = document.querySelector('time')!.dateTime;
  expect(afterMinute).not.toBe(before);
  vi.setSystemTime(Date.now() + 60_000);
  document.dispatchEvent(new Event('visibilitychange'));
  flushSync();
  expect(document.querySelector('time')!.dateTime).not.toBe(afterMinute);
});

it('falls back to initials when the image fails', () => {
  app = mount(Logo, { target: document.body, props: { name: 'Foto', icon: '/missing.svg', light: '/alt.svg' } });
  flushSync();
  expect(document.querySelector('source')?.srcset).toBe('/alt.svg');
  document.querySelector('img')!.dispatchEvent(new Event('error'));
  flushSync();
  expect(document.body.textContent).toContain('Fo');
});

it('positions an anchored sheet to the right when there is room', () => {
  app = mount(Sheet, { target: document.body, props: {
    title: 'Info', closeLabel: 'Close', beside: new DOMRect(10, 30, 20, 20),
    onclose: vi.fn(), children: createRawSnippet(() => ({ render: () => '<p>Info</p>' }))
  } });
  flushSync();
  expect(parseFloat(document.querySelector('dialog')!.style.getPropertyValue('--left'))).toBeGreaterThan(30);
});

it('shows a message when every sample is missing', () => {
  app = mount(Chart, { target: document.body, props: {
    lines: [{ label: 'Sample', values: [null] }], times: [12], least: 1, slots: 2,
    format: String, time: String, empty: 'Pending'
  } });
  expect(document.body.textContent).toContain('Pending');
});

it.each([{ loading: 'Loading' }, { error: 'Offline' }])('communicates figure state %o', state => {
  app = mount(Figures, { target: document.body, props: { items: [], ...state } });
  expect(document.body.textContent).toContain(Object.values(state)[0]);
});

it('requests the next page from the card', () => {
  const next = vi.fn();
  app = mount(Card, { target: document.body, props: {
    shape: 'service', name: 'Test', turn: { at: 0, pages: 2, label: 'Next', next }
  } });
  document.querySelector('button')!.click();
  expect(next).toHaveBeenCalledOnce();
});

it('commits a drag released over the reordered row exactly once', () => {
  const onchange = vi.fn();
  const checked = ['a', 'b'];
  app = mount(ReorderList, { target: document.body, props: {
    name: 'field', label: 'Rows', hint: 'Move', checked, onchange,
    items: checked.map(id => ({ id, label: id, moveLabel: id, value: id }))
  } });
  flushSync();
  const grip = document.querySelector('button')!;
  const list = document.querySelector('ol')!;
  list.setPointerCapture = vi.fn();
  grip.setPointerCapture = vi.fn();
  const pointer = (target: Element, type: string) =>
    target.dispatchEvent(new PointerEvent(type, { bubbles: true, clientY: 10, pointerId: 1 }));
  pointer(list, 'pointermove');
  pointer(grip, 'pointerdown');
  pointer(grip, 'pointerdown');
  pointer(grip, 'pointermove');
  flushSync();
  expect(document.querySelector('input')!.value).toBe('b');
  pointer(list.lastElementChild!, 'pointerup');
  pointer(list, 'lostpointercapture');
  expect(onchange).toHaveBeenCalledExactlyOnceWith(['b', 'a']);
  expect(list.setPointerCapture).toHaveBeenCalledWith(1);
});

it('includes the last checked row in form submissions', async () => {
  const form = document.body.appendChild(document.createElement('form'));
  try {
    app = mount(Examples, { target: form, props: { name: 'ReorderList' } });
    flushSync();
    form.querySelector('input')!.click();
    flushSync();
    expect(new FormData(form).getAll('metric')).toEqual(['Video']);
  } finally {
    await unmount(app!);
    app = undefined;
    form.remove();
  }
});

it('reports an empty search and clears the active match when typing', () => {
  app = example('Search');
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'o' }));
  flushSync();
  const field = document.querySelector('input')!;
  field.value = 'xyz';
  field.dispatchEvent(new Event('input', { bubbles: true }));
  flushSync();
  expect(document.querySelector('dialog')?.textContent).toContain('Nessun risultato');
  document.querySelector('form')!.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
  expect(document.querySelector('dialog')!.open).toBe(true);
  field.value = ' ';
  field.dispatchEvent(new Event('input', { bubbles: true }));
  flushSync();
  expect(document.querySelector('dialog li')).toBeNull();
});

it('wraps figures to the first page when there is no more room', () => {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(30);
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(60);
  const onpage = vi.fn();
  const props = {
    page: 1, onpage,
    items: ['a', 'b'].map(id => ({ id, label: id, value: id })),
    turn: undefined as { at: number; pages: number; next: () => void } | undefined
  };
  const bound = {
    ...props,
    get turn() { return props.turn; },
    set turn(value) { props.turn = value; }
  };
  app = mount(Figures, { target: document.body, props: bound });
  flushSync();
  expect(bound.turn?.pages).toBe(2);
  bound.turn!.next();
  expect(onpage).toHaveBeenCalledWith(0);
});

it.each(['editor', 'handled', 'modal', 'ARIA modal'])('leaves keystrokes to an active %s', kind => {
  app = example('Search');
  const target = document.createElement('div');
  const other = document.createElement('dialog');
  document.body.append(target, other);
  try {
    if (kind === 'editor') target.setAttribute('contenteditable', 'true');
    if (kind === 'modal') other.showModal();
    if (kind === 'ARIA modal') {
      target.setAttribute('role', 'dialog');
      target.setAttribute('aria-modal', 'true');
    }
    const event = new KeyboardEvent('keydown', { key: 'f', bubbles: true, cancelable: true });
    if (kind === 'handled') event.preventDefault();
    target.dispatchEvent(event);
    expect(document.querySelector<HTMLDialogElement>('.search')?.open).toBe(false);
  } finally {
    other.remove();
    target.remove();
  }
});

it('keeps Enter on a visible result when the list shrinks', () => {
  const values = fromStore(writable([
    { id: 'a', name: 'Art', link: '#a', icon: '/art.svg', icon_light: '/art-light.svg' },
    { id: 'b', name: 'Bars', link: '#b' }
  ]));
  const open = vi.spyOn(window, 'open').mockReturnValue(null);
  app = mount(Search, { target: document.body, props: {
    label: 'Find', empty: 'None', limit: 6, get items() { return values.current; }
  } });
  flushSync();
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
  flushSync();
  document.querySelector('input')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  flushSync();
  expect(document.querySelector('.active a')?.getAttribute('href')).toBe('#b');
  values.current = values.current.slice(0, 1);
  flushSync();
  expect(document.querySelector('.active a')?.getAttribute('href')).toBe('#a');
  expect(document.querySelector('source')?.srcset).toBe('/art-light.svg');
  document.querySelector('form')!.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
  expect(open).toHaveBeenCalledWith('#a', '_blank', 'noreferrer');
});

it('keeps an anchored sheet on screen after a viewport resize', () => {
  vi.spyOn(HTMLDialogElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 380, 240));
  vi.stubGlobal('innerWidth', 1800);
  vi.stubGlobal('innerHeight', 1000);
  try {
    app = mount(Sheet, { target: document.body, props: {
      title: 'Info', closeLabel: 'Close', beside: new DOMRect(1300, 640, 20, 20),
      onclose: vi.fn(), children: createRawSnippet(() => ({ render: () => '<p>Info</p>' }))
    } });
    flushSync();
    const style = document.querySelector('dialog')!.style;
    expect(parseFloat(style.getPropertyValue('--left'))).toBeGreaterThan(1300);
    vi.stubGlobal('innerWidth', 1024);
    vi.stubGlobal('innerHeight', 480);
    window.dispatchEvent(new Event('resize'));
    flushSync();
    expect(parseFloat(style.getPropertyValue('--left')) + 380).toBeLessThanOrEqual(1024);
    expect(parseFloat(style.getPropertyValue('--top')) + 240).toBeLessThanOrEqual(480);
  } finally {
    vi.unstubAllGlobals();
  }
});

it('aligns the current page when figure rows grow but the page count stays the same', () => {
  let resize!: () => void;
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { resize = callback; }
    observe() {}
    disconnect() {}
  });
  const height = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(60);
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(120);
  app = mount(Figures, { target: document.body, props: {
    page: 1, items: ['a', 'b'].map(id => ({ id, label: id, value: id }))
  } });
  flushSync();
  const list = document.querySelector('dl')!;
  expect(list.scrollTop).toBe(60);
  height.mockReturnValue(80);
  resize();
  flushSync();
  expect(list.scrollTop).toBe(80);
});

it('opens search by touch and accepts spaces inside the query', () => {
  app = example('Search');
  const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
  window.dispatchEvent(space);
  expect(space.defaultPrevented).toBe(false);
  const dialog = document.querySelector('dialog')!;
  expect(dialog.open).toBe(false);
  document.querySelector('button')!.click();
  flushSync();
  expect(dialog.open).toBe(true);
  const field = dialog.querySelector('input')!;
  const down = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true });
  field.dispatchEvent(down);
  expect(down.defaultPrevented).toBe(false);
  field.value = 'Foto ';
  field.dispatchEvent(new Event('input', { bubbles: true }));
  flushSync();
  expect(field.value).toBe('Foto ');
  const match = dialog.querySelector('a')!;
  expect(match.textContent).toContain('Foto');
  match.addEventListener('click', event => event.preventDefault());
  match.click();
  expect(dialog.open).toBe(false);
});

it('right aligns a shorter series with the timestamps', () => {
  app = mount(Chart, { target: document.body, props: {
    lines: [{ label: 'Sample', values: [1, 5] }], times: [1, 2, 3, 4], least: 1, slots: 4,
    format: String, time: String, empty: 'Pending'
  } });
  flushSync();
  expect(document.querySelector('dd')?.textContent).toBe('5');
  const plot = document.querySelector<HTMLElement>('.plot')!;
  plot.getBoundingClientRect = () => new DOMRect(0, 0, 300, 50);
  plot.dispatchEvent(new PointerEvent('pointermove', { clientX: 100, bubbles: true }));
  flushSync();
  expect(document.querySelector('dd')?.textContent).toBe('–');
});

it('tracks new rows within a fixed-height list and hides pagination during refresh', async () => {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(30);
  const height = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(30);
  const loading = fromStore(writable<string | undefined>(undefined));
  let turn: { at: number; pages: number; next: () => void } | undefined;
  app = mount(Figures, { target: document.body, props: {
    items: [{ id: 'a', label: 'A', value: '1' }],
    get loading() { return loading.current; },
    get turn() { return turn; },
    set turn(next) { turn = next; }
  } });
  flushSync();
  expect(turn).toBeUndefined();
  height.mockReturnValue(90);
  document.querySelector('dl')!.append(document.createElement('div'));
  await vi.waitFor(() => expect(turn?.pages).toBe(3));
  loading.current = 'Loading';
  flushSync();
  expect(turn).toBeUndefined();
});

it.each([
  ['Button', 'button', 'Salvato'],
  ['Notice', 'p', 'Aggiornato'],
  ['Status', '.dot', 'Fermo']
])('updates %s on activation', (name, selector, text) => {
  app = example(name);
  document.querySelector('button')!.click();
  flushSync();
  expect(document.querySelector(selector)?.textContent).toContain(text);
});

it('switches the current page and icon from their controls', async () => {
  app = example('PageBar');
  document.querySelectorAll('button')[1]!.click();
  flushSync();
  expect(document.querySelector('[aria-current]')?.textContent).toBe('Video');
  await unmount(app);
  app = example('Icon');
  const icon = document.querySelector('svg')!.innerHTML;
  document.querySelector('button')!.click();
  flushSync();
  expect(document.querySelector('svg')!.innerHTML).not.toBe(icon);
});

it('allows typed and selected values in the examples', async () => {
  app = example('Input');
  const input = document.querySelector('input')!;
  input.value = 'one';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  flushSync();
  expect(input.value).toBe('one');
  await unmount(app);
  app = example('Select');
  const select = document.querySelector('select')!;
  select.selectedIndex = 1;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  flushSync();
  expect(select.selectedOptions[0]?.textContent).toBe('Preferiti');
});

it('links the card title without making the whole card a control', () => {
  app = mount(Card, { target: document.body, props: { shape: 'bookmark', name: 'Album', link: '#album' } });
  flushSync();
  expect(document.querySelector('a[href="#album"]')?.textContent).toBe('Album');
});

it('announces an urgent notice', () => {
  app = mount(Notice, { target: document.body, props: {
    alert: true, children: createRawSnippet(() => ({ render: () => '<p>Offline</p>' }))
  } });
  flushSync();
  expect(document.querySelector('[role=alert]')?.textContent).toContain('Offline');
});

it('shows an icon alongside a figure that needs attention', () => {
  app = mount(Figures, { target: document.body, props: {
    items: [{ id: 'value', label: 'Value', value: '42', alert: true }]
  } });
  flushSync();
  expect(document.querySelector('dd svg')).toBeTruthy();
});

it('leaves the legend empty to the left of the first timestamp', () => {
  app = mount(Chart, { target: document.body, props: {
    lines: [{ label: 'Speed', sign: '↑', values: [9] }, { label: 'Other', values: [1] }], times: [12], least: 1, slots: 3,
    format: String, time: String, empty: 'Pending'
  } });
  flushSync();
  expect(document.querySelector('dt')?.textContent).toContain('↑');
  expect(document.querySelectorAll('.plot .area')).toHaveLength(1);
  const plot = document.querySelector<HTMLElement>('.plot')!;
  plot.getBoundingClientRect = () => new DOMRect(0, 0, 100, 50);
  plot.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, bubbles: true }));
  flushSync();
  expect(document.querySelector('dd')?.textContent).toBe('–');
});

it('ignores keyboard moves past the boundary and handles removal while moving', async () => {
  app = example('ReorderList');
  const grip = document.querySelector('button')!;
  const key = (key: string) => grip.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  key('Enter');
  key('ArrowUp');
  flushSync();
  expect(document.querySelector('button')).toBe(grip);
  key('ArrowDown');
  await unmount(app);
  app = undefined;
  expect(document.querySelector('ol')).toBeNull();
});

it('renders no stale control for an unknown gallery name', () => {
  app = example('Unknown');
  expect(document.body.children).toHaveLength(0);
});
