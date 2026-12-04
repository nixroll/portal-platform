import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
for (const file of ['app.js', 'selection-summary.js', 'booking-calendar.js', 'booking-dates.js', 'scripts/serve.mjs', 'scripts/check.mjs']) {
  const result = spawnSync(process.execPath, ['--check', resolve(root, file)], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
}
for (const file of ['index.html', 'styles.css', 'app.js']) {
  const source = readFileSync(resolve(root, file), 'utf8');
  assert(!source.includes('figma.com/api/mcp/asset'), `${file}: temporary asset URL`);
  for (const match of source.matchAll(/(?:src=\"|href=\"|url\(')(\.\/[^\"')]+)/g)) {
    assert(statSync(resolve(root, match[1].split(/[?#]/)[0])).size > 0, `Missing asset: ${match[1]}`);
  }
}
for (const file of readdirSync(resolve(root, 'assets'))) {
  if (!file.endsWith('.svg')) continue;
  const source = readFileSync(resolve(root, 'assets', file), 'utf8');
  const svg = source.match(/<svg\b[^>]*>/)?.[0];
  assert(svg, `Invalid SVG: ${file}`);
  console.log(`${file}: ${svg.match(/width="[^"]+"/)?.[0]}, ${svg.match(/height="[^"]+"/)?.[0]}`);
}
console.log('Syntax, local assets and SVG metadata: OK');
