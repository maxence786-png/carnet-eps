import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path) => readFileSync(resolve(process.cwd(), path), 'utf8');
const html = read('index.html');
const sw = read('sw.js');
const app = read('app.js');
const readme = read('README.md');

const version = html.match(/aria-label="Version ([^"]+)"/)?.[1];
assert.equal(version, '5.13', 'La version de l’en-tête doit être V5.13.');
assert.ok(html.includes('Carnet EPS · V5.13'), 'Le pied de page doit afficher V5.13.');
assert.ok(readme.startsWith('# Carnet EPS — Version 5.13'), 'Le README doit afficher V5.13.');
assert.ok(app.includes("appVersion:'5.13'"), 'Les sauvegardes doivent annoncer la version applicative V5.13.');
assert.ok(sw.includes('carnet-eps-v1-cache-51'), 'Le cache PWA doit être renouvelé.');

for (const match of html.matchAll(/<script\\b[^>]*\\bsrc=["']([^"']+)["']/g)) {
  const path = match[1].replace(/^\\.\\//, '');
  assert.ok(existsSync(resolve(process.cwd(), path)), 'Script référencé absent : ' + path);
}
const assetList = sw.match(/const ASSETS=\\[([^\\]]*)\\]/)?.[1] ?? '';
for (const match of assetList.matchAll(/["']([^"']+)["']/g)) {
  const path = match[1].replace(/^\\.\\//, '');
  assert.ok(path === '' || existsSync(resolve(process.cwd(), path)), 'Ressource PWA absente : ' + path);
}
assert.ok(!existsSync(resolve(process.cwd(), '.github/workflows/android-apk.yml')), 'Le workflow APK doit être absent.');
assert.ok(!existsSync(resolve(process.cwd(), 'capacitor.config.json')), 'La configuration Capacitor doit être absente.');
assert.ok(app.includes('function normalizeIdentity('), 'La normalisation des identités doit être présente.');
assert.ok(app.includes('setTimeout(()=>URL.revokeObjectURL(url),1500)'), 'L’URL de sauvegarde doit rester disponible pendant le téléchargement.');
console.log('Carnet EPS : contrôles statiques réussis.');
