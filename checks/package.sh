set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
npm pack --silent --pack-destination "$dir"
cd "$dir"
npm init -y >/dev/null
npm install --ignore-scripts --no-audit ./*.tgz react@19 react-dom@19 vite@8 tailwindcss@4 @tailwindcss/vite@4
echo '<script type="module" src="/main.jsx"></script>' > index.html
cat > main.jsx <<'JS'
import 'lus-design/styles.css';
import { Button, Input, Switch } from 'lus-design';
import { PanelChoice } from 'lus-design/features/shell/SearchPanel';
console.log(Button, Input, Switch, PanelChoice);
JS
npx --no-install vite build

# Build the alternative source entry without importing the compiled reset.
echo '<link rel="stylesheet" href="/main.css"><div class="p-[137px]"></div>' > index.html
cat > vite.config.mjs <<'JS'
import tailwind from '@tailwindcss/vite';
export default { plugins: [tailwind()] };
JS
cat > main.css <<'CSS'
@import "lus-design/base.css";
@import "lus-design/components.css";
@source "./index.html";
CSS
npx --no-install vite build
grep -Fq -- '--spacing:' dist/assets/*.css
grep -Fq -- '--radius-sm:' dist/assets/*.css
grep -Fq 'padding:137px' dist/assets/*.css
grep -Fq '.focus-visible\:ring-\[3px\]' dist/assets/*.css
grep -Fq '.form-check-input' dist/assets/*.css
test "$(grep -o -- '--primary:' dist/assets/*.css | wc -l)" -eq 1
ls dist/assets/bricolage-grotesque-*.woff2 >/dev/null

# A Svelte-only entry must not bundle the React runtime, even transitively.
npm install --ignore-scripts --no-audit svelte@5 @sveltejs/vite-plugin-svelte@7
cat > vite.config.mjs <<'JS'
import { svelte } from '@sveltejs/vite-plugin-svelte';
export default {
  plugins: [svelte(), {
    name: 'svelte-only',
    generateBundle(_, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue;
        for (const path of Object.keys(chunk.modules)) {
          if (/\/node_modules\/(react|react-dom)\//.test(path)) this.error('Unexpected React dependency: ' + path);
        }
      }
    }
  }]
};
JS
echo '<main data-lu-svelte></main><script type="module" src="/main.js"></script>' > index.html
cat > main.js <<'JS'
import { mount } from 'svelte';
import 'lus-design/tokens.css';
import 'lus-design/svelte.css';
import 'lus-design/svelte-editor.css';
JS
# Keep every public entry reachable so tree shaking cannot hide a React import.
node --input-type=module >> main.js <<'JS'
import { readFileSync } from 'node:fs';
const inventory = readFileSync('node_modules/lus-design/INVENTORY.md', 'utf8');
const names = Array.from(inventory.matchAll(/src\/svelte\/(\w+)\.svelte/g), match => match[1]);
if (!names.length) throw Error('Missing Svelte inventory');
for (const name of names) console.log(`import ${name} from 'lus-design/svelte/${name}';`);
console.log(`window.examples = { ${names.join(', ')} };`);
console.log("mount(Button, { target: document.querySelector('main'), props: { 'aria-label': 'Save' } });");
JS
npx --no-install vite build
grep -Fq -- '--lu-light-page-background:' dist/assets/*.css
