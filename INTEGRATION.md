# Lu's Design integration guide

[Gallery](#local-component-gallery) · [Installation](#install-from-github) · [React](#react) · [Svelte](#svelte) · [Checks](#verify-changes) · [Register an app](#register-an-app) · [Component inventory](INVENTORY.md)

## Local component gallery

Use Node 24 and npm 11. From a fresh clone run

```sh
npm ci
npm run gallery
```

Open [the gallery](http://127.0.0.1:6010). Choose **React / Svelte** and try the same button, input, select or switch in both frameworks. Search for `SwitchList` to explore a React settings list or `ReorderList` to try the Svelte editor.

For the React views, run `npm run storybook` and open [Storybook](http://localhost:6006). Explore interactive examples under **Controls**. The stories under **Views** use sample data and in-memory navigation. Type “se” in Search, open the magnifying glass in Filters or change the theme in Appearance.

After changing styles, run `npm run build` and restart the gallery to load the updated stylesheet.

Search includes the parts of composite components. Click a tile heading to open its playground. Test the live preview, switch widths and select a part to inspect its import and an example when available. Examples taken from the source can refer to values and callbacks supplied by their parent. The preview does not install updates, sign in or sync data. Use synthetic data only. Media and connections are limited to local resources.

## Install from GitHub

In a Vite project with React 19.3 or Svelte 5.61.1 or later in the 5.x series, run

```sh
npm install git+https://github.com/lu-scot/lus-design.git
```

Every new app must [register its own required check](#register-an-app) in Lu’s Design as part of adoption. Commit the lockfile to pin the exact revision. Check visual and functional parity before updating it. The owner selected 1.0.0 as the first stable integration baseline.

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

## Find an existing component

Search INVENTORY.md for the component or its parent before creating a control. The original frontend/src path maps directly to src. For instance, import PanelChoice from `lus-design/features/shell/SearchPanel`. Nested private parts stay in their parent. Shared controls and theme helpers also have named exports from `lus-design`. Use `lus-design/helpers/lib/haptics` for a TypeScript helper. Keep event handlers and labels in the host.

Use the light, dark and system modes and the accent identifiers in src/lib/accents.ts. Keep shared palette values in src/palette.css. React maps these in src/index.css and the lightweight theme maps them in src/tokens.css and src/light.css. Shared CSS includes animations, breakpoint rules, safe areas and reduced motion. Install listenForPresses once for standalone legacy .btn controls and call its returned cleanup on teardown. AppShell already installs it.

## Host CSS and theme

The owner chose one stylesheet pipeline per consumer. Load `lus-design/styles.css` once for the complete precompiled bundle. Alternatively, with the Tailwind 4 plugin, compile the following in a single stylesheet beside the host sources.

```css
@import "lus-design/base.css";
@import "lus-design/components.css";
@source ".";
```

The base entry provides Bricolage Grotesque, tokens, global defaults and Tailwind utilities from the library. Add the components entry for custom controls such as Switch and application layouts. The last line adds utilities found only in the host. Remove separate font, Tailwind and precompiled imports when using this pipeline.

If the host owns appearance preferences, import `applyTheme` from `lus-design/helpers/lib/theme`. Call `applyTheme({ accent, dark })` before first paint and when the host changes either value. Resolve system mode in the host. This entry does not initialize a second preference store or subscribe to system settings. Standalone previews keep `applyAppearance()` and the built-in store.

## Components across frameworks

The owner chose to maintain reusable controls here. Keep service calls, application state, routing and localized labels in the consumer. Search the gallery or open **React / Svelte** to compare controls. The gallery isolates Svelte styles in a separate document. The URL fragment keeps the selected framework and component across reloads and history navigation. The two frameworks have independent component APIs.

- React forms live in `lus-design/components/forms/Controls`. Use `SwitchList` with a controlled set of IDs and `SegmentedRadio` with a unique group name. Set `Sheet`'s `aria-labelledby` to its title ID. Unmount on dismissal or after the exit animation. With reduced motion, unmount directly. The host opens and closes `MediaDialog` through the native dialog ref.
- For a destructive question use `ConfirmProvider` with `role="alertdialog"`. Pass `shortcuts={null}` when the host does not use application shortcuts. Existing callers retain the default bindings. On browsers with CloseWatcher, system Back dismisses the active question. History navigation cancels pending requests. Native sheets host nested confirmations so that the question stays reachable. Dismissing a confirmation returns focus to its opener when focus has not moved elsewhere.
- Svelte 5 consumers import each component from `lus-design/svelte/<Name>`. Set `data-lu-svelte` on the host container to scope shared styles. Import `lus-design/tokens.css` before `lus-design/svelte.css`. Load `lus-design/svelte-editor.css` with the editor. The Svelte entry points compile without the React runtime. The host supplies the page reset, font and layout. `Search` accepts a trigger label for touch devices. `ReorderList` accepts initial selection and order, then reports changes to the host. `Input` supports string values. Use `Sheet` for responsive anchored panels.
- For a system theme with the default orange accent, React hosts can import `lus-design/tokens.css` after the component styles. Use `--destructive-text` on dark surfaces and `--destructive` behind white action labels. Keep the existing appearance pipeline for hosts that manage custom accents.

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

## Lock and update prompts with host state

The owner keeps native actions and persisted choices in the consuming app.
Search the gallery for `Controlled` to see these imports alongside the standard examples.
The controlled components take snapshots and callbacks through props. Their
imports neither create a store nor start queries. The original component
paths still connect to the library defaults for standalone views and the
interactive gallery.

Import each component from its own file under
`lus-design/features/app-lock/` or `lus-design/features/app-update/`.

- Pass `ControlledAppLockScreen` the host's `locked`, `android`, `checking`,
  `readLocks`, `onUnlocked` and `controls`. Use the same host state for
  `ControlledAppLockSetting`. Its `LockSettings` type extends the
  `UnlockControls` used by `ControlledUnlockForm` with the delay in
  milliseconds and actions to change the locks. Supply the biometric label
  as `name`, or null when unavailable. The host validates native replies,
  enforces digit limits and owns cooldowns and launch protection.
  Use the shared `CodeSheet` for every overlay so only the top keypad
  accepts input.
- Pass `ControlledUpdateCard` the host's `place`, `closedVersion`, `close`
  and update controls. Pass `ControlledUpdateDialog` the same controls
  plus `notesOpen`. The `UpdateControls` type in `ControlledUpdateStatus`
  contains the current release, install progress, `setNotesOpen` and
  the start and restart mutations. Keep polling and the dismissed version
  in the host so page and menu follow the same release.

## Menu and gallery with host state

The owner chose a shared fullscreen zoom handler for file and post viewers.
Attach the hook’s ref and handlers to the media wrapper. Keep the wrapper
mounted during a gesture. The hook updates `--file-detail-zoom` directly
while moving and reports changes to zoomed state to React. Changing the
item key or leaving fullscreen resets the transform.

The owner keeps routing, search, update checks and saved reading positions
in the host. The gallery examples still use the connected `AppMenu` and
`VirtualGalleryMasonry`. Search for their controlled variants to see the imports.

- Import `ControlledAppMenu` from `lus-design/features/shell/ControlledAppMenu`
  inside the TanStack router. Pass the current `pathname`, `feed`, `detailOpen`,
  `open`, `setOpen` and `canSwipeOpen`. When rendering gallery or Explore
  cards, source `open` and `setOpen` from `useAppMenuStore` in
  `lus-design/helpers/stores/appMenuStore`. The cards read that same store
  to distinguish a drawer moving the page from scrolling a video out of
  view. Close on route changes. Handle
  `onReselect(event, item)` in the host, preserving modified clicks. The
  settings marker follows `newer`. Both menus render `tip` and only the
  permanent sidebar renders `notice`.
- Import `useGalleryMasonry` and `ControlledVirtualGalleryMasonry` from
  `lus-design/features/library/ControlledVirtualGalleryMasonry`. Call
  `const layout = useGalleryMasonry(props)` with files, duplicate groups,
  settling state and column limit. Pass `layout.anchor` to the host's scroll
  restoration hook alongside the current location and paging callbacks.
  Render `<ControlledVirtualGalleryMasonry {...props} layout={layout} />` with
  the same layout so the anchor and tiles share one virtualizer.

The app shell wraps routed content in a single `main` landmark. Hosts
composing their own shell should keep the menu beside that landmark
and render the open file and its deferred comments inside it. Settings
groups the support, privacy and credit links in a named navigation landmark.

## Verify changes

```sh
npm audit --audit-level=high
npm run lint
npm test
npm run check:svelte
npm run build
npm run catalog
node inventory.mjs
```

The build checks TypeScript and generates the shipped `dist/styles.css`. Commit regenerated CSS and inventory alongside source changes.

Test the smallest component and its surrounding flow. Compare mobile and desktop at the same mode, accent, font and data. Include keyboard, touch, loading, empty and error states. Keep sample data synthetic. Never include a real profile, tokens, private media or a production transport in stories.

Agent choice pending confirmation. The gallery groups related components by scenario and loads complex views in separate frames to isolate the router and action registry. Preview data comes from stories/sample.tsx and gallery/fixtures.ts. The catalog reads INVENTORY.md. After adding exports run `node inventory.mjs`, add their scenarios to gallery/catalog.ts and run `npm test`. The catalog test checks discoverability. Check actual rendering separately.

## Pull request checks

The [Design workflow](.github/workflows/design.yml) runs on pull requests to `main` and manual dispatches. Branch protection requires the PR to be up to date and all required checks to pass.

### Package

The package job builds the library and Storybook, checks the generated CSS and inventory against Git, runs lint and Svelte diagnostics, and fails on high or critical npm advisories. Vitest measures TypeScript, TSX and Svelte code. The [coverage policy](checks/policy.js) rejects changed lines with an uncovered statement, function or branch in the report.

[Compatibility checks](checks/compare.js) compare shipped files, exports and runtime TypeScript signatures with the base commit. [Package tests](checks/package.sh) build clean Vite consumers with compiled CSS, Tailwind source CSS and Svelte. They check every published Svelte entry for React imports.

### Application compatibility

Each registered app runs in a separate job. The current checks cover [GoonCave](https://github.com/lu-scot/gooncave), [OneDL](https://github.com/lu-scot/one-dl) and [Lu’s Desk](https://github.com/lu-scot/lus-desk). A failure in one job leaves the others running.

Each job logs the app’s current `main` commit as `Consumer revision`. It packs the library revision under test, verifies that the frontend declares Lu’s Design, then updates only the disposable checkout. The job compares the tarball integrity with the new lockfile entry before running `npm ci`, type checking, the frontend test suite and the production build. Application repositories retain their own CI, backend tests, image builds and pinned versions.

Markdown-only PRs report the consumer checks without installing the apps. For a full run, select **Actions → Design → Run workflow**. Each rerun fetches the latest app commits. If a check fails, compare the logged revision with the prior run and test the same app commit with its original lockfile to distinguish a baseline failure from a library regression. Fix the regression and rerun the checks before merging.

### Register an app

**Every new application using Lu’s Design must have its own required CI check in this repository.** The owner requires this as part of adopting the package. Registration is manual. Installing the dependency alone does not create a job.

1. Pin a reviewed library revision in the app, commit its lockfile and verify the app’s own CI. The shared job expects the dependency on the app’s `main` branch.
2. In [design.yml](.github/workflows/design.yml), add a row under `jobs.consumer.strategy.matrix.include`. Set `app` to the repository slug under `lu-scot` and `types` to the npm script for type checking. For example, OneDL uses `typecheck` and Desk uses `check`.
3. The matrix assumes a public repository with a Node 24 project in `frontend/`, an npm lockfile, and `test` and `build` scripts. For other layouts or stacks, adapt the job to test the packed candidate with equivalent checks. For a private app, arrange isolated validation before onboarding. Keep private code and credentials out of public PR runners.
4. Open a PR in Lu’s Design. Verify that `consumer (<slug>)` runs on the expected app commit, verifies the candidate integrity and passes all three frontend steps.
5. In GitHub’s branch protection settings for `main`, add that exact check from GitHub Actions to the required checks before merging. Preserve the existing checks and the up-to-date requirement. Confirm the new check is listed as required. A matrix entry alone does not enforce the merge rule.
6. If the repository or job name changes, register and verify the replacement before retiring the old required name. Otherwise GitHub can wait for a check that no longer runs.

### Browser checks

Firefox compares the base and candidate galleries at 390, 790 and 1280 CSS pixels in light and dark modes. The browser job also exercises keyboard, touch, dialog dismissal and selection, text input and accessibility. The button example must pass axe. The comparison covers catalog tiles and checks for new axe findings relative to the base. The React / Svelte playground has separate interaction checks, including keyboard focus, reduced motion and long confirmation titles. Review screenshot differences in failed job artifacts. Only the repository owner can accept an intentional change by posting `/approve-visual <full-head-sha>` on the PR and rerunning the affected jobs. This regenerates comparison images for that run only. A new commit needs a new approval.

### Regression budgets and releases

The checks allow 10% packed size growth and 50% median gallery navigation time growth against the base on the same runner. The timing budget allows for shared runner variability. These are regression indicators, not absolute performance targets.

The owner chose to ship one behaviour per revision. Keep each consumer pinned until it is ready to adopt the whole update. Review the migration path before merging changes that require edits in consumers.

- **PATCH** fixes a defect, adjusts presentation or changes internals without a new capability. Centering Quick Button labels is a patch.
- **MINOR** adds a compatible capability that works on update. For example, the file tag field now completes names from the vocabulary. Choosing a suggestion fills the field and retains the category. Add saves the tag. Hosts without a suggestion service retain manual entry.
- **MAJOR** requires explicit owner approval for a breaking change or a substantial redesign. Document what each affected app must change.

Update the package and lockfile version together before merging. On main, the owner runs **Design** and selects the change from the latest published release. The default runs checks only. Manual runs compare against the latest published release. Review visual differences before entering the exact commit SHA for visual approval. For a major, enter the new tag as confirmation. The package, registered consumers and browser checks must all pass on the same revision. The workflow rejects a stale commit, wrong version or existing release or tag. It creates a draft for owner review. Only the owner publishes it. Update each app’s pin and lockfile separately after checking its screens.

For local browser comparisons, build both galleries with `npx vite build --config gallery.config.ts` in their respective checkouts. Set `BASE_DIR` to the absolute base checkout path and `TIMING_FILE` to a writable temporary file. With Playwright Firefox installed, run `REFERENCE=yes npm run check:browser -- -g compare --update-snapshots=all` and then `npm run check:browser -- --update-snapshots=none` with the same WIDTH and MODE.

## Concurrent prompts and code cooldowns

The owner requested both fixes. The agent chose arrival order for overlapping
confirmations. Each answer applies to one request. Unmounting the provider
cancels the remaining requests. Holding Enter cannot accept the next prompt.

Pass the optional `controls.retryAt` as a Unix timestamp in milliseconds.
Derive it from the validated remaining seconds on each native state or code
check response. Use zero when there is no wait. The standalone adapter
does this automatically via `createCodeCooldown` from
`lus-design/helpers/features/app-lock/codeCooldown`. Track state and check
requests when starting them. Reset after a successful biometric unlock or
code change if the host clears the delay. A late reply cannot replace a
newer result. Reopening the form uses the time left. The host
still decides whether a code is accepted. No extra native call is needed.

## Attribution

The original React components came from [GoonCave](https://github.com/lu-scot/gooncave/tree/4830c1321cae5f8276b906852e88dbdc5e3492b8/frontend/src). The source retains the upstream [GPL license](LICENSE). See [site logo credits](public/site-logos/README.md) for individual marks. The bundled typeface is Bricolage Grotesque, distributed under the [SIL Open Font License](FONT-LICENSE).

## Landscape cutouts

Use a full-width `.app-frame` with `viewport-fit=cover`. Its background extends behind the camera. Page content, drawer links and floating controls respect the horizontal safe area. Native hosts can supply `--cutout-left` and `--cutout-right` in CSS pixels on the root when the browser lacks these values. The larger inset wins on each side. The host controls status bar visibility. Portrait and bottom spacing stay unchanged.
