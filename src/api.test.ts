import { expect, it, vi } from 'vitest';
import { api, API_BASE, configureViews, queueReads } from './api';

it('replaces host callbacks and clears the previous host on reconfiguration', async () => {
  const before = api.setStatistics;
  const send = vi.fn(() => true);
  configureViews({actions:{setStatistics: async value => value},mediaBase:'https://example.invalid',queueReads:send});
  expect(await before(true)).toBe(true);
  expect(await api.setStatistics(false)).toBe(false);
  expect(API_BASE).toBe('https://example.invalid');
  expect(queueReads?.(new Blob())).toBe(true);
  configureViews({actions:{}});
  expect(API_BASE).toBe('');
  expect(queueReads).toBeUndefined();
  await expect(api.setStatistics(true)).rejects.toThrow('actions.setStatistics');
  expect(() => api.getFileContentUrl('1')).toThrow('actions.getFileContentUrl');
});
