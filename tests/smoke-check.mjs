import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path) => readFileSync(resolve(process.cwd(), path), 'utf8');
const html = read('index.html');
const sw = read('sw.js');
const app = read('app.js');
const readme = read('README.md');

assert.equal(html.match(/aria-label="Version ([^"]+)"/)?.[1], '5.13');
assert.ok(html.includes('Carnet EPS · V5.13'));
assert.ok(readme.startsWith('# Carnet EPS — Version 5.13'));
assert.ok(app.includes("appVersion:'5.13'"));
assert.ok(sw.includes('carnet-eps-v1-cache-51'));

for (const match of html.matchAll(/<script[^>]*src=["']([^"']+)["']/g)) {
  const path = match[1].startsWith('./') ? match[1].slice(2) : match[1];
  assert.ok(existsSync(resolve(process.cwd(), path)), 'Script référencé absent : ' + path);
}
const start = sw.indexOf('const ASSETS=[');
const end = sw.indexOf('];', start);
assert.ok(start >= 0 && end > start, 'Liste des ressources PWA introuvable.');
const assetList = sw.slice(start, end);
for (const match of assetList.matchAll(/["']([^"']+)["']/g)) {
  const path = match[1].startsWith('./') ? match[1].slice(2) : match[1];
  assert.ok(path === '' || existsSync(resolve(process.cwd(), path)), 'Ressource PWA absente : ' + path);
}
assert.ok(!existsSync(resolve(process.cwd(), '.github/workflows/android-apk.yml')));
assert.ok(!existsSync(resolve(process.cwd(), 'capacitor.config.json')));
assert.ok(app.includes('function normalizeIdentity('));
assert.ok(app.includes('setTimeout(()=>URL.revokeObjectURL(url),60000)'));
console.log('Carnet EPS : contrôles statiques réussis.');
