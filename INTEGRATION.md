# Integration guide for coding agents

The owner chose an independent export. GoonCave continues to own its UI until parity and public build access are verified. Changes here do not automatically update GoonCave.

## Find an existing component

Search INVENTORY.md for the component or its parent before creating a control. The original frontend/src path maps directly to src. For instance, import PanelChoice from `lus-design/features/shell/SearchPanel`. Nested private parts stay in their parent. Shared controls and theme helpers also have named exports from `lus-design`. Use `lus-design/helpers/lib/haptics` for a TypeScript helper. Keep event handlers and labels in the host.

Use the light, dark and system modes and the accent identifiers in src/lib/accents.ts. Keep the token definitions in src/index.css and the component selectors in src/app.css. Shared CSS includes animations, breakpoint rules, safe areas and reduced motion. Install listenForPresses once for standalone legacy .btn controls and call its returned cleanup on teardown. AppShell already installs it.

## Supply data

Agent choice pending confirmation. One browser application owns the current callback registry. Configure it before mounting data-backed views. Multiple hosts requiring different callbacks need isolated browser contexts. Configuration replaces the previous callbacks. Clear the query cache when changing users. The library stores UI preferences in origin-scoped storage. Use a separate origin for previews.

```tsx
import { configureViews } from 'lus-design';
import { TagSearchInput } from 'lus-design/features/library/TagSearchInput';

configureViews({
  actions: {
    suggestTags: async query => ({
      suggestions: ['sea', 'seaside'].filter(tag => tag.startsWith(query))
        .map(tag => ({ tag, files: 1 }))
    })
  }
});

export function Search({value, onChange}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return <TagSearchInput value={value} onChange={onChange} placeholder="Search tags" />;
}
```

See src/api.ts for the typed action contract derived from upstream and stories/Views.stories.tsx for QueryClientProvider, ConfirmProvider and router setup. Configure only the operations a view needs. Missing actions raise an error naming the callback. Provide getFileContentUrl for original media. Supply mediaBase without a trailing slash for relative thumbnails, or use ThumbnailMotion with a direct src. Media elements can load the URLs they receive, including third-party favicons. Copy public/site-logos to the host public directory for source cards.

Browser navigation, clipboard, local settings and media playback still use browser APIs. No native lock or background reporting starts automatically. Provide setLockAction from lus-design/helpers/features/app-lock/appLock for supported native hosts. CodePad handles visual input only. Authentication belongs to the host. Supply optional queueReads only when the host manages read history.

## Verify changes

Test the smallest component and its surrounding flow. Compare mobile and desktop at the same mode, accent, font and data. Include keyboard, touch, loading, empty and error states. Keep sample data synthetic. Never include a real profile, tokens, private media or a production transport in stories.

## Local component gallery

Start `npm run gallery` after `npm ci` and open http://127.0.0.1:6010. Restart the command after edits. The page uses the packaged stylesheet. Run `npm run build` first when changing styles.

The owner chose a category grid with a playground. Search includes the parts of composite components. Click a tile heading to open its playground. Test the live preview, switch widths and select a part to inspect its import and an example when available. Examples taken from the source can refer to values and callbacks supplied by their parent. The preview does not install updates, sign in or sync data. Use synthetic data only. Media and connections are limited to local resources.

Agent choice pending confirmation. The gallery groups related components by scenario and loads complex views in separate frames to isolate the router and action registry. Preview data comes from stories/sample.tsx and gallery/fixtures.ts. The catalog reads INVENTORY.md. After adding exports run `node inventory.mjs`, add their scenarios to gallery/catalog.ts and run `npm test`. The catalog test checks discoverability. Check actual rendering separately.
