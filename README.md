# asprog-design-system

El sistema de diseño y el método de documentación de mis proyectos, en un solo sitio y como marketplace de Claude Code. Un proyecto instala el plugin `documentation` y tiene todo lo que necesita para documentarse igual que los demás: dónde va cada documento y qué lleva, las plantillas de página, las hojas de estilo, el sitio con barra lateral y la comprobación automática de cada HTML.

La identidad visual es **Delphos** sobre **Cobalt Grid** (papel crema, una sola tinta, retícula, radio 0). Este repo sustituye a `delphos-design-system` (la parte de documentos), `delphos-inc` (el marketplace) y el plugin local `documentacion`. Nada de un cliente concreto vive aquí, salvo sus colores como paleta de marca: lo de cada proyecto va en su propio repo.

## Qué hay

| Ruta | Qué es |
|---|---|
| `system/` | La fuente del sistema: `tokens.json` (y `tokens.css`, generado), `fonts/` y las hojas `css/base.css`, `css/document.css`, `css/view.css` (vistas generadas) y `css/library.css` (sitio: barra lateral y portada); `standalone.css`, los tokens y las hojas de documento en una sola hoja para un documento de un solo fichero, y `standalone/<paleta>.css`, lo mismo con cada paleta de marca (generados); la capa web: `css/site.css`, `astro/` (componentes Astro) y `assets/` (figura e iconos); `design/`, el sistema en formato `DESIGN.md` por paleta y tema (generado) |
| `plugins/documentation/` | El plugin: skills `method`, `document`, `single`, `change`, `check`, `site` y `grill`, cada una con sus scripts y plantillas (`check/scripts/delphos-check` y su hook; `site/scripts/site.py`, las plantillas de página y una copia generada de `system/`) |
| `plugins/diagrams/` | Los 45 tipos de diagrama de diagram-design como SVG en línea con las clases `.d-*` |
| `examples/sample-project/` | Un proyecto ficticio (un controlador de riego) con su sitio, para probar y como modelo |
| `scripts/` | `build.mjs` (prepara el plugin), `test.mjs` (lo comprueba todo) y la librería de tokens |
| `.claude-plugin/marketplace.json` | El marketplace `asprog` |

## Temas y paletas de marca

El color tiene dos ejes. `data-theme` elige el tema: `light` (el de partida), `dark`, `auto` (sigue al sistema) o `print`. `data-palette` elige la paleta: sin ella, la de Delphos; con `data-palette="merkle"`, los colores corporativos de Merkle, en claro y en oscuro. Los dos van en `<html>`:

```html
<html lang="es" data-theme="auto" data-palette="merkle">
```

Una paleta nueva se añade en `color.palettes` de `system/tokens.json` (solo los colores que cambian, en `light` y `dark`) y `npm run build`; `npm test` mide sus contrastes, y la paleta queda disponible en todas las vías sin tocar nada más:

| Vía | Cómo se elige la paleta |
|---|---|
| Sitio (`site.py`) y sitio en Markdown (`site-md`) | `palette = "merkle"` en `[project]` de `site.toml` |
| Un solo fichero (`single-html`) | `--palette merkle` en `new` o `build`; `single-html palettes` lista las que hay |
| Astro | la prop `palette` de los layouts, o `palette` en el frontmatter |
| HTML a mano | `data-palette` en `<html>` |

Un solo fichero no lleva `data-palette`: su bloque de estilo trae la paleta ya resuelta, de `system/standalone/<id>.css`. La página [Temas y paletas](examples/sample-project/metodo/temas-y-paletas.html) del ejemplo enseña cada combinación con la clase `doc-sample`, que pinta su contenido con el `data-theme` y el `data-palette` de su propia caja.

## Vídeo y diapositivas desde HTML (DESIGN.md)

`npm run build` escribe en `system/design/` un `DESIGN.md` por paleta y tema: `delphos-light.md`, `delphos-dark.md`, `merkle-light.md` y `merkle-dark.md`. Es el formato design.md (frontmatter con `colors`, `typography`, `spacing` y `components`, y prosa con la intención) que leen herramientas como [HyperFrames](https://github.com/heygen-com/hyperframes) para generar vídeo a partir de HTML. Los tamaños son los de la familia `slide`, en px de 1920×1080, y el fondo es el papel de puntos, no la cuadrícula de líneas.

Para usarlo en un proyecto de vídeo, se copia el que toque a su raíz como `DESIGN.md` (o se importa del paquete: `asprog-design-system/design/merkle-light.md`). No se edita a mano: se cambia `tokens.json`.

## Instalar en un proyecto

Una web en Astro instala el paquete por tag:

```
npm install github:AS-prog/asprog-design-system#v0.10.0 astro
```

y usa sus componentes (`import { SiteLayout } from 'asprog-design-system/astro'`); la guía está en `system/astro/README.md`.

Para documentar un proyecto con Claude Code:

```
/plugin marketplace add AS-prog/asprog-design-system
/plugin install documentation@asprog
/plugin install diagrams@asprog
```

En claude.ai: Customize > Plugins > Add marketplace con `AS-prog/asprog-design-system`. Para fijarlo en un proyecto, copia `plugins/documentation/examples/project-settings.json` a su `.claude/settings.json`.

Después, en el repo de gestión del proyecto, la skill `site` lo prepara: `site.toml` y `home.md` en `docs/site/`, la copia del sistema en `docs/design-system/vX.Y/` y la portada.

## Cómo funciona

- **Una sola fuente.** `system/` es el sistema; el plugin lleva una copia porque Claude Code no le deja mirar fuera de su carpeta. `npm run build` la renueva y `npm test` falla si se queda atrás.
- **Las páginas no piden nada fuera del repo.** Cada proyecto lleva su copia fijada del sistema (`site.py vendor`) y las páginas la enlazan con rutas relativas: se abren con doble clic, sin red.
- **El método es común; los nombres son de cada proyecto.** El `AGENTS.md` del repo de gestión dice sus repos, su servicio y su glosario, y manda sobre el método donde lo concreta.

## Desarrollar

```
npm run build      # tokens.css desde tokens.json; copia del sistema y classes.json en el plugin; versión en los manifiestos
npm test           # tokens y contrastes, hojas sin valores a mano, copias al día, delphos-check sobre el ejemplo y los diagramas, sitio del ejemplo al día
npm run example    # regenera la copia del sistema y el sitio del ejemplo
```

Hace falta Node 18+ y `uv` (o Python 3.11+ con `markdown`). La guía para agentes que cambian este repo está en [`AGENTS.md`](AGENTS.md); los cambios, en [`CHANGELOG.md`](CHANGELOG.md).
