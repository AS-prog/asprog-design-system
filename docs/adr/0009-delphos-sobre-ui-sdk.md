---
status: propuesto
---

# Delphos pasa a ser la piel de UI SDK

Delphos hoy es una hoja de tokens y unas hojas CSS con clases propias (`doc-`, `lib-`, `d-`, `hl-`, `g-`), más cuatro comportamientos escritos a mano: el cambio de tema, el pliegue de la barra lateral, los controles de la figura de cubos y la rejilla de la web. Cada uno resuelve a su manera el teclado, el foco y el ARIA, y ninguno se puede reutilizar fuera de su página.

[UI SDK](https://ui-sdk.dev/) (`@ui-sdk/core` y sus adaptadores) da esos comportamientos probados y sin estilo: cada parte sale con `data-slot` y atributos de estado (`data-pressed`, `data-open`, `data-side`…) para que la pinte quien la usa. Andrés pide que todo el sistema de diseño migre hacia allí.

La decisión: **los comportamientos vienen de UI SDK y Delphos solo los pinta.** Los tokens siguen siendo la fuente de verdad; las hojas pintan las partes de UI SDK por `data-slot` y por sus atributos de estado; no queda JavaScript de comportamiento escrito a mano.

```mermaid
flowchart LR
  T[tokens.json] --> C[tokens.css]
  C --> S[ui.css<br/>pinta data-slot y estados]
  C --> D[document.css, library.css, site.css<br/>prosa y maquetación]
  U[@ui-sdk/core<br/>comportamientos] --> W[@ui-sdk/web<br/>Astro, site.py, single]
  U --> R[@ui-sdk/react<br/>compass]
  S --> W
  S --> R
```

## Decisiones

1. **Qué migra.** Lo que tiene comportamiento: cambio de tema, pliegue de la barra lateral, controles de la figura, índice de la página y cualquier control nuevo (pestañas, diálogos, menús, avisos). La prosa, las tablas, los diagramas y la maquetación no tienen comportamiento: siguen como están, con sus clases.
2. **Adaptador.** `@ui-sdk/web` (Web Components) para todo lo que el sistema entrega: la capa Astro, el sitio de `site.py` y el documento de un solo fichero. Funciona sin framework y se mejora sobre HTML ya servido. `@ui-sdk/react` solo en compass, que ya es React.
3. **Piel.** Una hoja nueva, `system/css/ui.css`, pinta las partes por `[data-slot]` y sus atributos de estado, solo con tokens. Va detrás de `@layer ui-sdk` para que gane siempre a la capa de UI SDK. No se carga `web.css` de UI SDK: Delphos lo sustituye.
4. **Tema.** El tema es una preferencia de UI SDK: `js/theme.js` crea `createPreference` con `values: auto, light, dark`, `attribute: "data-theme"`, `global: true` y `createLocalStorage("tema")`, la clave de siempre, así que nadie pierde su elección. Toma por defecto el `data-theme` que traiga `<html>` (o el claro, en la web), y atiende a cualquier `.doc-theme` o `.theme`. Gana la sincronía entre pestañas. `ThemeScript.astro` sigue siendo un `<script>` en línea de cuatro líneas que lee la misma clave antes de pintar: `preferencesScript` haría lo mismo, pero fija el valor por defecto en el texto y la web y los documentos parten de valores distintos. `data-palette` sigue igual.
5. **Entrega.** `npm run ui` genera `system/ui/core.js`, que reexporta solo las funciones de `uiSdk.core` desde sus trozos, y copia de `@ui-sdk/web` (carpeta `browser`) el cargador `web.js`, los módulos de los componentes que lista `uiSdk.components` en `package.json` con sus trozos compartidos, y `layer.css` de `@ui-sdk/core`, a `system/ui/`. La versión se fija en `uiSdk.version`. `system/ui/` se sube al repo, así que el CI no necesita red; `npm run build` lo copia al plugin y viaja como el resto, por tag en jsDelivr. `ui.css` importa `../ui/layer.css`.
6. **Sin JavaScript.** Todo sigue legible sin script: el HTML servido ya lleva el estado inicial (`aria-expanded`, `hidden`), como pide la guía de renderizado en servidor de UI SDK.
7. **Comprobación.** `delphos-check` y `check-css.mjs` aprenden `ui.css`; `npm test` usa el kit de pruebas de `@ui-sdk/core` para el teclado y el ARIA de cada pieza.

## Plan

| Paso | Qué | Versión |
|---|---|---|
| 1 | Este ADR y la prueba: `system/ui/` con `toggle` y `collapsible`, `ui.css`, `delphos-check` admite `css/ui.css` y la página `examples/ui/` | 0.29.0 |
| 2 | Tema como preferencia (`js/theme.js`); `ThemeToggle` lo usa. La web andresrsotelo.dev subiría de tag (no se publica mientras rija el acuerdo de beta) | 0.29.0 |
| 3 | `site.py` y sus plantillas: pliegue de la barra lateral con `<ui-collapsible>` y el tema con `js/theme.js`; controles de la figura de cubos e índice | 0.30.0 |
| 4 | Catálogo: piel para el resto de componentes que el sistema quiera ofrecer (pestañas, diálogo, menú, aviso…) | 0.31.0 |
| 5 | compass consume `ui.css` y `@ui-sdk/react` en vez de sus componentes propios | compass |

## Consecuencias

- UI SDK sigue en beta: `0.1.0-beta.25` el 2026-12-11, 22 versiones desde el 12 de noviembre, sin fecha de 1.0. Se fija a versión exacta y cada subida es un cambio propio. El código es Apache-2.0, pero el README del repo (`vercel-labs/ui`) somete la beta al [Public Beta Agreement](https://vercel.com/docs/release-phases/public-beta-agreement) de Vercel, que limita el uso a personal o interno. Los README de los paquetes de npm no lo citan; el del repo, sí. Publicar el sistema con UI SDK dentro (plugin, jsDelivr) choca con ese acuerdo hasta la 1.0: es la decisión que falta.
- Los módulos no se ejecutan abiertos desde el disco (`file://`): una página del sitio abierta así queda sin comportamiento, con los paneles abiertos. El documento de un solo fichero tendrá que llevar el módulo en línea.
- Las páginas que hoy no llevan JavaScript (el documento de un solo fichero, el sitio) pasan a llevar un módulo. Solo se incluyen los componentes que la página usa.
- Las clases con comportamiento (`lib-fold`, `doc-theme`, `figure-controls`) desaparecen al migrar su pieza: sube la menor (0.x).
- La rama sube la versión una vez por encima de `main`; si `main` avanza, se renumera al fusionar `main`.

## Alternativas

- **Solo React**: obliga a la web y al sitio a hidratar React para un botón. Descartada.
- **Seguir con scripts propios**: es lo que hay; cada pieza nueva repite el trabajo de teclado y foco.
- **Usar `web.css` de UI SDK y retocar encima**: dos pieles que compiten. Descartada.
