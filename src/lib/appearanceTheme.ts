import { isDark, useAppearanceStore } from '../stores/appearanceStore';
import { applyTheme } from './theme';

export * from './theme';

export const applyAppearance = (): void => {
  const state = useAppearanceStore.getState();
  applyTheme({ accent: state.accent, dark: isDark(state) });
};
