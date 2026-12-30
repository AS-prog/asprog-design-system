---
type: lote
title: Lote <n> · <nombre corto>
repo: <dueño/nombre>
issue: <N>
status: borrador
date: <AAAA-MM-DD>
---

<Una frase: qué deja el lote y qué riesgo quita.>

## Objetivo

<El mismo texto que la sección «Objetivo» del issue de lote: en una o dos frases, qué se podrá hacer al terminar este lote que hoy no se puede. Sale de lo que desbloquea en el mapa del plan, no de juntar los títulos de los tickets.>

**Se logra cuando** <el resultado que se ve y se compara: una orden con su salida, una pantalla, una cifra.>

| Plan | Este lote | Desbloquea |
|---|---|---|
| #<plan> | <su paso en el plan> | <#lote siguiente o lo que queda posible> |

## Diseño: qué crea este lote

<Figura por bandas, una por ticket, con `data-piece` en cada caja y cada flecha. Patrón: `diagram`, references/pattern-batch-design.md.>

| Pieza | Ticket | Qué crea | Decisión de diseño |
|---|---|---|---|
| <papel de la banda> | #<a> | <qué deja en el repo> | <la decisión que condiciona lo demás> |

### Los archivos

<Árbol del repo al terminar el lote, con el ticket que crea cada ruta a la derecha. Sale de «Archivos que puede tocar» de cada ticket. Lo que no entra en git lleva «fuera de git».>

### Cómo se sabrá que está bien

| Pieza | Prueba | Debe dar |
|---|---|---|
| <papel> | <orden o fichero de prueba> | <el resultado que se compara, no «corre»> |

## Orden y lo que desbloquea

<Figura: los tickets del lote en el grafo, lo que los bloquea fuera y lo que desbloquean.>

## Tickets

| Ticket | Qué | Bloqueado por |
|---|---|---|
| #<a> | <título corto> | <#x o —> |

## Qué no crea este lote

- <Lo que queda fuera y en qué lote o ticket está.>

## Cómo se lanza

- Cada ticket pasa la frontera: `nano-harness tickets --repo <R> --issue <N>`.
- La aprobación es `ready-for-agent` en este issue; `nano-harness issue <N> --validate` y después `--apply`.
