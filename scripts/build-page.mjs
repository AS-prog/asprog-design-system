import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILL = fileURLToPath(new URL('../plugins/documentation/skills/grill/', import.meta.url));
const PAGE = join(SKILL, 'page');
const ASSETS = join(SKILL, 'assets');
const SOURCES = ['package.json', 'package-lock.json', 'vite.config.mjs', 'src/main.jsx', 'src/page.css', 'src/demo-transport.js', 'src/canvas-physics.js'];
const OUTPUTS = ['page.js', 'page.css', 'LICENSES.txt'];

const digest = (dir, files) => files.reduce((hash, f) => hash.update(readFileSync(join(dir, f))), createHash('sha256')).digest('hex');
const stamp = () => `${digest(PAGE, SOURCES)} ${digest(ASSETS, OUTPUTS)}\n`;

/** True when the compiled page matches its sources. */
export function pageIsCurrent() {
  return OUTPUTS.every((f) => existsSync(join(ASSETS, f))) && existsSync(join(ASSETS, 'page.stamp')) && readFileSync(join(ASSETS, 'page.stamp'), 'utf8') === stamp();
}

function licenses() {
  const paths = execFileSync('npm', ['ls', '--omit=dev', '--all', '--parseable'], { cwd: PAGE, encoding: 'utf8' }).trim().split('\n').slice(1);
  return paths.sort().map((path) => {
    const { name, version, license } = JSON.parse(readFileSync(join(path, 'package.json'), 'utf8'));
    const texts = readdirSync(path).filter((f) => /^(licen[cs]e|notice)/i.test(basename(f))).map((f) => readFileSync(join(path, f), 'utf8').replace(/\r\n/g, '\n').trim());
    return [`${name} ${version} · ${license}`, ...texts].join('\n\n');
  }).join('\n\n----\n\n') + '\n';
}

/** Compiles the page with its pinned dependencies when the sources changed. */
export function buildPage() {
  if (pageIsCurrent()) return;
  const run = (cmd, args) => execFileSync(cmd, args, { cwd: PAGE, stdio: ['ignore', 'ignore', 'inherit'] });
  run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund']);
  run('npx', ['--no-install', 'vite', 'build', '--logLevel', 'error']);
  writeFileSync(join(ASSETS, 'LICENSES.txt'), licenses());
  writeFileSync(join(ASSETS, 'page.stamp'), stamp());
}
