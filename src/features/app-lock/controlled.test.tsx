// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AppLockScreen } from './AppLockScreen';
import { AppLockSetting } from './AppLockSetting';
import { UnlockForm } from './UnlockForm';
import { CodePad } from './CodeSheet';
import { ControlledAppLockScreen } from './ControlledAppLockScreen';
import { ControlledAppLockSetting } from './ControlledAppLockSetting';
import { lockApi, setLockAction, useAppLockStore } from './appLock';

function fixture() {
  return {
    retryAt: 0, known: true, code: true, face: false, name: 'Touch ID' as string | null,
    minDigits: 2, maxDigits: 3, lockAfterMs: 120000,
    setLocks: vi.fn(), logDeveloper: vi.fn(),
    lockApi: {
      state: vi.fn().mockResolvedValue({ wait: 0 }),
      check: vi.fn().mockResolvedValue({ ok: true, wait: 0 }),
      biometric: vi.fn().mockResolvedValue({ ok: true }),
      set: vi.fn(), clear: vi.fn(), setFace: vi.fn()
    }
  };
}

let root: ReturnType<typeof createRoot>;
let controls: ReturnType<typeof fixture>;
const readLocks = vi.fn();
const onUnlocked = vi.fn();
const show = (checking = false) => act(() => root.render(
  <ControlledAppLockScreen controls={controls} locked android checking={checking}
    readLocks={readLocks} onUnlocked={onUnlocked} />
));
const settings = () => act(() => root.render(<ControlledAppLockSetting controls={controls} />));
const click = (label: string) => act(async () => {
  const button = Array.from(document.querySelectorAll('button, input')).find(
    el => el.textContent === label || el.getAttribute('aria-label') === label || el.id === label
  ) as HTMLElement | undefined;
  if (!button) throw new Error('Missing ' + label);
  button.click();
});
const type = async (keys: string) => {
  for (const key of keys) await act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key })); });
};
const visibility = () => act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
const text = () => document.body.textContent;

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout'] });
  document.body.innerHTML = '<div id="root"></div>';
  root = createRoot(document.getElementById('root')!);
  controls = fixture();
  vi.clearAllMocks();
});
afterEach(async () => {
  await act(() => root.unmount());
  vi.useRealTimers();
  setLockAction();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  useAppLockStore.setState(useAppLockStore.getInitialState(), true);
  document.body.replaceChildren();
});

it('keeps the Android cover in place before native settings arrive and offers a retry on failure', async () => {
  controls.known = false;
  await show(true);
  expect(text()).toContain('Opening your library');
  expect(document.querySelector('button')).toBeNull();
  await show();
  await click('Try again');
  expect(readLocks).toHaveBeenCalledOnce();
  expect(onUnlocked).not.toHaveBeenCalled();
});

it('respects host limits on both keyboard and keypad and unlocks only after acceptance', async () => {
  const api = controls.lockApi;
  api.check.mockRejectedValueOnce('Unavailable').mockResolvedValueOnce({ ok: false, wait: 0 });
  await show();
  await click('0');
  await click('Unlock');
  expect(api.check).not.toHaveBeenCalled();
  await type('123');
  await click('4');
  await click('Unlock');
  expect(api.check).toHaveBeenCalledWith('012');
  expect(text()).toContain('Unavailable');
  await click('Unlock');
  expect(text()).toContain('Wrong code');
  expect(onUnlocked).not.toHaveBeenCalled();
  await type('12');
  await click('Unlock');
  expect(onUnlocked).toHaveBeenCalledOnce();
});

it('rechecks the wait on foreground and keeps it when the host fails', async () => {
  controls.lockApi.check.mockResolvedValueOnce({ ok: false, wait: 61 });
  controls.lockApi.state.mockRejectedValueOnce(new Error('Unavailable'));
  await show();
  await type('12');
  await click('Unlock');
  expect(text()).toContain('2 min');
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(text()).toContain('1 min');
  const visible = vi.spyOn(document, 'visibilityState', 'get').mockReturnValueOnce('hidden');
  await visibility();
  expect(controls.lockApi.state).not.toHaveBeenCalled();
  visible.mockRestore();
  await visibility();
  expect(controls.logDeveloper).toHaveBeenCalledWith(expect.stringContaining('Unavailable'));
  await visibility();
  expect(text()).toContain('Enter your code');
});

it('asks for biometry once after display, handles fallback and logs the successful retry', async () => {
  controls.face = true;
  const biometric = controls.lockApi.biometric;
  biometric.mockResolvedValueOnce({ ok: false, trace: 'cancel', fallback: true })
    .mockResolvedValueOnce({ ok: false }).mockRejectedValueOnce(new Error('Offline'));
  await show();
  await visibility();
  await act(() => vi.advanceTimersByTimeAsync(40));
  expect(biometric).toHaveBeenCalledOnce();
  expect(text()).toContain('Enter your code');
  await click('Unlock with Touch ID');
  expect(text()).toContain('or enter your code');
  await click('Unlock with Touch ID');
  expect(text()).toContain('Offline');
  await click('Unlock with Touch ID');
  await act(() => vi.advanceTimersByTimeAsync(40));
  expect(onUnlocked).toHaveBeenCalledOnce();
  expect(controls.logDeveloper).toHaveBeenCalledWith(expect.stringContaining('Touch ID unlocked'));
});

it('offers a biometric retry without a keypad if code is disabled', async () => {
  Object.assign(controls, { face: true, code: false, name: null });
  controls.lockApi.biometric.mockResolvedValue({ ok: false });
  await show();
  await act(() => vi.advanceTimersByTimeAsync(40));
  expect(text()).toContain('Try again.');
  expect(text()).not.toContain('digits entered');
});

it('requires matching codes and verifies the other lock before saving', async () => {
  Object.assign(controls, { face: true, code: false, name: null });
  controls.lockApi.biometric.mockResolvedValueOnce({ ok: false });
  await settings();
  expect(text()).toContain('2 minutes away');
  await click('extra-appLock');
  await type('12');
  await click('Next');
  await type('13');
  await click('Turn on the code');
  expect(text()).toContain('did not match');
  await type('12');
  await click('Next');
  await type('12');
  await click('Turn on the code');
  expect(text()).toContain('Face ID did not unlock');
  expect(controls.lockApi.set).not.toHaveBeenCalled();
  await click('Turn on the code');
  expect(controls.lockApi.set).toHaveBeenCalledWith('12');
  expect(controls.setLocks).toHaveBeenCalledWith({ code: true });
});

it('does not clear a code when the host refuses the change', async () => {
  controls.lockApi.clear.mockRejectedValueOnce('Denied');
  await settings();
  for (const attempt of [1, 2]) {
    await click('extra-appLock');
    await type('12');
    await click('Turn off the code');
    if (attempt === 1) {
      expect(text()).toContain('Denied');
      expect(controls.setLocks).not.toHaveBeenCalled();
    }
  }
  expect(controls.setLocks).toHaveBeenCalledWith({ code: false });
});

it('checks the existing code before enabling biometrics and allows cancel', async () => {
  await settings();
  await click('extra-faceLock');
  await click('Cancel');
  expect(controls.lockApi.biometric).not.toHaveBeenCalled();
  await click('extra-faceLock');
  await type('12');
  await click('Continue');
  expect(controls.lockApi.setFace).toHaveBeenCalledWith(true);
  expect(controls.setLocks).toHaveBeenCalledWith({ face: true });
});

it('keeps biometrics off on rejection, then allows a retry and disable', async () => {
  controls.code = false;
  controls.lockApi.biometric.mockResolvedValueOnce({ ok: false });
  controls.lockApi.setFace.mockRejectedValueOnce(new Error('Denied'));
  await settings();
  await click('extra-faceLock');
  expect(text()).toContain('stays off');
  await click('extra-faceLock');
  expect(text()).toContain('Denied');
  await click('extra-faceLock');
  expect(controls.setLocks).toHaveBeenCalledWith({ face: true });
  controls.face = true;
  await settings();
  await click('extra-faceLock');
  await click('Unlock with Touch ID');
  expect(controls.lockApi.setFace).toHaveBeenCalledWith(false);
});

it('retains the original store-backed entry points and default keypad policy', async () => {
  await act(() => root.render(<AppLockScreen />));
  expect(text()).toBe('');
  await act(() => root.render(<AppLockSetting />));
  expect(text()).toContain('Code');
  await act(() => root.render(<UnlockForm submitLabel="Accept" onUnlocked={onUnlocked} />));
  expect(text()).toContain('Accept');
  await act(() => root.render(<CodePad value="" onChange={vi.fn()} submitLabel="Save" onSubmit={vi.fn()} />));
  expect(text()).toContain('4 to 12');
});

it('unlocks through the original action and store', async () => {
  setLockAction(async () => ({ ok: true, wait: 0 }));
  useAppLockStore.setState({ known: true, code: true, locked: true });
  await act(() => root.render(<AppLockScreen />));
  await type('1234');
  await click('Unlock');
  expect(useAppLockStore.getState().locked).toBe(false);
});

it('routes keyboard input only to the top sheet and restores the underlying form', async () => {
  const panel = <ControlledAppLockSetting controls={controls} />;
  await act(() => root.render(<>{panel}</>));
  await click('extra-appLock');
  await act(() => root.render(<>
    {panel}
    <ControlledAppLockScreen controls={controls} locked android checking={false}
      readLocks={readLocks} onUnlocked={onUnlocked} />
  </>));
  expect(document.getElementById('root')?.inert).toBe(true);
  await type('12');
  await click('Unlock');
  expect(onUnlocked).toHaveBeenCalledOnce();
  await act(() => root.render(<>{panel}</>));
  expect(text()).toContain('0 of 2 to 3 digits entered');
  expect(document.getElementById('root')?.inert).toBe(true);
  await click('Cancel');
  expect(document.getElementById('root')?.inert).toBe(false);
});

it('rejects a typed code above a newly reduced maximum on both keypad and keyboard', async () => {
  await show();
  await type('123');
  controls = { ...controls, maxDigits: 2 };
  await show();
  await click('Unlock');
  await act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); });
  expect(controls.lockApi.check).not.toHaveBeenCalled();
  await click('Delete last digit');
  await click('Unlock');
  expect(controls.lockApi.check).toHaveBeenCalledWith('12');
});

it('uses the current biometric action after the lock is drawn', async () => {
  controls.face = true;
  const previous = controls.lockApi.biometric;
  await show();
  controls = { ...fixture(), face: true };
  await show();
  await act(() => vi.advanceTimersByTimeAsync(40));
  expect(previous).not.toHaveBeenCalled();
  expect(controls.lockApi.biometric).toHaveBeenCalledOnce();
});

it('cancels the scheduled biometric request when the lock closes', async () => {
  controls.face = true;
  await show();
  await act(() => vi.advanceTimersByTimeAsync(16));
  await act(() => root.render(null));
  await act(() => vi.advanceTimersByTimeAsync(40));
  expect(controls.lockApi.biometric).not.toHaveBeenCalled();
});

it('waits for the foreground if the lock gets hidden before the request', async () => {
  controls.face = true;
  await show();
  const visibilityState = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  await visibility();
  await act(() => vi.advanceTimersByTimeAsync(40));
  expect(controls.lockApi.biometric).not.toHaveBeenCalled();
  visibilityState.mockReturnValue('visible');
  await visibility();
  await act(() => vi.advanceTimersByTimeAsync(40));
  expect(controls.lockApi.biometric).toHaveBeenCalledOnce();
});

it('restores a native cooldown even after the form opens and expires it across remounts', async () => {
  vi.useFakeTimers();
  await show();
  const retryAt = Date.now() + 61000;
  controls = { ...controls, retryAt };
  await show();
  expect(text()).toContain('2 min');
  await type('12');
  await click('Unlock');
  expect(controls.lockApi.check).not.toHaveBeenCalled();
  await act(() => root.render(null));
  await act(() => vi.advanceTimersByTimeAsync(1000));
  await show();
  expect(text()).toContain('1 min');
  for (let i = 0; i < 60; i++) await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(text()).toContain('Enter your code');
});

it('keeps the native deadline across standalone form openings', async () => {
  setLockAction(async () => ({ code: true, face: false, biometry: 'none', wait: 120 }));
  useAppLockStore.setState({ known: true, code: true, locked: true });
  await lockApi.state();
  await act(() => root.render(<AppLockScreen />));
  expect(text()).toContain('2 min');
});

it('ignores a delayed state response after a wrong code and clears the deadline on reset', async () => {
  const previous = Promise.withResolvers<unknown>();
  setLockAction(async action => action === 'state' ? previous.promise : { ok: false, wait: 120 });
  const read = lockApi.state();
  const deadline = () => useAppLockStore.getState().retryAt;
  await lockApi.check('1234');
  const current = deadline();
  previous.resolve({ code: true, face: false, biometry: 'none', wait: 0 });
  expect((await read).wait).toBe(120);
  expect(deadline()).toBe(current);
  await lockApi.biometric();
  expect(deadline()).toBe(current);
  await lockApi.clear();
  expect(deadline()).toBe(0);
  await lockApi.check('1234');
  await lockApi.set('2345');
  expect(deadline()).toBe(0);
  await lockApi.check('2345');
  setLockAction(async () => ({ ok: true }));
  await lockApi.biometric();
  expect(deadline()).toBe(0);
});

it('shows the remaining wait alongside biometric failure and catches up after sleep', async () => {
  vi.useFakeTimers();
  controls.face = true;
  controls.retryAt = Date.now() + 120000;
  controls.lockApi.biometric.mockResolvedValue({ ok: false });
  controls.lockApi.state.mockRejectedValue(new Error('Unavailable'));
  await show();
  await click('Unlock with Touch ID');
  expect(text()).toContain('Touch ID did not unlock');
  expect(text()).toContain('2 min');
  vi.setSystemTime(Date.now() + 130000);
  await visibility();
  await type('12');
  await click('Unlock');
  expect(onUnlocked).toHaveBeenCalledOnce();
});

it('discards a late reply when an older host restores a store without a deadline', async () => {
  const pending = Promise.withResolvers<unknown>();
  setLockAction(async action => action === 'state' ? pending.promise : {});
  const read = lockApi.state();
  await lockApi.clear();
  useAppLockStore.setState({ retryAt: undefined });
  pending.resolve({ code: true, face: false, biometry: 'none', wait: 120 });
  expect((await read).wait).toBe(0);
});

it('keeps a newer host deadline when an older foreground response arrives', async () => {
  const pending = Promise.withResolvers<{ wait: number }>();
  controls.lockApi.state.mockReturnValue(pending.promise);
  controls.retryAt = Date.now() + 30000;
  await show();
  await visibility();
  controls.retryAt = Date.now() + 120000;
  await show();
  await act(async () => pending.resolve({ wait: 0 }));
  expect(text()).toContain('2 min');
});

it('rejects synchronous bridge failures through the lock promises', async () => {
  setLockAction(() => { throw new Error('Unavailable'); });
  await expect(lockApi.state()).rejects.toThrow('Unavailable');
  await expect(lockApi.check('1234')).rejects.toThrow('Unavailable');
});
