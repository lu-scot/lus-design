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
