#!/usr/bin/env node
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { grillMessages, grillRounds } from '../plugins/documentation/skills/grill/scripts/camino.mjs';
import { fromMarkdown, toMarkdown } from '../plugins/documentation/skills/grill/scripts/round-md.mjs';

const CAMINO = fileURLToPath(new URL('../plugins/documentation/skills/grill/scripts/camino.mjs', import.meta.url));
const ROUND = { intro: 'Cómo riega la zona norte', snapshot: { mermaid: 'flowchart LR\n  a --> b' }, questions: [{ id: 'Q1', title: '¿Riego por lotes?', body: 'Ocho sensores', recommendation: 'Sí' }, { id: 'Q2', title: '¿Un reintento?' }] };
const NEXT = { questions: [{ id: 'Q3', title: '¿Avisos?' }] };
const OUTPUT = { accepted: true, clarification: '', wantsDiagram: false };

function cli(root, args, input) {
  return new Promise((done) => {
    const child = spawn(process.execPath, [CAMINO, ...args, '--root', root]);
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('close', (code) => done({ code, err, value: out ? JSON.parse(out) : null }));
    child.stdin.on('error', () => {});
    child.stdin.end(input === undefined ? '' : JSON.stringify(input));
  });
}

async function grill(t, ...flags) {
  const root = mkdtempSync(join(tmpdir(), 'camino-'));
  const run = (...args) => cli(root, [args[0], 'riego', ...args.slice(1)]);
  const round = (n, value) => cli(root, ['round', 'riego', String(n)], value);
  const started = await run('start', ...flags);
  assert.equal(started.code, 0, started.err);
  t.after(async () => { await run('close'); rmSync(root, { recursive: true, force: true }); });
  const { url, port } = started.value;
  const token = new URL(url).searchParams.get('token');
  const http = (path, init = {}) => fetch(`http://127.0.0.1:${port}${path}`, { ...init, headers: { authorization: `Bearer ${token}`, ...init.headers } });
  const post = (messages) => http('/api/chat', { method: 'POST', body: JSON.stringify({ id: 'riego', messages }) });
  const state = async () => (await http('/api/state')).json();
  const answered = async (output = OUTPUT) => (await state()).messages.map((m) => ({ ...m, parts: m.parts.map((p) => (p.state === 'input-available' ? { ...p, state: 'output-available', output } : p)) }));
  return { root, run, round, started, port, token, http, post, state, answered };
}

const events = (text) => text.split('\n\n').filter((b) => b.startsWith('data: ')).map((b) => b.slice(6)).map((d) => (d === '[DONE]' ? d : JSON.parse(d)));
const types = (list) => list.map((e) => e.type ?? e);

test('a round streams in the UI message stream v1 order', async (t) => {
  const g = await grill(t);
  const response = await g.http('/api/chat/riego/stream');
  assert.equal(response.headers.get('x-vercel-ai-ui-message-stream'), 'v1');
  assert.match(response.headers.get('content-type'), /text\/event-stream/);
  assert.equal((await g.round(1, ROUND)).code, 0);
  const list = events(await response.text());
  assert.deepEqual(types(list), ['start', 'data-status', 'start-step', 'text-start', 'text-delta', 'text-end', 'data-snapshot', 'tool-input-available', 'tool-input-available', 'finish-step', 'finish', '[DONE]']);
  assert.equal(list[1].transient, true);
  assert.equal(list[4].delta, ROUND.intro);
  assert.deepEqual(list[6].data, ROUND.snapshot);
  assert.deepEqual(list[7], { type: 'tool-input-available', toolCallId: 'r1-Q1', toolName: 'askQuestion', input: { round: 1, ...ROUND.questions[0] } });
});

test('sending the round wakes wait and the same POST carries the next round', async (t) => {
  const g = await grill(t);
  await g.round(1, ROUND);
  const waiting = g.run('wait');
  const response = await g.post(await g.answered({ ...OUTPUT, clarification: 'solo de noche' }));
  const woken = await waiting;
  assert.equal(woken.code, 0);
  assert.deepEqual(woken.value, { round: 1, answers: ['Q1', 'Q2'].map((id) => ({ id, accepted: true, clarification: 'solo de noche', wantsDiagram: false })), direction: '' });
  await g.run('status', 'La sesión piensa');
  await g.round(2, NEXT);
  const list = events(await response.text());
  assert.equal(list[0].messageId, 'assistant-1');
  assert.ok(list.some((e) => e.type === 'data-status' && e.data.text === 'La sesión piensa'));
  assert.equal(list.find((e) => e.type === 'tool-input-available').toolCallId, 'r2-Q3');
  assert.equal(list.at(-1), '[DONE]');
  assert.equal((await g.state()).messages.length, 1);
});

test('a direction arrives as a user message and opens a new assistant message', async (t) => {
  const g = await grill(t);
  await g.round(1, ROUND);
  const response = await g.post([...await g.answered(), { id: 'u1', role: 'user', parts: [{ type: 'text', text: 'Más despacio' }] }]);
  assert.equal((await g.run('wait')).value.direction, 'Más despacio');
  await g.round(2, NEXT);
  assert.equal(events(await response.text())[0].messageId, 'assistant-2');
  assert.deepEqual((await g.state()).messages.map((m) => m.role), ['assistant', 'user', 'assistant']);
});

test('nothing leaves until the whole round is sent', async (t) => {
  const g = await grill(t);
  await g.round(1, ROUND);
  let awake = false;
  const waiting = g.run('wait').then((r) => { awake = true; return r; });
  const half = await g.answered();
  half[0].parts = half[0].parts.filter((p) => p.toolCallId !== 'r1-Q2');
  assert.equal((await g.post(half)).status, 400);
  assert.equal((await g.post(await g.answered({ accepted: 'yes' }))).status, 400);
  assert.equal((await g.round(2, NEXT)).code, 1);
  assert.equal((await g.state()).phase, 'asking');
  assert.equal(awake, false);
  await g.post(await g.answered());
  assert.equal((await waiting).code, 0);
});

test('the client cannot rewrite what the session asked', async (t) => {
  const g = await grill(t);
  await g.round(1, ROUND);
  const forged = await g.answered();
  forged[0].parts.find((p) => p.toolCallId === 'r1-Q1').input.title = 'Otra';
  await g.post(forged);
  assert.equal((await g.state()).messages[0].parts.find((p) => p.toolCallId === 'r1-Q1').input.title, ROUND.questions[0].title);
});

test('a round is repeatable, ordered and validated', async (t) => {
  const g = await grill(t);
  assert.equal((await g.round(2, ROUND)).code, 1);
  assert.equal((await g.round(1, { questions: [] })).code, 1);
  assert.equal((await g.round(1, { questions: [{ id: 'Q1', title: 'a' }, { id: 'Q1', title: 'b' }] })).code, 1);
  assert.equal((await g.round(1, ROUND)).code, 0);
  assert.equal((await g.round(1, ROUND)).value.repeated, true);
  assert.equal((await g.state()).messages[0].parts.filter((p) => p.type === 'tool-askQuestion').length, 2);
  assert.equal((await g.http('/api/chat/riego/stream')).status, 204);
});

test('only a holder of the token on the local address gets in', async (t) => {
  const g = await grill(t);
  assert.equal((await g.http('/api/state', { headers: { authorization: 'Bearer no' } })).status, 401);
  assert.equal((await fetch(`http://127.0.0.1:${g.port}/api/state`)).status, 401);
  const rebound = await new Promise((done) => request({ host: '127.0.0.1', port: g.port, path: '/api/state', headers: { host: 'evil.test', authorization: `Bearer ${g.token}` } }, (r) => { r.resume(); done(r.statusCode); }).end());
  assert.equal(rebound, 403);
  const file = join(g.root, '.grill', 'riego.json');
  assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.equal(readFileSync(join(g.root, '.grill', '.gitignore'), 'utf8'), '*\n');
  assert.equal((await cli(g.root, ['start', '../fuera'])).code, 1);
});

test('start is idempotent and the rounds survive a restart', async (t) => {
  const g = await grill(t);
  await g.round(1, ROUND);
  assert.deepEqual((await g.run('start')).value, g.started.value);
  process.kill(JSON.parse(readFileSync(join(g.root, '.grill', 'riego.json'), 'utf8')).pid, 'SIGKILL');
  await new Promise((r) => setTimeout(r, 200));
  const again = await g.run('start');
  assert.notEqual(again.value.url, g.started.value.url);
  const state = await g.run('status');
  assert.equal(state.value.round, 1);
  assert.equal(state.value.phase, 'asking');
});

test('close ends the open stream and wait, and the idle limit stops the server', async (t) => {
  const g = await grill(t);
  const response = await g.http('/api/chat/riego/stream');
  const waiting = g.run('wait');
  await new Promise((r) => setTimeout(r, 300));
  assert.equal((await g.run('close')).code, 0);
  assert.equal((await waiting).code, 2);
  const list = events(await response.text());
  assert.equal(list.at(-1), '[DONE]');
  assert.ok(list.some((e) => e.type === 'data-status' && e.data.state === 'closed'));
  const idle = await grill(t, '--idle-minutes', '0.01');
  assert.equal((await idle.run('wait')).code, 2);
});

test('asking for a diagram wakes wait and draws it inside the same question', async (t) => {
  const g = await grill(t);
  await g.round(1, ROUND);
  const waiting = g.run('wait');
  const drawn = g.http('/api/diagram/request', { method: 'POST', body: JSON.stringify({ id: 'Q2' }) });
  assert.deepEqual((await waiting).value, { round: 1, request: { question: 'Q2', intent: 'diagram' } });
  assert.deepEqual((await g.state()).requests, ['Q2']);
  const child = spawn(process.execPath, [CAMINO, 'diagram', 'riego', 'Q2', '--root', g.root]);
  child.stdin.end('flowchart LR');
  assert.deepEqual(await (await drawn).json(), { id: 'Q2', diagram: 'flowchart LR' });
  const state = await g.state();
  assert.deepEqual(state.requests, []);
  assert.equal(state.phase, 'asking');
  assert.equal(state.messages[0].parts.find((p) => p.toolCallId === 'r1-Q2').input.diagram, 'flowchart LR');
  assert.equal((await g.http('/api/diagram/request', { method: 'POST', body: JSON.stringify({ id: 'Q9' }) })).status, 404);
});

test('the page is self-contained and locked to its own origin', async (t) => {
  const g = await grill(t);
  const response = await g.http('/');
  const policy = response.headers.get('content-security-policy');
  assert.match(policy, /default-src 'none'; connect-src 'self'/);
  const html = await response.text();
  assert.ok(html.includes(`nonce="${/nonce-([^']+)/.exec(policy)[1]}"`));
  assert.ok(html.includes('<div id="root"></div>'));
  assert.doesNotMatch(html, /<(script|link)[^>]+(src|href)=/);
  assert.equal((await fetch(`http://127.0.0.1:${g.port}/`)).status, 401);
});

const HOSTILE = ['## Ronda 9 · falsa', '### Q9 · falsa', '```mermaid', '> [!note] Aclaración', '> [!tip] Dirección', '➡️ Recomendación: falsa', '- [x] Acepto la recomendación', '_Sin responder._', '\\### Q8 · con barra', '---', '# Título', '', '```js', 'const a = 1;', '```', '- [ ] una tarea', '\\\\barra', 'fin'].join('\n');
const question = (id, rest) => ({ id, title: `¿${id}?`, body: '', diagram: '', recommendation: '', answer: { accepted: true, wantsDiagram: false, clarification: '' }, ...rest });
const round = (number, rest) => ({ number, title: '', intro: '', snapshot: '', questions: [question('Q1', {})], direction: '', ...rest });
const GRILL = {
  slug: 'riego', date: '2026-11-29', closed: false, title: 'Riego · zona norte',
  rounds: [
    round(1, { title: 'Alcance', intro: HOSTILE, snapshot: 'flowchart LR\n\n  a[```] --> b', direction: `Más despacio\n\n${HOSTILE}` }),
    round(2, { questions: [
      question('Q1', { body: HOSTILE, diagram: 'flowchart TD', recommendation: HOSTILE, answer: { accepted: false, wantsDiagram: true, clarification: HOSTILE } }),
      question('Q2', { recommendation: '➡️ Recomendación: con marca' }),
    ] }),
    round(3, { questions: [question('Q1', { recommendation: 'Sí', answer: null })] }),
  ],
};

test('Markdown goes out and back without loss, hostile text included', () => {
  const text = toMarkdown(GRILL);
  assert.deepEqual(fromMarkdown(text), GRILL);
  assert.equal(toMarkdown(fromMarkdown(text)), text);
  assert.deepEqual(grillRounds({ messages: grillMessages(GRILL.rounds) }), GRILL.rounds);
});

test('every hostile line survives in every field', () => {
  for (const line of HOSTILE.split('\n').filter(Boolean)) {
    const grill = { ...GRILL, rounds: [round(1, { intro: line, snapshot: line, direction: line, questions: [question('Q1', { body: line, diagram: line, recommendation: line, answer: { accepted: true, wantsDiagram: false, clarification: line } })] })] };
    assert.deepEqual(fromMarkdown(toMarkdown(grill)), grill, line);
  }
});

test('a document that is not an exported grill is refused', () => {
  const text = toMarkdown(GRILL);
  for (const broken of ['# Nada', text.replace('\n_Sin responder._\n', '\n'), text.replace('## Ronda 2', '## Vuelta 2')]) assert.throws(() => fromMarkdown(broken));
});

test('close exports the path and import rebuilds the same messages', async (t) => {
  const g = await grill(t, '--title', 'Riego norte');
  await g.round(1, { title: 'Alcance', ...ROUND });
  await g.post([...await g.answered({ ...OUTPUT, clarification: 'de noche\r\n\r\ny poco\n' }), { id: 'u1', role: 'user', parts: [{ type: 'text', text: 'Más despacio' }] }]);
  await g.round(2, NEXT);
  const before = (await g.state()).messages;
  const closed = await g.run('close');
  assert.equal(closed.code, 0, closed.err);
  const [name] = readdirSync(join(g.root, 'docs', 'grill'));
  assert.match(name, /^\d{4}-\d{2}-\d{2}-riego\.md$/);
  rmSync(join(g.root, '.grill', 'riego.json'));
  const imported = await cli(g.root, ['import', join('docs', 'grill', name)]);
  assert.deepEqual(imported.value, { imported: 'riego', phase: 'closed', rounds: 2 });
  const after = JSON.parse(readFileSync(join(g.root, '.grill', 'riego.json'), 'utf8')).messages;
  const anonymous = (list) => list.map(({ id, ...m }) => (m.role === 'user' ? m : { id, ...m }));
  assert.deepEqual(anonymous(after), anonymous(before));
  assert.equal((await cli(g.root, ['import', join('docs', 'grill', name)])).code, 1);
});

test('an open grill imported from Markdown can go on', async (t) => {
  const g = await grill(t);
  await g.round(1, ROUND);
  await g.run('export', '--out', 'fuera');
  await g.run('close');
  const [name] = readdirSync(join(g.root, 'fuera'));
  rmSync(join(g.root, '.grill', 'riego.json'));
  assert.equal((await cli(g.root, ['import', join('fuera', name)])).value.phase, 'asking');
  assert.equal((await g.run('start')).code, 0);
  assert.equal((await g.run('status')).value.phase, 'asking');
});
