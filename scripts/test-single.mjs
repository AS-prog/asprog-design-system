#!/usr/bin/env node
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKILLS = join(ROOT, 'plugins', 'documentation', 'skills');
const CHECK = join(SKILLS, 'check', 'scripts', 'delphos-check');
const SINGLE = join(SKILLS, 'single', 'scripts', 'single-html');
const EXAMPLES = join(ROOT, 'examples', 'single');

const node = (...args) => spawnSync('node', args, { encoding: 'utf8' });
const check = (file, ...flags) => node(CHECK, file, ...flags);

const FILL = {
  'una frase: de qué trata': 'Un informe de prueba en un solo fichero.',
  brand: 'riego',
  'área': 'pruebas',
  date: '2026-11-28',
  'borrador | revisado | vigente | archivado': 'borrador',
  'Sección 1': 'Qué mide',
  'figura: figure.figwrap de la skill diagram, con title y desc': '<figure class="figwrap"><svg role="img" viewBox="0 0 10 10"><title>Caja</title><desc>Una caja.</desc><rect class="d-box" x="1" y="1" width="8" height="8"/></svg><figcaption>Una caja.</figcaption></figure>',
  texto: 'El controlador lee la humedad cada diez minutos.',
  'Fuente: ruta.md o enlace': 'Fuente: informe.md',
};
const fill = (html) => html.replace(/\{\{([^}]*)\}\}/g, (_, k) => FILL[k] ?? k);

const DIAGRAM = `<figure class="figwrap"><svg role="img" viewBox="0 0 10 10"><title>Caja</title><desc>Una caja.</desc><rect class="d-box" x="1" y="1" width="8" height="8"/></svg><figcaption>Una caja.</figcaption></figure>`;

const tmp = mkdtempSync(join(tmpdir(), 'single-'));
try {
  const file = join(tmp, 'informe.html');
  let r = node(SINGLE, 'new', file, '--title', 'Informe de riego');
  assert.equal(r.status, 0, r.stderr);
  const page = fill(readFileSync(file, 'utf8')).replace('</article>', `${DIAGRAM}\n</article>`);
  writeFileSync(file, page);
  assert.match(page, /^<!doctype html>/, 'el destino file lleva su documento completo');
  assert.match(page, /fonts=cdn/, 'el destino file pide las fuentes a jsDelivr por defecto');
  const urls = [...page.matchAll(/https?:\/\/[^"')\s]+/g)].map((m) => m[0]);
  assert.ok(urls.length > 0 && urls.every((u) => /^https:\/\/cdn\.jsdelivr\.net\/gh\/AS-prog\/asprog-design-system@v\d+\.\d+\.\d+\/system\/fonts\/[\w-]+\.woff2$/.test(u)), `el destino file solo pide las woff2 al tag del sistema:\n${urls.join('\n')}`);
  assert.ok(page.length < 120000, `con fuentes cdn la página pesa poco (${page.length} bytes)`);
  assert.doesNotMatch(page, /data-theme="auto"/, 'el destino file no fija data-theme');
  r = check(file);
  assert.equal(r.status, 0, `la página generada pasa delphos-check:\n${r.stderr}`);
  r = check(file, '--single');
  assert.equal(r.status, 0, `y también con --single:\n${r.stderr}`);

  r = node(SINGLE, 'build', file);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(file, 'utf8'), page, 'single-html build no cambia una página al día');

  const offline = join(tmp, 'sin-red.html');
  r = node(SINGLE, 'new', offline, '--title', 'Informe de riego', '--fonts', 'embed');
  assert.equal(r.status, 0, r.stderr);
  const embedded = fill(readFileSync(offline, 'utf8'));
  assert.match(embedded, /fonts=embed/, 'con --fonts embed las fuentes van dentro');
  assert.doesNotMatch(embedded, /https?:\/\//, 'con --fonts embed no pide nada a la red');
  writeFileSync(offline, embedded);
  r = check(offline);
  assert.equal(r.status, 0, `la página con las fuentes dentro pasa delphos-check:\n${r.stderr}`);

  const bad = (name, html, rule) => {
    const f = join(tmp, name);
    writeFileSync(f, html);
    const res = check(f);
    assert.equal(res.status, 2, `${name} debería fallar`);
    assert.match(res.stderr, new RegExp(`regla ${rule}:`), `${name} falla por la regla ${rule}:\n${res.stderr}`);
  };
  bad('var-attr.html', page.replace('<rect class="d-box"', '<rect fill="var(--ink)"'), 2);
  bad('cdn-link.html', page.replace('</title>', '</title>\n<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/x@1.0.0/x.css" />'), 4);
  bad('script-src.html', page.replace('</title>', '</title>\n<script src="https://cdn.jsdelivr.net/npm/x@1.0.0/x.js"></script>'), 3);
  bad('local-img.html', page.replace('</article>', '<img src="figura.png" alt="Figura" />\n</article>'), 3);
  bad('edited-style.html', page.replace('--ink: #1f2be0;', '--ink: #000000;'), 1);
  bad('no-figure.html', page.replace(/<figure\b[\s\S]*?<\/figure>/g, ''), 10);
  bad('out-of-box.html', page.replace('<rect class="d-box" x="1" y="1" width="8" height="8"/>', '<rect class="d-box" x="1" y="1" width="20" height="8"/>'), 11);
  bad('no-doctype.html', page.replace(/^<!doctype html>\n/i, ''), 5);
  bad('two-blocks.html', page.replace('</head>', '<!-- single:style v0 fonts=embed sha256=0 --><!-- /single:style -->\n</head>'), 1);

  const plain = join(tmp, 'plain.html');
  writeFileSync(plain, readFileSync(join(ROOT, 'examples', 'sample-project', 'tecnica', 'lector-sensores', 'lector-sensores.html'), 'utf8'));
  r = check(plain, '--single');
  assert.equal(r.status, 2, 'una página del sitio no pasa como un solo fichero');

  const art = join(tmp, 'artefacto.html');
  r = node(SINGLE, 'new', art, '--title', 'Informe de riego', '--target', 'artifact');
  assert.equal(r.status, 0, r.stderr);
  const artifact = fill(readFileSync(art, 'utf8'));
  writeFileSync(art, artifact);
  assert.match(artifact, /^<!doctype html>/i, 'un artefacto empieza por <!doctype html>');
  for (const tag of [/<html\b/i, /<head>/i, /<body\b/i]) assert.match(artifact, tag, 'un artefacto lleva su documento entero');
  assert.match(artifact, /<title>Informe de riego<\/title>/, 'un artefacto lleva su <title>');
  assert.match(artifact, /fonts=google/, 'un artefacto toma las fuentes de Google por defecto');
  assert.match(artifact, /setAttribute\('data-theme', t === 'dark' \? 'dark' : 'light'\)/, 'un artefacto arranca en tema claro salvo que la persona eligiera el oscuro');
  r = check(art);
  assert.equal(r.status, 0, `el artefacto pasa delphos-check:\n${r.stderr}`);

  const standalone = readFileSync(join(ROOT, 'system', 'standalone.css'), 'utf8');
  assert.doesNotMatch(standalone, /@page\s*\{/, 'standalone.css no fija un @page global que rompa la impresión de documentos');
  assert.match(standalone, /@page\s+delphos-slide\s*\{/, 'standalone.css nombra el @page de las diapositivas');

  const styleBlock = page.match(/<!-- single:style[\s\S]*?<!-- \/single:style -->/)[0];
  const deckSingle = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>Presentación en un solo fichero</title>
    <meta name="description" content="Prueba de diapositivas en un solo fichero." />
    ${styleBlock}
  </head>
  <body class="is-deck">
    <main class="doc-deck">
      <section class="doc-slide doc-slide-cover">
        <div class="doc-slide-bar"><span class="doc-slide-brand">Riego</span></div>
        <div class="doc-slide-cover-main"><h1>Portada</h1></div>
      </section>
      <section class="doc-slide">
        <div class="doc-slide-bar"><span class="doc-slide-brand">01</span></div>
        <header class="doc-slide-head"><h2>Cuerpo sin id</h2></header>
        <div class="doc-slide-body"><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Esquema" /></div>
      </section>
    </main>
  </body>
</html>
`;
  const deckFile = join(tmp, 'deck.html');
  writeFileSync(deckFile, deckSingle);
  r = check(deckFile);
  assert.equal(r.status, 0, `unas diapositivas en un solo fichero pasan delphos-check:\n${r.stderr}`);
  r = check(deckFile, '--single');
  assert.equal(r.status, 0, `y también con --single:\n${r.stderr}`);
  bad('deck-logo-bar.html', deckSingle.replace('<span class="doc-slide-brand">Riego</span>', '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Logo" />'), 7);
  bad('deck-logo-head.html', deckSingle.replace('<h2>Cuerpo sin id</h2>', '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Logo" /><h2>Cuerpo sin id</h2>'), 7);

  const brand = join(tmp, 'marca.html');
  r = node(SINGLE, 'new', brand, '--title', 'Informe de riego', '--palette', 'merkle');
  assert.equal(r.status, 0, r.stderr);
  const branded = fill(readFileSync(brand, 'utf8'));
  writeFileSync(brand, branded);
  assert.match(branded, /fonts=cdn palette=merkle sha256=/, 'la paleta queda en la marca del bloque');
  assert.match(branded, /:root \{\n  color-scheme: light;\n  --ink: #000000;/, 'el claro de la paleta va en :root, sin data-palette');
  assert.doesNotMatch(branded, /data-palette/, 'un solo fichero no necesita data-palette: la paleta va resuelta en el bloque');
  r = check(brand);
  assert.equal(r.status, 0, `la página con paleta pasa delphos-check:\n${r.stderr}`);
  r = node(SINGLE, 'build', brand);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(brand, 'utf8'), branded, 'single-html build conserva la paleta');
  r = node(SINGLE, 'build', brand, '--palette', 'delphos');
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(readFileSync(brand, 'utf8'), /palette=/, '--palette delphos vuelve a la base');
  r = node(SINGLE, 'new', join(tmp, 'nada.html'), '--palette', 'inexistente');
  assert.notEqual(r.status, 0, 'una paleta que no existe falla');
  assert.match(r.stderr, /usa delphos, merkle/, 'y dice cuáles hay');
  r = node(SINGLE, 'palettes');
  assert.deepEqual(r.stdout.trim().split('\n'), ['delphos', 'merkle'], 'single-html palettes lista las paletas');

  for (const f of readdirSync(EXAMPLES).filter((n) => n.endsWith('.html'))) {
    const copy = join(tmp, `example-${f}`);
    const before = readFileSync(join(EXAMPLES, f), 'utf8');
    writeFileSync(copy, before);
    r = node(SINGLE, 'build', copy);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readFileSync(copy, 'utf8'), before, `examples/single/${f} no está al día: ejecuta npm run build`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log('✓ single-html y delphos-check --single');
