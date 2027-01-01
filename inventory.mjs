import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import ts from 'typescript';

const rows = [];
for (const path of readdirSync('src', {recursive:true}).sort()) {
  if (!path.endsWith('.tsx') || path.endsWith('.test.tsx')) continue;
  const file = ts.createSourceFile(path,readFileSync('src/'+path,'utf8'),ts.ScriptTarget.Latest,true);
  const names = new Set();
  for (const statement of file.statements) {
    if (ts.isExportAssignment(statement)) names.add("default " + statement.expression.getText(file));
    if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
      for (const name of statement.exportClause.elements) names.add(name.name.text);
    }
    if (!statement.modifiers?.some(m => m.kind===ts.SyntaxKind.ExportKeyword)) continue;
    if (ts.isFunctionDeclaration(statement) && statement.name) names.add(statement.name.text);
    if (ts.isVariableStatement(statement)) for(const item of statement.declarationList.declarations) names.add(item.name.getText(file));
  }
  rows.push('| ['+path+'](src/'+path+') | '+ [...names].map(name=>'\x60'+name+'\x60').join(', ')+' |');
}
const svelte = readdirSync('src/svelte').filter(name => name.endsWith('.svelte')).sort();
writeFileSync('INVENTORY.md', [
  '# React modules', '',
  'GoonCave 4830c132 · '+rows.length+' modules. Paths match frontend/src. The application bootstrap main.tsx stays in the host.',
  '', 'Import from `lus-design/<path without .tsx>`. App is the default export. Internal components live with their parent.',
  '', '| Module | Runtime exports |','| --- | --- |', ...rows, '',
  '## Svelte 5 modules', '',
  'Import the default export from `lus-design/svelte/Name`. See [integration](INTEGRATION.md) for styles.', '',
  ...svelte.map(file => '- [' + file.slice(0, -7) + '](src/svelte/' + file + ')'), ''
].join('\n'));
