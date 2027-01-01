# Lu's Design

Build light and dark interfaces with shared React and Svelte components. Pick a control in the gallery, try it with the keyboard or touch, and copy its import into your app.

![Light and dark controls with a weekly selector, switches, download progress and accent colors](docs/components.webp)

[Component inventory](INVENTORY.md) · [Integration guide](INTEGRATION.md) · [React example](#react) · [Svelte example](#svelte)

## Try the gallery

Use Node 24 and npm 11. From a fresh clone run

```sh
npm ci
npm run gallery
```

Open [the gallery](http://127.0.0.1:6010). Choose **React / Svelte** and try the same button, input, select or switch in both frameworks. Search for `SwitchList` to explore a React settings list or `ReorderList` to try the Svelte editor.

For the React views, run `npm run storybook` and open [Storybook](http://localhost:6006). Controls shows interactive examples. Views uses sample data and memory history. Type “se” in Search, open the magnifying glass in Filters or change the theme in Appearance. The samples cover selected states. They do not implement account sign-in, storage services or synchronization.

## Install from GitHub

In a Vite project with React 19.3 or Svelte 5.61.1 or later in the 5.x series, run

```sh
npm install git+https://github.com/lu-scot/lus-design.git
```

Commit the consumer lockfile to pin the exact revision. Updates to this repository reach your app when you update the dependency.

### React

For TypeScript use React types matching the project and bundler module resolution. The package ships TSX source and compiled global CSS including Bricolage Grotesque. It targets client-side React. Load the stylesheet once, after any application reset. It styles the entire page, including native elements.

```tsx
import { Button, applyAppearance, useAppearanceStore } from 'lus-design';
import 'lus-design/styles.css';

applyAppearance();
const unsubscribe = useAppearanceStore.subscribe(applyAppearance);

export function ThemeButton() {
  const setMode = useAppearanceStore(s => s.setMode);
  return <Button onClick={() => setMode('dark')}>Dark mode</Button>;
}
```

Call `unsubscribe()` when tearing down the host. For a single component use `import { Button } from 'lus-design/components/ui/button'`. The theme follows the system by default. Explicit choices use browser local storage.

### Svelte

Use the Svelte Vite plugin. Import the styles once in your app entry and import individual components where you need them.

```svelte
<script>
  import 'lus-design/tokens.css';
  import 'lus-design/svelte.css';
  import Button from 'lus-design/svelte/Button';

  let saved = $state(false);
</script>

<div data-lu-svelte>
  <Button onclick={() => saved = true}>{saved ? 'Saved' : 'Save'}</Button>
</div>
```

The Svelte components follow the system theme. Load `lus-design/svelte-editor.css` with the editor if you use its editing controls.

## Checks

```sh
npm test
npm run check:svelte
npm run build
npm run catalog
node inventory.mjs
```

The build checks TypeScript and generates the shipped dist/styles.css. Commit regenerated CSS and inventory alongside source changes.

## Attribution

The original React components came from [GoonCave](https://github.com/lu-scot/gooncave/tree/4830c1321cae5f8276b906852e88dbdc5e3492b8/frontend/src). The source retains the upstream [GPL license](LICENSE). See [site logo credits](public/site-logos/README.md) for individual marks. The bundled typeface is Bricolage Grotesque, distributed under the [SIL Open Font License](FONT-LICENSE).
