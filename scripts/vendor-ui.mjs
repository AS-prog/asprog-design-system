#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TARGET = join(ROOT, 'system', 'ui');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const { version, components } = pkg.uiSdk;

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
  rmSync(TARGET, { recursive: true, force: true });
  mkdirSync(TARGET, { recursive: true });
  cpSync(join(browser, 'web.js'), join(TARGET, 'web.js'));
  for (const f of [...files].sort()) {
    mkdirSync(dirname(join(TARGET, f)), { recursive: true });
    cpSync(join(browser, f), join(TARGET, f));
  }
  cpSync(join(core, 'dist', 'layer.css'), join(TARGET, 'layer.css'));
  cpSync(join(web, 'LICENSE'), join(TARGET, 'LICENSE'));
  writeFileSync(join(TARGET, 'VERSION'), `${version}\n`);
  console.log(`UI SDK ${version}: ${components.join(', ')} (${files.size} módulos) en system/ui/`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
