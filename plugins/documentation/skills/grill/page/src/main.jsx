import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { render } from 'pele';
import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './page.css';

const token = new URLSearchParams(location.search).get('token');
const headers = { authorization: `Bearer ${token}` };
const EMPTY = { accepted: false, clarification: '', wantsDiagram: false };

function splitRounds(messages) {
  const rounds = [];
  for (const message of messages) {
    if (message.role === 'user') rounds.push({ direction: message.parts.filter((p) => p.type === 'text').map((p) => p.text).join('\n') });
    else for (const part of message.parts) {
      if (part.type === 'step-start') rounds.push({ parts: [] });
      else rounds.at(-1)?.parts?.push(part);
    }
  }
  return rounds;
}

function Diagram({ source }) {
  const svg = useMemo(() => { try { return render(source).svg; } catch { return null; } }, [source]);
  return <figure data-slot="diagram">{svg ? <div dangerouslySetInnerHTML={{ __html: svg }} /> : <pre>{source}</pre>}</figure>;
}

const ANSWER_STATES = [
  { when: (p) => p.state === 'input-available', key: 'open', label: 'En frontera' },
  { when: (p) => p.output.clarification, key: 'note', label: 'Con aclaración' },
  { when: (p) => p.output.accepted, key: 'done', label: 'Aceptada' },
  { when: () => true, key: 'left', label: 'Sin aceptar' },
];
const answerState = (part) => ANSWER_STATES.find((s) => s.when(part));
const anchor = (part) => `q-${part.toolCallId}`;

function Question({ part, draft, onChange, onDiagram, drawing, disabled }) {
  const { id, title, body, recommendation, diagram } = part.input;
  const value = part.output ?? draft ?? EMPTY;
  const locked = disabled || part.state === 'output-available';
  const state = answerState(part);
  const set = (change) => onChange(part.toolCallId, { ...value, ...change });
  return (
    <article id={anchor(part)} className="doc-q" data-state={state.key}>
      <header><span data-slot="id">{id}</span><span data-slot="chip">{state.label}</span></header>
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      {diagram && <Diagram source={diagram} />}
      {drawing && <p data-slot="drawing" role="status">La sesión dibuja el diagrama aquí…</p>}
      {recommendation && <div data-slot="recommendation"><span data-slot="label">Recomendación</span><p>{recommendation}</p></div>}
      <label data-slot="accept"><input type="checkbox" disabled={locked} checked={value.accepted} onChange={(e) => set({ accepted: e.target.checked })} />Acepto la recomendación</label>
      <label data-slot="field"><span data-slot="label">Aclaración</span><textarea rows="2" disabled={locked} value={value.clarification} onChange={(e) => set({ clarification: e.target.value })} /></label>
      {!locked && !drawing && <button type="button" className="doc-theme" onClick={() => onDiagram(part)}>{diagram ? 'Rehaz el diagrama' : 'Pedir diagrama'}</button>}
    </article>
  );
}

function Part({ part, ...rest }) {
  if (part.type === 'text') return <p className="lede">{part.text}</p>;
  if (part.type === 'data-snapshot') return <Diagram source={part.data.mermaid ?? JSON.stringify(part.data)} />;
  if (part.type === 'tool-askQuestion' && part.input) return <Question part={part} {...rest} />;
  return null;
}

function Rail({ rounds }) {
  return (
    <nav data-slot="rail" aria-label="Árbol de decisiones">
      <p data-slot="label">Árbol de decisiones</p>
      {rounds.filter((r) => r.parts).map((round) => {
        const questions = round.parts.filter((p) => p.input);
        return <ul key={questions[0]?.toolCallId ?? 'empty'}><li data-slot="label">Ronda {questions[0]?.input.round}</li>{questions.map((p) => {
          const state = answerState(p);
          return <li key={p.toolCallId} className="doc-state" data-state={state.key}><a href={`#${anchor(p)}`}>{p.input.id} · {p.input.title}</a><span data-slot="mark">{state.label}</span></li>;
        })}</ul>;
      })}
    </nav>
  );
}

function ThemeButton() {
  const [theme, setTheme] = useState(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = theme === 'dark' ? 'light' : 'dark';
  return <button type="button" className="doc-theme" onClick={() => { document.documentElement.dataset.theme = next; setTheme(next); }}>Tema: {next === 'dark' ? 'oscuro' : 'claro'}</button>;
}

function Camino({ initial }) {
  const [drafts, setDrafts] = useState({});
  const [drawing, setDrawing] = useState([]);
  const [direction, setDirection] = useState('');
  const [session, setSession] = useState({ state: initial.phase, text: initial.status });
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState('');
  const transport = useMemo(() => new DefaultChatTransport({ api: '/api/chat', headers }), []);
  const { messages, setMessages, addToolOutput, sendMessage, status, error } = useChat({
    id: initial.slug,
    messages: initial.messages,
    transport,
    resume: initial.phase !== 'asking',
    onData: (part) => { if (part.type === 'data-status') setSession(part.data); },
  });
  const rounds = splitRounds(messages);
  const questions = messages.flatMap((m) => m.parts).filter((p) => p.type === 'tool-askQuestion' && p.input);
  const pending = questions.filter((p) => p.state === 'input-available');
  const accepted = questions.filter((p) => p.output?.accepted).length;
  const busy = sending || status === 'submitted' || status === 'streaming';
  const closed = session.state === 'closed';

  const change = (id, value) => setDrafts((all) => ({ ...all, [id]: value }));

  async function askDiagram({ toolCallId, input }) {
    setDrawing((all) => [...all, toolCallId]);
    setProblem('');
    setDrafts((all) => ({ ...all, [toolCallId]: { ...EMPTY, ...all[toolCallId], wantsDiagram: true } }));
    try {
      const response = await fetch('/api/diagram/request', { method: 'POST', headers, body: JSON.stringify({ id: input.id }) });
      const value = await response.json();
      if (!response.ok) throw new Error(value.error);
      setMessages((all) => all.map((m) => ({ ...m, parts: m.parts.map((p) => (p.toolCallId === toolCallId ? { ...p, input: { ...p.input, diagram: value.diagram } } : p)) })));
    } catch (e) { setProblem(`No se ha podido pedir el diagrama: ${e.message}`); } finally { setDrawing((all) => all.filter((id) => id !== toolCallId)); }
  }

  useEffect(() => {
    for (const part of pending) if (initial.requests.includes(part.input.id)) askDiagram(part);
  }, []);

  async function send() {
    setSending(true);
    try {
      for (const part of pending) await addToolOutput({ tool: 'askQuestion', toolCallId: part.toolCallId, output: drafts[part.toolCallId] ?? EMPTY });
      const text = direction.trim();
      setDirection('');
      setSession({ state: 'thinking', text: '' });
      await sendMessage(text ? { text } : undefined);
    } finally { setSending(false); }
  }

  return (
    <div data-slot="app">
      <header className="doc-bar"><span className="doc-brand">Delphos · grill</span><ThemeButton /></header>
      <header data-slot="header">
        <h1>{initial.title}</h1>
        <dl>{[['Ronda', rounds.filter((r) => r.parts).length], ['Aceptadas', accepted], ['En frontera', pending.length], ['Turno', closed ? 'Cerrado' : pending.length ? 'Tuyo' : 'Sesión']].map(([name, value]) => <div key={name}><dt data-slot="label">{name}</dt><dd>{value}</dd></div>)}</dl>
      </header>
      <div data-slot="workspace">
        <Rail rounds={rounds} />
        <main className="doc-path">
          {rounds.map((round, index) => (round.parts
            ? <section key={index} className="doc-round"><header><span data-slot="label">Ronda {round.parts.find((p) => p.input)?.input.round}</span>{round.parts.filter((p) => p.type === 'data-round').map((p) => <h2 key={p.id}>{p.data.title}</h2>)}</header>{round.parts.map((part, n) => <Part key={part.toolCallId ?? n} part={part} draft={drafts[part.toolCallId]} disabled={busy} drawing={drawing.includes(part.toolCallId)} onChange={change} onDiagram={askDiagram} />)}</section>
            : <blockquote key={index}>{round.direction}</blockquote>))}
          {pending.length > 0 && !closed && (
            <form onSubmit={(e) => { e.preventDefault(); send(); }}>
              <label data-slot="field"><span data-slot="label">Dirección</span><textarea rows="2" value={direction} onChange={(e) => setDirection(e.target.value)} /></label>
              <button className="btn" disabled={busy || drawing.length > 0}>Enviar ronda</button>
            </form>
          )}
          <p role="status" data-slot="session">{error ? `No se ha podido enviar: ${error.message}` : problem || (closed ? 'El grill está cerrado.' : pending.length ? '' : session.text || 'La sesión piensa…')}</p>
          {error && <button type="button" className="btn" onClick={() => sendMessage()}>Reintentar</button>}
        </main>
      </div>
    </div>
  );
}

const root = createRoot(document.getElementById('root'));
fetch('/api/state', { headers })
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
  .then((initial) => root.render(<Camino initial={initial} />), (e) => root.render(<main className="doc"><p role="alert">No se puede abrir el camino: {e.message}</p></main>));
