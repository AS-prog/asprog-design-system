---
name: change
description: "Lleva un cambio de la issue a la PR enseñando cómo cambia el desarrollo: la issue con su plantilla (construir o diseñar), la comparación hoy | propuesta con lo nuevo en rojo, el PNG y el artefacto de la issue, y la PR con su plantilla, y los borradores que se publican como issue. Úsala al abrir una issue o una PR, al proponer un diseño o cuando pidan «enseña el cambio», «antes y después» «la propuesta en rojo» o «publícalo»."
---

# change

Un cambio se cuenta igual de principio a fin: una **issue** que dice qué falta, una **comparación** que enseña hoy y la propuesta con la misma disposición, y una **PR** que dice qué entró y cómo se comprobó. Quien revisa entiende el cambio sin abrir el código.

Las rutas `templates/…` y `scripts/…` son relativas a la carpeta de esta skill, la que tiene este `SKILL.md` (como plugin y con APM). Si el repo ya tiene plantillas en `.github/`, mandan las del repo.

## Pasos

1. **La issue.** Si el cambio aún se discute, plantilla `templates/issues/design.md`: un apartado por tema con lo que pasa hoy, la propuesta y las preguntas abiertas. Si el alcance está cerrado, `templates/issues/build.md`: problema con su evidencia, alcance en casillas, fuera (con la issue que se lo lleva) y artefactos. Hecho cuando cada casilla del alcance se puede comprobar al cerrar y cada pregunta abierta nombra la decisión que falta.
2. **La comparación**, si el cambio mueve piezas. Cada figura sale dos veces en un `.doc-compare`: hoy a la izquierda, sin marcas; la propuesta a la derecha, con todo lo nuevo en rojo (`d-new`, `doc-new`) y borde discontinuo o el número de issue al lado. Las marcas, las medidas de las cajas y el esqueleto HTML están en [../method/reference/change-figures.md](../method/reference/change-figures.md); la página, con la skill `document`. Hecho cuando las piezas que sobreviven ocupan el mismo sitio en las dos columnas y no hay rojo en la de hoy.
3. **La página llega a GitHub.** `scripts/figure-png <página> <carpeta>/figuras/<nombre>.png` para la PR; `scripts/standalone-html` y `gh issue artifact create <N>` para la issue (gh 2.103.0 o posterior). Hecho cuando el PNG está en el mismo commit que la página y la issue tiene el artefacto al día.
4. **La PR.** Plantilla `templates/pull_request_template.md`: qué cambia (la conclusión y una viñeta por commit con su hash), cómo se comprobó (comandos y cifras reales, antes y después), avisos, cómo revisarlo y `Closes #N`. La sección de la comparación va solo si la PR toca páginas, con el PNG enlazado con `?raw=true`. La guía completa está en [../method/reference/pull-requests.md](../method/reference/pull-requests.md). Hecho cuando cada cifra salió de una ejecución de esta rama y cada sección que no aplica está quitada.
5. **Al fusionar**, las páginas que la PR toca pasan a su estado final (implementación `vigente`, diseño `aplicado`) y la propuesta de la comparación deja de serlo: la columna de la derecha pasa a ser la de hoy en la siguiente.

## Un borrador que acaba en issue

Un plan, una petición o un bug cuya fuente final es un issue nace como borrador y no queda en el repo. Las plantillas están en `templates/drafts/` (`plan.md`, `enhancement.md`, `bug.md`).

1. **Borrador.** Copia la plantilla de su tipo a `.scratch/<tema>/borrador.md` del repo destino. `.scratch/` va en su `.gitignore`. Rellena el frontmatter (`type`, `title`, `repo`, `labels`, `parent`, `status: borrador`, `date`) y el cuerpo con las secciones del issue. Hecho cuando no queda ningún `<…>` de la plantilla.
2. **Vista.** Regenera el HTML desde el `.md` cada vez que cambie, con la skill `document`, para verlo como página. El borrador se reescribe cuanto haga falta.
3. **Publicar**, solo cuando la persona lo ordena («publícalo»). El modelo puede proponerlo, pero no hacerlo por su cuenta. Se hace con `scripts/publish-draft .scratch/<tema>/borrador.md`: sin `--apply` enseña el plan (repo, título, etiquetas, padre, artefacto y los archivos que borraría) y no escribe nada en GitHub; con `--apply` crea el issue con el cuerpo sin frontmatter y sus etiquetas, lo enlaza como sub-issue de `parent` (un número, o `dueño/nombre#N` si el padre está en otro repo), sube la vista como artefacto y borra el borrador. La vista es `borrador.html`, al lado del `.md`, u otra con `--html`; antes de publicar pasa `delphos-check`. No publica si falta `title` o `repo`, si queda un `<…>` de la plantilla o si la página no pasa. Si un paso falla, se para, dice qué quedó hecho y no borra nada. Necesita `gh` con sesión (2.103.0 o posterior para el artefacto). Hecho cuando el issue tiene su texto, sus etiquetas, su padre y el artefacto.
4. **Borrar el borrador.** Lo hace `publish-draft` al terminar: se borran el `.md` y el HTML de `.scratch/<tema>/`, y en el repo no queda nada. Desde aquí la fuente es el issue. Un cambio se hace en el issue y se vuelve a subir el artefacto.

Los tickets no pasan por borrador: `to-tickets` los publica como sub-issues del plan cuando la persona aprueba el troceo. Cada ticket lleva su artefacto:

1. **La página del ticket.** Un HTML de un solo fichero (skill `single`) que explica al detalle cada paso. Lleva su figura, qué construye y dónde encaja en el grafo de dependencias del plan, y el texto que la apoya. Pasa `delphos-check`.
2. **Subirla.** Al crear el sub-issue: `scripts/standalone-html <página> ticket-<N>-<tema>.html` y `gh issue artifact create <N> ticket-<N>-<tema>.html --repo <dueño/repo>`. Si el ticket cambia, se reemplaza el mismo artefacto: `gh issue artifact edit <N> <número> --body-file ticket-<N>-<tema>.html --repo <dueño/repo>`; `gh issue artifact list <N>` enseña los que tiene. Necesita `gh` 2.103.0 o posterior.

Hecho cuando cada sub-issue tiene su artefacto al día. Un ticket sin artefacto no está listo para el taller.

## Nombres de los artefactos de una issue

Un artefacto se llama `<tipo>-<N>-<tema>.html`: minúsculas, guiones y sin acentos. `<N>` es el número del issue que lo lleva, nunca el de otro. `<tema>` son de dos a cuatro palabras del título del issue; es obligatorio en todos los tipos. Los tipos son `plan`, `mapa` (el mapa de lotes, en el issue del plan), `ticket`, `lote` (el lote antes de lanzarse), `cierre` y `retro`, y los de los borradores (`bug`, `enhancement`). Hay un artefacto por tipo y por issue: si cambia, se reemplaza con `gh issue artifact edit … --name` o `--body-file`, no se sube otro. `publish-draft` ya lo nombra así: el tipo sale del frontmatter y el tema, de la carpeta de `.scratch/` sin su número delante; si la carpeta no da tema, no publica. Los ficheros que lee una herramienta (`batch-bundle.json`) conservan su nombre.

## El diseño de un lote

`lote-<N>-<tema>.html` parte de `templates/artifacts/lote.md`. Abre con «Objetivo», el mismo texto que la sección «Objetivo» del issue de lote: qué se podrá hacer al terminar que hoy no se puede, con su «Se logra cuando» comprobable y su sitio entre el plan y el lote siguiente. Es el documento intermedio entre el plan y los tickets. Sigue «Diseño: qué crea este lote»: la figura por bandas, una por ticket, con `data-piece` en cada pieza (`diagram`, references/pattern-batch-design.md), la tabla de piezas, el árbol del repo al terminar con el ticket de cada ruta y cómo se sabrá que está bien. El cierre no redibuja: copia esa figura y ese árbol y solo les pone estados.

## El cierre de un lote

Al cerrar un lote, su estado final va en `cierre-<N>-<tema>.html`, en el mismo issue de lote, enlazado desde un comentario. Parte de `templates/artifacts/cierre.md`, se escribe con `single`, pasa `check` y se sube con `standalone-html`. Lleva nueve secciones en orden: ficha (con el objetivo del lote y si se logró), diseño (lo previsto y lo construido), resultado por ticket, evolución y desviaciones (causa, origen y qué lo cubre), decisiones, cierre comprobado (documentar, comprobar y limpiar, con la orden y su resultado), lo abierto y qué lo desbloquea, lecciones para `retro-batch` y restos. Si un lote se relanza con otro issue, cada issue lleva su cierre y el del sucesor enlaza al del predecesor. Una página fuera de GitHub (un Artifact) es solo borrador: la fuente es el artefacto del issue.

## Lista

- [ ] La issue sigue su plantilla y su alcance se comprueba en casillas.
- [ ] Cada figura de un cambio que mueve piezas es una comparación hoy | propuesta, con el rojo solo a la derecha.
- [ ] La página pasa `delphos-check` y su PNG de `figuras/` está al día.
- [ ] La PR sigue su plantilla, con cifras reales y `Closes #N` al final.
- [ ] Cada ticket (sub-issue) tiene su artefacto: un solo fichero con su figura, subido con `gh issue artifact create`.
- [ ] Un issue de lote y su `lote-<N>-<tema>.html` abren con el mismo «Objetivo», y su cierre dice si se logró.
- [ ] Un `lote-<N>-<tema>.html` lleva su diseño por bandas con `data-piece`, y su `cierre-<N>-<tema>.html` reutiliza esa figura con estados.
- [ ] Cada artefacto de una issue se llama `<tipo>-<N>-<tema>.html` y hay uno por tipo.
- [ ] Un borrador se publica con `scripts/publish-draft`, solo por orden de la persona: tiene su issue con texto, etiquetas, padre y artefacto, y ya no está en `.scratch/`.
