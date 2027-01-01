import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import ts from 'typescript';
import { readFileSync, readdirSync } from 'node:fs';

function examples() {
  const snippets: Record<string, string> = {};
  for (const dir of ['stories', 'src']) {
    for (const path of readdirSync(dir, { recursive: true, encoding: 'utf8' }).sort()) {
      if (!path.endsWith('.tsx') || path.endsWith('.test.tsx')) continue;
      const file = ts.createSourceFile(
        path,
        readFileSync(dir + '/' + path, 'utf8'),
        ts.ScriptTarget.Latest,
        true
      );
      function visit(node: ts.Node) {
        if (ts.isJsxSelfClosingElement(node) || ts.isJsxElement(node)) {
          const tag = (ts.isJsxElement(node) ? node.openingElement : node).tagName.getText(file);
          if (/^[A-Z]/.test(tag) && !snippets[tag]) snippets[tag] = node.getText(file);
        }
        ts.forEachChild(node, visit);
      }
      visit(file);
    }
  }
  return snippets;
}
export default defineConfig({
  plugins: [
    react(),
    svelte(),
    {
      name: 'component-examples',
      resolveId: (id) => (id === 'virtual:examples' ? '\0' + id : null),
      load: (id) => (id === '\0virtual:examples' ? 'export default ' + JSON.stringify(examples()) : null)
    }
  ],
  build: { outDir: 'gallery-static', rolldownOptions: { input: ['index.html', 'svelte.html'] } }
});
