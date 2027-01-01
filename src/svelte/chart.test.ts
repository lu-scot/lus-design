import { describe, expect, it } from 'vitest';
import { indexAt, path, range } from './chart';

describe('chart', () => {
  it('leaves room around a steady line', () => {
    expect(range([[50, 50, null]], false, 20)).toEqual([40, 60]);
    expect(range([[30, 80]], false, 20)).toEqual([30, 80]);
    expect(range([[5]], true, 100)).toEqual([0, 100]);
    expect(range([[null], []], false, 20)).toEqual([0, 20]);
  });

  it('puts the newest value at the right and breaks the line at a gap', () => {
    expect(path([0, null, 10, 5], [0, 10], 5, false)).toBe('M25,100l0,0M75,0L100,50');
    expect(path([10, 5], [0, 10], 2, true)).toBe('M0,0L100,50L100,100L0,100Z');
    expect(path([], [0, 10], 5, true)).toBe('');
  });

  it('finds the sample under the pointer', () => {
    expect(indexAt(1, 3, 5)).toBe(2);
    expect(indexAt(0.5, 3, 5)).toBe(0);
    expect(indexAt(0, 3, 5)).toBeNull();
  });
});

it('draws isolated samples as finite round-capped points', () => {
  expect(path([5], [0, 10], 1, false)).toBe('M100,50l0,0');
  expect(path([null, 5, null], [0, 10], 3, false)).toBe('M50,50l0,0');
});
