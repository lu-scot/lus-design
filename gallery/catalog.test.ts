import { expect, it } from 'vitest';
import { entries, modules, filterEntries } from './catalog';
it('keeps every component reachable, including composite parts and routes', () => {
  const parts = entries.flatMap((e) => e.parts.map((p) => p.name));
  expect(modules.flatMap((m) => m.names).filter((n) => !parts.includes(n))).toEqual([]);
  expect(entries.filter((e) => !e.parts.length).map((e) => e.title)).toEqual([]);
  expect(filterEntries('Media', ' dialogtitle ').map((e) => e.title)).toEqual(['Dialog']);
  expect(filterEntries('Media', '').every((e) => e.group === 'Media')).toBe(true);
});
