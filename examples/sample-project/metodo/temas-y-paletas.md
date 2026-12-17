# Temas y paletas

El color de una página tiene dos ejes: el tema (claro u oscuro) y la paleta (la de Delphos o una de marca). Este documento enseña los que hay y cómo se elige cada uno en cada vía.

## Los que hay

- Temas: `light` (el de partida), `dark`, `auto` (sigue al sistema) y `print` (solo al imprimir).
- Paletas: `delphos` (la base, sin atributo) y `merkle`.

## Cómo se elige

| Vía | Tema | Paleta |
|---|---|---|
| Sitio (`site.py`) | `data-theme="auto"` y el botón Tema | `palette = "merkle"` en `[project]` de `site.toml` |
| Sitio en Markdown (`site-md`) | `data-theme="auto"` y el botón Tema | `palette = "merkle"` en `[project]` de `site.toml` |
| Un solo fichero (`single-html`) | el oscuro por el sistema y el botón Tema | `--palette merkle` en `new` o `build` |
| Astro | `ThemeToggle` | la prop `palette` de los layouts o `palette` en el frontmatter |
| HTML a mano | `data-theme` en `<html>` | `data-palette` en `<html>` |

## Muestras

Cada muestra fija su tema y su paleta con `data-theme` y `data-palette` en la propia caja (`doc-sample`): no cambian con el botón Tema.
