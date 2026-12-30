---
type: cierre
title: Cierre del lote <N> · <repo>
repo: <dueño/nombre>
issue: <N>
status: borrador
date: <AAAA-MM-DD>
---

<Una frase: cómo acaba el lote y qué queda abierto.>

## Ficha

| Lote | Tickets | Base | Ejecuciones | `develop` al cerrar | Predecesor |
|---|---|---|---|---|---|
| #<N> | <#a #b> | <rama · commit> | <fechas> | <commit> | <#M o —> |

| Objetivo | Se logra cuando | ¿Se logró? | Prueba |
|---|---|---|---|
| <copiado del issue de lote> | <copiado de `lote-<N>-<tema>.html`> | <sí · en parte · no> | <la orden y su salida, o qué falta y dónde sigue> |

## Diseño: lo previsto y lo construido

<La figura de `lote-<N>-<tema>.html` sin redibujar: cada pieza con su estado (construido, con ajuste, no construido, añadido) y un marcador numerado por ajuste. Patrón: `diagram`, references/pattern-batch-design.md. Si el lote se partió o se relanzó, aquí va el diseño entero y cada pieza dice qué issue la trajo; el cierre del sucesor solo enlaza a este.>

| # | Previsto | Construido | Por qué | Dónde |
|---|---|---|---|---|
| <1> | <lo que decía el lote, o — si es añadido> | <lo que hay en la base> | <motivo> | <#ticket, PR o ADR> |

### Los archivos

<El árbol del lote, marcado contra `git diff --stat <base>..<develop al cerrar>`: ✓ creado · ~ con ajuste · ✕ no creado · + no previsto, con la PR, el ticket o el ajuste a la derecha.>

### Lo que el diseño deja por decidir

<Solo lo que condiciona tickets posteriores; si no hay nada, se quita. Sale de leer lo construido y de pasar la puerta del repo (`make check`): di qué corrió y qué no.>

| Observación | Cuándo | Afecta a |
|---|---|---|
| <qué hay que decidir> | <antes del lote X · con #Y · anotar> | <#tickets> |

## Resultado por ticket

| Ticket | Veredicto | Intentos | PR | Commit en la base | Issue |
|---|---|---|---|---|---|
| #<a> | <passed · stopped (timeout) · failed> | <n> | <#PR o —> | <commit o —> | <cerrado · abierto> |

## Evolución y desviaciones

<Figura: una columna por ejecución, con lo que se cambió entre una y otra.>

| Paso | Qué pasó | Causa | Origen | Qué lo cubre |
|---|---|---|---|---|
| <ejecución> | <hecho observado> | <por qué> | <taller · paquete · ticket> | <#issue, PR o arreglo> |

## Decisiones

| Decisión | Quién | Cuándo | Por qué |
|---|---|---|---|
| <qué se decidió> | <persona o dirección> | <fecha y hora> | <motivo> |

## Cierre comprobado

| Fase | Paso | Orden | Resultado |
|---|---|---|---|
| Documentar | <D1> | <dónde quedó escrito> | <✓ o ✕ y nota> |
| Comprobar | <C1> | <orden de solo lectura> | <✓ o ✕ y nota> |
| Limpiar | <L1> | <orden> | <✓ o ✕ y nota> |

## Lo abierto y qué lo desbloquea

| Issue | Estado | Bloqueado por | Desbloquea |
|---|---|---|---|
| #<x> | <abierto, etiqueta> | <#y o nada> | <#z o lote siguiente> |

## Lecciones para retro-batch

- <Lección, con la ejecución que la motiva y el cambio que propone.>

## Restos y dónde mirar

| Qué | Dónde | Cómo se regenera |
|---|---|---|
| <worktrees, datos, paquetes> | <ruta en el taller> | <orden o «no hace falta»> |
