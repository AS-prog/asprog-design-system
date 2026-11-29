#!/usr/bin/env node
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { spawn } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { createServer, request } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fromMarkdown, toMarkdown } from './round-md.mjs';

const SCRIPT = fileURLToPath(import.meta.url);
const ASSETS = fileURLToPath(new URL('../assets/', import.meta.url));
const SYSTEM = fileURLToPath(new URL('../../site/system/', import.meta.url));
const HOST = '127.0.0.1';
const IDLE_MINUTES = 120;
const MAX_BODY = 2 * 1024 * 1024;
const KEEPALIVE_MS = 15000;
const STREAM_HEADERS = {
  'content-type': 'text/event-stream',
  'cache-control': 'no-cache',
  connection: 'keep-alive',
  'x-accel-buffering': 'no',
  'x-vercel-ai-ui-message-stream': 'v1',
};
const PHASE = { EMPTY: 'empty', ASKING: 'asking', ANSWERED: 'answered', CLOSED: 'closed' };

class Failure extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
const isText = (v) => typeof v === 'string';
const isFilled = (v) => isText(v) && v.trim() !== '';
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function grillFile(root, slug) {
  if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(slug || '')) throw new Failure('slug no válido: minúsculas, cifras y guiones');
  return join(root, '.grill', `${slug}.json`);
}

function save(file, data) {
  const temporary = `${file}.${process.pid}.tmp`;
  writeFileSync(temporary, JSON.stringify(data, null, 2) + '\n', { mode: 0o600 });
  chmodSync(temporary, 0o600);
  renameSync(temporary, file);
}

function load(file) {
  if (!existsSync(file)) throw new Failure('ese grill no existe: usa start', 404);
  return JSON.parse(readFileSync(file, 'utf8'));
}

const tidy = (text) => text.replace(/\r\n?/g, '\n').trim();
const oneLine = (text) => text.replace(/\s+/g, ' ').trim();

export function parseRound(value) {
  if (!isObject(value)) throw new Failure('la ronda es un objeto JSON');
  const { title = '', intro = '', snapshot = null, questions } = value;
  if (!isText(title) || !isText(intro)) throw new Failure('title e intro son textos');
  if (snapshot !== null && !isFilled(snapshot?.mermaid)) throw new Failure('snapshot es {mermaid} con el diagrama');
  if (!Array.isArray(questions) || questions.length === 0) throw new Failure('la ronda lleva al menos una pregunta');
  const parsed = questions.map((q) => {
    if (!isObject(q) || !isText(q.id) || !/^[A-Za-z0-9_-]+$/.test(q.id) || !isFilled(q.title)) throw new Failure('cada pregunta lleva id, sin espacios, y title');
    for (const key of ['body', 'recommendation', 'diagram']) if (q[key] !== undefined && !isText(q[key])) throw new Failure(`${key} de ${q.id} es un texto`);
    return { id: q.id, title: oneLine(q.title), body: tidy(q.body ?? ''), recommendation: tidy(q.recommendation ?? ''), ...(isFilled(q.diagram) && { diagram: tidy(q.diagram) }) };
  });
  if (new Set(parsed.map((q) => q.id)).size !== parsed.length) throw new Failure('hay preguntas con el mismo id');
  return { title: oneLine(title), intro: tidy(intro), snapshot: snapshot && { mermaid: tidy(snapshot.mermaid) }, questions: parsed };
}

export function roundParts(number, round) {
  const parts = [{ type: 'step-start' }];
  if (round.title) parts.push({ type: 'data-round', id: `round-${number}`, data: { title: round.title } });
  if (round.intro) parts.push({ type: 'text', text: round.intro, state: 'done' });
  if (round.snapshot !== null) parts.push({ type: 'data-snapshot', id: `snapshot-${number}`, data: round.snapshot });
  for (const question of round.questions) {
    parts.push({ type: 'tool-askQuestion', toolCallId: `r${number}-${question.id}`, state: 'input-available', input: { round: number, ...question } });
  }
  return parts;
}

/** The grill as rounds, read from its messages. */
export function grillRounds({ messages }) {
  const rounds = [];
  for (const message of messages) {
    if (message.role === 'user') { if (rounds.length) rounds.at(-1).direction = message.parts.map((p) => p.text).join('\n'); continue; }
    for (const part of message.parts) {
      if (part.type === 'step-start') rounds.push({ number: rounds.length + 1, title: '', intro: '', snapshot: '', questions: [], direction: '' });
      const round = rounds.at(-1);
      if (part.type === 'data-round') round.title = part.data.title;
      if (part.type === 'text') round.intro = part.text;
      if (part.type === 'data-snapshot') round.snapshot = part.data.mermaid;
      if (part.type === 'tool-askQuestion') {
        const { id, title, body, diagram = '', recommendation } = part.input;
        round.questions.push({ id, title, body, diagram, recommendation, answer: part.output ?? null });
      }
    }
  }
  return rounds;
}

/** The messages of a grill, rebuilt from its rounds. */
export function grillMessages(rounds) {
  const messages = [];
  for (const { number, title, intro, snapshot, questions, direction } of rounds) {
    const parsed = parseRound({ title, intro, snapshot: snapshot ? { mermaid: snapshot } : null, questions: questions.map(({ answer, ...q }) => q) });
    const parts = roundParts(number, parsed);
    toolParts([{ parts }]).forEach((part, n) => { if (questions[n].answer) Object.assign(part, { state: 'output-available', output: parseOutput(questions[n].answer, part.input.id) }); });
    if (messages.at(-1)?.role === 'assistant') messages.at(-1).parts.push(...parts);
    else messages.push({ id: `assistant-${number}`, role: 'assistant', parts });
    if (direction) messages.push({ id: `direction-${number}`, role: 'user', parts: [{ type: 'text', text: direction }] });
  }
  return messages;
}

const CHUNKS = {
  'step-start': () => [{ type: 'start-step' }],
  text: (part, id) => [{ type: 'text-start', id }, { type: 'text-delta', id, delta: part.text }, { type: 'text-end', id }],
  'data-round': (part) => [{ type: 'data-round', id: part.id, data: part.data }],
  'data-snapshot': (part) => [{ type: 'data-snapshot', id: part.id, data: part.data }],
  'tool-askQuestion': (part) => [{ type: 'tool-input-available', toolCallId: part.toolCallId, toolName: 'askQuestion', input: part.input }],
};

export function roundChunks(number, parts) {
  return [...parts.flatMap((part) => CHUNKS[part.type](part, `text-${number}`)), { type: 'finish-step' }];
}

const statusChunk = (state, text) => ({ type: 'data-status', data: { state, text }, transient: true });
const toolParts = (messages) => messages.flatMap((m) => m.parts).filter((p) => p.type === 'tool-askQuestion');

function parseOutput(output, id) {
  if (!isObject(output) || typeof output.accepted !== 'boolean' || !isText(output.clarification) || typeof output.wantsDiagram !== 'boolean') {
    throw new Failure(`la salida de ${id} no es {accepted, clarification, wantsDiagram}`);
  }
  return { accepted: output.accepted, clarification: tidy(output.clarification), wantsDiagram: output.wantsDiagram };
}

export function mergeSubmission(messages, incoming) {
  if (!Array.isArray(incoming) || !incoming.every((m) => isObject(m) && Array.isArray(m.parts) && m.parts.every(isObject))) {
    throw new Failure('messages no es una lista de mensajes');
  }
  const sent = new Map(toolParts(incoming).map((p) => [p.toolCallId, p]));
  const answers = [];
  const merged = structuredClone(messages);
  for (const part of toolParts(merged)) {
    if (part.state !== 'input-available') continue;
    const match = sent.get(part.toolCallId);
    if (match?.state !== 'output-available') throw new Failure(`falta la respuesta de ${part.input.id}`);
    part.state = 'output-available';
    part.output = parseOutput(match.output, part.input.id);
    answers.push({ id: part.input.id, ...part.output });
  }
  const last = incoming.at(-1);
  let direction = '';
  if (last?.role === 'user' && !messages.some((m) => m.id === last.id)) {
    direction = tidy(last.parts.filter((p) => p.type === 'text' && isText(p.text)).map((p) => p.text).join('\n'));
    if (direction && isFilled(last.id)) merged.push({ id: last.id, role: 'user', parts: [{ type: 'text', text: direction }] });
  }
  return { messages: merged, answers, direction };
}

function readBody(stream) {
  return new Promise((done, fail) => {
    const pieces = [];
    let size = 0;
    stream.on('data', (piece) => {
      size += piece.length;
      if (size > MAX_BODY) { pieces.length = 0; fail(new Failure('cuerpo demasiado grande', 413)); } else pieces.push(piece);
    });
    stream.on('error', fail);
    stream.on('end', () => {
      try { done(JSON.parse(Buffer.concat(pieces).toString('utf8') || 'null')); } catch { fail(new Failure('JSON no válido')); }
    });
  });
}

function sameToken(expected, given) {
  const a = Buffer.from(expected);
  const b = Buffer.from(isText(given) ? given : '');
  return a.length === b.length && timingSafeEqual(a, b);
}

const FONTS = [
  ['Newsreader', 'normal', '300 400', 'newsreader-normal-latin'],
  ['Newsreader', 'italic', '300 400', 'newsreader-italic-latin'],
  ['Hanken Grotesk', 'normal', '400 600', 'hanken-grotesk-normal-latin'],
  ['DM Mono', 'normal', '400', 'dm-mono-normal-400-latin'],
  ['DM Mono', 'normal', '500', 'dm-mono-normal-500-latin'],
];

const fontFaces = () => FONTS.map(([family, style, weight, file]) => `@font-face { font-family: "${family}"; font-style: ${style}; font-weight: ${weight}; src: url("data:font/woff2;base64,${readFileSync(join(SYSTEM, 'fonts', `${file}.woff2`)).toString('base64')}") format("woff2"); }`).join('\n');

function page() {
  const nonce = randomBytes(16).toString('base64');
  const script = readFileSync(join(ASSETS, 'page.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
  const style = [fontFaces(), ...[join(SYSTEM, 'standalone.css'), join(SYSTEM, 'css', 'view.css'), join(ASSETS, 'page.css')].map((f) => readFileSync(f, 'utf8'))].join('\n');
  const policy = `default-src 'none'; connect-src 'self'; style-src 'unsafe-inline'; font-src data:; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;
  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>Camino</title><style>${style}</style></head>
<body><div id="root"></div><script nonce="${nonce}">${script}</script></body></html>`;
  return { html, policy };
}

function serve(root, slug) {
  const file = grillFile(root, slug);
  const grill = load(file);
  const idleMs = grill.idleMinutes * 60000;
  const streams = new Set();
  const waiters = new Set();
  const drawings = new Map();
  let idleTimer;

  const persist = () => save(file, grill);
  const touch = () => { clearTimeout(idleTimer); idleTimer = setTimeout(shutdown, idleMs); };
  const write = (res, chunk) => res.write(`data: ${JSON.stringify(chunk)}\n\n`);
  const json = (res, status, body) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify(body));
  };
  const nextRequest = () => ({ round: grill.round, request: { question: grill.requests[0], intent: 'diagram' } });
  const question = (id) => {
    const part = toolParts(grill.messages).find((p) => p.input.round === grill.round && p.input.id === id);
    if (!part) throw new Failure(`la pregunta ${id} no está en la ronda ${grill.round}`, 404);
    return part;
  };
  const submission = () => ({ round: grill.round, ...grill.submission });
  const nextMessageId = () => (grill.messages.at(-1)?.role === 'assistant' ? grill.messages.at(-1).id : `assistant-${grill.round + 1}`);

  function finish(res) {
    write(res, { type: 'finish' });
    res.end('data: [DONE]\n\n');
    streams.delete(res);
  }

  function openStream(res) {
    res.writeHead(200, STREAM_HEADERS);
    write(res, { type: 'start', messageId: nextMessageId() });
    write(res, statusChunk('thinking', grill.status));
    streams.add(res);
    res.on('close', () => streams.delete(res));
  }

  function shutdown() {
    clearTimeout(idleTimer);
    for (const res of [...streams]) { write(res, statusChunk('closed', 'El grill está cerrado')); finish(res); }
    for (const res of waiters) json(res, 410, { error: 'el servidor se ha apagado' });
    waiters.clear();
    for (const res of drawings.keys()) json(res, 410, { error: 'el servidor se ha apagado' });
    drawings.clear();
    grill.port = null;
    grill.pid = null;
    persist();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 500).unref();
  }

  const ROUTES = {
    'GET /': (req, res) => {
      const { html, policy } = page();
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': policy });
      res.end(html);
    },
    'GET /api/state': (req, res) => json(res, 200, { slug, title: grill.title, phase: grill.phase, round: grill.round, status: grill.status, requests: grill.requests, messages: grill.messages }),
    'POST /api/round': async (req, res) => {
      const body = await readBody(req);
      const round = parseRound(body?.round);
      const parts = roundParts(body.number, round);
      if (body.number === grill.round && JSON.stringify(round) === JSON.stringify(grill.lastRound)) return json(res, 200, { round: grill.round, repeated: true });
      if (grill.phase === PHASE.ASKING) throw new Failure('la ronda anterior espera respuesta', 409);
      if (body.number !== grill.round + 1) throw new Failure(`toca la ronda ${grill.round + 1}`, 409);
      const id = nextMessageId();
      if (grill.messages.at(-1)?.id === id) grill.messages.at(-1).parts.push(...parts);
      else grill.messages.push({ id, role: 'assistant', parts });
      Object.assign(grill, { round: body.number, lastRound: round, phase: PHASE.ASKING, submission: null, requests: [], status: '' });
      persist();
      for (const res of [...streams]) { roundChunks(body.number, parts).forEach((chunk) => write(res, chunk)); finish(res); }
      return json(res, 200, { round: grill.round });
    },
    'POST /api/status': async (req, res) => {
      const body = await readBody(req);
      if (!isFilled(body?.text)) throw new Failure('status lleva un texto');
      grill.status = body.text;
      persist();
      for (const stream of streams) write(stream, statusChunk('thinking', grill.status));
      json(res, 200, { status: grill.status });
    },
    'POST /api/chat': async (req, res) => {
      const body = await readBody(req);
      if (grill.phase !== PHASE.ASKING) throw new Failure('no hay una ronda esperando respuesta', 409);
      const { messages, answers, direction } = mergeSubmission(grill.messages, body?.messages);
      Object.assign(grill, { messages, phase: PHASE.ANSWERED, submission: { answers, direction } });
      persist();
      openStream(res);
      for (const waiter of waiters) json(waiter, 200, submission());
      waiters.clear();
    },
    [`GET /api/chat/${slug}/stream`]: (req, res) => {
      if (grill.phase === PHASE.ASKING) { res.writeHead(204); res.end(); } else openStream(res);
    },
    'GET /api/wait': (req, res) => {
      if (grill.phase === PHASE.ANSWERED) return json(res, 200, submission());
      if (grill.requests.length) return json(res, 200, nextRequest());
      waiters.add(res);
      res.on('close', () => waiters.delete(res));
    },
    'POST /api/diagram/request': async (req, res) => {
      const { id } = (await readBody(req)) ?? {};
      question(id);
      if (grill.phase !== PHASE.ASKING) throw new Failure('la ronda ya está enviada', 409);
      if (!grill.requests.includes(id)) grill.requests.push(id);
      persist();
      drawings.set(res, id);
      res.on('close', () => drawings.delete(res));
      for (const waiter of waiters) json(waiter, 200, nextRequest());
      waiters.clear();
    },
    'POST /api/diagram': async (req, res) => {
      const { id, diagram } = (await readBody(req)) ?? {};
      if (!isFilled(diagram)) throw new Failure('el diagrama es un texto Mermaid');
      question(id).input.diagram = tidy(diagram);
      grill.requests = grill.requests.filter((r) => r !== id);
      persist();
      for (const [page, wanted] of drawings) if (wanted === id) { drawings.delete(page); json(page, 200, { id, diagram: tidy(diagram) }); }
      json(res, 200, { id, drawn: true });
    },
    'POST /api/close': (req, res) => {
      grill.phase = PHASE.CLOSED;
      json(res, 200, { closed: true });
      shutdown();
    },
  };

  const server = createServer(async (req, res) => {
    try {
      const { port } = server.address();
      if (![`${HOST}:${port}`, `localhost:${port}`].includes(req.headers.host)) throw new Failure('host no admitido', 403);
      const url = new URL(req.url, `http://${HOST}`);
      const bearer = /^Bearer (.+)$/.exec(req.headers.authorization || '')?.[1];
      if (!sameToken(grill.token, bearer ?? url.searchParams.get('token'))) throw new Failure('token no válido', 401);
      const route = ROUTES[`${req.method} ${url.pathname}`];
      if (!route) throw new Failure('no existe', 404);
      touch();
      await route(req, res);
    } catch (e) {
      if (res.headersSent) res.end();
      else json(res, e.status ?? 500, { error: e.message });
    }
  });
  const keepalive = setInterval(() => { for (const res of streams) res.write(': ping\n\n'); }, KEEPALIVE_MS);
  keepalive.unref();
  server.requestTimeout = 0;
  server.listen(grill.wantedPort, HOST, () => {
    grill.port = server.address().port;
    grill.pid = process.pid;
    persist();
    touch();
  });
  server.on('error', (e) => { console.error(e.message); process.exit(1); });
  process.on('SIGTERM', shutdown);
}

function call(grill, method, path, body) {
  return new Promise((done, fail) => {
    if (!grill.port) { fail(new Failure('el servidor no está en marcha: usa start', 410)); return; }
    const payload = body === undefined ? null : JSON.stringify(body);
    const req = request({ host: HOST, port: grill.port, method, path, headers: { authorization: `Bearer ${grill.token}`, ...(payload && { 'content-type': 'application/json', 'content-length': Buffer.byteLength(payload) }) } }, async (res) => {
      try {
        const value = await readBody(res);
        if (res.statusCode >= 400) fail(new Failure(value?.error ?? `HTTP ${res.statusCode}`, res.statusCode));
        else done(value);
      } catch (e) { fail(e); }
    });
    req.on('error', () => fail(new Failure('el servidor no responde', 410)));
    req.end(payload ?? undefined);
  });
}

const alive = (grill) => call(grill, 'GET', '/api/state').then(() => true, () => false);
const link = (grill) => ({ slug: grill.slug, port: grill.port, url: `http://${HOST}:${grill.port}/?token=${grill.token}` });

async function readText(stream) {
  const pieces = [];
  for await (const piece of stream) pieces.push(piece);
  return Buffer.concat(pieces).toString('utf8');
}

async function readStdin() {
  const value = await readBody(process.stdin);
  if (value === null) throw new Failure('la ronda llega en JSON por la entrada estándar');
  return value;
}

const today = () => new Date().toLocaleDateString('sv-SE');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function exportGrill({ root, slug, flags }) {
  const grill = load(grillFile(root, slug));
  const date = grill.date ?? today();
  const path = resolve(root, flags.out ?? join('docs', 'grill'), `${date}-${slug}.md`);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, toMarkdown({ slug, date, closed: grill.phase === PHASE.CLOSED, title: grill.title, rounds: grillRounds(grill) }));
  return { exported: path };
}

function importGrill({ root, slug: path }) {
  const { slug, date, closed, title, rounds } = fromMarkdown(readFileSync(resolve(root, path ?? ''), 'utf8'));
  const file = grillFile(root, slug);
  if (existsSync(file)) throw new Failure(`.grill/${slug}.json ya existe`);
  if (rounds.some((r, n) => r.number !== n + 1)) throw new Failure('las rondas no van seguidas desde la 1');
  if (rounds.slice(0, -1).some((r) => r.questions.some((q) => !q.answer))) throw new Failure('solo la última ronda puede quedar sin responder');
  const last = rounds.at(-1);
  const pending = last?.questions.some((q) => !q.answer);
  const phase = closed ? PHASE.CLOSED : !last ? PHASE.EMPTY : pending ? PHASE.ASKING : PHASE.ANSWERED;
  const answers = phase === PHASE.ANSWERED ? last.questions.map((q) => ({ id: q.id, ...q.answer })) : null;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(join(dirname(file), '.gitignore'), '*\n');
  save(file, { slug, title, date, phase, round: rounds.length, lastRound: null, submission: answers && { answers, direction: last.direction }, status: '', requests: [], messages: grillMessages(rounds), idleMinutes: IDLE_MINUTES, wantedPort: 0, port: null, pid: null });
  return { imported: slug, phase, rounds: rounds.length };
}

async function close(context) {
  const grill = context.grill();
  await call(grill, 'POST', '/api/close');
  for (let n = 0; n < 40 && load(grillFile(context.root, context.slug)).port; n += 1) await sleep(50);
  return { closed: true, ...exportGrill(context) };
}

async function start({ root, slug, flags }) {
  const file = grillFile(root, slug);
  const directory = join(root, '.grill');
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, '.gitignore'), '*\n');
  const previous = existsSync(file) ? load(file) : null;
  if (previous?.port && await alive(previous)) return link(previous);
  if (previous?.phase === PHASE.CLOSED) throw new Failure('ese grill está cerrado: elige otro slug');
  const idleMinutes = Number(flags['idle-minutes'] ?? IDLE_MINUTES);
  if (!(idleMinutes > 0)) throw new Failure('idle-minutes es un número mayor que cero');
  save(file, {
    slug, title: oneLine(flags.title ?? slug), date: today(), phase: PHASE.EMPTY, round: 0, lastRound: null, submission: null, status: '', requests: [], messages: [],
    ...previous,
    token: randomBytes(24).toString('hex'), idleMinutes, wantedPort: Number(flags.port ?? 0), port: null, pid: null,
  });
  const child = spawn(process.execPath, [SCRIPT, 'serve', slug, '--root', root], { detached: true, stdio: 'ignore' });
  child.unref();
  for (let attempt = 0; attempt < 100; attempt += 1) {
    await sleep(50);
    const grill = load(file);
    if (grill.port) return link(grill);
  }
  throw new Failure('el servidor no ha arrancado');
}

const COMMANDS = {
  start,
  serve: ({ root, slug }) => { serve(root, slug); },
  round: async ({ grill, words }) => call(grill(), 'POST', '/api/round', { number: Number(words[0]), round: await readStdin() }),
  status: ({ grill, words }) => (words.length ? call(grill(), 'POST', '/api/status', { text: words.join(' ') }) : call(grill(), 'GET', '/api/state')),
  diagram: async ({ grill, words }) => call(grill(), 'POST', '/api/diagram', { id: words[0], diagram: await readText(process.stdin) }),
  wait: ({ grill }) => call(grill(), 'GET', '/api/wait'),
  close,
  export: exportGrill,
  import: importGrill,
};

const USAGE = `uso: camino.mjs <orden> <slug> [opciones]
  start <slug> [--title texto] [--port n] [--idle-minutes n] [--root dir]
  round <slug> <n>     la ronda en JSON por la entrada estándar
  status <slug> [texto]
  diagram <slug> <Qn>  el Mermaid por la entrada estándar, en el sitio de esa pregunta
  wait <slug>          sale al llegar las respuestas o al pedir un diagrama; código 2 si el servidor se apaga
  export <slug> [--out dir]   escribe docs/grill/AAAA-MM-DD-<slug>.md
  import <fichero.md>         rehace .grill/<slug>.json desde su .md
  close <slug> [--out dir]    cierra y exporta`;

function parseArguments(argv) {
  const flags = {};
  const words = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith('--')) throw new Failure(`${argv[i]} espera un valor`);
      flags[argv[i].slice(2)] = value;
      i += 1;
    } else words.push(argv[i]);
  }
  return { flags, words };
}

async function main() {
  const { flags, words: [command, slug, ...words] } = parseArguments(process.argv.slice(2));
  if (!Object.hasOwn(COMMANDS, command ?? '')) throw new Failure(USAGE);
  const root = resolve(flags.root ?? process.cwd());
  const result = await COMMANDS[command]({ root, slug, flags, words, grill: () => load(grillFile(root, slug)) });
  if (result) console.log(JSON.stringify(result, null, 2));
}

if (process.argv[1] && SCRIPT === resolve(process.argv[1])) {
  main().catch((e) => { console.error(e.message); process.exit(e.status === 410 ? 2 : 1); });
}
