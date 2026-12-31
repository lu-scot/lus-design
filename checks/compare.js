import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { growth, removed, uncovered } from './policy.js';

const [base, sha] = process.argv.slice(2);
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const errors = removed(json(join(base,'package.json')).exports, json('package.json').exports);
const lines = {};
for (const [file, { statementMap, s }] of Object.entries(json('coverage/coverage-final.json'))) {
  const counts = lines[relative('.',file)] = {};
  for (const [id, loc] of Object.entries(statementMap)) {
    const n = loc.start.line;
    counts[n] = Math.min(counts[n] ?? Infinity, s[id]);
  }
}
const diff = execFileSync('git',['diff','-U0',sha,'HEAD','--','src','gallery','checks/policy.js',
  ':!*.test.*',':!*.d.ts',':!*.css'],{encoding:'utf8',maxBuffer: 16*1024*1024});
errors.push(...uncovered(diff,lines));
const packed = dir => JSON.parse(execFileSync('npm',['pack','--dry-run','--json','--ignore-scripts'],
  {cwd:dir,encoding:'utf8'}))[0];
const before = packed(base);
const after = packed('.');
console.log('Packed bytes:', before.size, '->', after.size);
if (growth(before.size, after.size, 1.1)) errors.push('Packed size increased over 10%');
const files = new Set(after.files.map(f => f.path));
const assertions = [];
for (const {path} of before.files) {
  if (!files.has(path)) errors.push('Missing published file: '+path);
  else if (/^src\/.*\.tsx?$/.test(path) && !path.endsWith('.d.ts')) {
    const module = path.replace(/\.tsx?$/, '');
    const old = JSON.stringify(join(base,module));
    const next = JSON.stringify('../'+module);
    assertions.push('const api'+assertions.length+': typeof import('+old+') = {} as typeof import('+next+');');
  }
}
writeFileSync('checks/compat.ts', assertions.join('\n'));
if (errors.length) throw Error('Review exports, size or uncovered lines: '+errors.join(', '));
