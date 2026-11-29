# Tipos de documento para planificar

Investigación del 29 de noviembre de 2026, previa a la ronda 4 del diseño de `compass` (la interfaz local que dirige una sesión de Claude Code en un grill o en una planificación, `kind: plan`; ver el ADR [0008](../adr/0008-el-camino-se-sirve-en-local.md) y el issue #52). Es solo investigación: no decide nada.

## La pregunta

1. ¿Qué documentos, o qué rastro, deja cada skill de Matt Pocock? Con sus secciones, dónde los deja, de qué dependen y a qué skills llaman.
2. ¿Qué tipos de documento describe la literatura de gestión de proyectos de software, además del ADR? Para cada uno: qué contesta, quién lo escribe y lo lee, cuándo nace y muere, si es vivo o fechado, sus secciones, sus subdocumentos, una fuente primaria y con qué se solapa.
3. ¿Cómo encaja todo con el catálogo de [`document-types.md`](../../plugins/documentation/skills/method/reference/document-types.md)?

## Cómo se ha hecho

- **Skills de Matt.** `mattpocock/skills` clonado y leído en el commit `4ae2317` (31-10-2026), el que fija builder. Se han leído todas las de `engineering/` y `productivity/`, con sus ficheros de formato. Las citas son `ruta:línea` dentro de `skills/` en ese commit. Al final se compara con `main` (`bbadaa6`) y con el plugin instalado en la sesión (1.3.2).
- **Literatura.** Fuentes primarias: normas ISO/IEC/IEEE, guías oficiales (Scrum Guide, SRE de Google, OWASP), los repos de los procesos RFC (Rust, Python, Kubernetes) y los textos de los autores (Nygard, Cagan, Patton, Cohn, Ubl, Basecamp).
- **Marcas.** **[sin comprobar]** señala lo que viene de lectura previa y no se ha cotejado hoy con la fuente: el enlace existe, pero no se ha abierto la página para confirmar el detalle. Las normas ISO son de pago: sus secciones vienen de los índices públicos y de la vista previa, no del texto completo.

---

## 1. Lo que dejan las skills de Matt Pocock

### 1.1 Resumen

«Persona» es `disable-model-invocation: true`: solo se invoca tecleando su nombre, y ninguna otra skill puede llamarla. «Modelo» tiene `description`: el agente la dispara solo y otras skills la llaman (`productivity/writing-for-agents/SKILL-MECHANICS.md:9-10`).

| Skill | Invoca | Qué deja | Dónde | Lee `docs/agents/` | Llama a |
|---|---|---|---|---|---|
| `setup-matt-pocock-skills` | Persona | Configuración del repo para las demás | `docs/agents/*.md`, bloque `## Agent skills` en `CLAUDE.md`/`AGENTS.md`, etiquetas | La escribe | — |
| `domain-modeling` | Modelo | Glosario, mapa de glosarios, ADR | `GLOSSARY.md`, `GLOSSARY-MAP.md`, `docs/adr/NNNN-slug.md` | `domain.md` (implícito) | — |
| `grill-with-docs` | Persona | Lo de `domain-modeling` | Ídem | — | `grilling`, `domain-modeling` |
| `grilling` | Modelo | Nada en disco: el árbol de diseño en la conversación | Conversación | — | Subagentes para hechos |
| `grill-me` | Persona | Nada | Conversación | — | `grilling` |
| `to-spec` | Persona | Spec | Issue con `ready-for-agent`, o `.scratch/<feature>/spec.md` | Sí | — |
| `to-tickets` | Persona | Tickets con aristas de bloqueo | Un issue por ticket (sub-issue del padre), o `.scratch/<feature>/issues/NN-slug.md` | Sí | — |
| `wayfinder` | Persona | Mapa y tickets de decisión, respuestas, ramas de research | Issue `wayfinder:map`, sub-issues `wayfinder:<tipo>`, comentarios, `research/<name>` | Sí | `grilling`, `domain-modeling`, `research`, `prototype` |
| `triage` | Persona | Etiquetas, notas de triage, agent brief, rechazo | Etiquetas y comentarios del issue o PR, `.out-of-scope/<concepto>.md` | Sí | `grilling`, `domain-modeling` |
| `research` | Modelo | Un Markdown con citas | Donde el repo guarde notas | — | Subagente en segundo plano |
| `prototype` | Modelo | HTML de lógica o ruta con variantes; veredicto | Junto al código, luego rama desechable; puntero en el issue | — | — |
| `implement` | Persona | Commits | Rama actual | Tracker | `tdd`, `code-review` |
| `implement-spec` | Persona | Rama de integración, PR en borrador, notas de exploración | Rama, PR, carpeta fuera del repo | Sí | `tdd`, `code-review` |
| `code-review` | Modelo | Informe en dos ejes | Conversación | Sí | Dos subagentes |
| `pr` | Modelo | Cuerpo de PR | La PR | — | — |
| `improve-codebase-architecture` | Persona | Informe HTML; luego glosario y ADR | `$TMPDIR/architecture-review-<ts>.html`; `GLOSSARY.md`, `docs/adr/` | `domain.md` | `codebase-design`, `grilling`, `domain-modeling` |
| `codebase-design` | Modelo | Nada: vocabulario | — | — | Subagentes (design it twice) |
| `tdd` | Modelo | Tests (código, no documento) | Repo | — | `codebase-design` |
| `diagnosing-bugs` | Modelo | Test de regresión, script HITL temporal | Repo; `scripts/hitl-loop` | — | — |
| `wizard` | Modelo | Script bash | `scripts/` o carpeta temporal | — | — |
| `retro` | Persona | Lista de mejoras; a veces `CODING_STANDARDS.md` | Conversación | — | `writing-for-agents` |
| `ask-matt` | Persona | Nada: enruta | Conversación | — | Recomienda otras |
| `handoff` | Persona | Documento de traspaso | `$TMPDIR` | — | — |
| `to-questionnaire` | Persona | Cuestionario | `to-questionnaire-<slug>.md` en el directorio actual | — | — |
| `teach` | Persona | Espacio de aprendizaje | Directorio actual | — | — |
| `wait-what` | Persona | Nada: re-explica | Conversación | — | — |
| `writing-for-agents` | Modelo | Nada: guía para escribir skills y `AGENTS.md` | — | — | — |

### 1.2 Fichas de las que dejan documento

**`setup-matt-pocock-skills`.** Pregunta tracker, etiquetas y disposición del dominio, y escribe `docs/agents/issue-tracker.md`, `docs/agents/domain.md` y, si `triage` está instalada, `docs/agents/triage-labels.md` (`engineering/setup-matt-pocock-skills/SKILL.md:49`, `:70`, `:104`). Añade el bloque `## Agent skills` con tres subapartados (Issue tracker, Triage labels, Domain docs) al `CLAUDE.md` o `AGENTS.md` que exista (`:76-102`). Crea las etiquetas en GitHub o GitLab (`:106`). Plantillas semilla: `issue-tracker-github.md`, `issue-tracker-gitlab.md`, `issue-tracker-local.md`, `triage-labels.md`, `domain.md` (`:110-114`). Es la base de casi todo lo demás: `to-spec:9`, `to-tickets:11`, `wayfinder:25`, `triage:43`, `code-review:13`, `implement-spec:9` piden que exista.

**`domain-modeling` (y `grill-with-docs`).**
- `GLOSSARY.md`: `# Contexto`, una o dos frases, `## Language` con entradas `**Término**:` + definición + `_Avoid_:` (`engineering/domain-modeling/GLOSSARY-FORMAT.md:5-23`). Subapartados por grupo si salen solos.
- `GLOSSARY-MAP.md` solo en repos con varios contextos: `## Contexts` (enlace a cada `GLOSSARY.md`) y `## Relationships` (`GLOSSARY-FORMAT.md:33-50`).
- ADR en `docs/adr/0001-slug.md`, numeración secuencial, directorio creado al primer ADR (`ADR-FORMAT.md:3-5`). Plantilla mínima: título y 1-3 frases (`:9-13`). Opcionales: `Status` en frontmatter, `Considered Options`, `Consequences` (`:21-23`). Solo se ofrece si es difícil de revertir, sorprendente sin contexto y fruto de un trade-off real (`domain-modeling/SKILL.md` y `ADR-FORMAT.md`).
- En multicontexto, cada contexto tiene su `GLOSSARY.md` y su `docs/adr/` (`domain-modeling/SKILL.md:24-38`). Los ficheros nacen cuando hay algo que escribir (`:40`).
- `grill-with-docs` solo llama a `grilling` y `domain-modeling` (`engineering/grill-with-docs/SKILL.md:7`).

**`to-spec`.** Sintetiza la conversación sin entrevistar, confirma las costuras de test y publica en el tracker con `ready-for-agent` (`engineering/to-spec/SKILL.md:9-19`). Secciones: Problem Statement (`:23`), Solution (`:27`), User Stories (`:31`, «a LONG, numbered list», formato «As an <actor>, I want…, so that…»), Implementation Decisions (`:43`, sin rutas ni código salvo fragmentos de un prototipo), Testing Decisions (`:59`), Out of Scope (`:67`), Further Notes (`:71`). Con tracker local va a `.scratch/<feature>/spec.md` (`setup-matt-pocock-skills/issue-tracker-local.md`).

**`to-tickets`.** Rodajas verticales («tracer bullets») con sus bloqueos; los refactors anchos se secuencian como expand–contract (`engineering/to-tickets/SKILL.md`, paso 3). Se enseñan numerados y se itera con la persona antes de publicar (paso 4). Publicación (`:60-67`): local, un fichero por ticket `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, nunca un fichero combinado; tracker real, un issue por ticket, bloqueo nativo, sub-issue del issue de origen, `ready-for-agent`. No toca el issue padre (`:67`). Plantilla local (`:71-80`): `# NN: título`, What to build, Blocked by, Status, casillas de aceptación. Plantilla de issue (`:86-99`): Parent, What to build, Acceptance criteria, Blocked by.

**`wayfinder`.** Planificación de algo que no cabe en una sesión, como mapa de tickets de decisión (`engineering/wayfinder/SKILL.md:8-14`).
- Mapa: un issue con `wayfinder:map` (`:21`). Es un índice, no un almacén (`:23`). Cuerpo (`:32-53`): Destination, Notes, Decisions so far (una línea por ticket cerrado, con enlace), Not yet specified (la niebla), Out of scope.
- Ticket: sub-issue del mapa, cuerpo `## Question`, tamaño de una sesión de 100K tokens (`:57-62`). Etiqueta `wayfinder:research|prototype|grilling|task`, y ninguna de triage (`:65`). Se reclama asignándolo (`:67`). Bloqueo nativo; la frontera son los abiertos, desbloqueados y sin reclamar (`:69`).
- Tipos (`:73-80`): research (AFK, llama a `research`), prototype (HITL, llama a `prototype`), grilling (HITL, `grilling` + `domain-modeling`), task (hace en vez de decidir).
- Resolución: comentario con la respuesta, cerrar, y puntero en Decisions so far (`:125`). Los research dejan sus hallazgos en una rama `research/<name>` que se sube sin PR y nunca se fusiona (`:115`).
- Con tracker local: `.scratch/<effort>/map.md` y `.scratch/<effort>/issues/NN-slug.md` con líneas `Type:`, `Status:`, `Blocked by:` y `## Answer` (`setup-matt-pocock-skills/issue-tracker-local.md`, «Wayfinding operations»). En GitHub: sub-issues, o lista de tareas en el mapa y `Part of #<map>` si no hay sub-issues (`issue-tracker-github.md:41-50`).

**`triage`.** Máquina de estados con dos categorías (`bug`, `enhancement`) y cinco estados (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) (`engineering/triage/SKILL.md`, «Roles»). Todo comentario empieza con el aviso «This was generated by AI during triage» (`:13`). Deja:
- **Agent brief** como comentario al pasar a `ready-for-agent` (`:79`): Category, Summary, Current behavior, Desired behavior, Key interfaces, Acceptance criteria, Out of scope (`triage/AGENT-BRIEF.md:42-65`). Es «el contrato»; el cuerpo original es contexto. Para `ready-for-human`, lo mismo más el motivo (`:80`).
- **Triage Notes** para `needs-info`: lo establecido y lo que falta del autor (`:95`).
- **`.out-of-scope/<concepto>.md`** al rechazar una mejora: un fichero por concepto, en prosa, con `## Why this is out of scope` y `## Prior requests` (`triage/OUT-OF-SCOPE.md:17`, `:49`). No se escribe si ya estaba implementado (`SKILL.md:83`).

**`research`.** Un subagente en segundo plano lee fuentes primarias y escribe un solo Markdown con cada afirmación citada, donde el repo ya guarde notas (`engineering/research/SKILL.md:11-12`). Sin plantilla de secciones.

**`prototype`.** Código desechable que contesta una pregunta (`engineering/prototype/SKILL.md`). Dos ramas: lógica, un HTML autocontenido con la pregunta escrita arriba y recorridos guiados (`prototype/LOGIC.md:3`, `:20`); interfaz, variantes en la misma ruta con `?variant=` o una ruta `/prototype/<name>` (`prototype/UI.md:20`, `:28`, `:75`). Al acabar: la decisión pasa al código, el prototipo a una rama desechable, un puntero a esa rama en el issue y el veredicto en el issue o un commit (`SKILL.md:26`).

**`pr`.** Cuerpo de PR (`engineering/pr/SKILL.md:15-30`): `## Summary` (la vista más pequeña: pseudocódigo, árbol de llamadas, de componentes o de ficheros, Mermaid, `diff`), `## Evidence` (antes/después; capturas mejor que salida de tests) y `## Merge Danger` (puerta de un sentido o de dos, y radio de impacto).

**`improve-codebase-architecture`.** HTML autocontenido en `$TMPDIR/architecture-review-<timestamp>.html`, para que nada caiga en el repo (`engineering/improve-codebase-architecture/SKILL.md:39`). Una tarjeta por candidato con Files, Problem, Solution, Benefits, diagrama antes/después y fuerza de la recomendación (`:44-50`), y al final Top recommendation (`:52`; formato en `HTML-REPORT.md:5-106`). Después, el grill sobre el candidato elegido escribe glosario y ofrece ADR si se rechaza con un motivo de peso (`:66-71`).

**`implement-spec`.** Rama de integración, PR en borrador tras la primera fusión que cierra spec y tickets (`engineering/implement-spec/SKILL.md:11`, `:27`). Notas de exploración en una carpeta fuera del repo para los subagentes (`:25`). Al final marca la PR lista o cierra los tickets (`:40`).

**`handoff`.** Markdown en `$TMPDIR`, no en el repo, con un apartado de skills sugeridas, sin duplicar lo que ya está en specs, ADR o issues (`productivity/handoff/SKILL.md:8-12`).

**`to-questionnaire`.** `to-questionnaire-<slug>.md` en el directorio actual (`productivity/to-questionnaire/SKILL.md:16`). Secciones (`:24-52`): título, Purpose, From/To/uso de las respuestas, Context, How to answer, un `##` por tema con preguntas `###` y un hueco `>` para la respuesta, y Anything else?

**`teach`.** El directorio actual es el espacio (`productivity/teach/SKILL.md:12-20`): `MISSION.md` (Why, Success looks like, Constraints, Out of scope; `teach/MISSION-FORMAT.md`), `RESOURCES.md` (Knowledge, Wisdom, Gaps; `RESOURCES-FORMAT.md`), `GLOSSARY.md` propio (`## Terms`; `teach/GLOSSARY-FORMAT.md`), `learning-records/0001-slug.md` («el equivalente de los ADR» para lo aprendido; `LEARNING-RECORD-FORMAT.md`), `lessons/0001-*.html`, `reference/*.html`, `assets/` y `NOTES.md`.

**`wizard`, `diagnosing-bugs`, `tdd`, `implement`.** Dejan código, no documentos: un script bash efímero en `scripts/` o una ruta temporal (`engineering/wizard/SKILL.md:12`), un test de regresión y, si hace falta, `scripts/hitl-loop.template.sh` (`diagnosing-bugs/SKILL.md:35`, `:116`), tests en las costuras (`tdd/SKILL.md:18-20`) y commits (`implement/SKILL.md:17`).

### 1.3 Las que no dejan documento

`grilling` (el árbol de diseño vive en la conversación y acaba cuando la persona confirma; `productivity/grilling/SKILL.md:6`, `:30`), `grill-me`, `ask-matt` (enrutador), `codebase-design` (vocabulario; design it twice devuelve propuestas en la conversación), `code-review` (informe con `## Standards` y `## Spec`, sin mezclar; `engineering/code-review/SKILL.md:78`), `retro` (lista por gravedad; puede acabar en `CODING_STANDARDS.md` o en una comprobación automática; `retro/SKILL.md:19`, `:25`, `:42`), `wait-what` y `writing-for-agents`.

### 1.4 Cambios en `main` desde `4ae2317`

Solo dos, en tres commits (`2b7ab8c`, `9223538`, `70c7fbb`):

- `domain-modeling/GLOSSARY-FORMAT.md`: nueva regla, los términos del glosario que aparecen dentro de otra definición van en negrita y la frase dice cómo se relacionan.
- `to-tickets/SKILL.md:88`: la sección Parent del issue lleva el título del padre seguido de su referencia, en vez de solo la referencia, y deja de ser opcional en la redacción.

En `in-progress/` (fuera del plugin) hay más productores que conviene tener vistos: `loop-me` (`workflows/*.md` con un spec por flujo), `chief-of-staff` (un wiki con `index.md`), `writing-fragments`, `writing-beats` y `writing-shape` (un artículo en Markdown), y `software-factory` (vocabulario).

---

## 2. Los tipos de la literatura

Columnas de cada ficha: **Contesta**, **Escribe → lee**, **Vida** (cuándo nace y muere; vivo o fechado), **Secciones**, **Subdocumentos**, **Fuente** y **Se solapa con**.

### 2.1 Producto: por qué y qué

**PRD (Product Requirements Document).**
- Contesta: ¿qué problema resolvemos, para quién y qué debe hacer el producto para darlo por resuelto?
- Escribe → lee: producto → ingeniería, diseño, QA, negocio.
- Vida: nace tras el descubrimiento y antes de construir; vivo mientras dura la iniciativa y se congela al lanzar.
- Secciones (Cagan): propósito, público y personas, problema, requisitos funcionales, requisitos de uso y de experiencia, requisitos de sistema, criterios de lanzamiento, cronograma. **[sin comprobar]** el orden exacto.
- Subdocumentos: historias de usuario o casos de uso (dentro o aparte, en el backlog), maquetas y prototipos (adjuntos), métricas de éxito.
- Fuente: Marty Cagan, «How to Write a Good PRD», SVPG, 2005 (circula como PDF; no hay URL oficial estable **[sin comprobar]**). Cagan mismo lo dio por superado en favor del prototipo («Revisiting the Product Spec», SVPG **[sin comprobar]**).
- Se solapa con: BRD, SRS, el spec de `to-spec` (es un PRD corto con historias), el pitch de Shape Up.

**BRD (Business Requirements Document).**
- Contesta: ¿qué necesita el negocio y por qué compensa?
- Escribe → lee: analista de negocio → patrocinador, dirección, producto.
- Vida: antes del proyecto; fechado y aprobado.
- Secciones: objetivos de negocio, alcance, partes interesadas, requisitos de negocio, supuestos y restricciones, criterios de éxito.
- Subdocumentos: caso de negocio, análisis de partes interesadas.
- Fuente: IIBA, BABOK Guide v3, tipos de requisito «business» y «stakeholder» **[sin comprobar]**; equivale al BRS de ISO/IEC/IEEE 29148 (abajo).
- Se solapa con: PRD, project charter, StRS.

**PR/FAQ (Working Backwards, Amazon).**
- Contesta: ¿qué anunciaríamos el día del lanzamiento, y qué preguntará la gente?
- Escribe → lee: quien propone → dirección que decide si se financia.
- Vida: antes de cualquier diseño; fechado, se reescribe muchas veces hasta aprobarse.
- Secciones: nota de prensa (titular, subtítulo, resumen, problema, solución, cita, cómo empezar, cita de cliente) y FAQ externa e interna.
- Subdocumentos: la FAQ, que suele crecer más que la nota; apéndices con cifras.
- Fuente: Werner Vogels, «[Working Backwards](https://www.allthingsdistributed.com/2006/11/working_backwards.html)», 2006; Bryar y Carr, *Working Backwards*, 2021.
- Se solapa con: one-pager, PRD.

**One-pager.**
- Contesta: ¿merece la pena hablar de esto?
- Escribe → lee: cualquiera → quien decide si sigue.
- Vida: muy al principio; fechado, se descarta o crece a PRD, RFC o design doc.
- Secciones habituales: problema, propuesta, por qué ahora, métricas, riesgos, preguntas.
- Subdocumentos: ninguno.
- Fuente: no hay una fuente primaria canónica **[sin comprobar]**; es una práctica de empresa. Lo más cercano con nombre propio son el PR/FAQ y el pitch de Shape Up.
- Se solapa con: pitch, PR/FAQ, el «Destination» de un mapa de `wayfinder`.

**Pitch (Shape Up).**
- Contesta: ¿qué problema, con cuánto tiempo («appetite»), y con qué forma de solución, sin cerrar el detalle?
- Escribe → lee: quien da forma → la mesa de apuestas («betting table»).
- Vida: antes de cada ciclo de seis semanas; fechado; si no se apuesta por él, no se guarda en un backlog.
- Secciones: Problem, Appetite, Solution, Rabbit holes, No-gos.
- Subdocumentos: bocetos («breadboards», «fat marker sketches») dentro.
- Fuente: Ryan Singer, *Shape Up*, Basecamp, cap. «[Write the Pitch](https://basecamp.com/shapeup/1.5-chapter-06)».
- Se solapa con: one-pager, PRD. Su «No-gos» es el Out of Scope de `to-spec` y de `wayfinder`.

**Roadmap.**
- Contesta: ¿qué vamos a atacar y en qué orden?
- Escribe → lee: producto o dirección → todo el equipo, clientes.
- Vida: vivo, se revisa cada trimestre o ciclo.
- Secciones: horizontes (Now, Next, Later, o trimestres), temas u objetivos, iniciativas.
- Subdocumentos: iniciativas o épicas, cada una con su PRD o spec.
- Fuente: Janna Bastow, formato Now-Next-Later, ProdPad **[sin comprobar]**; C. Todd Lombardo et al., *Product Roadmaps Relaunched*, O'Reilly, 2017 **[sin comprobar]**.
- Se solapa con: OKR, backlog, mapa de `wayfinder` (aunque este traza decisiones, no entregas).

**OKR.**
- Contesta: ¿qué queremos conseguir este periodo y cómo sabremos que lo hemos conseguido?
- Escribe → lee: dirección y equipos → todos.
- Vida: fechado por periodo, se puntúa al cerrarlo.
- Secciones: objetivo y 3-5 resultados clave medibles.
- Fuente: John Doerr, *Measure What Matters*, 2018; Google re:Work, «Set goals with OKRs» **[sin comprobar]**.
- Se solapa con: roadmap, Product Goal de Scrum.

### 2.2 Requisitos

**SRS y familia ISO/IEC/IEEE 29148.**
- Contesta: ¿qué debe hacer el sistema, de forma verificable?
- Escribe → lee: ingeniería de requisitos → desarrollo, pruebas, cliente (es contractual en muchos sectores).
- Vida: aprobado por versiones; vivo con control de cambios.
- Secciones (SRS): propósito, alcance, definiciones, referencias, descripción general (perspectiva, funciones, usuarios, restricciones, supuestos), requisitos específicos (funcionales, de interfaz, de rendimiento, de diseño, atributos de calidad), verificación, apéndices.
- Subdocumentos: la norma define tres especificaciones encadenadas. El **BRS** (negocio), la **StRS** (partes interesadas) y la **SyRS/SRS** (sistema y software). Cada requisito es una unidad con identificador, criterio de verificación y traza.
- Fuente: [ISO/IEC/IEEE 29148:2018](https://www.iso.org/standard/72089.html), que sustituye a IEEE 830-1998. Secciones tomadas del índice público **[sin comprobar en el texto completo]**.
- Se solapa con: PRD (requisitos de producto), user stories (requisitos ágiles), `requirements.md` de Kiro.

**User story.**
- Contesta: ¿quién quiere qué y para qué?
- Escribe → lee: producto con el equipo → el equipo que la construye.
- Vida: nace en el backlog, muere al cumplir su definición de hecho; fechada en la práctica.
- Forma: «As a <role>, I want <goal>, so that <benefit>» (formato Connextra), más criterios de aceptación. Las tres C de Ron Jeffries: Card, Conversation, Confirmation **[sin comprobar]**. Calidad: INVEST de Bill Wake, 2003 **[sin comprobar]**.
- Subdocumentos: criterios de aceptación (dentro); escenarios Given/When/Then (Gherkin, a menudo fuera, en ficheros `.feature`); tareas técnicas.
- Fuente: Mike Cohn, *User Stories Applied*, 2004; «[Epics, Features and User Stories](https://www.mountaingoatsoftware.com/blog/stories-epics-and-themes)».
- Se solapa con: los tickets de `to-tickets` (que son rodajas verticales con aceptación, no historias), la lista de User Stories de `to-spec`.

**Epic (y theme).**
- Contesta: ¿qué historia grande hay que partir?
- Vida: viva hasta que se cierran sus historias.
- Subdocumentos: historias hijas (aparte, en el tracker). En Cohn, un theme agrupa historias relacionadas y una épica es una historia demasiado grande.
- Fuente: Cohn, enlace de arriba.
- Se solapa con: el issue padre de `to-tickets`, el mapa de `wayfinder`.

**User story map.**
- Contesta: ¿cómo recorre la persona el producto, y qué rodaja se publica primero?
- Escribe → lee: producto, diseño e ingeniería, juntos → el mismo equipo.
- Vida: vivo durante la iniciativa.
- Estructura: la columna vertebral («backbone») de actividades de izquierda a derecha, las historias debajo por prioridad, y cortes horizontales por entrega; el primer corte es el esqueleto andante («walking skeleton»).
- Subdocumentos: las historias de cada celda; las rodajas de entrega.
- Fuente: Jeff Patton, *User Story Mapping*, O'Reilly, 2014.
- Se solapa con: la orden de rodajas verticales de `to-tickets` y la frontera del mapa de `wayfinder`.

**Use case.**
- Contesta: ¿cómo consigue un actor un objetivo con el sistema, paso a paso y con sus alternativas?
- Secciones: actor principal, objetivo, precondiciones, escenario principal, extensiones, garantías.
- Fuente: Alistair Cockburn, *Writing Effective Use Cases*, 2000 **[sin comprobar]**.
- Se solapa con: user story (más ligera), SRS.

**Requisitos EARS.** No es un documento sino una sintaxis para escribir cada requisito: ubicuo, «When <trigger>, the <system> shall…», «While <state>…», «If <condition>, then…», «Where <feature>…». Fuente: Mavin et al., RE'09; resumen en [Wikipedia](https://en.wikipedia.org/wiki/Easy_Approach_to_Requirements_Syntax). La usa Kiro en `requirements.md`.

### 2.3 Diseño técnico y decisiones

**ADR.**
- Contesta: ¿qué decidimos, en qué contexto y con qué consecuencias?
- Escribe → lee: quien decide → quien llega después y se pregunta por qué.
- Vida: inmutable una vez aceptado; si cambia, otro ADR lo sustituye.
- Secciones (Nygard): Title, Status, Context, Decision, Consequences. MADR añade Considered Options y Pros/Cons **[sin comprobar]**.
- Subdocumentos: ninguno; el conjunto es el decision log.
- Fuente: Michael Nygard, «[Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)», 2011.
- Se solapa con: sección 9 de arc42, decisiones de un RFC o design doc. Matt lo reduce a título más 1-3 frases.

**RFC (proceso de propuestas).**
- Contesta: ¿cambiamos esto, y cómo? Abierto a comentarios antes de decidir.
- Escribe → lee: cualquier contribuidor → la comunidad y el equipo que decide.
- Vida: borrador → discusión → aceptado o rechazado; fechado y archivado.
- Secciones (Rust): Summary, Motivation, Guide-level explanation, Reference-level explanation, Drawbacks, Rationale and alternatives, Prior art, Unresolved questions, Future possibilities.
- Subdocumentos: el hilo de discusión (en la PR del RFC), el issue de seguimiento de la implementación.
- Fuentes: [Rust RFC template](https://github.com/rust-lang/rfcs/blob/master/0000-template.md). Variantes: PEP 1 de Python (tipos Standards Track, Informational, Process) y KEP de Kubernetes (Summary, Motivation con Goals y Non-Goals, Proposal, Design Details, Test Plan, Graduation Criteria, Production Readiness Review). **[sin comprobar]** el detalle de PEP y KEP. Los RFC de la IETF son otro animal: normas de protocolo.
- Se solapa con: design doc, ADR (un RFC aceptado suele llevar varias decisiones).

**Design doc.**
- Contesta: ¿cómo vamos a construir esto y qué alternativas descartamos?
- Escribe → lee: el ingeniero que lo lidera → revisores, el equipo, el futuro mantenedor.
- Vida: nace antes de escribir código serio; vivo durante la construcción y queda como registro (a menudo desfasado).
- Secciones (Google): Context and scope, Goals and non-goals, The actual design (APIs, almacenamiento, código o pseudocódigo, restricciones), Alternatives considered, Cross-cutting concerns (seguridad, privacidad, observabilidad).
- Subdocumentos: diagramas, mini design docs para partes, la revisión de diseño (comentarios).
- Fuente: Malte Ubl, «[Design Docs at Google](https://www.industrialempathy.com/posts/design-docs-at-google/)», 2020.
- Se solapa con: RFC, spec técnica, `design.md` de Kiro, el `diseno` fechado de nuestro catálogo.

**Spec técnica.** Nombre genérico para un design doc más cerrado, pensado para que otro lo implemente sin preguntar. No tiene fuente canónica propia **[sin comprobar]**. Hoy lo llenan las herramientas de desarrollo guiado por specs:
- **GitHub Spec Kit:** `constitution.md` (principios del proyecto), y por cada funcionalidad `spec.md` (qué y por qué, historias y requisitos), `plan.md` (cómo, con `research.md`, `data-model.md`, `contracts/` y `quickstart.md` al lado) y `tasks.md`. Comandos `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`. Fuente: [documentación de Spec Kit](https://github.github.com/spec-kit/index.html); **[sin comprobar]** la lista exacta de ficheros de `plan`.
- **Kiro:** `requirements.md` (historias con criterios en EARS), `design.md` y `tasks.md`. Fuente: [Kiro, Specs](https://kiro.dev/docs/specs/concepts).
- Se solapa con: el spec de `to-spec` + los tickets de `to-tickets` de Matt, que hacen el mismo recorrido (qué → cómo → tareas) sin ficheros fijos.

**arc42.**
- Contesta: ¿cómo es la arquitectura de este sistema, en una estructura que todos reconocen?
- Escribe → lee: arquitectura → desarrollo, operación, auditoría.
- Vida: vivo, acompaña al sistema.
- Secciones (12): 1 Introducción y objetivos, 2 Restricciones, 3 Contexto y alcance, 4 Estrategia de solución, 5 Vista de bloques, 6 Vista de ejecución, 7 Vista de despliegue, 8 Conceptos transversales, 9 Decisiones de arquitectura, 10 Requisitos de calidad, 11 Riesgos y deuda técnica, 12 Glosario.
- Subdocumentos: todas son secciones del padre; la 9 suele ser un enlace a los ADR y la 12 al glosario. Las vistas 3, 5 y 7 se dibujan a menudo con C4.
- Fuente: [arc42, overview](https://arc42.org/overview).
- Se solapa con: ADR (sección 9), glosario (12), C4 (3, 5, 7), ISO 42010 (arc42 es una forma concreta de una descripción de arquitectura).

**C4.**
- Contesta: ¿qué hay dentro del sistema, a qué zoom?
- Vida: viva, idealmente generada como diagrama en código.
- Niveles: 1 System Context, 2 Container, 3 Component, 4 Code. Diagramas complementarios: System Landscape, Dynamic y Deployment.
- Subdocumentos: cada nivel desciende de un elemento del nivel anterior; el nivel 4 casi nunca se dibuja a mano.
- Fuente: Simon Brown, [c4model.com](https://c4model.com/).
- Se solapa con: arc42 (vistas), los diagramas de la skill `diagram` de Delphos.

**ISO/IEC/IEEE 42010.**
- No es una plantilla: define qué es una descripción de arquitectura. Partes interesadas y sus preocupaciones («concerns»), puntos de vista («viewpoints») que fijan cómo mirar, vistas («views») que los aplican, tipos de modelo («model kinds»), correspondencias entre vistas y la justificación de las decisiones.
- Fuente: [ISO/IEC/IEEE 42010:2022](https://www.iso.org/standard/74393.html). **[sin comprobar en el texto completo]**.
- Se solapa con: arc42 y C4, que se pueden leer como puntos de vista concretos.

**Software Design Description (IEEE 1016).** Equivalente normativo del design doc, organizado por puntos de vista de diseño. Fuente: IEEE 1016-2009 **[sin comprobar]**. Solo interesa si un cliente lo exige.

**Threat model.**
- Contesta: ¿qué puede salir mal en seguridad y qué hacemos al respecto?
- Escribe → lee: ingeniería con seguridad → revisores, auditoría.
- Vida: nace en el diseño; vivo, se revisa con cada cambio de arquitectura.
- Estructura: las cuatro preguntas de Shostack. ¿En qué trabajamos? (diagrama de flujo de datos con límites de confianza), ¿qué puede salir mal? (STRIDE u otra lista), ¿qué vamos a hacer? (mitigaciones), ¿lo hicimos bien? (validación).
- Subdocumentos: el diagrama de flujo de datos, la lista de amenazas, las mitigaciones como tickets.
- Fuentes: [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html); Adam Shostack, [The Four Question Framework](https://github.com/adamshostack/4QuestionFrame).
- Se solapa con: los cross-cutting concerns del design doc.

**Data contract.**
- Contesta: ¿qué promete quien produce un conjunto de datos a quien lo consume?
- Escribe → lee: el equipo productor → consumidores, plataforma de datos (y máquinas que lo validan).
- Vida: vivo y versionado como código (YAML).
- Secciones (ODCS v3): fundamentos (id, versión, estado, dominio), esquema, calidad de datos, precios, equipo y roles, servidores, SLA y propiedades personalizadas **[sin comprobar]** los nombres exactos.
- Subdocumentos: el esquema por tabla y columna; las reglas de calidad.
- Fuente: [Open Data Contract Standard](https://bitol-io.github.io/open-data-contract-standard/latest/home), Bitol (Linux Foundation AI & Data).
- Se solapa con: el `analisis` y el `calidad` de nuestro catálogo, que comprueban lo que un contrato promete.

**Model card.**
- Contesta: ¿qué hace este modelo, para qué sirve, para qué no y cómo rinde según el grupo?
- Escribe → lee: quien entrena → quien lo usa o lo audita.
- Vida: una por versión del modelo.
- Secciones: Model details, Intended use, Factors, Metrics, Evaluation data, Training data, Quantitative analyses, Ethical considerations, Caveats and recommendations.
- Fuente: Mitchell et al., «[Model Cards for Model Reporting](https://arxiv.org/abs/1810.03993)», FAT* 2019. Pariente: Gebru et al., «Datasheets for Datasets», 2018 **[sin comprobar]**.
- Se solapa con: data contract (para los datos de entrenamiento).

### 2.4 Plan y ejecución

**Project charter.** Autoriza el proyecto: objetivos, alcance alto nivel, partes interesadas, hitos, presupuesto, riesgos, quién manda. Lo escribe el patrocinador o el jefe de proyecto; fechado. Fuente: PMI, *PMBOK Guide* **[sin comprobar]**; en PRINCE2, el Project Initiation Document. Se solapa con BRD y PR/FAQ.

**WBS (Work Breakdown Structure).** Descompone el alcance en entregables hasta paquetes de trabajo; cada nodo tiene un diccionario. Fuente: PMI, *Practice Standard for WBS* **[sin comprobar]**. Se solapa con épicas → historias y con `to-tickets`.

**Artefactos de Scrum.** Product Backlog (con su compromiso, el Product Goal), Sprint Backlog (con el Sprint Goal) e Increment (con la Definition of Done). Vivos; el sprint backlog muere con el sprint. Fuente: [The 2020 Scrum Guide](https://scrumguides.org/scrum-guide.html). Se solapan con el tracker y con la frontera de `wayfinder`.

**RACI y registro de riesgos.** Tablas de apoyo: quién es Responsible, Accountable, Consulted e Informed por tarea; y riesgo, probabilidad, impacto, dueño y respuesta. Fuente: PMBOK **[sin comprobar]**. Útiles solo con varias personas o contrato.

### 2.5 Verificación

**Test plan y documentación de pruebas.**
- Contesta: ¿qué probamos, cómo, con qué criterio de salida, y qué salió?
- Escribe → lee: QA o ingeniería → equipo, cliente, auditoría.
- Subdocumentos (ISO/IEC/IEEE 29119-3): de organización (política y estrategia de pruebas), de gestión (plan de pruebas, informe de estado, informe de cierre) y dinámicos (especificación de modelo, casos y procedimientos de prueba, datos, entorno, ejecución e incidencias).
- Fuente: [ISO/IEC/IEEE 29119-3:2021](https://standards.ieee.org/ieee/29119-3/7499), que sustituye a IEEE 829 **[sin comprobar en el texto completo]**.
- Se solapa con: las Testing Decisions de `to-spec`, el «cómo se comprobó» de nuestra `implementacion`, los criterios de aceptación.

### 2.6 Operación

**Runbook (o playbook).**
- Contesta: ¿qué hago, paso a paso, cuando salta esta alerta o hay que hacer esta operación?
- Escribe → lee: quien opera el servicio → quien está de guardia.
- Vida: vivo; se corrige tras cada uso.
- Secciones habituales: síntoma o alerta, impacto, diagnóstico, mitigación, escalado, enlaces.
- Fuente: Google, *Site Reliability Engineering*, cap. «Being On-Call» y «Emergency Response» **[sin comprobar]** dónde se define el término.
- Se solapa con: `wizard` de Matt (un runbook ejecutable), guía de nuestro catálogo, how-to de Diátaxis.

**Postmortem.**
- Contesta: ¿qué pasó, por qué, y qué cambiamos para que no vuelva a pasar? Sin culpables.
- Escribe → lee: quien llevó el incidente → equipo y organización.
- Vida: fechado; nace tras el incidente, sus acciones viven como tickets.
- Secciones: resumen, impacto, causas raíz, disparador, resolución, detección, acciones (con dueño), lecciones (qué fue bien, qué mal, dónde tuvimos suerte), cronología.
- Subdocumentos: la cronología, las acciones como tickets aparte.
- Fuente: Google SRE, «[Postmortem Culture](https://sre.google/sre-book/postmortem-culture/)» y su ejemplo en el apéndice **[sin comprobar]** las secciones del ejemplo.
- Se solapa con: `incidencia` de nuestro catálogo (síntoma · causa · resolución · cómo evitarla), retrospectiva y `retro` de Matt.

**Retrospectiva.** Qué fue bien, qué mal, qué cambiamos. Fechada, por iteración. Fuente: Derby y Larsen, *Agile Retrospectives*, 2006 **[sin comprobar]**. Se solapa con `retro` de Matt, que mira el entorno del agente, no al equipo.

### 2.7 Entrega y comunicación

**Changelog.** Lista curada, por versión y fecha, para humanos. Secciones: `Unreleased` y, por versión, Added, Changed, Deprecated, Removed, Fixed, Security. Vivo (se añade arriba). Fuente: [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/). Ya lo usa este repo.

**Release notes.** Lo mismo, escrito para el usuario de una versión concreta y con lo que debe hacer (migraciones, avisos). Fechado. Sin fuente canónica **[sin comprobar]**. Se solapa con changelog y con la descripción de PR.

**Documentación de usuario (Diátaxis).**
- No es un tipo sino una partición en cuatro, según lo que necesita quien lee: tutorial (aprender haciendo), how-to (resolver una tarea), reference (consultar datos exactos) y explanation (entender el porqué).
- Fuente: Daniele Procida, [Diátaxis](https://diataxis.fr/start-here/).
- Se solapa con: guía (how-to), técnica (reference) y diseño nivel 1 (explanation) de nuestro catálogo; las lecciones y `reference/` de `teach`.

**Glosario.**
- Contesta: ¿qué significa cada palabra aquí, y qué palabras evitamos?
- Escribe → lee: el equipo, a medida que aparecen los términos → todos, y los agentes.
- Vida: vivo.
- Fuente: Eric Evans, *Domain-Driven Design*, 2003, el «lenguaje ubicuo» **[sin comprobar]**; arc42 sección 12; el `GLOSSARY-FORMAT.md` de Matt.
- Subdocumentos: el mapa de glosarios si hay varios contextos (`GLOSSARY-MAP.md` de Matt, `CONTEXT-MAP.md` en andresrsotelo.dev).

**Cuestionario y handoff.** No vienen de la literatura de gestión, pero cubren un hueco real: sacar conocimiento de una persona (cuestionario de descubrimiento) y traspasar trabajo a otra sesión. Ambos los tiene Matt.

---

## 3. Subdocumentos

### 3.1 Árbol

`[s]` sección dentro del padre · `[f]` fichero aparte · `[i]` issue o sub-issue · `[c]` comentario · `[e]` etiqueta · `[a]` adjunto · `[r]` rama · `*` obligatorio.

```text
Skills de Matt
├── docs/agents/ (setup)                              [f]
│   ├── issue-tracker.md*                             [f]  ── leído por to-spec, to-tickets, wayfinder, triage, code-review, implement-spec
│   ├── domain.md*                                    [f]
│   ├── triage-labels.md (si triage está instalado)   [f]
│   └── bloque "## Agent skills" en CLAUDE.md|AGENTS.md [s]
├── Modelo de dominio (domain-modeling)
│   ├── GLOSSARY-MAP.md (solo multicontexto)          [f]
│   │   ├── Contexts*                                 [s]
│   │   └── Relationships*                            [s]
│   ├── GLOSSARY.md (uno por contexto)                [f]
│   │   └── Language* → entradas Término · definición · _Avoid_  [s]
│   └── docs/adr/NNNN-slug.md (uno por decisión)      [f]
│       ├── título + 1-3 frases*                      [s]
│       └── Status · Considered Options · Consequences (opcionales) [s]
├── Spec (to-spec)                                    [i] o [f] .scratch/<feature>/spec.md
│   ├── Problem Statement*  Solution*                 [s]
│   ├── User Stories* (lista larga numerada)          [s]
│   ├── Implementation Decisions*  Testing Decisions* [s]
│   ├── Out of Scope*  Further Notes                  [s]
│   └── etiqueta ready-for-agent                      [e]
│       └── Tickets (to-tickets), sub-issues del spec [i] o [f] .scratch/<feature>/issues/NN-slug.md
│           ├── Parent (título + referencia)          [s]
│           ├── What to build*                        [s]
│           ├── Acceptance criteria*                  [s]
│           ├── Blocked by (o bloqueo nativo)         [s]/arista
│           └── ready-for-agent                       [e]
├── Mapa (wayfinder)                                  [i] wayfinder:map  o  [f] .scratch/<effort>/map.md
│   ├── Destination*  Notes*                          [s]
│   ├── Decisions so far (punteros a tickets cerrados) [s]
│   ├── Not yet specified (niebla)                    [s]
│   ├── Out of scope                                  [s]
│   └── Ticket de decisión (N)                        [i] sub-issue  o  [f] issues/NN-slug.md
│       ├── Question*                                 [s]
│       ├── wayfinder:research|prototype|grilling|task* [e]
│       ├── asignado = reclamado                      [campo]
│       ├── bloqueo nativo                            [arista]
│       ├── respuesta (resolution comment / ## Answer)* [c] o [s]
│       ├── research → rama research/<name> con un .md  [r]+[f]
│       └── prototype → rama desechable + puntero     [r]+[c]
├── Triage (sobre un issue o PR)
│   ├── categoría + estado*                           [e]
│   ├── Triage Notes (needs-info)                     [c]
│   ├── Agent Brief (ready-for-agent|human)           [c]
│   │   └── Category · Summary · Current · Desired · Key interfaces · Acceptance · Out of scope [s]
│   └── .out-of-scope/<concepto>.md (rechazo)         [f]  ── compartido por varios issues
│       └── Why this is out of scope · Prior requests [s]
├── Research (.md con citas)                          [f]
├── Prototipo (HTML o ruta ?variant=)                 [f]/[r] + veredicto [c]
├── Cuerpo de PR (pr): Summary · Evidence · Merge Danger [s]
├── Informe de arquitectura ($TMPDIR, HTML)           [f]
│   └── tarjeta por candidato · Top recommendation   [s]
├── Handoff ($TMPDIR, .md) · suggested skills         [f]
├── Cuestionario (to-questionnaire-<slug>.md)         [f]
│   └── Purpose · From/To · Context · How to answer · temas → preguntas · Anything else? [s]
└── Espacio de teach (directorio)
    ├── MISSION.md* · RESOURCES.md · GLOSSARY.md · NOTES.md [f]
    ├── learning-records/NNNN-slug.md                 [f]
    ├── lessons/NNNN-slug.html                        [f]
    ├── reference/*.html                              [f]
    └── assets/                                       [f]  ── compartido por todas las lecciones

Literatura
├── Requisitos ISO/IEC/IEEE 29148
│   ├── BRS (negocio)                                 [f]
│   ├── StRS (partes interesadas)                     [f]
│   └── SyRS / SRS                                    [f]
│       └── requisito (id · texto · verificación · traza)* [s]
├── PRD                                               [f]
│   ├── propósito · problema · requisitos · lanzamiento [s]
│   ├── historias de usuario / casos de uso           [s] o [i]
│   └── maquetas, prototipo                           [a]
├── Roadmap
│   └── iniciativa / épica                            [i]
│       └── historia de usuario                       [i]
│           ├── criterios de aceptación*              [s]
│           └── escenarios Gherkin                    [f] .feature
├── User story map
│   ├── backbone (actividades)                        [s]
│   ├── historias por actividad                       [s]/[i]
│   └── cortes de entrega (walking skeleton primero)  [s]
├── RFC (Rust)
│   ├── Summary … Future possibilities                [s]
│   ├── discusión                                     [c] en la PR
│   └── tracking issue de implementación              [i]
├── Design doc (Google)
│   ├── Context and scope · Goals/non-goals · Design · Alternatives · Cross-cutting [s]
│   ├── diagramas                                     [a]
│   └── revisión de diseño                            [c]
├── Spec Kit: constitution.md                         [f] ── compartido por todas las funcionalidades
│   └── funcionalidad
│       ├── spec.md                                   [f]
│       ├── plan.md (+ research, data-model, contracts/, quickstart) [f]
│       └── tasks.md                                  [f]
├── Kiro: requirements.md (EARS) · design.md · tasks.md [f]
├── arc42
│   └── 12 secciones                                  [s]
│       ├── 3, 5, 7 → diagramas C4                    [a]
│       ├── 9 → ADR                                   [f] ── compartidos con el decision log
│       └── 12 → glosario                             [f] ── compartido con el código
├── C4: Context → Container → Component → Code (+ Landscape, Dynamic, Deployment) [a]
├── Threat model: DFD · amenazas (STRIDE) · mitigaciones → tickets · validación [s]/[i]
├── Data contract (ODCS): fundamentos · esquema → tablas → columnas · calidad · SLA · roles [s]
├── Model card: 9 secciones                           [s]
├── Pruebas ISO/IEC/IEEE 29119-3
│   ├── política y estrategia                         [f]
│   ├── plan de pruebas · informe de estado · informe de cierre [f]
│   └── especificación · casos · procedimientos · datos · entorno · incidencias [f]
├── Postmortem: resumen · impacto · causas · resolución · acciones → tickets · lecciones · cronología [s]/[i]
├── Runbook: alerta · diagnóstico · mitigación · escalado [s]
├── Changelog: Unreleased · versión → Added/Changed/Deprecated/Removed/Fixed/Security [s]
└── Scrum: Product Backlog (Product Goal) · Sprint Backlog (Sprint Goal) · Increment (DoD) [s]
```

### 3.2 Tabla

| Subdocumento | Padre | Oblig. | Vive | Lo produce | ¿Sin padre? | ¿Varios padres? |
|---|---|---|---|---|---|---|
| `issue-tracker.md`, `domain.md` | `docs/agents/` | Sí | Fichero | `setup-matt-pocock-skills` | — | Lo leen seis skills |
| `triage-labels.md` | `docs/agents/` | Si hay `triage` | Fichero | Ídem | — | — |
| Entrada del glosario | `GLOSSARY.md` | — | Sección | `domain-modeling` | No | No |
| `GLOSSARY.md` de contexto | `GLOSSARY-MAP.md` | En multicontexto | Fichero | `domain-modeling` | Sí (un contexto) | No |
| ADR | `docs/adr/` | — | Fichero | `domain-modeling`, `improve-codebase-architecture` | Sí | Lo citan arc42, specs y tickets |
| User Stories | Spec | Sí | Sección | `to-spec` | No | No |
| Ticket | Spec o issue padre | — | Sub-issue o fichero | `to-tickets` | Sí (desde una conversación) | No; puede bloquear a varios |
| Ticket de decisión | Mapa | — | Sub-issue o fichero | `wayfinder` | No | No |
| Resolución | Ticket de decisión | Sí al cerrar | Comentario o `## Answer` | `wayfinder` | No | — |
| Puntero en Decisions so far | Mapa | Sí al cerrar | Sección | `wayfinder` | No | — |
| Hallazgos de research | Ticket research | Sí | Rama + `.md` | `research` vía `wayfinder` | Sí (`research` suelto) | No |
| Prototipo | Ticket o issue | — | Fichero/ruta, luego rama | `prototype` | Sí | No |
| Agent Brief | Issue o PR | Al pasar a `ready-for-*` | Comentario | `triage` | No | No |
| Triage Notes | Issue o PR | En `needs-info` | Comentario | `triage` | No | No |
| `.out-of-scope/<concepto>.md` | Issue rechazado | Al rechazar mejora | Fichero | `triage` | Sí | Sí: Prior requests |
| Tarjeta de candidato | Informe de arquitectura | Sí | Sección | `improve-codebase-architecture` | No | No |
| Learning record, lección | Espacio de `teach` | — | Fichero | `teach` | No | `assets/` compartido |
| BRS, StRS, SRS | Proyecto | Según contrato | Fichero | Ingeniería de requisitos | Sí | Se trazan entre sí |
| Requisito | SRS | Sí | Sección | Ídem | No | Trazado a pruebas y diseño |
| Historia | Épica, PRD o mapa de historias | — | Issue o sección | Producto y equipo | Sí | Puede estar en el mapa y en la épica |
| Criterio de aceptación | Historia o ticket | Sí | Sección | Ídem | No | No |
| Escenario Gherkin | Historia | — | Fichero `.feature` | Equipo | Sí | Varias historias |
| Hilo de discusión | RFC | Sí | Comentarios de la PR | Comunidad | No | No |
| Sección 9 de arc42 | arc42 | — | Sección o enlace | Arquitectura | — | Comparte ADR |
| Nivel C4 | C4 | Context y Container lo habitual | Diagrama | Arquitectura | No | arc42 3, 5 y 7 |
| `constitution.md` | Proyecto (Spec Kit) | Sí | Fichero | Equipo | — | Todas las funcionalidades |
| `plan.md` y anexos | `spec.md` | Sí | Ficheros | Spec Kit | No | No |
| Acción de postmortem | Postmortem | Sí | Ticket | Quien lleva el incidente | Sí, como ticket | No |
| Plan, casos y procedimientos de prueba | Estrategia de pruebas | Según norma | Ficheros | QA | Sí | Casos reutilizados |

---

## 4. Cruce con `document-types.md`

Propuesta por tipo. «Usar ya» quiere decir que cabe en el catálogo actual o que el catálogo ya lo tiene. No es una decisión.

| Tipo | En el catálogo hoy | Propuesta | Motivo |
|---|---|---|---|
| ADR | Decisión `decisiones/Dnn-<slug>.md` (contexto · decisión · consecuencias · alternativas); este repo usa `docs/adr/NNNN-` | Usar ya | Ya está. Matt lo reduce a título más 1-3 frases; Nygard pide cinco secciones; el catálogo cuatro. |
| Glosario | Vivo, `GLOSSARY.md` + copia en `diseno/nivel-1/` | Usar ya | Coincide con Matt. Falta el mapa de glosarios (`GLOSSARY-MAP.md` / `CONTEXT-MAP.md`). |
| Research | Fechado `research` | Usar ya | Mismo origen (`/research`). |
| Spec (`to-spec`) | «Lo que generan otras skills», `.scratch/` | Usar ya | Es el destino de un `kind: plan`. Tiene sus User Stories dentro. |
| Tickets (`to-tickets`) | Ídem | Usar ya | Ídem. |
| Mapa y tickets de `wayfinder` | Ídem, con `map.md` | Usar ya | Es la planificación de algo grande. |
| Agent brief, triage notes, `.out-of-scope/` | No está | Mapeado para el futuro | Solo si un repo adopta `triage`. `.out-of-scope/` se parece a un ADR de rechazo. |
| Descripción de PR | Sí, plantilla de `change` | Usar ya | La de `pr` de Matt (Summary · Evidence · Merge Danger) es otra forma; la nuestra ya sale de nano-harness. |
| Issue (construir / diseñar) | Sí | Usar ya | — |
| Handoff | No (el handoff del método es la PR en borrador) | No aplica | Ya cubierto por la regla de dejar el estado en la rama y la PR. |
| Cuestionario | No | Mapeado para el futuro | Útil cuando una decisión depende de otra persona (un cliente). |
| Prototipo | No como tipo | Mapeado para el futuro | Hoy es un asset del ticket; si se guarda, `registro/` o rama. |
| Informe de arquitectura | No | Mapeado para el futuro | Encaja como `analisis` con página. |
| PRD | No | Mapeado para el futuro | El spec de `to-spec` cubre su parte útil (problema, solución, historias). Un PRD aparte solo con negocio. |
| BRD, project charter, RACI, riesgos | No | No aplica | Sin patrocinadores ni contrato en los proyectos de hoy. |
| PR/FAQ, one-pager, pitch | No | Mapeado para el futuro | Antes de un `kind: plan`; el pitch se parece al Destination de `wayfinder`. |
| Roadmap, OKR | No | Mapeado para el futuro | Hoy lo hace el vault (mapas Wayfinder). |
| SRS (29148) | No | No aplica | Solo si un cliente lo exige. |
| User story, épica | Dentro del spec y de los tickets | Usar ya (como sección) | No como tipo propio. |
| User story map | No | Mapeado para el futuro | Buen candidato a figura (la skill `diagram` ya tiene «story map»). |
| Use case, EARS | No | Mapeado para el futuro | EARS si se quieren criterios más estrictos en los tickets. |
| RFC | No | Mapeado para el futuro | Lo cubre el issue de diseño con su PR. |
| Design doc | Fechado `diseno` + vivo Diseño nivel 1/2 | Usar ya | Coinciden en propósito; el catálogo separa lo fechado (la propuesta) de lo vivo. |
| Spec Kit, Kiro | No | Mapeado para el futuro | Mismo recorrido que `to-spec` → `to-tickets` con ficheros fijos. |
| arc42 | Parcial: Técnica (`technical-pages.md`) | Mapeado para el futuro | Sus secciones sirven de lista de control para una página técnica. |
| C4 | Figuras de la skill `diagram` | Usar ya (como figura) | No es un documento. |
| ISO 42010 | No | No aplica | Marco teórico. |
| Threat model | No | Mapeado para el futuro | Cuando haya superficie expuesta (compass en Tailscale). |
| Data contract | No; cerca de `calidad` y `analisis` | Mapeado para el futuro | Para los proyectos de datos. |
| Model card | No | No aplica | No hay modelos propios. |
| Test plan (29119-3) | «Cómo se comprobó» dentro de `implementacion` | No aplica | Lo cubren las secciones existentes. |
| Runbook | Guía | Usar ya (como Guía) | La Guía es un how-to en pasos. |
| Postmortem | Incidencia | Usar ya | La incidencia es un postmortem corto; le faltan impacto, cronología y acciones. |
| Retrospectiva | No (y `retro` de Matt es otra cosa) | Mapeado para el futuro | — |
| Changelog | `CHANGELOG.md` del repo (no en el catálogo) | Usar ya | Ya existe en este repo. |
| Release notes | No | No aplica | El changelog basta. |
| Diátaxis | Guía, Técnica, Diseño nivel 1 | Usar ya (como lente) | Ver huecos. |
| Historia, Entrada, Entrega, Implementación, Análisis, Calidad, Cambios, Método | Sí | — | Propios del método, sin equivalente directo fuera. |

### 4.1 Huecos

- **Tutorial.** De los cuatro cuadrantes de Diátaxis, el catálogo tiene how-to (Guía), reference (Técnica) y explanation (Diseño nivel 1), pero no tutorial.
- **Mapa de glosarios.** El catálogo tiene glosario pero no su mapa; andresrsotelo.dev ya usa `CONTEXT-MAP.md` y Matt lo llama ahora `GLOSSARY-MAP.md`.
- **Resolución de un ticket de decisión.** El catálogo guarda decisiones como ADR, pero no dice dónde queda la respuesta de un ticket de `wayfinder` que no merece ADR (en Matt, un comentario).
- **Sección «no-gos» / fuera de alcance como pieza común.** Aparece en spec, mapa, pitch, design doc y KEP; en el catálogo solo en el issue de construir.
- **Seguridad.** Ningún tipo cubre amenazas.

### 4.2 Duplicados o roces

- **ADR con dos rutas y dos formatos.** `decisiones/Dnn-` (catálogo) frente a `docs/adr/NNNN-` (Matt y este repo); cuatro secciones frente a una frase.
- **Glosario con dos formatos.** El de Matt pide ahora negrita para los términos dentro de una definición; el catálogo no lo dice.
- **`diseno` fechado frente a design doc y RFC.** Hacen lo mismo; conviene decir que el nuestro es uno de ellos para no inventar un cuarto.
- **Incidencia frente a postmortem.**
- **`research` de Matt sin secciones frente al nuestro con cuatro.** El nuestro es más estricto; no hay choque, pero el que genera la skill no las trae.

### 4.3 Preguntas para Andrés

1. ¿Un `kind: plan` en compass acaba en un spec (`to-spec`), en un mapa (`wayfinder`) o en los dos según el tamaño?
2. ¿Las User Stories se quedan como sección del spec, o quieres verlas como piezas sueltas en la interfaz (una por tarjeta)?
3. ¿Dónde vive la respuesta de un ticket de decisión que no llega a ADR: comentario del issue, sección del `map.md` o un registro propio?
4. ¿Unificamos la ruta de los ADR (`docs/adr/` o `decisiones/`) en el catálogo?
5. ¿Quieres un tipo «propuesta corta» (one-pager o pitch) antes del plan, o el grill ya hace ese papel?
6. ¿Alguno de los «mapeado para el futuro» te interesa ya para compass (cuestionario, threat model, story map)?

## Fuentes

Skills de Matt Pocock: [mattpocock/skills](https://github.com/mattpocock/skills), commit `4ae2317ddb22b046e26455e4f9c9b3aaaf62212d` y `main` en `bbadaa6`.

- Nygard, [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)
- Ubl, [Design Docs at Google](https://www.industrialempathy.com/posts/design-docs-at-google/)
- [Rust RFC template](https://github.com/rust-lang/rfcs/blob/master/0000-template.md)
- [ISO/IEC/IEEE 29148:2018](https://www.iso.org/standard/72089.html)
- [ISO/IEC/IEEE 42010:2022](https://www.iso.org/standard/74393.html)
- [ISO/IEC/IEEE 29119-3:2021](https://standards.ieee.org/ieee/29119-3/7499)
- [arc42](https://arc42.org/overview)
- [C4 model](https://c4model.com/)
- [Diátaxis](https://diataxis.fr/start-here/)
- Vogels, [Working Backwards](https://www.allthingsdistributed.com/2006/11/working_backwards.html)
- Singer, [Shape Up: Write the Pitch](https://basecamp.com/shapeup/1.5-chapter-06)
- Cohn, [Epics, Features and User Stories](https://www.mountaingoatsoftware.com/blog/stories-epics-and-themes)
- [The 2020 Scrum Guide](https://scrumguides.org/scrum-guide.html)
- Google SRE, [Postmortem Culture](https://sre.google/sre-book/postmortem-culture/)
- [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) y Shostack, [4QuestionFrame](https://github.com/adamshostack/4QuestionFrame)
- [Open Data Contract Standard](https://bitol-io.github.io/open-data-contract-standard/latest/home)
- Mitchell et al., [Model Cards for Model Reporting](https://arxiv.org/abs/1810.03993)
- [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
- [GitHub Spec Kit](https://github.github.com/spec-kit/index.html)
- [Kiro, Specs](https://kiro.dev/docs/specs/concepts)
- [EARS](https://en.wikipedia.org/wiki/Easy_Approach_to_Requirements_Syntax)
