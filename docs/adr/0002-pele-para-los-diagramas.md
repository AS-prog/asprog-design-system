---
status: accepted
implemented_in: pendiente
---

# Pele dibuja los diagramas; tldraw queda fuera

La sesión escribe cada diagrama en Mermaid y Pele (`pele@1.13.0`, MIT) lo convierte en SVG sin dependencias. El tema sale de los tokens de Delphos a través de las variables `--pele-*`, y los estados son clases de Mermaid (`:::done`, `:::open`, `:::next`, `:::new`), sin colores dentro del diagrama. El mismo Mermaid se guarda en el `.md`, así que el diagrama vive igual en el camino, en GitHub, en Obsidian y en el libro.

```mermaid
flowchart LR
  ses[La sesión escribe Mermaid] --> st[El estado y el .md guardan el Mermaid]
  st --> pg[La página del camino]
  pg --> js[pele.global.js junto a la página]
  js -- carga --> svg[SVG con los tokens de Delphos]
  js -. no carga .-> txt[El Mermaid como texto]
```

`pele.global.js` (734 KB) viaja dentro de la skill y se publica como fichero junto al camino, no desde jsDelivr: la nube no llega a jsDelivr y dentro de la app no está probado. Si Pele no carga, la página enseña el Mermaid como texto.

## Opciones descartadas

- **tldraw**: la sesión tendría que escribir formas y flechas por código, trae paleta propia, guarda un JSON de lienzo en vez de texto y pide licencia para producción. Queda para una posible app local en la que se muevan cajas a mano.
