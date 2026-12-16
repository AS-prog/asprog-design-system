# El diseño de un lote, por bandas

Es la figura de «Diseño: qué crea este lote» en `lote-<N>-<tema>.html` y de «Diseño: lo previsto y lo construido» en `cierre-<N>-<tema>.html` (skill `change`). Se dibuja una vez, en el lote. El cierre la reutiliza tal cual y solo le pone estados.

## La figura del lote

- **Una banda horizontal por ticket.** A la izquierda, el número del ticket en `d-t` y su papel en dos o tres palabras en `d-sm`.
- **Una caja por pieza**, de una a tres líneas: el nombre en `d-tm` (ruta, orden o tabla) y después qué es, en `d-sm`.
- **Flechas** que siguen el dato o la dependencia, con las reglas de conectores de `primitives-core.md`. Discontinua (`d-dash`) cuando una pieza comprueba o documenta a otra.
- **Fuente externa**: caja `d-dash` sin `d-fill`. **Lo que crea una orden** (`make build`, por ejemplo) va en un contenedor `d-dash` con la orden en `d-tm` en su borde inferior.
- **Separación**: 46 unidades o más entre bandas, con una línea `d-dash` de lado a lado.
- **Una sola tinta.** El lote no lleva colores de estado.
- `figure.figwrap.doc-wide`, `viewBox` de 1.000 de ancho, todo texto dentro de su caja.
- **Cada caja y cada flecha en su `<g data-piece="<id>">`**, con un id estable en `kebab-case` (`make-data`, `fct-awards`, `e-stg-fct` para una flecha). Es lo que el cierre lee.
- **Cada banda en su `<g data-band="<ticket>" transform="translate(0,0)">`**, para que el cierre pueda hacer sitio sin mover una coordenada.
- Leyenda en una fila al pie: lo que crea el lote, fuente externa, lo comprueba o lo documenta.

## La misma figura en el cierre

Se copia el SVG del `lote-<N>-<tema>.html` publicado y cada `<g data-piece>` recibe `data-state` y una clase:

| Estado | Clase del grupo | Trazo |
|---|---|---|
| Construido como se diseñó | `d-solution` | el del lote |
| Construido con ajuste | `d-pending-a` | el del lote, con su marcador numerado |
| No construido en este lote | `d-new` | `d-dash` en cajas y flechas; una etiqueta dice a qué ticket pasa |
| Añadido por el camino | `d-pending-b` | `d-box d-fill`; es la única caja nueva |

- El texto de una caja solo cambia si el ajuste cambió lo que la pieza es.
- **Marcador de ajuste**: en la esquina de la caja, `<circle class="d-mask">` y encima `<circle class="d-box">` de radio 10, con el número en `d-tm d-mid`, dentro de un `<g>` con la clase del estado.
- Para hacer sitio a lo añadido se cambia el `translate` de las bandas de debajo y el alto del `viewBox`. Ninguna caja del lote se mueve dentro de su banda.
- Leyenda con los cuatro estados en una fila al pie.

## El árbol

No es SVG: es un `<pre>` dentro de un `<figure>` sin `figwrap`, dibujado con `├──`, `│` y `└──`, y el ticket que crea cada ruta en una columna a la derecha. En el cierre, cada línea va en `<span class="doc-state" data-state="done|open|note">` (✓ creado, ~ con ajuste, + no previsto) o en `<span class="doc-new">` (✕ no creado).
