#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { classes, paletteSheets, PALETTE_DIR, SHIPPED, standaloneCss, version } from './build.mjs';
import { loadTokens } from './tokens-lib.mjs';
import { buildDesignMd, designTargets } from './design-md.mjs';
import { pageIsCurrent } from './build-page.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PLUGIN = join(ROOT, 'plugins', 'documentation');
const errors = [];
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: ROOT, stdio: 'inherit', ...opts });

function files(dir, pred = () => true) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...files(p, pred));
    else if (pred(p)) out.push(p);
  }
  return out;
}

run('node', ['scripts/check-tokens.mjs'], { stdio: ['inherit', 'ignore', 'inherit'] });
run('node', ['scripts/check-css.mjs', ...files(join(ROOT, 'system', 'css')).map((f) => relative(ROOT, f)), 'plugins/documentation/skills/grill/page/src/page.css']);
if (!pageIsCurrent()) errors.push('la página del camino no coincide con sus fuentes: ejecuta npm run build');

for (const item of SHIPPED) {
  const src = join(ROOT, 'system', item);
  for (const f of statSync(src).isFile() ? [src] : files(src)) {
    const rel = relative(join(ROOT, 'system'), f);
    let copy;
    try { copy = readFileSync(join(PLUGIN, 'skills', 'site', 'system', rel)); } catch { errors.push(`falta plugins/documentation/skills/site/system/${rel}: ejecuta npm run build`); continue; }
    if (!copy.equals(readFileSync(f))) errors.push(`plugins/documentation/skills/site/system/${rel} no coincide con system/${rel}: ejecuta npm run build`);
  }
}
const shippedVersion = readFileSync(join(PLUGIN, 'skills', 'site', 'system', 'VERSION'), 'utf8').trim();
if (shippedVersion !== version()) errors.push(`el plugin lleva el sistema v${shippedVersion} y package.json dice v${version()}`);
const listed = JSON.parse(readFileSync(join(PLUGIN, 'skills', 'check', 'classes.json'), 'utf8'));
if (JSON.stringify(listed) !== JSON.stringify(classes())) errors.push('skills/check/classes.json no coincide con las hojas: ejecuta npm run build');
if (readFileSync(join(ROOT, 'system', 'standalone.css'), 'utf8') !== standaloneCss()) errors.push('system/standalone.css no coincide con tokens.json y las hojas: ejecuta npm run build');
{
  const sheets = paletteSheets();
  for (const p of sheets) {
    let got;
    try { got = readFileSync(join(ROOT, 'system', p.file), 'utf8'); } catch { errors.push(`falta system/${p.file}: ejecuta npm run build`); continue; }
    if (got !== p.css) errors.push(`system/${p.file} no coincide con tokens.json y las hojas: ejecuta npm run build`);
  }
  const want = new Set(sheets.map((p) => relative(PALETTE_DIR, p.file)));
  for (const f of readdirSync(join(ROOT, 'system', PALETTE_DIR))) if (!want.has(f)) errors.push(`system/${PALETTE_DIR}/${f} sobra: ejecuta npm run build`);
}
const tokensVersion = JSON.parse(readFileSync(join(ROOT, 'system', 'tokens.json'), 'utf8')).version;
if (tokensVersion !== version()) errors.push(`system/tokens.json dice v${tokensVersion} y package.json, v${version()}`);
for (const name of ['documentation', 'diagrams']) {
  const m = JSON.parse(readFileSync(join(ROOT, 'plugins', name, '.claude-plugin', 'plugin.json'), 'utf8'));
  if (m.version !== version()) errors.push(`plugins/${name} declara v${m.version}; package.json, v${version()}`);
}

{
  const tokens = loadTokens();
  const targets = designTargets(tokens);
  for (const d of targets) {
    let got;
    try { got = readFileSync(join(ROOT, 'system', 'design', d.file), 'utf8'); } catch { errors.push(`falta system/design/${d.file}: ejecuta npm run build`); continue; }
    if (got !== buildDesignMd(tokens, d.theme, d.palette)) errors.push(`system/design/${d.file} no coincide con tokens.json: ejecuta npm run build`);
  }
  const want = new Set(targets.map((d) => d.file));
  for (const f of readdirSync(join(ROOT, 'system', 'design'))) if (!want.has(f)) errors.push(`system/design/${f} sobra: ejecuta npm run build`);
}

const pages = [
  ...files(join(ROOT, 'examples'), (f) => f.endsWith('.html') && !f.includes(`${join('docs', 'design-system')}`)),
  ...files(join(ROOT, 'plugins', 'diagrams', 'skills', 'diagram', 'examples'), (f) => f.endsWith('.html')),
];
try { run('node', [join(PLUGIN, 'skills', 'check', 'scripts', 'delphos-check'), ...pages.map((f) => relative(ROOT, f))], { stdio: ['inherit', 'ignore', 'inherit'] }); }
catch { errors.push('delphos-check encuentra fallos (arriba)'); }

try {
  run('uv', ['run', '--quiet', '--no-project', '--with', 'markdown', 'python', join(PLUGIN, 'skills', 'site', 'scripts', 'site.py'), 'build', '--root', 'examples/sample-project', '--check'], { stdio: ['inherit', 'ignore', 'inherit'] });
} catch { errors.push('el sitio del ejemplo no está al día: ejecuta npm run example'); }

try {
  run('uv', ['run', '--quiet', '--no-project', '--with', 'pytest', '--with', 'markdown-it-py', '--with', 'mdit-py-plugins', '--with', 'pyyaml', 'python', '-m', 'pytest', '-q', 'tests/site-md'], { stdio: ['inherit', 'ignore', 'inherit'] });
} catch { errors.push('las pruebas de site-md fallan: uv run … pytest tests/site-md'); }

try { run('node', ['scripts/test-publish-draft.mjs'], { stdio: ['inherit', 'ignore', 'inherit'] }); }
catch { errors.push('las pruebas de publish-draft fallan: node scripts/test-publish-draft.mjs'); }

try { run('node', ['scripts/test-release-tag.mjs'], { stdio: ['inherit', 'ignore', 'inherit'] }); }
catch { errors.push('las pruebas del aviso del tag fallan: node scripts/test-release-tag.mjs'); }

try { run('node', ['scripts/test-single.mjs'], { stdio: ['inherit', 'ignore', 'inherit'] }); }
catch { errors.push('las pruebas de un solo fichero fallan: node scripts/test-single.mjs'); }

try { run('node', ['--test', 'scripts/test-camino.mjs'], { stdio: ['inherit', 'ignore', 'inherit'] }); }
catch { errors.push('las pruebas del camino fallan: node --test scripts/test-camino.mjs'); }

{
  const CDN = `https://cdn.jsdelivr.net/gh/AS-prog/asprog-design-system@v${version()}/system`;
  const tmp = mkdtempSync(join(tmpdir(), 'site-cdn-'));
  try {
    cpSync(join(ROOT, 'examples', 'sample-project'), tmp, { recursive: true, filter: (f) => !f.includes(join('docs', 'design-system')) });
    const toml = join(tmp, 'docs', 'site', 'site.toml');
    const text = readFileSync(toml, 'utf8');
    writeFileSync(toml, /^system\s*=/m.test(text) ? text.replace(/^system\s*=.*$/m, `system = "${CDN}"`) : text.replace(/^\[project\]$/m, `[project]\nsystem = "${CDN}"`));
    const site = (...a) => execFileSync('uv', ['run', '--quiet', '--no-project', '--with', 'markdown', 'python', join(PLUGIN, 'skills', 'site', 'scripts', 'site.py'), ...a, '--root', tmp], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
    site('vendor');
    if (files(tmp).some((f) => f.includes('design-system'))) errors.push('site.py vendor con system como URL ha copiado el sistema');
    site('build');
    site('new', 'document', 'registro/prueba/nueva.html', '--title', 'Nueva');
    const mapped = files(tmp, (f) => f.endsWith('.html'));
    for (const f of mapped) {
      const src = readFileSync(f, 'utf8');
      if (/design-system\/v\d/.test(src)) errors.push(`con system como URL, ${relative(tmp, f)} aún enlaza una copia del sistema`);
    }
    const index = readFileSync(join(tmp, 'index.html'), 'utf8');
    for (const want of ['/tokens.css', '/css/base.css', '/css/document.css', '/css/library.css', '/js/library-fold.js']) {
      if (!index.includes(CDN + want)) errors.push(`con system como URL, index.html no enlaza ${CDN + want}`);
    }
    if (!readFileSync(join(tmp, 'registro', 'prueba', 'nueva.html'), 'utf8').includes(`${CDN}/tokens.css`)) errors.push('site.py new no pone la URL del sistema en la plantilla');
    try { run('node', [join(PLUGIN, 'skills', 'check', 'scripts', 'delphos-check'), join(tmp, 'index.html')], { stdio: ['inherit', 'ignore', 'inherit'] }); }
    catch { errors.push('delphos-check no acepta la portada con el sistema en jsDelivr'); }
  } catch (e) { errors.push(`site.py con system como URL falla: ${e.stderr?.toString().trim() || e.message}`); }
  finally { rmSync(tmp, { recursive: true, force: true }); }
}

if (errors.length) { console.error('\n' + errors.map((e) => '✗ ' + e).join('\n')); process.exit(1); }
console.log(`✓ sistema v${version()}: tokens, hojas, plugin, ejemplo y diagramas correctos (${pages.length} páginas revisadas)`);
