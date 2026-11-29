---
status: accepted
implemented_in: pendiente
---

# Libreta y libro son dos estados del mismo contenido

Mientras se decide, el desarrollador debe sentir que escribe en una libreta; cuando lo decidido se implementa, el mismo contenido debe leerse como un libro técnico. Nada se reescribe a mano entre un estado y otro.

```mermaid
flowchart LR
  subgraph Libreta
    cam[Libreta: el camino] --> md[docs/grill/*.md] --> adr[ADR y glosario en .md]
  end
  subgraph Libro
    pr[Se fusiona la PR que lo implementa] --> html[site genera el HTML] --> cap[Capítulo del libro]
  end
  adr --> pr
```

- **La libreta** es el camino: papel de puntos, cada ronda como una página con su folio, las preguntas sin cajas, las aclaraciones en cursiva sobre la pauta y la recomendación al margen en pantallas anchas (debajo en móvil). Solo tokens de Delphos: nada de fuentes manuscritas ni texturas.
- **El libro** es una sección del sitio que genera `site` en cada repo. Cada grill es un capítulo: la pregunta de partida, la idea final como figura numerada, una sección por decisión con su «Implementado en» y «Cómo llegamos», plegado, con las rondas. El glosario va al final, como índice.

El libro se genera del `.md` del grill y de los ADR cuando la PR que los implementa se fusiona.
