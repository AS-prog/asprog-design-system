const INITIAL_MESSAGES = [
  {
    id: 'assistant-1',
    role: 'assistant',
    parts: [
      { type: 'step-start' },
      { type: 'data-round', id: 'round-1', data: { title: 'Frontera de arquitectura base' } },
      {
        type: 'text',
        state: 'done',
        text: 'Antes de fijar los tiempos de lectura y el modo sin conexión, cerramos dónde corre el planificador y cómo aísla cada zona de riego.',
      },
      {
        type: 'data-snapshot',
        id: 'snapshot-1',
        data: {
          mermaid: 'flowchart LR\n  S[Sensores humedad] --> C[Controlador local]\n  C --> Z1[Zona norte]\n  C --> Z2[Zona sur]\n  C -.-> R[Registro diario]',
        },
      },
      {
        type: 'tool-askQuestion',
        toolCallId: 'r1-Q1',
        state: 'output-available',
        input: {
          round: 1,
          id: 'Q1',
          title: 'Modelo de ejecución del controlador',
          body: 'El planificador puede correr como proceso único con cola por zona o como procesos independientes por válvula.',
          recommendation: 'Un solo proceso ligero con cola determinista por zona y reloj monotónico para evitar solapes hidráulicos.',
        },
        output: { accepted: true, clarification: '', wantsDiagram: false },
      },
      {
        type: 'tool-askQuestion',
        toolCallId: 'r1-Q2',
        state: 'output-available',
        input: {
          round: 1,
          id: 'Q2',
          title: 'Contrato de lectura de sensores',
          body: 'Las sondas reportan humedad, temperatura y batería cada ciclo. Falta acordar el esquema de fallo cuando una sonda calla.',
          recommendation: 'Ventana de 3 ciclos perdidos antes de pasar la zona a estado degradado y avisar en el registro.',
          diagram: 'sequenceDiagram\n  participant S as Sonda\n  participant C as Controlador\n  S->>C: lectura OK\n  Note over S,C: 3 ciclos sin respuesta\n  C->>C: marca zona degradada',
        },
        output: {
          accepted: false,
          clarification: 'Que sean 2 ciclos en verano y 4 en invierno según el perfil estacional.',
          wantsDiagram: false,
        },
      },
    ],
  },
  {
    id: 'direction-1',
    role: 'user',
    parts: [{ type: 'text', text: 'Abre la ronda 2 centrada en modo sin conexión, cadencia de escritura y trazabilidad.' }],
  },
  {
    id: 'assistant-2',
    role: 'assistant',
    parts: [
      { type: 'step-start' },
      { type: 'data-round', id: 'round-2', data: { title: 'Resiliencia sin red y auditoría' } },
      {
        type: 'text',
        state: 'done',
        text: 'Con el proceso único y el umbral estacional fijados, quedan tres decisiones abiertas en la frontera antes de pasar a especificación.',
      },
      {
        type: 'data-snapshot',
        id: 'snapshot-2',
        data: {
          mermaid: 'flowchart TD\n  R1[Ronda 1 cerrada] --> Q3[Q3 · Cadencia]\n  R1 --> Q4[Q4 · Corte de red]\n  R1 --> Q5[Q5 · Auditoría]\n  Q4 --> S[Fallback horario]',
        },
      },
      {
        type: 'tool-askQuestion',
        toolCallId: 'r2-Q3',
        state: 'input-available',
        input: {
          round: 2,
          id: 'Q3',
          title: 'Cadencia de muestreo y memoria local',
          body: 'El controlador puede volcar cada lectura al instante o agrupar en lotes de 15 minutos en memoria circular para alargar la vida de la tarjeta SD.',
          recommendation: 'Buffer circular en RAM con volcado atómico cada 15 minutos y sincronización inmediata ante alertas de presión.',
        },
      },
      {
        type: 'tool-askQuestion',
        toolCallId: 'r2-Q4',
        state: 'input-available',
        input: {
          round: 2,
          id: 'Q4',
          title: 'Política de riego cuando cae la conexión',
          body: 'Si el enlace remoto cae durante más de una hora, el controlador debe decidir si mantiene el calendario previo o recorta el riego.',
          recommendation: 'Mantener el horario local cacheado hasta 48 h aplicando un tope de seguridad del 70 % de caudal si faltan sondas.',
          diagram: 'stateDiagram-v2\n  [*] --> EnLinea\n  EnLinea --> Autonomo: sin red > 1h\n  Autonomo --> EnLinea: reconexion\n  Autonomo --> Seguro: > 48h sin red',
        },
      },
      {
        type: 'tool-askQuestion',
        toolCallId: 'r2-Q5',
        state: 'input-available',
        input: {
          round: 2,
          id: 'Q5',
          title: 'Formato de registro para diagnóstico',
          body: 'Necesitamos revisar incidencias en campo sin herramientas pesadas y poder exportar el histórico a documentación.',
          recommendation: 'Fichero NDJSON diario rotado a 30 días, con resumen legible en Markdown al cierre de cada semana.',
        },
      },
    ],
  },
];

export const INITIAL_DEMO_STATE = {
  slug: 'planificador-riego',
  title: 'Planificador de riego por zonas',
  phase: 'asking',
  round: 2,
  status: '',
  requests: [],
  messages: INITIAL_MESSAGES,
};

const QUESTION_DIAGRAMS = {
  Q3: 'flowchart LR\n  S[Lectura cada 60s] --> B[Buffer circular RAM]\n  B -->|cada 15m| SD[(Volcado atómico)]\n  S -->|alerta presión| SD',
  Q4: 'stateDiagram-v2\n  [*] --> Normal\n  Normal --> CacheLocal: corte enlace\n  CacheLocal --> Tope70: sonda ausente\n  Tope70 --> ParadaSegura: > 48h',
  Q5: 'flowchart LR\n  E[Evento campo] --> J[NDJSON diario]\n  J -->|rotación 30d| A[Archivo compacto]\n  J -->|cierre semanal| M[Resumen Markdown]',
  Q6: 'sequenceDiagram\n  participant O as Operador\n  participant C as Controlador\n  O->>C: pausa zona sur 2h\n  C->>C: registra motivo y TTL\n  C-->>O: confirmación con expiración',
  Q7: 'flowchart TD\n  F[Fallo válvula] --> D[Reintento único 30s]\n  D -->|persiste| L[Cierra sector y alerta]\n  D -->|recupera| OK[Continúa ciclo]',
};

export function demoDiagramFor(id, hadDiagram) {
  if (QUESTION_DIAGRAMS[id]) {
    if (!hadDiagram) return QUESTION_DIAGRAMS[id];
    return `${QUESTION_DIAGRAMS[id]}\n  note[Revisión solicitada en mesa]`;
  }
  return `flowchart LR\n  A[${id} entrada] --> B[Evaluación controlador]\n  B --> C[Estado seguro]\n  B --> D[Registro auditoría]`;
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function summarizeLatestSubmission(messages) {
  const toolParts = messages
    .flatMap((m) => m.parts ?? [])
    .filter((p) => p.type === 'tool-askQuestion' && p.input);
  const maxRound = toolParts.reduce((max, p) => Math.max(max, p.input.round ?? 1), 1);
  const latest = toolParts.filter((p) => p.input.round === maxRound);
  const accepted = latest.filter((p) => p.output?.accepted).map((p) => p.input.id);
  const clarified = latest.filter((p) => p.output?.clarification?.trim()).map((p) => ({
    id: p.input.id,
    note: p.output.clarification.trim(),
  }));
  const open = latest.filter((p) => !p.output?.accepted && !p.output?.clarification?.trim()).map((p) => p.input.id);
  const lastUser = [...messages].reverse().find((m) => m.role === 'user');
  const direction = lastUser?.parts?.filter((p) => p.type === 'text').map((p) => p.text).join(' ').trim() ?? '';
  return { nextRound: maxRound + 1, accepted, clarified, open, direction };
}

function nextRoundPayload({ nextRound, accepted, clarified, open, direction }) {
  if (nextRound >= 4 || /\b(cierra|cerrar|termina|terminar)\b/i.test(direction)) {
    return {
      closed: true,
      title: 'Frontera cerrada',
      intro: `Quedan confirmadas las decisiones de la ronda ${nextRound - 1}${accepted.length ? ` (${accepted.join(', ')})` : ''}. El camino está listo para exportar a Markdown.`,
    };
  }

  const focusNote = direction
    ? `Tomo tu dirección («${direction}») para abrir la ronda ${nextRound}.`
    : clarified.length
      ? `Incorporo las aclaraciones en ${clarified.map((c) => c.id).join(', ')} y reduzco la frontera a los dos flecos de operación.`
      : `Con ${accepted.length} aceptadas${open.length ? ` y ${open.join(', ')} aún abierta` : ''}, pasamos al cierre operativo.`;

  const questions = [
    {
      id: `Q${nextRound * 2}`,
      title: 'Intervención manual desde campo',
      body: 'Cuando alguien pausa una zona en persona o desde móvil, hay que decidir si caduca sola o requiere reactivación explícita.',
      recommendation: 'Pausa manual con caducidad configurable (por defecto 4 h) para evitar que una zona quede olvidada sin riego.',
    },
    {
      id: `Q${nextRound * 2 + 1}`,
      title: 'Recuperación ante fallo eléctrico de válvula',
      body: clarified[0]
        ? `Respecto a tu nota en ${clarified[0].id} («${clarified[0].note.slice(0, 72)}»), definimos cuántos reintentos hace el relé antes de aislar el sector.`
        : 'Si una válvula no confirma apertura tras activar el relé, definimos el protocolo de reintento y aislamiento.',
      recommendation: 'Un reintento tras 30 s; si persiste, aislar solo esa zona, notificar y continuar el resto del ciclo.',
    },
  ];

  return {
    closed: false,
    title: 'Operación manual y recuperación',
    intro: focusNote,
    snapshot: {
      mermaid: `flowchart LR\n  R${nextRound - 1}[Ronda ${nextRound - 1}] --> Q${nextRound * 2}[Q${nextRound * 2} · Pausa manual]\n  R${nextRound - 1} --> Q${nextRound * 2 + 1}[Q${nextRound * 2 + 1} · Fallo válvula]\n  Q${nextRound * 2} --> C[Cierre Markdown]\n  Q${nextRound * 2 + 1} --> C`,
    },
    questions,
  };
}

export function createDemoTransport() {
  return {
    async sendMessages({ messages, abortSignal }) {
      const summary = summarizeLatestSubmission(messages);
      const payload = nextRoundPayload(summary);
      const messageId = `assistant-${summary.nextRound}`;

      return new ReadableStream({
        async start(controller) {
          const emit = (chunk) => {
            if (!abortSignal?.aborted) controller.enqueue(chunk);
          };

          emit({ type: 'start', messageId });
          emit({ type: 'data-status', data: { state: 'thinking', text: 'Leyendo respuestas de la frontera…' }, transient: true });
          await pause(420);
          if (abortSignal?.aborted) { controller.close(); return; }

          if (payload.closed) {
            emit({ type: 'start-step' });
            emit({ type: 'data-round', id: `round-${summary.nextRound}`, data: { title: payload.title } });
            const textId = `text-${summary.nextRound}`;
            emit({ type: 'text-start', id: textId });
            for (const token of payload.intro.split(/(\s+)/)) {
              emit({ type: 'text-delta', id: textId, delta: token });
              await pause(22);
            }
            emit({ type: 'text-end', id: textId });
            emit({ type: 'finish-step' });
            emit({ type: 'data-status', data: { state: 'closed', text: 'El grill está cerrado y listo para exportar.' }, transient: true });
            emit({ type: 'finish' });
            controller.close();
            return;
          }

          emit({ type: 'data-status', data: { state: 'thinking', text: `Redactando ronda ${summary.nextRound} y diagrama de frontera…` }, transient: true });
          await pause(380);
          if (abortSignal?.aborted) { controller.close(); return; }

          emit({ type: 'start-step' });
          emit({ type: 'data-round', id: `round-${summary.nextRound}`, data: { title: payload.title } });

          const textId = `text-${summary.nextRound}`;
          emit({ type: 'text-start', id: textId });
          for (const token of payload.intro.split(/(\s+)/)) {
            emit({ type: 'text-delta', id: textId, delta: token });
            await pause(20);
          }
          emit({ type: 'text-end', id: textId });

          emit({ type: 'data-snapshot', id: `snapshot-${summary.nextRound}`, data: payload.snapshot });
          for (const question of payload.questions) {
            await pause(110);
            emit({
              type: 'tool-input-available',
              toolCallId: `r${summary.nextRound}-${question.id}`,
              toolName: 'askQuestion',
              input: { round: summary.nextRound, ...question },
            });
          }

          emit({ type: 'finish-step' });
          emit({ type: 'data-status', data: { state: 'asking', text: '' }, transient: true });
          emit({ type: 'finish' });
          controller.close();
        },
      });
    },
    async reconnectToStream() {
      return null;
    },
  };
}
