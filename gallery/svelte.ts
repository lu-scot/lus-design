import { mount } from 'svelte';
import { ACCENT_IDS } from '../src/lib/accents';
import { applyTheme } from '../src/lib/theme';
import '../src/tokens.css';
import '../src/light.css';
import '../src/svelte/controls.css';
import '../src/svelte/editor.css';
import SvelteExamples from './SvelteExamples.svelte';

const params = new URLSearchParams(location.search);
const accent = ACCENT_IDS.find(id => id === params.get('accent')) ?? 'tint-2';
applyTheme({ accent, dark: params.get('mode') !== 'light' });
mount(SvelteExamples, {
  target: document.getElementById('root')!,
  props: { name: params.get('name') ?? 'Button' }
});
