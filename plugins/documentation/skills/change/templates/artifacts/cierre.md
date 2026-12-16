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
