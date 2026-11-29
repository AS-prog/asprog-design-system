import { useChat } from '@ai-sdk/react';
import { createAgent } from '@ui-sdk/react/agent';
import { Button } from '@ui-sdk/react/button';
import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
  CommandShortcut,
} from '@ui-sdk/react/command';
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from '@ui-sdk/react/dialog';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@ui-sdk/react/popover';
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from '@ui-sdk/react/segmented-control';
import { useShortcut } from '@ui-sdk/react/shortcuts';
import { Textarea } from '@ui-sdk/react/textarea';
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from '@ui-sdk/react/toolbar';
import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from '@ui-sdk/react/tooltip';
import { DefaultChatTransport } from 'ai';
import { render as renderMermaid } from 'pele';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createCanvasController, MAX_ZOOM, MIN_ZOOM } from './canvas-physics.js';
import { createDemoTransport, demoDiagramFor, INITIAL_DEMO_STATE } from './demo-transport.js';
import './page.css';

const params = new URLSearchParams(location.search);
const token = params.get('token');
const forceDemo = params.get('demo') === '1' || !token;
const headers = token ? { authorization: `Bearer ${token}` } : {};
const EMPTY = { accepted: false, clarification: '', wantsDiagram: false };

const touchedLabels = new Set();
const bridgeListeners = new Set();
const bridgeEvents = [];

function recordBridgeEvent(entry) {
  bridgeEvents.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), ...entry });
  if (bridgeEvents.length > 16) bridgeEvents.length = 16;
  for (const listener of bridgeListeners) listener([...bridgeEvents]);
}

const agent = createAgent({
  allow(step) {
    if (step.confirm) {
      recordBridgeEvent({ ok: false, action: `${step.action} · ${step.label ?? step.ref}`, reason: 'Bloqueado por guardia: requiere acción humana' });
      return false;
    }
    if (step.label && touchedLabels.has(step.label)) {
      recordBridgeEvent({ ok: false, action: `${step.action} · ${step.label}`, reason: 'Bloqueado por guardia: campo ya editado por el desarrollador' });
      return false;
    }
    recordBridgeEvent({ ok: true, action: `${step.action} · ${step.label ?? step.ref}`, reason: 'Permitido por el puente UI SDK' });
    return true;
  },
});

window.__compassAgent = agent;

const ANSWER_STATES = [
  { when: (p) => p.state === 'input-available', key: 'open', label: 'En frontera' },
  { when: (p) => p.output?.clarification?.trim(), key: 'note', label: 'Con aclaración' },
  { when: (p) => p.output?.accepted, key: 'done', label: 'Aceptada' },
  { when: () => true, key: 'left', label: 'Sin aceptar' },
];
const answerState = (part) => ANSWER_STATES.find((s) => s.when(part));

const COLUMN_STRIDE = 1340;
const CARD_WIDTH = 440;
const CARD_GAP_X = 48;
const CARD_GAP_Y = 40;
const HEADER_HEIGHT = 296;

function splitRounds(messages) {
  const rounds = [];
  for (const message of messages) {
    if (message.role === 'user') {
      const text = message.parts.filter((p) => p.type === 'text').map((p) => p.text).join('\n').trim();
      if (text && rounds.length) rounds.at(-1).direction = text;
      continue;
    }
    for (const part of message.parts ?? []) {
      if (part.type === 'step-start') {
        rounds.push({ index: rounds.length, number: rounds.length + 1, title: '', intro: '', snapshot: null, questions: [], direction: '' });
      } else if (rounds.length) {
        const current = rounds.at(-1);
        if (part.type === 'data-round') current.title = part.data?.title ?? '';
        else if (part.type === 'text') current.intro += part.text ?? '';
        else if (part.type === 'data-snapshot') current.snapshot = part.data?.mermaid ?? '';
        else if (part.type === 'tool-askQuestion' && part.input) {
          current.number = part.input.round ?? current.number;
          current.questions.push(part);
        }
      }
    }
  }
  return rounds;
}

function estimateCardHeight(part) {
  const hasDiagram = Boolean(part.input?.diagram);
  const bodyLines = Math.ceil((part.input?.body?.length ?? 0) / 52);
  return (hasDiagram ? 560 : 376) + bodyLines * 24;
}

function computeLayout(rounds, offsets) {
  const nodes = {};
  const edges = [];

  rounds.forEach((round, rIndex) => {
    const baseX = rIndex * COLUMN_STRIDE;
    const headerId = `round-${round.number}`;
    const headerOff = offsets[headerId] ?? { dx: 0, dy: 0 };
    nodes[headerId] = { x: baseX + headerOff.dx, y: headerOff.dy, w: CARD_WIDTH, h: HEADER_HEIGHT };

    if (round.snapshot) {
      const snapId = `snapshot-${round.number}`;
      const snapOff = offsets[snapId] ?? { dx: 0, dy: 0 };
      nodes[snapId] = { x: baseX + CARD_WIDTH + CARD_GAP_X + snapOff.dx, y: snapOff.dy, w: CARD_WIDTH, h: HEADER_HEIGHT };
      edges.push({ id: `e-${headerId}-${snapId}`, from: headerId, to: snapId, kind: 'snapshot' });
    }

    const colBottom = [HEADER_HEIGHT + CARD_GAP_Y, HEADER_HEIGHT + CARD_GAP_Y];
    round.questions.forEach((part, qIndex) => {
      const col = qIndex % 2;
      const nodeId = part.toolCallId;
      const off = offsets[nodeId] ?? { dx: 0, dy: 0 };
      const h = estimateCardHeight(part);
      const x = baseX + col * (CARD_WIDTH + CARD_GAP_X) + off.dx;
      const y = colBottom[col] + off.dy;
      nodes[nodeId] = { x, y, w: CARD_WIDTH, h };
      colBottom[col] += h + CARD_GAP_Y;
      edges.push({
        id: `e-${headerId}-${nodeId}`,
        from: headerId,
        to: nodeId,
        kind: part.state === 'input-available' ? 'frontier' : 'settled',
      });
    });

    if (round.direction) {
      const dirId = `direction-${round.number}`;
      const dirOff = offsets[dirId] ?? { dx: 0, dy: 0 };
      const bridgeX = baseX + CARD_WIDTH * 2 + CARD_GAP_X + 52;
      nodes[dirId] = { x: bridgeX + dirOff.dx, y: 40 + dirOff.dy, w: 308, h: 148 };
      const anchorFrom = round.snapshot ? `snapshot-${round.number}` : headerId;
      edges.push({ id: `e-${anchorFrom}-${dirId}`, from: anchorFrom, to: dirId, kind: 'direction' });
      const nextRound = rounds[rIndex + 1];
      if (nextRound) {
        edges.push({ id: `e-${dirId}-round-${nextRound.number}`, from: dirId, to: `round-${nextRound.number}`, kind: 'direction' });
      }
    } else if (rounds[rIndex + 1]) {
      const anchorFrom = round.snapshot ? `snapshot-${round.number}` : headerId;
      edges.push({ id: `e-${anchorFrom}-round-${rounds[rIndex + 1].number}`, from: anchorFrom, to: `round-${rounds[rIndex + 1].number}`, kind: 'round' });
    }
  });

  return { nodes, edges };
}

function DiagramFigure({ source, compact, onExpand, hideZoom }) {
  const svg = useMemo(() => {
    try { return renderMermaid(source).svg; } catch { return null; }
  }, [source]);
  return (
    <figure className="wb-diagram" data-compact={compact ? '' : undefined}>
      {svg ? <div className="wb-diagram-svg" dangerouslySetInnerHTML={{ __html: svg }} /> : <pre>{source}</pre>}
      {onExpand && !hideZoom && (
        <div className="wb-diagram-bar" data-agent-hidden="">
          <span data-slot="label">Pele · SVG</span>
          <Button type="button" className="wb-micro-btn" onClick={() => onExpand(source)}>
            Ampliar
          </Button>
        </div>
      )}
    </figure>
  );
}

function DraggableSurface({ nodeId, pos, zoom, onMove, className, children, ...rest }) {
  const elRef = useRef(null);

  function startDrag(event) {
    if (event.button !== 0) return;
    if (event.target.closest('button, input, textarea, label, a, [role="checkbox"]')) return;
    event.stopPropagation();
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    const startX = event.clientX;
    const startY = event.clientY;
    let movedX = 0;
    let movedY = 0;
    const nodeEl = elRef.current;
    if (nodeEl) nodeEl.dataset.dragging = 'true';

    function onPointerMove(e) {
      movedX = (e.clientX - startX) / zoom;
      movedY = (e.clientY - startY) / zoom;
      if (nodeEl) {
        nodeEl.style.transform = `translate3d(${pos.x + movedX}px, ${pos.y + movedY}px, 0)`;
      }
    }

    function finish() {
      target.removeEventListener('pointermove', onPointerMove);
      target.removeEventListener('pointerup', finish);
      target.removeEventListener('pointercancel', finish);
      if (nodeEl) delete nodeEl.dataset.dragging;
      if (Math.abs(movedX) > 2 || Math.abs(movedY) > 2) {
        onMove(nodeId, movedX, movedY);
      }
    }

    target.addEventListener('pointermove', onPointerMove);
    target.addEventListener('pointerup', finish);
    target.addEventListener('pointercancel', finish);
  }

  return (
    <div
      ref={elRef}
      className={className}
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      {...rest}
    >
      <div className="wb-grip" onPointerDown={startDrag} title="Arrastra para mover en la mesa">
        <span className="wb-grip-dots" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}

function QuestionCard({
  part,
  draft,
  disabled,
  drawing,
  focused,
  dimmed,
  agentAuthored,
  onChange,
  onDiagram,
  onExpandDiagram,
  onSelectOverview,
}) {
  const { id, title, body, recommendation, diagram } = part.input;
  const value = part.output ?? draft ?? EMPTY;
  const locked = disabled || part.state === 'output-available';
  const state = answerState(part);
  const acceptLabel = `${id} · Acepto la recomendación`;
  const noteLabel = `${id} · Aclaración`;

  function handleAccept(checked, details) {
    const isAgent = details?.source === 'agent';
    if (!isAgent) touchedLabels.add(acceptLabel);
    onChange(part.toolCallId, { ...value, accepted: Boolean(checked) }, isAgent);
  }

  function handleClarification(nextText, details) {
    const isAgent = details?.source === 'agent';
    if (!isAgent) touchedLabels.add(noteLabel);
    onChange(part.toolCallId, { ...value, clarification: nextText }, isAgent);
  }

  return (
    <article
      className="wb-card doc-q"
      data-state={state.key}
      data-focused={focused ? '' : undefined}
      data-dimmed={dimmed ? '' : undefined}
      data-locked={locked ? '' : undefined}
      onClick={(e) => {
        if (e.currentTarget.closest('[data-lod="overview"]')) {
          e.stopPropagation();
          onSelectOverview(part.toolCallId);
        }
      }}
    >
      <header className="wb-card-head">
        <div className="wb-card-meta">
          <span data-slot="id">{id}</span>
          <span data-slot="chip">{state.label}</span>
          {agentAuthored && <span className="wb-agent-tag">UI SDK · agente</span>}
        </div>
        {!locked && !drawing && (
          <Button
            type="button"
            className="wb-micro-btn"
            onClick={() => onDiagram(part)}
            aria-label={`${id} · ${diagram ? 'Rehaz el diagrama' : 'Pedir diagrama'}`}
          >
            {diagram ? 'Rehacer diagrama' : 'Pedir diagrama'}
          </Button>
        )}
      </header>

      <h3 className="wb-card-title">{title}</h3>

      <div className="wb-card-body">
        {body && <p className="wb-prose">{body}</p>}
        {diagram && <DiagramFigure source={diagram} compact onExpand={onExpandDiagram} />}
        {drawing && (
          <p data-slot="drawing" role="status">
            La sesión dibuja el diagrama con Pele…
          </p>
        )}
        {recommendation && (
          <div data-slot="recommendation">
            <span data-slot="label">Recomendación</span>
            <p>{recommendation}</p>
          </div>
        )}

        <div className="wb-controls">
          <Field className="wb-check-field" disabled={locked}>
            <Checkbox
              className="wb-checkbox"
              checked={Boolean(value.accepted)}
              disabled={locked}
              onCheckedChange={handleAccept}
            >
              <CheckboxIndicator className="wb-checkbox-mark" aria-hidden="true">
                ✓
              </CheckboxIndicator>
            </Checkbox>
            <FieldLabel className="wb-check-label">{acceptLabel}</FieldLabel>
          </Field>

          <Field className="wb-note-field" disabled={locked}>
            <FieldLabel className="wb-field-label">{noteLabel}</FieldLabel>
            <Textarea
              className="wb-textarea"
              autoResize
              rows={2}
              disabled={locked}
              placeholder={locked ? 'Sin aclaración' : 'Matiza, corrige o añade una condición…'}
              value={value.clarification}
              onValueChange={handleClarification}
            />
          </Field>
        </div>
      </div>
    </article>
  );
}

function StickyNote({ note, zoom, onMove, onChange, onPromote, onRemove }) {
  return (
    <DraggableSurface
      nodeId={note.id}
      pos={{ x: note.x, y: note.y }}
      zoom={zoom}
      onMove={onMove}
      className="wb-node wb-sticky"
      data-agent-hidden=""
    >
      <header className="wb-sticky-head">
        <span data-slot="label">Nota en mesa</span>
        <div className="wb-sticky-actions">
          <Button type="button" className="wb-micro-btn" onClick={() => onPromote(note)} disabled={!note.text.trim()}>
            A dirección
          </Button>
          <Button type="button" className="wb-micro-btn" onClick={() => onRemove(note.id)} aria-label="Quitar nota">
            ×
          </Button>
        </div>
      </header>
      <Textarea
        className="wb-sticky-input"
        autoResize
        rows={3}
        placeholder="Apunte libre sobre la mesa…"
        value={note.text}
        onValueChange={(text) => onChange(note.id, text)}
      />
    </DraggableSurface>
  );
}

function ThreadLayer({ nodes, edges }) {
  return (
    <svg className="wb-threads" aria-hidden="true">
      {edges.map((edge) => {
        const a = nodes[edge.from];
        const b = nodes[edge.to];
        if (!a || !b) return null;
        let d;
        if (edge.kind === 'direction' || edge.kind === 'round' || edge.kind === 'snapshot') {
          const x1 = a.x + a.w;
          const y1 = a.y + Math.min(72, a.h / 2);
          const x2 = b.x;
          const y2 = b.y + Math.min(72, b.h / 2);
          const midX = (x1 + x2) / 2;
          d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
        } else {
          const x1 = a.x + 28;
          const y1 = a.y + a.h;
          const x2 = b.x + 28;
          const y2 = b.y;
          const midY = y1 + (y2 - y1) * 0.45;
          d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
        }
        return <path key={edge.id} d={d} className="wb-thread" data-kind={edge.kind} />;
      })}
    </svg>
  );
}

function BridgeInspector({ open, onOpenChange, pending, onRefresh }) {
  const [snapshot, setSnapshot] = useState([]);
  const [events, setEvents] = useState([...bridgeEvents]);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(() => {
    setSnapshot(agent.snapshot());
    onRefresh?.();
  }, [onRefresh]);

  useEffect(() => {
    bridgeListeners.add(setEvents);
    return () => bridgeListeners.delete(setEvents);
  }, []);

  useEffect(() => {
    if (open) refresh();
  }, [open, refresh]);

  async function runDraftDemo() {
    setBusy(true);
    try {
      const current = agent.snapshot();
      const target = current.find(
        (c) => c.component === 'textarea' && c.label?.includes('Aclaración') && !touchedLabels.has(c.label) && c.actions.includes('setValue'),
      );
      if (!target) {
        recordBridgeEvent({ ok: false, action: 'act · sin campo libre', reason: 'Todos los campos de aclaración ya fueron editados por ti' });
      } else {
        await agent.act({
          steps: [{ ref: target.ref, action: 'setValue', args: ['Propuesta del agente vía UI SDK: confirmar umbral tras 7 días en campo.'] }],
        });
      }
      refresh();
    } finally {
      setBusy(false);
    }
  }

  async function runGuardDemo() {
    setBusy(true);
    try {
      const current = agent.snapshot();
      const sendBtn = current.find((c) => c.confirm || c.label?.includes('Enviar ronda'));
      const touched = current.find((c) => c.label && touchedLabels.has(c.label));
      const target = touched ?? sendBtn;
      if (!target) {
        recordBridgeEvent({ ok: false, action: 'act · prueba de guardia', reason: 'No hay botón de envío activo ni campo tocado' });
      } else if (touched) {
        const action = target.actions.includes('setValue') ? 'setValue' : 'toggle';
        const args = action === 'setValue' ? ['Intento bloqueado'] : [];
        await agent.act({ steps: [{ ref: target.ref, action, args }] }).catch(() => {});
      } else {
        await agent.act({ steps: [{ ref: target.ref, action: 'press' }] }).catch(() => {});
      }
      refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Tooltip>
        <TooltipTrigger render={<PopoverTrigger className="wb-hud-btn" data-active={open ? '' : undefined} />}>
          <span className="wb-dot-sdk" aria-hidden="true" />
          UI SDK
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={8} className="wb-tooltip">
          Puente de agente UI SDK (peek / act / guardia)
        </TooltipContent>
      </Tooltip>

      <PopoverContent side="bottom" align="end" sideOffset={10} className="wb-popover" data-agent-hidden="">
        <header className="wb-popover-head">
          <div>
            <PopoverTitle className="wb-popover-title">Puente de agente · UI SDK</PopoverTitle>
            <PopoverDescription className="wb-popover-desc">
              {snapshot.length} controles vivos expuestos por <code>createAgent()</code>. La guardia bloquea campos tocados y el envío.
            </PopoverDescription>
          </div>
          <PopoverClose className="wb-micro-btn" aria-label="Cerrar inspector">×</PopoverClose>
        </header>

        <div className="wb-bridge-actions">
          <Button type="button" className="wb-micro-btn" onClick={refresh}>
            peek()
          </Button>
          <Button type="button" className="wb-micro-btn" disabled={busy || pending.length === 0} onClick={runDraftDemo}>
            act() en campo libre
          </Button>
          <Button type="button" className="wb-micro-btn" disabled={busy} onClick={runGuardDemo}>
            Probar guardia allow
          </Button>
        </div>

        {events.length > 0 && (
          <ul className="wb-bridge-log">
            {events.slice(0, 4).map((ev) => (
              <li key={ev.id} data-ok={ev.ok ? 'true' : 'false'}>
                <span>{ev.time} · {ev.action}</span>
                <small>{ev.reason}</small>
              </li>
            ))}
          </ul>
        )}

        <pre className="wb-snapshot">
          {JSON.stringify(
            snapshot.map(({ ref, component, label, value, checked, confirm, actions }) => ({
              ref,
              component,
              label,
              ...(value !== undefined && { value }),
              ...(checked !== undefined && { checked }),
              ...(confirm && { confirm }),
              actions,
            })),
            null,
            2,
          )}
        </pre>
      </PopoverContent>
    </Popover>
  );
}

function Workbench({ initial, demoMode }) {
  const [drafts, setDrafts] = useState({});
  const [agentAuthored, setAgentAuthored] = useState({});
  const [drawing, setDrawing] = useState([]);
  const [direction, setDirection] = useState('');
  const [session, setSession] = useState({ state: initial.phase, text: initial.status });
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState('');
  const [view, setView] = useState(() => (matchMedia('(max-width: 37.5rem)').matches ? 'hilo' : 'mesa'));
  const [theme, setTheme] = useState(() => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')));
  const [offsets, setOffsets] = useState({});
  const [notes, setNotes] = useState([]);
  const [focusedId, setFocusedId] = useState(null);
  const [zoomPercent, setZoomPercent] = useState(94);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [bridgeOpen, setBridgeOpen] = useState(false);
  const [zoomedDiagram, setZoomedDiagram] = useState(null);
  const [spaceDown, setSpaceDown] = useState(false);

  const viewportRef = useRef(null);
  const worldRef = useRef(null);
  const directionRef = useRef(null);

  const transport = useMemo(
    () => (demoMode ? createDemoTransport() : new DefaultChatTransport({ api: '/api/chat', headers })),
    [demoMode],
  );

  const { messages, setMessages, addToolOutput, sendMessage, status, error } = useChat({
    id: initial.slug,
    messages: initial.messages,
    transport,
    resume: !demoMode && initial.phase !== 'asking',
    onData: (part) => {
      if (part.type === 'data-status') setSession(part.data);
    },
  });

  const rounds = useMemo(() => splitRounds(messages), [messages]);
  const questions = useMemo(() => rounds.flatMap((r) => r.questions), [rounds]);
  const pending = useMemo(() => questions.filter((p) => p.state === 'input-available'), [questions]);
  const acceptedCount = useMemo(() => questions.filter((p) => (p.output ?? drafts[p.toolCallId])?.accepted).length, [questions, drafts]);
  const reviewedPendingCount = useMemo(
    () => pending.filter((p) => {
      const d = drafts[p.toolCallId];
      return Boolean(d?.accepted || d?.clarification?.trim());
    }).length,
    [pending, drafts],
  );

  const busy = sending || status === 'submitted' || status === 'streaming';
  const closed = session.state === 'closed';
  const activeRound = rounds.at(-1);

  const layout = useMemo(() => computeLayout(rounds, offsets), [rounds, offsets]);

  const controller = useMemo(
    () => createCanvasController({
      onCameraChange: ({ percent }) => setZoomPercent(percent),
    }),
    [],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (view === 'hilo') return;
    if (viewportRef.current && worldRef.current) {
      controller.attach(viewportRef.current, worldRef.current);
    }
  }, [controller, view]);

  const fitRound = useCallback(
    (roundNumber) => {
      const targetRound = rounds.find((r) => r.number === roundNumber) ?? rounds.at(-1);
      if (!targetRound || !viewportRef.current) return;
      const header = layout.nodes[`round-${targetRound.number}`];
      if (!header) return;
      const vp = viewportRef.current.getBoundingClientRect();
      const totalWidth = CARD_WIDTH * 2 + CARD_GAP_X;
      const zoom = Math.max(0.76, Math.min(0.92, (vp.width - 140) / totalWidth));
      const x = Math.round((vp.width - totalWidth * zoom) / 2 - header.x * zoom);
      const y = 136 - header.y * zoom;
      controller.animateTo({ x, y, zoom }, { response: 0.42, dampingRatio: 1 });
    },
    [controller, layout.nodes, rounds],
  );

  const fitAll = useCallback(() => {
    const rects = Object.values(layout.nodes);
    if (!rects.length) return;
    const bounds = {
      minX: Math.min(...rects.map((r) => r.x)),
      minY: Math.min(...rects.map((r) => r.y)),
      maxX: Math.max(...rects.map((r) => r.x + r.w)),
      maxY: Math.max(...rects.map((r) => r.y + r.h)),
    };
    controller.fitBounds(bounds, 84);
  }, [controller, layout.nodes]);

  const focusNode = useCallback(
    (nodeId) => {
      const rect = layout.nodes[nodeId];
      if (!rect || !viewportRef.current) return;
      setFocusedId(nodeId);
      if (view === 'hilo') {
        document.getElementById(`card-${nodeId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const vp = viewportRef.current.getBoundingClientRect();
      const targetZoom = Math.max(0.94, Math.min(1.06, controller.camera.zoom < 0.8 ? 0.96 : controller.camera.zoom));
      const x = vp.width / 2 - (rect.x + rect.w / 2) * targetZoom;
      const y = (vp.height - 96) / 2 - (rect.y + Math.min(rect.h, 360) / 2) * targetZoom;
      controller.animateTo({ x, y, zoom: targetZoom }, { response: 0.4, dampingRatio: 1 });
    },
    [controller, layout.nodes, view],
  );

  const lastRoundCount = useRef(0);
  useEffect(() => {
    if (view === 'hilo') return;
    if (rounds.length > lastRoundCount.current) {
      lastRoundCount.current = rounds.length;
      const frame = requestAnimationFrame(() => fitRound(rounds.at(-1)?.number));
      return () => cancelAnimationFrame(frame);
    }
  }, [rounds, fitRound, view]);

  useEffect(() => {
    if (view === 'frontera' && activeRound) {
      fitRound(activeRound.number);
    }
  }, [view, activeRound, fitRound]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' && !e.target.closest('input, textarea, [contenteditable]')) {
        setSpaceDown(true);
      }
    };
    const onKeyUp = (e) => {
      if (e.code === 'Space') setSpaceDown(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || view === 'hilo') return;
    function onWheel(event) {
      event.preventDefault();
      if (event.ctrlKey || event.metaKey) {
        const factor = Math.exp(-event.deltaY * 0.006);
        controller.zoomAt(event.clientX, event.clientY, controller.camera.zoom * factor);
      } else {
        controller.panBy(-event.deltaX, -event.deltaY);
      }
    }
    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, [controller, view]);

  function onCanvasPointerDown(event) {
    if (event.button === 1 || (event.button === 0 && (spaceDown || !event.target.closest('.wb-node, .wb-hud, .wb-dock, .wb-zoom-bar')))) {
      const vp = viewportRef.current;
      if (!vp) return;
      vp.setPointerCapture(event.pointerId);
      vp.dataset.panning = 'true';
      const state = controller.startPan(event.clientX, event.clientY);

      function onMove(e) {
        controller.movePan(state, e.clientX, e.clientY);
      }
      function onUp() {
        vp.removeEventListener('pointermove', onMove);
        vp.removeEventListener('pointerup', onUp);
        vp.removeEventListener('pointercancel', onUp);
        delete vp.dataset.panning;
        controller.endPan();
      }
      vp.addEventListener('pointermove', onMove);
      vp.addEventListener('pointerup', onUp);
      vp.addEventListener('pointercancel', onUp);
    }
  }

  const moveNode = useCallback((nodeId, dx, dy) => {
    setOffsets((all) => {
      const prev = all[nodeId] ?? { dx: 0, dy: 0 };
      return { ...all, [nodeId]: { dx: prev.dx + dx, dy: prev.dy + dy } };
    });
  }, []);

  const moveNote = useCallback((noteId, dx, dy) => {
    setNotes((all) => all.map((n) => (n.id === noteId ? { ...n, x: n.x + dx, y: n.y + dy } : n)));
  }, []);

  const addNote = useCallback(() => {
    const vp = viewportRef.current;
    const center = vp
      ? controller.screenToWorld(vp.clientWidth * 0.56, vp.clientHeight * 0.44)
      : { x: 240, y: 240 };
    const id = `note-${Date.now()}`;
    setNotes((all) => [...all, { id, x: center.x - 130, y: center.y - 70, text: '' }]);
    if (view === 'hilo') setView('mesa');
  }, [controller, view]);

  const promoteNote = useCallback((note) => {
    const clean = note.text.trim();
    if (!clean) return;
    setDirection((prev) => (prev.trim() ? `${prev.trim()}\n${clean}` : clean));
    setNotes((all) => all.filter((n) => n.id !== note.id));
    directionRef.current?.focus();
  }, []);

  const changeDraft = useCallback((toolCallId, value, isAgent) => {
    setDrafts((all) => ({ ...all, [toolCallId]: value }));
    if (isAgent) setAgentAuthored((all) => ({ ...all, [toolCallId]: true }));
    else setAgentAuthored((all) => {
      if (!all[toolCallId]) return all;
      const next = { ...all };
      delete next[toolCallId];
      return next;
    });
  }, []);

  const askDiagram = useCallback(async ({ toolCallId, input }) => {
    setDrawing((all) => (all.includes(toolCallId) ? all : [...all, toolCallId]));
    setProblem('');
    setDrafts((all) => ({ ...all, [toolCallId]: { ...EMPTY, ...all[toolCallId], wantsDiagram: true } }));
    try {
      let diagramText;
      if (demoMode) {
        await new Promise((r) => setTimeout(r, 480));
        diagramText = demoDiagramFor(input.id, Boolean(input.diagram));
      } else {
        const response = await fetch('/api/diagram/request', {
          method: 'POST',
          headers,
          body: JSON.stringify({ id: input.id }),
        });
        const value = await response.json();
        if (!response.ok) throw new Error(value.error);
        diagramText = value.diagram;
      }
      setMessages((all) =>
        all.map((m) => ({
          ...m,
          parts: m.parts.map((p) => (p.toolCallId === toolCallId ? { ...p, input: { ...p.input, diagram: diagramText } } : p)),
        })),
      );
    } catch (e) {
      setProblem(`No se ha podido pedir el diagrama: ${e.message}`);
    } finally {
      setDrawing((all) => all.filter((id) => id !== toolCallId));
    }
  }, [demoMode, setMessages]);

  useEffect(() => {
    if (!demoMode) {
      for (const part of pending) {
        if (initial.requests?.includes(part.input.id)) askDiagram(part);
      }
    }
  }, []);

  const sendRound = useCallback(async () => {
    if (busy || drawing.length > 0 || pending.length === 0 || closed) return;
    setSending(true);
    setProblem('');
    try {
      for (const part of pending) {
        await addToolOutput({
          tool: 'askQuestion',
          toolCallId: part.toolCallId,
          output: drafts[part.toolCallId] ?? EMPTY,
        });
      }
      const text = direction.trim();
      setDirection('');
      setSession({ state: 'thinking', text: 'Enviando frontera al agente…' });
      await sendMessage(text ? { text } : undefined);
    } catch (e) {
      setProblem(`No se ha podido enviar la ronda: ${e.message}`);
    } finally {
      setSending(false);
    }
  }, [busy, drawing.length, pending, closed, addToolOutput, drafts, direction, sendMessage]);

  const stepFocus = useCallback(
    (delta) => {
      const list = pending.length ? pending : questions;
      if (!list.length) return;
      const idx = list.findIndex((q) => q.toolCallId === focusedId);
      const next = list[(idx + delta + list.length) % list.length];
      focusNode(next.toolCallId);
    },
    [pending, questions, focusedId, focusNode],
  );

  useShortcut('mod+k', (e) => { e.preventDefault(); setPaletteOpen((o) => !o); });
  useShortcut('0', () => fitRound(activeRound?.number));
  useShortcut('shift+0', () => fitAll());
  useShortcut('o', () => { setOffsets({}); fitRound(activeRound?.number); });
  useShortcut('j', () => stepFocus(1));
  useShortcut('k', () => stepFocus(-1));
  useShortcut('n', () => addNote());
  useShortcut('1', () => setView('mesa'));
  useShortcut('2', () => setView('frontera'));
  useShortcut('3', () => setView('hilo'));
  useShortcut('mod+enter', () => { sendRound(); });

  const zoomStep = (multiplier) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    controller.zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, controller.camera.zoom * multiplier, { smooth: true });
  };

  function runCommand(value) {
    setPaletteOpen(false);
    if (value === 'fit-frontier') fitRound(activeRound?.number);
    else if (value === 'fit-all') fitAll();
    else if (value === 'arrange') { setOffsets({}); fitRound(activeRound?.number); }
    else if (value === 'new-note') addNote();
    else if (value === 'toggle-theme') setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
    else if (value === 'open-bridge') setBridgeOpen(true);
    else if (value === 'view-mesa') setView('mesa');
    else if (value === 'view-frontera') setView('frontera');
    else if (value === 'view-hilo') setView('hilo');
    else if (value === 'send-round') sendRound();
    else if (value.startsWith('focus:')) focusNode(value.slice(6));
  }

  return (
    <div className="wb-shell" data-view={view}>
      <header className="wb-hud wb-hud-left" data-agent-hidden="">
        <div className="wb-brand-row">
          <span className="wb-brand">Delphos · compass</span>
          {demoMode && <span className="wb-mode-chip">Demo AI SDK + UI SDK</span>}
        </div>
        <h1 className="wb-title">{initial.title}</h1>
        <dl className="wb-stats">
          <div><dt>Ronda</dt><dd>{rounds.length}</dd></div>
          <div><dt>Aceptadas</dt><dd>{acceptedCount}</dd></div>
          <div><dt>Frontera</dt><dd>{pending.length}</dd></div>
        </dl>
      </header>

      <Toolbar className="wb-hud wb-hud-right" aria-label="Herramientas de la mesa" data-agent-hidden="">
        <SegmentedControl className="wb-segmented" value={view} onValueChange={(v) => v && setView(v)}>
          <SegmentedControlIndicator className="wb-segmented-indicator" />
          <SegmentedControlItem className="wb-segmented-item" value="mesa">Mesa</SegmentedControlItem>
          <SegmentedControlItem className="wb-segmented-item" value="frontera">Frontera</SegmentedControlItem>
          <SegmentedControlItem className="wb-segmented-item" value="hilo">Hilo</SegmentedControlItem>
        </SegmentedControl>

        <ToolbarSeparator className="wb-sep" />

        <ToolbarGroup className="wb-toolbar-group">
          <Tooltip>
            <TooltipTrigger render={<ToolbarButton className="wb-hud-btn" onClick={() => setPaletteOpen(true)} />}>
              Comandos <kbd className="wb-kbd">⌘K</kbd>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={8} className="wb-tooltip">
              Paleta de comandos <TooltipShortcut keys="mod+k" />
            </TooltipContent>
          </Tooltip>

          <BridgeInspector open={bridgeOpen} onOpenChange={setBridgeOpen} pending={pending} />

          <ToolbarButton
            className="wb-hud-btn"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label="Cambiar tema"
          >
            {theme === 'dark' ? 'Claro' : 'Oscuro'}
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>

      {view !== 'hilo' ? (
        <main
          ref={viewportRef}
          className="wb-viewport"
          data-space={spaceDown ? '' : undefined}
          onPointerDown={onCanvasPointerDown}
          aria-label="Mesa de trabajo infinita"
        >
          <div ref={worldRef} className="wb-world">
            <ThreadLayer nodes={layout.nodes} edges={layout.edges} />

            {rounds.map((round) => {
              const isPast = activeRound && round.number !== activeRound.number;
              const dimRound = view === 'frontera' && isPast;
              const headerId = `round-${round.number}`;
              const snapId = `snapshot-${round.number}`;
              const dirId = `direction-${round.number}`;

              return (
                <div key={headerId} className="wb-round-group">
                  <DraggableSurface
                    nodeId={headerId}
                    pos={layout.nodes[headerId]}
                    zoom={controller.camera.zoom}
                    onMove={moveNode}
                    className="wb-node wb-round-sheet"
                    data-dimmed={dimRound ? '' : undefined}
                    data-active={!isPast ? '' : undefined}
                  >
                    <header className="wb-round-head">
                      <span data-slot="label">Ronda {round.number}</span>
                      <span className="wb-round-count">
                        {round.questions.filter((q) => q.state === 'output-available').length}/{round.questions.length} resueltas
                      </span>
                    </header>
                    <h2>{round.title || `Ronda ${round.number}`}</h2>
                    {round.intro && <p className="wb-round-intro">{round.intro}</p>}
                  </DraggableSurface>

                  {round.snapshot && layout.nodes[snapId] && (
                    <DraggableSurface
                      nodeId={snapId}
                      pos={layout.nodes[snapId]}
                      zoom={controller.camera.zoom}
                      onMove={moveNode}
                      className="wb-node wb-snapshot-sheet"
                      data-dimmed={dimRound ? '' : undefined}
                    >
                      <header className="wb-sheet-head">
                        <span data-slot="label">Mapa de frontera · R{round.number}</span>
                        <Button type="button" className="wb-micro-btn" onClick={() => setZoomedDiagram(round.snapshot)} data-agent-hidden="">
                          Ampliar
                        </Button>
                      </header>
                      <DiagramFigure source={round.snapshot} compact hideZoom />
                    </DraggableSurface>
                  )}

                  {round.questions.map((part) => (
                    <DraggableSurface
                      key={part.toolCallId}
                      nodeId={part.toolCallId}
                      pos={layout.nodes[part.toolCallId]}
                      zoom={controller.camera.zoom}
                      onMove={moveNode}
                      className="wb-node wb-card-wrap"
                    >
                      <QuestionCard
                        part={part}
                        draft={drafts[part.toolCallId]}
                        disabled={busy}
                        drawing={drawing.includes(part.toolCallId)}
                        focused={focusedId === part.toolCallId}
                        dimmed={dimRound}
                        agentAuthored={Boolean(agentAuthored[part.toolCallId])}
                        onChange={changeDraft}
                        onDiagram={askDiagram}
                        onExpandDiagram={setZoomedDiagram}
                        onSelectOverview={focusNode}
                      />
                    </DraggableSurface>
                  ))}

                  {round.direction && layout.nodes[dirId] && (
                    <DraggableSurface
                      nodeId={dirId}
                      pos={layout.nodes[dirId]}
                      zoom={controller.camera.zoom}
                      onMove={moveNode}
                      className="wb-node wb-direction-card"
                      data-dimmed={dimRound ? '' : undefined}
                    >
                      <span data-slot="label">Dirección enviada</span>
                      <blockquote>{round.direction}</blockquote>
                    </DraggableSurface>
                  )}
                </div>
              );
            })}

            {notes.map((note) => (
              <StickyNote
                key={note.id}
                note={note}
                zoom={controller.camera.zoom}
                onMove={moveNote}
                onChange={(id, text) => setNotes((all) => all.map((n) => (n.id === id ? { ...n, text } : n)))}
                onPromote={promoteNote}
                onRemove={(id) => setNotes((all) => all.filter((n) => n.id !== id))}
              />
            ))}
          </div>
        </main>
      ) : (
        <main className="wb-linear doc-path" aria-label="Vista lineal del camino">
          {rounds.map((round) => (
            <section key={round.number} className="doc-round">
              <header>
                <span data-slot="label">Ronda {round.number}</span>
                <h2>{round.title}</h2>
              </header>
              {round.intro && <p className="lede">{round.intro}</p>}
              {round.snapshot && <DiagramFigure source={round.snapshot} onExpand={setZoomedDiagram} />}
              {round.questions.map((part) => (
                <div key={part.toolCallId} id={`card-${part.toolCallId}`}>
                  <QuestionCard
                    part={part}
                    draft={drafts[part.toolCallId]}
                    disabled={busy}
                    drawing={drawing.includes(part.toolCallId)}
                    focused={focusedId === part.toolCallId}
                    dimmed={false}
                    agentAuthored={Boolean(agentAuthored[part.toolCallId])}
                    onChange={changeDraft}
                    onDiagram={askDiagram}
                    onExpandDiagram={setZoomedDiagram}
                    onSelectOverview={focusNode}
                  />
                </div>
              ))}
              {round.direction && <blockquote className="wb-linear-dir">{round.direction}</blockquote>}
            </section>
          ))}
        </main>
      )}

      <section className="wb-dock" aria-label="Consola de turno con el agente">
        <div className="wb-dock-status">
          <div className="wb-frontier-pills" data-agent-hidden="">
            {pending.length > 0 ? (
              pending.map((p) => {
                const d = drafts[p.toolCallId];
                const mark = d?.clarification?.trim() ? 'note' : d?.accepted ? 'done' : 'open';
                return (
                  <button
                    key={p.toolCallId}
                    type="button"
                    className="wb-pill"
                    data-state={mark}
                    data-focused={focusedId === p.toolCallId ? '' : undefined}
                    onClick={() => focusNode(p.toolCallId)}
                  >
                    {p.input.id}
                  </button>
                );
              })
            ) : (
              <span className="wb-status-copy" role="status">
                {closed ? 'Grill cerrado · listo para exportar' : session.text || 'La sesión calcula la siguiente frontera…'}
              </span>
            )}
          </div>
          <span className="wb-dock-meta" role="status">
            {error
              ? `Error: ${error.message}`
              : problem
                ? problem
                : pending.length > 0
                  ? `${reviewedPendingCount}/${pending.length} revisadas`
                  : busy
                    ? session.text || 'Transmitiendo ronda…'
                    : ''}
          </span>
        </div>

        {pending.length > 0 && !closed && (
          <div className="wb-dock-row">
            <Field className="wb-direction-field">
              <FieldLabel className="sr-only">Dirección al agente</FieldLabel>
              <Textarea
                ref={directionRef}
                className="wb-direction-input"
                autoResize
                rows={1}
                disabled={busy}
                submitShortcut="mod+enter"
                onSubmit={() => sendRound()}
                placeholder="Dirección para la próxima ronda (opcional) · ⌘↵ para enviar…"
                value={direction}
                onValueChange={(next, details) => {
                  if (details?.source !== 'agent') touchedLabels.add('Dirección al agente');
                  setDirection(next);
                }}
              />
            </Field>

            <div className="wb-dock-actions">
              {view !== 'hilo' && (
                <Button type="button" className="wb-hud-btn" onClick={addNote} data-agent-hidden="">
                  + Nota
                </Button>
              )}
              <Button
                type="button"
                className="wb-send-btn"
                data-agent-confirm="Enviar ronda al agente"
                disabled={busy || drawing.length > 0}
                onClick={sendRound}
              >
                {busy ? 'Enviando…' : 'Enviar ronda'}
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="wb-dock-row" data-agent-hidden="">
            <Button type="button" className="wb-hud-btn" onClick={() => sendMessage()}>
              Reintentar envío
            </Button>
          </div>
        )}
      </section>

      {view !== 'hilo' && (
        <Toolbar className="wb-zoom-bar" aria-label="Controles de cámara" data-agent-hidden="">
          <ToolbarButton className="wb-zoom-btn" onClick={() => zoomStep(0.84)} aria-label="Alejar">−</ToolbarButton>
          <ToolbarButton className="wb-zoom-readout" onClick={() => fitRound(activeRound?.number)} aria-label="Encuadrar frontera">
            {zoomPercent}%
          </ToolbarButton>
          <ToolbarButton className="wb-zoom-btn" onClick={() => zoomStep(1.18)} aria-label="Acercar">+</ToolbarButton>
          <ToolbarSeparator className="wb-sep" />
          <Tooltip>
            <TooltipTrigger render={<ToolbarButton className="wb-hud-btn" onClick={fitAll} />}>
              Mapa
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={8} className="wb-tooltip">
              Ver toda la mesa <TooltipShortcut keys="shift+0" />
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger render={<ToolbarButton className="wb-hud-btn" onClick={() => { setOffsets({}); fitRound(activeRound?.number); }} />}>
              Ordenar
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={8} className="wb-tooltip">
              Devolver tarjetas a la retícula <TooltipShortcut keys="o" />
            </TooltipContent>
          </Tooltip>
        </Toolbar>
      )}

      <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <DialogBackdrop className="wb-backdrop" data-instant="" />
        <DialogContent className="wb-palette" data-instant="" data-agent-hidden="">
          <DialogTitle className="sr-only">Paleta de comandos</DialogTitle>
          <Command className="wb-command" onAction={runCommand} autoHighlight loop>
            <CommandInput className="wb-command-input" aria-label="Buscar comando o pregunta" placeholder="Saltar a una pregunta, encuadrar mesa, abrir puente UI SDK…" />
            <CommandList className="wb-command-list">
              <CommandEmpty className="wb-command-empty">Sin coincidencias en la mesa.</CommandEmpty>
              {questions.map((q) => (
                <CommandItem key={q.toolCallId} value={`focus:${q.toolCallId}`} label={`${q.input.id} · ${q.input.title}`} className="wb-command-item">
                  <CommandItemText />
                  <span className="wb-command-tag" data-state={answerState(q).key}>{answerState(q).label}</span>
                </CommandItem>
              ))}
              <CommandItem value="fit-frontier" label="Encuadrar frontera actual" shortcut="0" className="wb-command-item">
                <CommandItemText /><CommandShortcut className="wb-kbd" />
              </CommandItem>
              <CommandItem value="fit-all" label="Ver toda la mesa (zoom panorámico)" shortcut="shift+0" className="wb-command-item">
                <CommandItemText /><CommandShortcut className="wb-kbd" />
              </CommandItem>
              <CommandItem value="arrange" label="Ordenar tarjetas a la retícula Delphos" shortcut="o" className="wb-command-item">
                <CommandItemText /><CommandShortcut className="wb-kbd" />
              </CommandItem>
              <CommandItem value="new-note" label="Añadir nota libre en la mesa" shortcut="n" className="wb-command-item">
                <CommandItemText /><CommandShortcut className="wb-kbd" />
              </CommandItem>
              <CommandItem value="open-bridge" label="Inspeccionar puente UI SDK (peek / act)" className="wb-command-item">
                <CommandItemText />
              </CommandItem>
              <CommandItem value="toggle-theme" label="Cambiar tema claro / oscuro" className="wb-command-item">
                <CommandItemText />
              </CommandItem>
              {pending.length > 0 && !closed && (
                <CommandItem value="send-round" label="Enviar ronda al agente" shortcut="mod+enter" className="wb-command-item">
                  <CommandItemText /><CommandShortcut className="wb-kbd" />
                </CommandItem>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(zoomedDiagram)} onOpenChange={(open) => !open && setZoomedDiagram(null)}>
        <DialogBackdrop className="wb-backdrop" />
        <DialogContent className="wb-diagram-modal" data-agent-hidden="">
          <header className="wb-popover-head">
            <DialogTitle className="wb-popover-title">Diagrama Pele · Vista detallada</DialogTitle>
            <Button type="button" className="wb-micro-btn" onClick={() => setZoomedDiagram(null)}>Cerrar</Button>
          </header>
          {zoomedDiagram && <DiagramFigure source={zoomedDiagram} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

const root = createRoot(document.getElementById('root'));

if (forceDemo) {
  root.render(<Workbench initial={INITIAL_DEMO_STATE} demoMode />);
} else {
  fetch('/api/state', { headers })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then(
      (initial) => root.render(<Workbench initial={initial} demoMode={false} />),
      () => root.render(<Workbench initial={INITIAL_DEMO_STATE} demoMode />),
    );
}
