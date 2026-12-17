# Cambios

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y la versión, [SemVer](https://semver.org/lang/es/).

## 0.34.0 · 2026-12-17

### Añadido
- La paleta de marca se elige en todas las vías, no solo en `site.py` y Astro.
- `npm run build` escribe `system/standalone/<id>.css` por cada paleta de `color.palettes`: la hoja de un solo fichero con la paleta resuelta en `:root` (claro) y con `data-theme="dark"`. Viaja con el plugin en `skills/site/system/standalone/` y `npm test` comprueba que sigue al día.
- `single-html new|build --palette <id>` mete esa hoja en el bloque `single:style` y lo anota en su marca (`palette=merkle`); `build` la conserva y `--palette delphos` vuelve a la base. `single-html palettes` lista las que hay. La página no lleva `data-palette`, así que vale también para un Artifact.
- `site-md` acepta `palette` en `[project]` de `site.toml` y la pone como `data-palette` en `<html>` de la portada y de cada página (tanto con copia como con jsDelivr). `check` y `build` fallan si el sistema no trae esa paleta, y dicen cuáles hay.
- Clase `doc-sample` en `css/document.css`: una caja con fondo, tinta y borde del tema y la paleta de sus propios `data-theme` y `data-palette`, para enseñar varios a la vez.
- Página «Temas y paletas» en el ejemplo (`metodo/temas-y-paletas.html`): qué temas y paletas hay, cómo se elige cada uno en cada vía y una muestra de cada combinación.

## 0.33.0 · 2026-12-17

El sistema se referencia en vez de copiarse en cada proyecto (#45).

### Cambiado
- `site.py`: sin `system` en `site.toml`, las páginas enlazan el sistema en jsDelivr fijado al tag de la versión del plugin (`https://cdn.jsdelivr.net/gh/AS-prog/asprog-design-system@vX.Y.Z/system`). Antes copiaba el sistema a `docs/design-system/vX.Y/`. Un proyecto que quiera verlo sin red pone `system = "docs/design-system"` y ejecuta `site.py vendor`.
- `site.py vendor` deja una sola versión: copia la del plugin y borra las anteriores (`v0.7/` … `v0.32/`). Sin `system` como carpeta, no copia nada y dice cómo pedir la copia.
- `site.py build` lleva las hojas de cada página del mapa a la versión de `site.toml` también con copia, no solo con jsDelivr. Las páginas fechadas del ejemplo pasan todas a la actual.
- `site-md`: sin `system`, las páginas enlazan el sistema en jsDelivr y `dist/` no lleva copia. `system = "design-system/vX.Y"` mantiene la copia para verlo sin red. Una URL sin tag falla.
- `single`: el destino `file` pide las fuentes al tag del sistema en jsDelivr (`--fonts cdn`, nuevo y por defecto) y la página pasa de unos 770 KB a unos 40 KB. `--fonts embed` las mete dentro para el correo o lo que se lea sin red. `artifact` sigue con Google Fonts.
- El ejemplo (`examples/sample-project/`) guarda solo la copia de la versión actual (de más de 10 MB a menos de 1 MB), para poder abrirse desde la nube, que no llega a jsDelivr.
- README y `plugins/documentation/README.md`: el plugin se instala una vez por máquina, con `/plugin install` o con `apm install -g` (skills en `~/.claude/skills/`), y un proyecto no lo declara en su `apm.yml`. La skill `site` conserva su copia del sistema, una por máquina y versión.

### Añadido
- `npm test` prueba el sitio del ejemplo sin `system` (todo enlaza el tag, nada se copia), `site-md` sin `system` y con una URL sin tag, y `single` con `cdn` y con `embed`.

## 0.32.0 · 2026-12-17

### Añadido
- `css/slides.css`: la capa de diapositivas. Una lámina es un `section.doc-slide` de 1920 × 1080 (familia `slide`) dentro de `main.doc-deck`, con su portada invertida (`doc-slide-cover`), barra, cabecera, cuerpo, tira de hechos (`doc-slide-facts`) y pie; fuera del escenario, el panel de notas (`doc-notes`), el HUD (`doc-hud`), el índice (`doc-deck-index`), la vista continua y la impresión 16:9.
- `js/deck.js`: el guion de una presentación. Escala el escenario, pasa de lámina con flechas, espacio, `j`/`k`, Inicio y Fin, y abre notas (`n`), lista (`v`), índice (`g`), tema (`t`), pantalla completa (`f`), oculta el HUD (`h`) e imprime (`p`). Gobierna también los prismas isométricos: pulsar un nodo lo destaca y un `.doc-seg` cambia el estado por `data-val`.
- Gramática de prismas isométricos en `css/base.css`: caras `d-iso-{top,left,right}-{base,plate,solution,pending-a,pending-b,proposal}`, aristas `d-iso-edge`, interiores `d-iso-inner`, sombras `d-iso-shadow`, zonas `d-iso-zone-*`, etiquetas `d-iso-lbl-*` y nodos `d-iso-node` con sus estados `is-selected` e `is-dimmed`. Siempre con etiqueta: el tono no es la única pista.
- 20 tokens de color `iso-*` (caras por estado y dos sombras) en claro, oscuro e impresión; 5 de movimiento (`dur-fast`, `dur-slow`, `ease-out`, `ease-in-out`, `ease-drawer`); `notes-width` en `layout`; `slide-pip-w`, `slide-pip-cur` y `slide-pip-h` en `slide`.
- `examples/slides/diapositivas.html`: ejemplo de tres láminas con una figura de prismas isométricos, control segmentado, notas, índice y HUD.
- `delphos-check`: la hoja `css/slides.css` como cuarta hoja de una presentación, con su esqueleto propio (`main.doc-deck` y al menos un `section.doc-slide`) y sin exigir `id` en los `h2`.
- `scripts/check-css.mjs`: admite `@page` sin valores a mano, como ya hacía con `@media`, porque `var()` no entra en `@page`.

### Cambiado
- `standalone.css` incluye también `css/slides.css`, así que un documento de un solo fichero puede llevar diapositivas.
- `guide.md` §1, §2 y §6, `rules.md` (reglas 4, 5 y 6), el contrato de estilo de `diagram` y el README describen las diapositivas y los prismas.

## 0.31.1 · 2026-12-17

### Corregido
- `single-html new --target artifact` conserva el documento entero (`<!doctype html>`, `<html>`, `<head>` y `<body>`); solo cambian las fuentes, que salen de Google. El servidor de artefactos de claude.ai exige el doctype, y antes había que envolver la página a mano (#65). Se prueba en `scripts/test-single.mjs`.
- `delphos-check`: un solo fichero sin `<!doctype html>`, `<html>`, `<head>` o `<body>` falla con la regla 5, también un Artifact. `rules.md` y `single/reference/destinations.md` lo dicen.

## 0.31.0 · 2026-12-16

### Añadido
- `change`: plantilla `templates/artifacts/cierre.md` para el cierre de un lote (`cierre-<N>-<tema>.html`), con nueve secciones en orden: ficha, diseño, resultado por ticket, evolución y desviaciones, decisiones, cierre comprobado, lo abierto, lecciones y restos.
- `change`: plantilla `templates/artifacts/lote.md` para `lote-<N>-<tema>.html`, que abre con «Diseño: qué crea este lote»: figura por bandas, una por ticket, con `data-piece` en cada pieza, tabla de piezas, árbol del repo al terminar y cómo se comprueba.
- `change`: el cierre gana una novena sección, «Diseño: lo previsto y lo construido», justo después de la ficha: la figura y el árbol del lote sin redibujar, con el estado de cada pieza, la tabla de ajustes numerados y lo que el diseño deja por decidir.
- `diagram`: patrón `references/pattern-batch-design.md` para la figura por bandas del lote y su versión con estados en el cierre, solo con clases del sistema (`d-solution`, `d-pending-a`, `d-new`, `d-pending-b`; el árbol con `doc-state` y `doc-new`).
- `change`: regla de nombres de los artefactos de una issue, `<tipo>-<N>-<tema>.html`, con el número del issue que lo lleva y un artefacto por tipo.

### Cambiado
- `publish-draft` nombra el artefacto `<tipo>-<N>-<tema>.html`: el tipo sale del frontmatter, `<N>` es el issue creado y el tema, la carpeta de `.scratch/` sin su número delante. Antes usaba el nombre de la carpeta tal cual. Se prueba en `scripts/test-publish-draft.mjs`.
- El tema es obligatorio en todos los artefactos: `publish-draft` no publica nada, ni en seco ni con `--apply`, si la carpeta de `.scratch/` no da tema. Se prueba en `scripts/test-publish-draft.mjs`.

## 0.30.0 · 2026-12-15

### Cambiado
- Un documento de un solo fichero, un Artifact o el artefacto de una issue, arranca en tema claro: la plantilla de `single` fija `data-theme="light"` y ya no sigue a `prefers-color-scheme`. El oscuro solo sale si la persona lo elige con el botón, que lo recuerda en `localStorage`. Se prueba en `scripts/test-single.mjs`.
- El bloque `single:style` (`standalone.css`) deja de traer el oscuro por `prefers-color-scheme`: el oscuro solo con `data-theme="dark"`. GitHub muestra el artefacto de una issue sin el script ni los atributos de `<html>`, y con su tema oscuro el documento salía en oscuro.

## 0.29.0 · 2026-12-15

### Añadido
- Figura ancha, `.doc-wide`: una `figure.figwrap` con esta clase sale del ancho del documento a partir de 62.5rem, hasta `--wide-width` (70rem, 1.120 px). En pantalla estrecha se desplaza en horizontal con un mínimo de `--wide-min` (56rem), en vez de encoger la letra.
- `diagram`: el `viewBox` va de 560 a 760 de ancho, o hasta 1.120 con `doc-wide`. `output-spec.md` dice cuándo usarla.

### Cambiado
- `document.css` pierde sus comentarios, como pide la guía al tocar un archivo.

## 0.28.0 · 2026-12-15

### Añadido
- Regla 10 de `delphos-check`: un documento de un solo fichero sin ninguna figura falla. Todo documento explica con un gráfico y el texto lo apoya.
- `method`: la regla «Se explica con gráficos». En un plan, la figura es el grafo de dependencias entre tareas; en un ticket, dónde encaja en ese grafo.
- `change`: cada ticket (sub-issue) lleva su artefacto, un solo fichero que explica cada paso. Se sube con `gh issue artifact create` y se reemplaza con `gh issue artifact edit`.
- La plantilla de plan pide el grafo de dependencias, y la de un solo fichero trae el hueco de la figura.
- Regla 11 de `delphos-check`: una caja o un texto que se salen del `viewBox` fallan. La skill `diagram` añade a su lista que todo quepa: el texto en su caja, nada fuera del `viewBox` y ninguna etiqueta encima de otra pieza.
- `diagram` pide comparar dos o tres tipos del catálogo antes de elegir, y variar los tipos dentro de un documento.

## 0.27.0 · 2026-11-29

### Quitado
- La skill `grill` sale del plugin `documentation`, con su servidor, su página y sus pruebas: pasan a [AS-prog/compass](https://github.com/AS-prog/compass), la interfaz local para grill y planificación, que toma de aquí `standalone.css`, `view.css` y las fuentes fijadas al tag v0.26.0. El ADR 0008 queda sustituido por el 0001 de compass.

### Se queda
- `doc-path`, `doc-round`, `doc-q` y `doc-state` en `document.css`, el puente `--pele-*` en `view.css` y el ejemplo de la ronda.

## 0.26.0 · 2026-11-29

### Añadido
- Skill `grill` en el plugin `documentation` (#52, paso 4): el ciclo de un grill en la página local (arranque, ronda, `wait` en segundo plano, frontera y cierre) con las cuatro líneas rojas del ADR 0008.
- `camino.mjs export` e `import`: el camino va a `docs/grill/AAAA-MM-DD-<slug>.md` con el formato del ADR 0005 y vuelve de él sin pérdida. `close` exporta al cerrar. `npm test` prueba la ida y la vuelta con textos que imitan las marcas del formato.
- Una ronda puede llevar título.

### Cambiado
- Los textos de la ronda y de las respuestas se guardan sin espacios en los extremos y con saltos `LF`; `snapshot` solo admite `{mermaid}`.

## 0.25.0 · 2026-11-29

### Añadido
- `doc-path`, `doc-round` y `doc-q` en `document.css` (#52, paso 3): el camino, la ronda y la pregunta de un grill, con `doc-state` para el estado de una decisión (`data-state`: `open`, `done`, `note`, `left`). La página del camino las usa y solo conserva su disposición en `page.css`.
- El puente `--pele-*` en `view.css`: cualquier Mermaid dibujado con Pele toma los tokens de Delphos, y las clases `done`, `open`, `next` y `new` pintan el estado de un nodo.
- `examples/sample-project/metodo/ronda-de-grill.html`: una ronda contestada como documento del sitio.

### Cambiado
- ADR 0008, decisión 14: el diagrama de una pregunta se pide por `POST /api/diagram/request`.

## 0.24.0 · 2026-11-29

### Añadido
- La página del camino (#52, paso 2): React 19 y `useChat` de AI SDK, compilados con Vite en `grill/assets/` con versiones fijadas. Cabecera con cifras, árbol de decisiones, preguntas con recomendación, casilla y aclaración, caja de dirección y «Enviar ronda», que añade todas las respuestas a la vez. Los diagramas los dibuja Pele. Va sin red: fuentes de Delphos dentro de la página y política de contenido cerrada.
- «Pedir diagrama» en cada pregunta: despierta a la sesión sin enviar la ronda, y `camino.mjs diagram <slug> <Qn>` lo dibuja en esa misma pregunta sin perder lo escrito. Se adelanta del paso 6.
- `npm run build` compila la página cuando cambian sus fuentes y reúne las licencias de lo que lleva dentro; `npm test` comprueba que está al día y que su hoja solo usa tokens.

## 0.23.0 · 2026-11-29

### Añadido
- `scripts/camino.mjs` en la carpeta de la skill `grill` (#52, paso 1): el servidor local del camino, en un solo fichero de Node sin dependencias. `start`, `round`, `status`, `wait` y `close`. Escucha en `127.0.0.1`, en un puerto libre y con token, y escribe a mano el UI message stream v1 de AI SDK (ADR 0008). `wait` sale al llegar las respuestas y despierta a la sesión. El estado vive en `.grill/<slug>.json`, que git no sube, y el servidor se apaga al cerrar el grill o tras dos horas sin actividad. No llama a ningún modelo ni lee credenciales. La página y `SKILL.md` llegan en los pasos 2 y 4.
- `npm test` prueba el protocolo (`scripts/test-camino.mjs`).

## 0.21.0 · 2026-11-28

### Añadido
- Skill `single` en el plugin `documentation` (#42): un documento Delphos en un solo fichero HTML, sin sitio ni carpeta al lado, para un Artifact de claude.ai, un artefacto de una issue, un enlace o un adjunto de correo. `scripts/single-html new` crea la página desde su plantilla con el bloque de estilo dentro; `single-html build` lo renueva. `--target artifact` quita el documento propio (`<!doctype>`, `<html>`, `<head>`, `<body>`) y toma las fuentes de Google Fonts; `--target file` las mete como data URI y la página se ve sin red. `reference/destinations.md` recoge las reglas de cada destino.
- `system/standalone.css`, generado por `npm run build`: los tokens de Delphos con el claro en `:root`, el oscuro bajo `prefers-color-scheme` salvo `data-theme="light"` y otra vez con `data-theme="dark"`, sin `@font-face` ni paletas de marca, seguido de `base.css`, `document.css` y `css/single.css`. `npm test` comprueba que sigue al día.
- `css/single.css`: el margen lateral de `.doc` respeta `env(safe-area-inset-*)`.
- `delphos-check` reconoce un solo fichero por su bloque `<!-- single:style -->`, y `--single` lo fuerza. Admite ese bloque solo si su `sha256` coincide, y falla con `var()` en un atributo de color, con `<script src>`, con rutas relativas y con hojas o hosts fuera del bloque. No exige `data-theme="auto"` ni `<html>`, así que un Artifact se revisa entero.
- `examples/single/lector-sensores.html`: la ficha técnica del ejemplo como un solo fichero.
- `npm test` prueba `single-html` y `delphos-check --single` (`scripts/test-single.mjs`): la página generada pasa, y fallan una copia con `fill="var(--ink)"`, otra con una hoja de un CDN, otra con `<script src>`, otra con una imagen relativa y otra con el bloque tocado.

### Cambiado
- `document` remite a `single` cuando la página es un solo fichero que no vive en el sitio.

## 0.20.1 · 2026-11-28

### Corregido
- `delphos-check` y `standalone-html` avisan cuando el tag de la versión del plugin no está en jsDelivr (#40). Antes usaban la copia local sin mirar si el tag estaba publicado, así que pasaban en silencio mientras la página salía sin estilos fuera de la máquina. Es un aviso, no un fallo: sin red no dicen nada y la salida no cambia.
- `npm test` prueba el aviso con un `fetch` doble (`scripts/test-release-tag.mjs`).

### Añadido
- `.github/workflows/release-tag.yml`: al fusionar en `main`, crea y sube el tag anotado `vX.Y.Z` de `package.json` si aún no existe.

## 0.20.0 · 2026-11-25

### Añadido
- Los seis colores de serie (`color.tokens`: `series-1` … `series-6`), la rampa para gráficos con varias series (#29). Se leen como seis tonos distintos, no como seis claridades de la tinta: verde, índigo, ladrillo, violeta, ámbar y celeste. Van ordenados por luminancia y las series vecinas se distinguen en deuteranopía y protanopía. En claro cada tono alcanza al menos 4,69:1 sobre `ground`; en oscuro, 4,96:1. En `merkle`, al menos 5,59:1 sobre el blanco en claro y 4,82:1 sobre su azul en oscuro. En impresión son seis grises de valor creciente, de 19,80:1 a 4,54:1 sobre el blanco.
- Un par de contraste por serie (`series-N` / `ground`, mínimo 3:1), medido también en cada paleta de marca.
- `.chart-series-1` … `.chart-series-6` en `css/view.css`: fijan `color` con el token de su serie para que lo hereden las marcas de `.view-chart` (línea, área, banda, punto, pico y barra) y la muestra de `.view-legend`, sin añadir coberturas ni reglas en la página.

### Corregido
- `site-md` ya no depende de cómo markdown-it ata las reglas de render (#37): las que usan su propio `Renderer` conservan su receptor en Python 3.12, donde `markdown-it-py` 4.x las reenlazaba al `RendererHTML`. El sitio generado no cambia.

## 0.19.0 · 2026-11-23

### Añadido
- `scripts/publish-draft` en la skill `change`: publica un borrador de `.scratch/<tema>/borrador.md` como issue con una orden. Sin `--apply` enseña el plan y no escribe nada en GitHub. Con `--apply` crea el issue con el cuerpo sin frontmatter y sus etiquetas, lo enlaza como sub-issue de `parent`, sube la vista como artefacto y borra el borrador.
- No publica si al frontmatter le falta `title` o `repo`, si queda un `<…>` de la plantilla de su tipo o si la página no pasa `delphos-check`. Si un paso falla, se para, dice qué quedó hecho y no borra nada.
- `parent` admite un número o `dueño/nombre#N`, para un padre en otro repo.
- `npm test` pasa las pruebas del script con un `gh` doble (`scripts/test-publish-draft.mjs`).

### Cambiado
- `change/SKILL.md`: el paso «Publicar» manda usar el script.

## 0.18.0 · 2026-11-19

### Añadido
- `system/design/`: el sistema en formato design.md, un fichero por paleta y tema (`delphos-light.md`, `delphos-dark.md`, `merkle-light.md`, `merkle-dark.md`). Lo genera `npm run build` desde `tokens.json` con `scripts/design-md.mjs`. Es el formato que leen HyperFrames (heygen-com/hyperframes) y otras herramientas que hacen vídeo o imagen a partir de HTML.
- El frontmatter lleva todos los colores resueltos para ese tema y esa paleta; la tipografía con los tamaños de la familia `slide` (px de 1920×1080) y el peso, el interlineado y el tracking de su estilo en `type.groups`; los espaciados de la diapositiva, el radio y el movimiento. En `components`: el papel de puntos (nunca la cuadrícula de líneas), las dos líneas del marco, el número de página y lo pendiente a trazos.
- El paquete exporta `./design/*`.
- `npm test` comprueba que los DESIGN.md coinciden con `tokens.json` y que no sobra ninguno.

## 0.17.0 · 2026-11-19

### Añadido
- Familia de tokens `slide` en `tokens.json`: los parámetros de las diapositivas. Una diapositiva es un escenario fijo de 1920×1080 que se escala entero; no se recoloca en el móvil. Por eso sus medidas van en px del escenario y no dependen de `--unit` ni del ancho de la ventana.
- Escenario: `--slide-width`, `--slide-height`, `--slide-ratio` y `--slide-unit` (40 px, un papel de puntos de 48 × 27). `--slide-dot` (1,5 px) es el radio del punto: el papel es el de puntos de `base.css`, con el punto un poco más grueso para que se siga viendo al escalar.
- Márgenes y separaciones: `--slide-edge`, `--slide-edge-inner`, `--slide-pad-top`, `--slide-pad-bottom` y de `--slide-gap-lg` a `--slide-gap-xs`. Marco: `--slide-rule-top`, `--slide-rule-bottom` y `--slide-chrome-bottom`.
- Escala de tipos, de `--slide-t-numeral` (232 px) a `--slide-t-chrome` (18 px). Hay dos cuerpos: `--slide-t-body` (28 px) para exponer y `--slide-t-body-dense` (24 px) para leer. Parte de Cobalt Grid evaluada a 1920×1080, con el texto subido para que se lea proyectado.
- Decoración: `--slide-glitch-compact`, `--slide-glitch-cover` y `--slide-qr`. Fundido: `--slide-dur` (280 ms).
- Los colores, las fuentes, las líneas y el tracking son los del sistema. Una diapositiva hereda `data-theme` y `data-palette`. Todavía no hay hoja ni clases: solo los parámetros.

## 0.16.0 · 2026-11-19

### Añadido
- `skills/site/scripts/site-md`: el sitio de un proyecto escrito en Markdown y SVG. `check` valida el mapa, el frontmatter, las figuras y los avisos. `build` genera todo el HTML (portada, barra lateral, ficha, índice) con las hojas del sistema y le pasa `delphos-check`. `migrate` pasa un artefacto HTML a `.md` y SVG y comprueba que el texto queda idéntico. Viene del sitio de `AS-prog/platform` (`site/src/site_build`), que lo usa con 33 páginas. Es el modo por defecto para la documentación de un repo (ADR 0011 de platform).
- Extensiones de Markdown de `site-md`: `## Título {#ancla}`, bloque `figure` (SVG en línea con su pie), avisos `> [!NOTE|IMPORTANT|WARNING|pending]`, estado en la primera celda (`✓ ` `✗ ` `~ `), columnas numéricas, bloques con `title="…"`, `::::: compare` y clases del sistema con `[texto]{.clase}`.
- `site-md` usa la copia del sistema de la skill y `delphos-check` de la skill hermana `check`. Un sitio puede fijar otra en `vendor/`. Si `system` de `site.toml` no coincide con la versión de la copia, avisa.
- Plantilla `skills/site/templates/site-md/`: `site.toml`, `home.md` y una primera página.
- Los tipos de página de `site.toml` de `site-md` son los de `site.py`: cómo funciona, implementación, diseño, historia, método, guía, generada.
- `npm test` pasa las pruebas de `site-md` (`tests/site-md/`, con `uv`).

## 0.15.0 · 2026-11-19

### Añadido
- Paletas de marca (`color.palettes` en `tokens.json`): un tema de colores que se pone encima del claro y el oscuro sin sustituirlos. Cada paleta sobrescribe solo los colores que nombra, en `light` y `dark`; la impresión sigue siendo la de la base. Se activa con `data-palette="<id>"` en `<html>`, junto a `data-theme`. Sin `data-palette` manda la base y, sin `data-theme`, el claro.
- Paleta `merkle`, con los colores de la guía de marca de Merkle (Frontify, «Colors»). Claro: fondo blanco, texto negro, acento Cobalt `#0328D1`, secundario Dark Gray `#60607D`, lo nuevo en Merkle Red `#DD3039` (4,61:1). Oscuro: fondo Merkle Blue `#040E4B`, texto blanco, secundario Mid Gray `#AEAEBC`, acento Sky Blue `#0391F2` (5,42:1), notas en Gulf Blue.
- Par de contraste `accent / ground` (4,5:1), porque una paleta puede dar al acento un color distinto de la tinta.
- `npm test` mide todos los pares también en cada paleta, en claro y en oscuro, y comprueba que una paleta solo nombra colores que existen.
- `site.toml` acepta `palette` en `[project]`: `site.py build` (y `new`) lo pone como `data-palette` en `<html>` de la portada y de cada página del mapa, o lo quita si no hay.
- `DocumentLayout` y `SiteLayout` aceptan la prop `palette`; `DocumentLayout` también la lee del frontmatter.

## 0.14.0 · 2026-11-19

### Añadido
- El sistema se puede importar desde jsDelivr fijado a un tag, en lugar de copiarlo en el repo (#13). En `site.toml`, `system = "https://cdn.jsdelivr.net/gh/AS-prog/asprog-design-system@v0.14.0/system"`: `vendor` no copia nada, la barra lateral y `library.css` salen de esa URL, `new` escribe las plantillas con ella y `build` lleva a ese tag las hojas del sistema de cada página del mapa. Sin red no hay estilos; la copia sigue siendo el modo por defecto. El README del plugin y la skill `site` explican cuándo usar cada uno.
- `delphos-check` acepta el sistema en jsDelivr y comprueba las clases contra el `classes.json` del tag de la página; si no puede descargarlo, avisa y usa las del plugin.
- `standalone-html` y `figure-png` sirven páginas que piden el sistema a jsDelivr: las hojas de la misma versión que el plugin salen de su copia, sin red, y las demás se descargan.

### Cambiado
- `scripts/test.mjs` construye el ejemplo con el sistema como URL y comprueba que no queda copia ni ruta local.

## 0.13.1 · 2026-11-16

### Corregido
- El plugin `documentation` se instala también con APM (0.35). El `description` del frontmatter de `change`, `document`, `method`, `site` y `check` va entre comillas: con dos puntos sin comillas APM no lo lee («mapping values are not allowed here»).
- Las skills ya no dependen de `${CLAUDE_PLUGIN_ROOT}`, que solo existe en Claude Code. Cada una lleva lo que usa: `check/scripts/delphos-check`; `site/scripts/site.py`, `site/templates/` y `site/system/`; `change/scripts/` (`figure-png`, `standalone-html`) y `change/templates/` (PR e issues). Las demás lo piden por la carpeta hermana. El hook pasa a `${CLAUDE_PLUGIN_ROOT}/skills/check/scripts/delphos-check`. Con APM, que copia el script del hook a `.claude/hooks/` sin `classes.json`, `delphos-check` busca la lista de clases también en las skills instaladas (`.claude/skills/check/`, `.agents/skills/check/`, en el proyecto o en `~`), para que la regla 8 no se quede muda.

## 0.13.0 · 2026-11-13

### Añadido
- Plantilla de PR (`plugins/documentation/templates/pull_request_template.md`), que un proyecto copia a `.github/pull_request_template.md`, con el formato de nano-harness: qué cambia, cómo se comprobó, avisos, cómo revisarlo y `Closes #N`. «Cómo cambia el desarrollo» (la figura y la tabla de páginas con su estado al fusionar) es opcional, para las PR que tocan páginas.
- Plantillas de issue `templates/issues/build.md` (problema, alcance, fuera, artefactos) y `templates/issues/design.md` (temas con propuesta y preguntas abiertas, orden, referencias), que se copian a `.github/ISSUE_TEMPLATE/`.
- Token de color `proposal` (rojo de propuesta: `#b3261e` en claro, 5,49:1; `#ff8a80` en oscuro, 8,10:1) y token `compare-width` (87.5rem).
- Clases `d-new` (`css/base.css`) para lo nuevo en un diagrama, y `doc-new`, `doc-compare`, `doc-compare-col` y `doc-compare-label` (`css/document.css`) para comparar hoy y propuesta lado a lado y marcar lo nuevo en el texto y en las tablas. Salen del «Flujo de la v3» de nano-harness, que las tenía en un estilo propio.
- Guía `skills/method/reference/change-figures.md`: el estándar para dibujar un cambio. Qué forma según el tamaño (hoy y propuesta lado a lado, lo nuevo marcado, tabla o architecture delta), las marcas en el rojo de propuesta con borde discontinuo o issue, cuánto texto cabe en una caja (ancho ≥ caracteres × 8 + 16) y cómo llega la figura a la PR.
- Script `scripts/figure-png`: guarda las figuras de una página como PNG a doble resolución, todas o una con `--figure N`. Necesita Playwright.
- Script `scripts/standalone-html`: una página del sitio en un solo HTML, con las hojas, las fuentes y las imágenes dentro y sin barra lateral, para subirla como artefacto de una issue (`gh issue artifact create`, gh 2.103.0+).
- Ejemplo en `examples/sample-project/registro/sensores/2026-11-10-implementacion-lectura-lotes/`: una página de implementación con antes y después según `change-figures.md` (SE VA, NUEVO, CAMBIA), su PNG y la PR rellena (`pr-ejemplo.md`).
- Skill `change`: lleva un cambio de la issue a la PR en cinco pasos (issue con su plantilla, comparación hoy | propuesta, PNG y artefacto, PR con su plantilla, estado al fusionar), con su criterio de hecho en cada uno. `method` remite a ella en lugar de repetir la guía.
- Guía `skills/method/reference/pull-requests.md`: qué lleva la PR y la issue, cómo se enseña un cambio grande (antes y después) y uno acotado (lo nuevo marcado), y en qué estado queda cada página al fusionar.

### Cambiado
- `scripts/delphos-check` tiene permiso de ejecución.
- `document-types.md` apunta a la plantilla de PR en lugar de a una plantilla «de abajo» que no existía. La skill `method` la enlaza en el paso 5 y en la lista final.

## 0.12.0 · 2026-11-10

### Añadido
- `::cubos[torre]` en `markdown-cubes.mjs`: tres cubos apilados uno sobre otro (`figure/tower.js`), con la rampa de color de la pila. En reposo, la torre hecha; al tocarla, se deshace en una fila y se vuelve a apilar. Fase 2 de #7, para la Nota sobre APM.
- `figure/timeline.js`: el reloj que comparten la pila (`flat.js`) y la torre.

### Cambiado
- Las figuras de `markdown-cubes.mjs` salen sin los id del SVG, así que caben varias en una Nota; `figure/flat.js` encuentra el grupo de los cubos por `#cube-field` o por `[data-cube-field]`.

## 0.11.0 · 2026-11-10

### Añadido
- `astro/markdown-cubes.mjs`: plugin de Markdown (Sätteri) que convierte un párrafo `::cubos` en la figura de los cubos dentro de una Nota, sin pasar a MDX; lo que sigue al marcador es el pie. Sale como fotograma fijo, la pila hecha, que es lo que se ve sin JavaScript, con `prefers-reduced-motion` y al imprimir; tocarla la deshace y la rehace. Sigue el tema claro y oscuro. Es la primera fase de #7.
- `Prose` monta las figuras de cubos que trae su cuerpo (con `figure/flat-mount.js`, que solo se pide si las hay).
- `CubeFigure` acepta `autoplay`: con `engine={false}` y `autoplay={false}`, la figura empieza quieta y solo se mueve al tocarla.
- Clases `cube-note` (la figura dentro de una Nota) en `css/site.css`.

### Cambiado
- Las páginas interiores de la web (una Nota, el índice de Notas, el currículum) centran su contenido como la portada, en vez de quedarse pegadas a la izquierda (#6). `main` dentro de `.page` es una columna de `--measure-wide` centrada; el currículum toma `--doc-width` para la columna de fechas y la portada sigue centrando su propio bloque. La navegación y el pie siguen a todo el ancho.
- Los estilos de `CubeFigure` pasan de su `<style>` a `css/site.css`, para que valgan también en la figura que no pinta el componente. Los valores no cambian.
- El montaje de la figura plana y su gesto de tocar salen de `CubeFigure.astro` a `figure/flat-mount.js`, que comparten el componente y las Notas.
- `CubeFigure` con `engine={false}`: tocar la figura (o Intro y Espacio) mientras los cubos se mueven pausa la animación y otro toque la reanuda; con la figura quieta, el toque le da la vuelta como antes. La entrada dura unos 12 s, así que se puede parar sin botones (WCAG 2.2.2). El nombre accesible de la figura dice qué hará el siguiente toque.

## 0.10.0 · 2026-11-10

### Añadido
- La capa web vuelve desde `delphos-design-system` v0.5.0 (`62af94c`), que se archiva: `system/astro/` (componentes Astro: `SiteLayout`, `HomeIntro`, `CubeFigure`, `Resume` y el resto; `grid.js` y `figure/`), `system/assets/` (la figura de los cubos y los iconos del tema) y `system/css/site.css`. Es la capa de andresrsotelo.dev; sus clases siguen sin prefijo, como en Delphos.
- El repo es un paquete npm: `npm install github:AS-prog/asprog-design-system#vX.Y.Z` y `import { SiteLayout } from 'asprog-design-system/astro'`. `exports` publica `./astro`, `./tokens.css`, `./tokens.json`, `./css/*`, `./fonts/*`, `./assets/*` y `./js/*`; `astro` y `three` son dependencias opcionales (`three` solo para el motor de `CubeFigure`).
- CI en GitHub Actions: `npm run build` sin cambios pendientes y `npm test` en cada PR y en `main`.

## 0.9.0 · 2026-11-09

### Añadido
- Tokens de color `pending-a` (ámbar) y `pending-b` (violeta) para las soluciones pendientes, con valores en claro, oscuro e impresión y sus pares de contraste sobre `ground` (5,52:1 y 6,08:1 en claro; 10,31:1 y 8,74:1 en oscuro).
- Clases `d-solution`, `d-pending-a` y `d-pending-b` en `css/base.css`: fijan `color` para las ramas de un mapa de git, así que sirven con todo lo que usa `currentColor` y en un `<span>`.
- Niveles plegables en la barra lateral: `js/library-fold.js` (viaja con el sistema y lo copia `site.py vendor`) y las clases `lib-foldable` y `lib-fold` en `css/library.css`. `site.py build` carga el script en la barra. Sin JavaScript todo queda desplegado.
- Las secciones de la página abierta (`ul[aria-label="Secciones de esta página"]`) cuelgan un nivel por debajo de su enlace.
- En móvil (por debajo de 56rem), la flecha de plegar crece a 28 px para el dedo, y la barra abierta deja aire antes de la página.

### Cambiado
- Grupo «Solución» en la barra lateral: la propuesta es una entrada normal y su solución cuelga de ella dentro de `ul.lib-solutions`, como `li.lib-solution` con una etiqueta `<span>Solución</span>` y sus páginas. El marcado anterior, con `li.lib-solution` como la propia entrada de la propuesta, deja de usarse.

## 0.8.0 · 2026-11-09

### Añadido
- Tokens de color `solution` y `solution-bg` (verde y su sombra, con valores para claro, oscuro e impresión) y tres pares de contraste que `npm test` comprueba.
- Clase `lib-solution` en `css/library.css`: marca en la barra lateral el grupo de páginas de una solución implementada, con una sombra verde y una línea verde a la izquierda. Es el único color que no es la tinta.

## 0.7.1 · 2026-11-05

### Cambiado
- Skill `document`: toda página vive en un sitio con barra lateral. Si el proyecto no tiene `docs/site/site.toml`, se monta con la skill `site` antes de la primera página, y una página no está terminada hasta que tiene la barra y sale en la portada. Una entrega de varias páginas fuera del repo lleva también su portada y su barra.

## 0.7.0 · 2026-11-05

Primera versión de `asprog-design-system`: une en un repo el sistema Delphos (de `delphos-design-system` 0.6.0), el marketplace (`delphos-inc`) y el método de documentación de los proyectos, reescrito sin nada de un cliente concreto.

### Añadido
- `system/css/library.css`: la capa de sitio (barra lateral y portada) con prefijo `lib-`. Tokens nuevos `nav-width` y `nav-break`.
- Plugin `documentation` con cuatro skills: `method` (dónde va cada documento, los tipos, la voz, las páginas de implementación y técnicas, el alineamiento entre diseño y código), `document` (la regla visual), `check` y `site`.
- `scripts/site.py`: `vendor` copia el sistema al proyecto, `new` crea una página desde su plantilla con las rutas calculadas, `build` escribe la portada y la barra lateral desde `docs/site/site.toml` (y `--check` para CI).
- Plantillas de página: implementación, técnica, diseño y documento.
- `examples/sample-project/`: un proyecto ficticio con su sitio.
- `npm test` comprueba tokens, hojas, copias del plugin, el ejemplo y los diagramas con `delphos-check`, y que el sitio del ejemplo está al día.

### Cambiado
- `delphos-check` ya no admite ningún host externo por defecto: las hojas van copiadas en el repo. Admite `css/library.css` como última hoja, vigila el prefijo `lib-` y no cuenta los `h2` de la barra lateral.
- El plugin `diagrams` pasa a este marketplace (`diagrams@asprog`) y remite a `documentation` para la comprobación.

### Quitado
- La capa de la web (`css/site.css`, componentes Astro, figura de cubos, catálogo): sigue en `delphos-design-system` para `sitio-personal`.
- El design system propio del plugin `documentacion` (tokens, `componentes.css`, `estilo.py`): las vistas generadas usan `css/view.css`.
