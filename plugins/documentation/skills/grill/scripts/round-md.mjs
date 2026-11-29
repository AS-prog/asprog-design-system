const ACCEPT = 'Acepto la recomendación';
const DIAGRAM = 'Explícamelo con un diagrama';
const PENDING = '_Sin responder._';
const RECOMMENDATION = '➡️ Recomendación:';
const CALLOUTS = { note: 'Aclaración', tip: 'Dirección' };
const STRUCTURE = new RegExp(`^\\\\*(## Ronda \\d|### \\S+ · |\`{3,}mermaid$|> \\[!(note|tip)\\] |${RECOMMENDATION}|- \\[[ x]\\] (${ACCEPT}|${DIAGRAM})$|${PENDING}$)`);
const ROUND = /^## Ronda (\d+)(?: · (.+))?$/;
const QUESTION = /^### (\S+) · (.+)$/;
const FENCE = /^(`{3,})mermaid$/;

const guard = (line) => (STRUCTURE.test(line) ? `\\${line}` : line);
const unguard = (line) => (line.startsWith('\\') && STRUCTURE.test(line) ? line.slice(1) : line);
const prose = (text) => text.split('\n').map(guard).join('\n');

function fence(source) {
  const longest = Math.max(2, ...[...source.matchAll(/`+/g)].map((m) => m[0].length));
  const ticks = '`'.repeat(longest + 1);
  return `${ticks}mermaid\n${source}\n${ticks}`;
}

const callout = (kind, text) => [`> [!${kind}] ${CALLOUTS[kind]}`, ...text.split('\n').map((l) => `> ${l}`)].join('\n');
const box = (checked, text) => `- [${checked ? 'x' : ' '}] ${text}`;

function writeQuestion({ id, title, body, diagram, recommendation, answer }) {
  return [
    `### ${id} · ${title}`,
    body && prose(body),
    diagram && fence(diagram),
    recommendation && `${RECOMMENDATION} ${recommendation.split('\n').map((line, n) => (n ? guard(line) : line)).join('\n')}`,
    answer ? [box(answer.accepted, ACCEPT), answer.wantsDiagram && box(true, DIAGRAM)].filter(Boolean).join('\n') : PENDING,
    answer?.clarification && callout('note', answer.clarification),
  ];
}

function writeRound({ number, title, intro, snapshot, questions, direction }) {
  return [
    `## Ronda ${number}${title ? ` · ${title}` : ''}`,
    intro && prose(intro),
    snapshot && fence(snapshot),
    ...questions.flatMap(writeQuestion),
    direction && callout('tip', direction),
  ];
}

/** Writes a grill as the Markdown of ADR 0005. */
export function toMarkdown({ slug, date, closed, title, rounds }) {
  const head = `---\ngrill: ${slug}\ndate: ${date}\nstatus: ${closed ? 'cerrado' : 'abierto'}\n---`;
  return [head, `# ${title}`, ...rounds.flatMap(writeRound)].filter(Boolean).join('\n\n') + '\n';
}

/** Reads back what toMarkdown wrote; throws on anything else. */
export function fromMarkdown(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const fail = (at, why) => { throw new Error(`línea ${at + 1}: ${why}`); };
  const head = /^---\ngrill: (\S+)\ndate: (\d{4}-\d{2}-\d{2})\nstatus: (abierto|cerrado)\n---\n\n# (.+)\n/.exec(lines.join('\n'));
  if (!head) fail(0, 'no es un grill exportado');
  const grill = { slug: head[1], date: head[2], closed: head[3] === 'cerrado', title: head[4], rounds: [] };
  let i = head[0].split('\n').length - 1;

  const skipBlank = () => { while (lines[i] === '') i += 1; };
  const readLines = () => {
    const block = [];
    while (i < lines.length && !(STRUCTURE.test(lines[i]) && !lines[i].startsWith('\\'))) block.push(unguard(lines[i++]));
    return block;
  };
  const readProse = () => readLines().join('\n').trim();
  const readFence = () => {
    const open = FENCE.exec(lines[i] ?? '');
    if (!open) return '';
    const end = lines.indexOf(open[1], i + 1);
    if (end < 0) fail(i, 'diagrama sin cerrar');
    const source = lines.slice(i + 1, end).join('\n');
    i = end + 1;
    skipBlank();
    return source;
  };
  const readCallout = (kind) => {
    if (lines[i] !== `> [!${kind}] ${CALLOUTS[kind]}`) return '';
    i += 1;
    const block = [];
    while (/^>( |$)/.test(lines[i] ?? '')) block.push(lines[i++].slice(2));
    skipBlank();
    return block.join('\n');
  };
  const readAnswer = (id) => {
    if (lines[i] === PENDING) { i += 1; skipBlank(); return null; }
    const accepted = [true, false].find((c) => lines[i] === box(c, ACCEPT));
    if (accepted === undefined) fail(i, `falta la casilla de ${id}`);
    i += 1;
    const wantsDiagram = lines[i] === box(true, DIAGRAM);
    if (wantsDiagram) i += 1;
    skipBlank();
    return { accepted, wantsDiagram, clarification: readCallout('note') };
  };
  const readQuestion = () => {
    const [, id, title] = QUESTION.exec(lines[i++]);
    const body = readProse();
    const diagram = readFence();
    let recommendation = '';
    if (lines[i]?.startsWith(RECOMMENDATION)) {
      const first = lines[i++].slice(RECOMMENDATION.length + 1);
      recommendation = [first, ...readLines()].join('\n').trim();
    }
    const answer = readAnswer(id);
    return { id, title, body, diagram, recommendation, answer };
  };

  skipBlank();
  while (i < lines.length && lines.slice(i).some((l) => l !== '')) {
    const open = ROUND.exec(lines[i]);
    if (!open) fail(i, 'aquí va una ronda');
    i += 1;
    const round = { number: Number(open[1]), title: open[2] ?? '', intro: readProse(), snapshot: readFence(), questions: [], direction: '' };
    while (QUESTION.test(lines[i] ?? '')) round.questions.push(readQuestion());
    round.direction = readCallout('tip');
    skipBlank();
    if (!round.questions.length) fail(i, `la ronda ${round.number} no tiene preguntas`);
    grill.rounds.push(round);
  }
  return grill;
}
