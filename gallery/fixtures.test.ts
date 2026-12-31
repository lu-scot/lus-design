// @vitest-environment happy-dom
import { expect, it } from 'vitest';
import { actionsFor } from './fixtures';
import { needsDuplicateRescan } from '../src/features/library/galleryDuplicateStacks';
it('opens a file from the gallery fixture without triggering a duplicate scan', async () => {
  const actions = actionsFor('FileDetailPanel');
  const page = await actions.getFiles!();
  const file = await actions.getFile!('file-1');
  expect(file).toEqual(page.files[0]);
  expect(file?.thumbUrl).toBeTruthy();
  expect(needsDuplicateRescan(await actions.getDuplicateScanStatus!())).toBe(false);
  expect((await actionsFor('EmptyGallery').getFiles!()).files).toEqual([]);
});
it('keeps preferences local to each preview', async () => {
  const left = actionsFor('ExtraSettings'),
    right = actionsFor('ExtraSettings');
  await left.updateExtraSettings!({ starsEnabled: false });
  expect((await left.getExtraSettings!()).starsEnabled).toBe(false);
  expect((await right.getExtraSettings!()).starsEnabled).toBe(true);
});
