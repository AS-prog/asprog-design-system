# Plugin documentation

El método de documentación de los proyectos y su sistema de diseño (identidad Delphos), para que todos los repos se documenten igual.

| Ruta | Qué es |
|---|---|
| `skills/method/` | Dónde va cada documento, los tipos y sus secciones, la voz, las páginas de implementación y técnicas, y el alineamiento entre diseño y código |
| `skills/document/` | La regla visual: hojas, esqueleto, del Markdown al HTML y lo que no se hace |
| `skills/single/` | Un documento en un solo fichero HTML, sin sitio: Artifact, artefacto de una issue, enlace o adjunto |
| `skills/change/` | Un cambio de la issue a la PR: las plantillas de issue y de PR y la comparación hoy \| propuesta con lo nuevo en rojo |
| `skills/check/` | Las nueve reglas de `delphos-check`, para revisar a mano |
| `skills/site/` | El sitio del proyecto: en Markdown (`site-md`, por defecto) o en páginas HTML (`site.py`); el sistema desde jsDelivr o copiado para leer sin red, portada y barra lateral |
| `skills/check/scripts/delphos-check` | Comprueba un HTML (Node, sin dependencias). El hook lo pasa a cada `.html` que Claude escribe |
| `skills/change/scripts/figure-png` | Guarda las figuras de una página como PNG, para enseñarlas en una PR (Node con Playwright) |
| `skills/single/scripts/single-html` | `new` crea la página de un solo fichero desde su plantilla, con el bloque de estilo dentro; `build` renueva el bloque (Node, sin dependencias) |
| `skills/change/scripts/standalone-html` | Convierte una página en un solo HTML autocontenido, sin barra lateral, para subirlo como artefacto de una issue (Node, sin dependencias) |
| `skills/change/templates/` | Plantillas de la descripción de una PR (`pull_request_template.md`) y de las issues (`issues/build.md`, `issues/design.md`) |
| `skills/site/scripts/site-md` | `check`, `build` y `migrate` del sitio en Markdown (`uv` con `markdown-it-py`, `mdit-py-plugins` y `pyyaml`; `migrate`, también `pandoc`). Usa la copia del sistema de la skill y `delphos-check` de `../check/` |
| `skills/site/scripts/site.py` | `vendor`, `new` y `build` del sitio (Python 3.11+ con `markdown`, o `uv`). Sin `system`, o con una URL de jsDelivr, no copia nada |
| `skills/site/templates/` | Plantillas de página (implementación, técnica, diseño, documento) y de `site.toml` y `home.md`; `site-md/`, el esqueleto de un sitio en Markdown |
| `skills/site/system/` | Copia generada de `system/` del repo, con `standalone.css` para un solo fichero: no se edita aquí |

Cada skill lleva dentro los scripts y plantillas que usa, y las demás los piden por la carpeta hermana (`../check/`, `../site/`). Así funcionan igual como plugin de Claude Code y instaladas con APM, que solo copia la carpeta de cada skill.

Se instala una vez por máquina: el plugin, o `apm install -g` (skills en `~/.claude/skills/`). La skill `site` lleva su copia del sistema (≈ 0,7 MB), una por máquina y versión: la usan `site.py vendor`, `single --fonts embed` y `delphos-check`, también donde no se llega a jsDelivr.

## Copia o jsDelivr

Un proyecto enlaza el sistema de una de dos formas, según `[project] system` de su `site.toml`:

- **jsDelivr** (por defecto, sin `system`): las páginas cargan el sistema de este repo en el tag de la versión del plugin. No hay copia, y para subir de versión se actualiza el plugin y se ejecuta `site.py build`. Sin red, las páginas salen sin estilos. Exige que este repo siga siendo público.
- **Copia** (`system = "docs/design-system"`): `site.py vendor` la deja en `docs/design-system/vX.Y/`, una sola versión, y las páginas la enlazan con rutas relativas. Se ve sin red y con doble clic, a cambio de ≈ 0,7 MB en el repo.

La comparación completa y cómo pasar de una a otra están en `skills/site/`.

Instalación y desarrollo: el README de la raíz del repo.
