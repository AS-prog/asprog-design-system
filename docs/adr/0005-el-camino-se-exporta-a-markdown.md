---
status: accepted
implemented_in: pendiente
---

# Al cerrar, el camino se exporta a Markdown en el repo

Un artefacto vive en claude.ai y el acuerdo de trabajo pide que nada quede solo en la sesión. Al cerrar un grill, la skill escribe el camino entero en `docs/grill/AAAA-MM-DD-<slug>.md` del repo, o en el vault si la sesión no tiene repo, y lo enlaza desde la issue y desde los ADR que salen de él.

```mermaid
flowchart LR
  cam[El camino, artefacto] --> cierre[Se cierra el grill]
  cierre --> md[docs/grill/AAAA-MM-DD-slug.md]
  cierre -.-> vault[El vault, si no hay repo]
  md --> enl[La issue y los ADR enlazan el .md]
```

El formato funciona igual en GitHub y en Obsidian: cada pregunta es un `### Qn`, la recomendación va tras «➡️», las casillas son tareas de Markdown, el diagrama un bloque `mermaid`, y la aclaración y la dirección son callouts (`> [!note]`, `> [!tip]`).
