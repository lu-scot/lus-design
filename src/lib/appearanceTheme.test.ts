// @vitest-environment happy-dom

import { Hct } from '@material/material-color-utilities';
import { describe, expect, it, vi } from 'vitest';

import { ACCENT_IDS } from './accents';
import { ACCENT_TOKEN_ROLES, accentScheme, applyAppearance, applyTheme } from './appearanceTheme';

import { useAppearanceStore } from '../stores/appearanceStore';

const luminance = (argb: number): number => {
  const { r, g, b } = { r: (argb >> 16) & 255, g: (argb >> 8) & 255, b: argb & 255 };
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a: number, b: number): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const grey = (percent: number): number => {
  const v = Math.round((percent / 100) * 255);
  return (255 << 24) | (v << 16) | (v << 8) | v;
};

// The surfaces text and controls sit on, from index.css.
const SURFACES = {
  dark: [0, 10, 12, 14, 18],
  light: [96, 100, 91, 90]
};

describe.each(['dark', 'light'] as const)('every accent in %s', (mode) => {
  const dark = mode === 'dark';
  it.each(ACCENT_IDS)('%s keeps its text and links readable', (accent) => {
    const scheme = accentScheme(accent, dark);
    // Text on a button filled with the accent.
    expect(contrast(scheme.primary, scheme.onPrimary)).toBeGreaterThanOrEqual(4.5);
    // Link text and the focus ring against every surface it sits on.
    for (const surface of SURFACES[mode]) {
      expect(contrast(scheme.primary, grey(surface))).toBeGreaterThanOrEqual(4.5);
    }
  });
});

it('writes only the accent tokens, never a surface', () => {
  expect(Object.keys(ACCENT_TOKEN_ROLES).sort()).toEqual(
    ['--accent-link', '--primary', '--primary-foreground', '--ring']
  );
  expect(Hct.fromInt(accentScheme('blue', true).primary).chroma).toBeGreaterThan(0);
});

describe('applyAppearance', () => {
  it('puts the chosen mode and colour on the page and the phone toolbar', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);
    document.documentElement.style.setProperty('--page-background', '0 0% 10%');

    useAppearanceStore.setState({ mode: 'dark', systemDark: false, accent: 'tint-2' });
    applyAppearance();
    const root = document.documentElement;
    expect(root.classList.contains('dark')).toBe(true);
    expect(root.style.colorScheme).toBe('dark');
    expect(root.style.getPropertyValue('--primary')).toMatch(/^\d+(\.\d)? \d+(\.\d)?% \d+(\.\d)?%$/);
    expect(meta.getAttribute('content')).toBe('hsl(0 0% 10%)');
    const darkPrimary = root.style.getPropertyValue('--primary');

    useAppearanceStore.setState({ mode: 'system', systemDark: false });
    applyAppearance();
    expect(root.classList.contains('dark')).toBe(false);
    expect(root.style.colorScheme).toBe('light');
    // The same colour has a darker tone on a light page.
    expect(root.style.getPropertyValue('--primary')).not.toBe(darkPrimary);
  });
});

it('applies host colour changes without changing the saved gallery theme', () => {
  const saved = useAppearanceStore.getState();
  const root = document.documentElement;
  const colours = new Set<string>();
  for (const dark of [true, false]) {
    for (const accent of ACCENT_IDS) {
      applyTheme({ accent, dark });
      expect(root.classList.contains('dark')).toBe(dark);
      colours.add(root.style.getPropertyValue('--primary'));
    }
  }
  expect(colours.size).toBe(ACCENT_IDS.length * 2);
  expect(useAppearanceStore.getState()).toBe(saved);
});

it('writes a valid HSL triple even when an accent role becomes neutral', () => {
  const ring = vi.spyOn(ACCENT_TOKEN_ROLES, '--ring').mockReturnValue(grey(100));
  try {
    applyTheme({ dark: false, accent: 'blue' });
    expect(document.documentElement.style.getPropertyValue('--ring')).toBe('0.0 0.0% 100.0%');
  } finally {
    ring.mockRestore();
    applyAppearance();
  }
});
