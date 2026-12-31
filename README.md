# Lu's Design

Private React library extracted from [GoonCave](https://github.com/lu-scot/gooncave/tree/4830c1321cae5f8276b906852e88dbdc5e3492b8/frontend/src).
Browse the [module inventory](INVENTORY.md) or [integration guide for agents](INTEGRATION.md).

## Preview

Use Node 24 and npm 11. From a fresh clone run

```sh
npm ci
npm run storybook
```

Open http://localhost:6006. Controls shows interactive examples. Views uses sample data and memory history. Type “se” in Search, open the magnifying glass in Filters or change the theme in Appearance. The samples cover selected states. They do not implement account sign-in, storage services or synchronization.

## Install from private GitHub

Use an account with repository access and a GitHub SSH key. In a React 19.3 Vite project run

```sh
npm install git+ssh://git@github.com/lu-scot/lus-design.git
```

Commit the consumer lockfile to pin the exact revision. For TypeScript use React types matching the project and bundler module resolution. The package ships TSX source and compiled global CSS including Bricolage Grotesque. It targets client-side React. Load the stylesheet once, after any application reset. It styles the entire page, including native elements.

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

## Checks

```sh
npm test
npm run build
npm run catalog
node inventory.mjs
```

The build checks TypeScript and generates the shipped dist/styles.css. Commit regenerated CSS and inventory alongside source changes. The catalog is for local preview. Keep it private.

## Attribution

The source retains the upstream [GPL license](LICENSE). See [site logo credits](public/site-logos/README.md) for individual marks. The bundled typeface is Bricolage Grotesque, distributed under the [SIL Open Font License](FONT-LICENSE).
