import type { Preview } from '@storybook/react-vite';
import { useLayoutEffect } from 'react';
import { applyAppearance, listenForPresses, useAppearanceStore } from '../src';
import '../styles.js';

export default {
  initialGlobals: { mode: 'system' },
  globalTypes: { mode: { toolbar: { title: 'Theme', items: ['light','dark','system'], dynamicTitle: true } } },
  decorators: [(Story, context) => {
    useLayoutEffect(() => {
      useAppearanceStore.setState({mode: context.globals.mode});
      applyAppearance();
      const unsubscribe = useAppearanceStore.subscribe(applyAppearance);
      const release = listenForPresses();
      return () => { unsubscribe(); release(); };
    }, [context.globals.mode]);
    return <Story />;
  }]
} satisfies Preview;
