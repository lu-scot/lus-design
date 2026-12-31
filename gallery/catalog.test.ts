import { expect, it } from 'vitest';
import { entries, modules, filterEntries, playgroundEntry } from './catalog';
it('keeps every component reachable, including composite parts and routes', () => {
  const parts = entries.flatMap((e) => e.parts.map((p) => p.name));
  expect(modules.flatMap((m) => m.names).filter((n) => !parts.includes(n))).toEqual([]);
  expect(entries.filter((e) => !e.parts.length).map((e) => e.title)).toEqual([]);
  expect(filterEntries('Media', ' dialogtitle ').map((e) => e.title)).toEqual(['Dialog']);
  expect(filterEntries('Media', '').every((e) => e.group === 'Media')).toBe(true);
});

it('groups identical previews and exposes the host-driven import when searched', () => {
  expect(playgroundEntry('Unknown', '')).toBeUndefined();
  expect(playgroundEntry('UpdateCard', '')?.parts.map(p => p.name)).toEqual(['UpdateCard']);
  expect(playgroundEntry('AppLockScreen', 'unlock')?.parts.map(p => p.name)).toEqual(['AppLockScreen', 'UnlockForm']);
  const [entry] = filterEntries('Media', ' controlledunlock ');
  expect(playgroundEntry(entry.title, ' controlledunlock ')?.parts).toContainEqual({
    name: 'ControlledUnlockForm', path: 'features/app-lock/ControlledUnlockForm'
  });
});
