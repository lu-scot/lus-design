set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
npm pack --silent --pack-destination "$dir"
cd "$dir"
npm init -y >/dev/null
npm install --ignore-scripts --no-audit ./*.tgz react@19 react-dom@19 vite@8
echo '<script type="module" src="/main.jsx"></script>' > index.html
cat > main.jsx <<'JS'
import 'lus-design/styles.css';
import { Button, Input, Switch } from 'lus-design';
import { PanelChoice } from 'lus-design/features/shell/SearchPanel';
console.log(Button, Input, Switch, PanelChoice);
JS
npx --no-install vite build
