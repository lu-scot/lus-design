import { expect, it } from 'vitest';
import { growth, removed, uncovered } from './policy.js';

it('distinguishes uncovered changes from deletions and non-executable lines', () => {
  const patch = '+++ b/src/file.ts\n@@ -1 +2,3 @@\n-old\n+ok\n+bad\n+}\n@@ -7 +9 @@\n+bad';
  expect(uncovered(patch, { 'src/file.ts': {1:0,2:2,3:0,9:0} }))
    .toEqual(['src/file.ts:3','src/file.ts:9']);
});
it('rejects removed or redirected exports but permits additions', () => {
  expect(removed({a:'a', b:'b', c:'c'}, {b:'b', c:'new', d:'d'})).toEqual(['a','c']);
});
it('allows measurements up to the relative budget', () => {
  expect(growth(100, 120, 1.2)).toBe(false);
  expect(growth(100, 121, 1.2)).toBe(true);
});

it('rejects missed branches even if a statement on the same line ran', async () => {
  const { countsByLine } = await import('./policy.js');
  const start = {line: 12};
  const counts = countsByLine({
    statementMap:[{start}], s:[5], fnMap:[{decl:{start:{line:4}}}], f:[2],
    branchMap:[{locations:[{start},{start}]}], b:[[5,0]]
  });
  expect(counts).toEqual({4:2,12:0});
});
