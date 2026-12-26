#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TARGET = join(ROOT, 'system', 'ui');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const { version, components, core: coreNames } = pkg.uiSdk;

function unpack(name, dir) {
  const file = execFileSync('npm', ['pack', `${name}@${version}`, '--silent'], { cwd: dir, encoding: 'utf8' }).trim().split('\n').pop();
  const out = join(dir, name.replace('/', '-'));
  mkdirSync(out, { recursive: true });
  execFileSync('tar', ['xzf', join(dir, file), '-C', out]);
  return join(out, 'package');
}

function imports(file) {
  const code = readFileSync(file, 'utf8');
  return [...code.matchAll(/(?:from|import)\s*\(?\s*["'`](\.\.?\/[^"'`]+)["'`]/g)].map((m) => m[1]);
}

function coreEntry(browser, names) {
  const code = readFileSync(join(browser, 'web', 'core.js'), 'utf8');
  const exported = new Map();
  for (const m of code.matchAll(/export\{([^}]*)\}/g)) {
    for (const pair of m[1].split(',')) {
      const [local, name] = pair.trim().split(/\s+as\s+/);
      exported.set(name ?? local, local);
    }
  }
  const imported = new Map();
  for (const m of code.matchAll(/import\{([^}]*)\}from"(\.\/chunks\/[^"]+)"/g)) {
    for (const pair of m[1].split(',')) {
      const [remote, local] = pair.trim().split(/\s+as\s+/);
      imported.set(local ?? remote, { remote, chunk: m[2] });
    }
  }
  const byChunk = new Map();
  for (const name of names) {
    const local = exported.get(name);
    const from = local && imported.get(local);
    if (!from) throw new Error(`@ui-sdk/web ${version}: core.js no reexporta ${name} desde un trozo`);
    if (!byChunk.has(from.chunk)) byChunk.set(from.chunk, []);
    byChunk.get(from.chunk).push(`${from.remote} as ${name}`);
  }
  return [...byChunk].map(([chunk, list]) => `export { ${list.join(', ')} } from '${chunk.replace('./', './web/')}';`).join('\n') + '\n';
}

function collect(base, entry, seen) {
  if (seen.has(entry)) return;
  seen.add(entry);
  for (const spec of imports(join(base, entry))) collect(base, join(dirname(entry), spec), seen);
}

const work = mkdtempSync(join(tmpdir(), 'ui-sdk-'));
try {
  const web = unpack('@ui-sdk/web', work);
  const core = unpack('@ui-sdk/core', work);
  const browser = join(web, 'browser');
  const files = new Set();
  for (const c of components) {
    if (!existsSync(join(browser, 'web', `${c}.js`))) throw new Error(`@ui-sdk/web ${version} no trae ${c}`);
    collect(browser, join('web', `${c}.js`), files);
  }
  const coreModule = coreEntry(browser, coreNames);
  for (const m of coreModule.matchAll(/'\.\/(web\/chunks\/[^']+)'/g)) collect(browser, m[1], files);
  rmSync(TARGET, { recursive: true, force: true });
  mkdirSync(TARGET, { recursive: true });
  cpSync(join(browser, 'web.js'), join(TARGET, 'web.js'));
  for (const f of [...files].sort()) {
    mkdirSync(dirname(join(TARGET, f)), { recursive: true });
    cpSync(join(browser, f), join(TARGET, f));
  }
  writeFileSync(join(TARGET, 'core.js'), coreModule);
  cpSync(join(core, 'dist', 'layer.css'), join(TARGET, 'layer.css'));
  cpSync(join(web, 'LICENSE'), join(TARGET, 'LICENSE'));
  writeFileSync(join(TARGET, 'VERSION'), `${version}\n`);
  console.log(`UI SDK ${version}: ${components.join(', ')} y ${coreNames.join(', ')} (${files.size} módulos) en system/ui/`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
