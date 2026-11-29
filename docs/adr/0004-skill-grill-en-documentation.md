---
status: accepted
implemented_in: pendiente
---

# El grill guiado es una skill propia, `grill`, en el plugin `documentation`

La skill vive en `plugins/documentation/skills/grill/` y lleva dentro lo que usa: la plantilla del camino (`templates/camino.html`, con la piel de libreta), el esquema del estado, `pele.global.js`, el formato de exportación (`reference/round.md`) y las instrucciones del ciclo. Es una variante de `grilling` con sus mismas reglas de frontera, no un sustituto: `grilling` sigue sirviendo en el chat.

```mermaid
flowchart LR
  pr1[PR 1 · skill grill] --> pr2[PR 2 · capa Delphos] --> pr3[PR 3 · libro en site, issue #50]
```

Se construye en tres PR, cada una sube la versión menor:

1. La skill `grill`: plantilla, esquema, ciclo, aviso para despertar y exportación.
2. La capa Delphos: clases `doc-round`, `doc-q` y `doc-path` en `document.css`; el puente `--pele-*` y los estados en `view.css`; `delphos-check` que reconoce el bloque de ronda; y el ejemplo ficticio de la capa semántica de riego.
3. El libro en `site` (ver [0006](0006-libreta-y-libro.md)), con su propia issue.

## Opciones descartadas

- **Una referencia dentro de `method`**: el grill tiene plantilla, script y ciclo propios; dentro de `method` no tendría dónde llevarlos.
