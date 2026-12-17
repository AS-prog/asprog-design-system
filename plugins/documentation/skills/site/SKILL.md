---
name: site
description: "Prepara y mantiene el sitio de la documentación de un proyecto: escrito en Markdown y SVG (site-md, el modo por defecto) o en páginas HTML desde plantillas (site.py); enlaza el sistema de diseño, genera la portada y la barra lateral desde docs/site/site.toml y pasa delphos-check. Úsala al montar la documentación de un proyecto nuevo, al añadir una página al sitio, al subir de versión el sistema o cuando pidan «regenera el sitio» o «la barra lateral»."
---

# site

Dos herramientas, el mismo `site.toml` y el mismo aspecto:

- **`scripts/site-md`**: el sitio se escribe en Markdown y SVG, y `build` genera todo el HTML. Es el modo por defecto para la documentación de un repo (ADR 0011 de `AS-prog/platform`). Va en «Un sitio en Markdown».
- **`scripts/site.py`**: páginas HTML escritas desde las plantillas, a las que `build` solo les pone la barra. Para lo que ya está en HTML o se genera fuera.

## Un sitio en Markdown

Necesita `uv` y, para `delphos-check`, `node`. `migrate` necesita además `pandoc`:

```bash
M="uv run --no-project --with markdown-it-py --with mdit-py-plugins --with pyyaml python <site>/scripts/site-md"
$M check --root docs/site     # valida mapa, frontmatter, figuras y avisos, sin escribir
$M build --root docs/site     # genera docs/site/dist/ y le pasa delphos-check
```

Un proyecto nuevo:

1. Copia `<site>/templates/site-md/` a `docs/site/` y rellena lo que va entre `{{…}}`. `system` no se pone: las páginas enlazan el sistema en jsDelivr, fijado al tag de esta skill (abajo, «Copia o jsDelivr»).
2. `$M build`. `dist/` no entra en git y no lleva copia del sistema. Se abre con doble clic (con red), o se publica como artefacto o en el tailnet.

Una página: `content/<sección>/<nombre>.md` sale en `dist/<sección>/<nombre>.html`. Lleva frontmatter con `title`, `lede` (admite `código` y enlaces), `date` y, si hace falta, `description`, `meta` (más filas de la ficha) y `source` (el pie). El cuerpo empieza en `##`; con cuatro secciones o más sale el índice. Después se añade al mapa con `path` y `type`.

Lo que Markdown no tiene:

| Quieres | Escribes |
|---|---|
| Ancla fija | `## Título {#ancla}` |
| Diagrama | Bloque ```` ```figure ```` con `src: nombre.svg` y `caption:`. El SVG va en `figs/`, con `role="img"`, `<title>`, `<desc>` y clases `d-*` |
| Aviso | `> [!NOTE]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!pending]`; el texto tras el marcador es su título |
| Estado en una tabla | La primera celda empieza por `✓ ` (`.g-ok`), `✗ ` (`.g-stop`) o `~ ` (`.g-warn`) |
| Columna numérica | Alineada a la derecha (`---:`): sale `td.num` |
| Bloque con nombre de fichero | ```` ```yaml title="ruta/fichero" ```` |
| Hoy frente a propuesta | `::::: compare`, dentro `:::: col Etiqueta` … `::::`, y cierre `:::::` |
| Clase del sistema en un trozo | `[texto]{.doc-new}`, `[hecho]{.g-ok}` |
| Salto dentro de una celda | `<br>`, el único HTML que se admite |

Nada de `<style>`, hojas propias ni HTML en bruto: el build y `delphos-check` lo rechazan. Un enlace a otro `.md` del sitio pasa a su `.html`, y falla si la página no existe. Un enlace al artefacto de una página migrada (`was` en el mapa) pasa a la página.

Sin `system`, las páginas enlazan `https://cdn.jsdelivr.net/gh/AS-prog/asprog-design-system@vX.Y.Z/system`, con la versión de esta skill. Otra versión: su URL en `system`. Para verlo sin red, `system = "design-system/vX.Y"`: `build` copia el sistema de la skill a `dist/`, o el de `docs/site/vendor/design-system/vX.Y/` (y `vendor/check/`) si el sitio fija el suyo.

Migrar un artefacto HTML:

```bash
$M migrate <artefacto.html> content/<sección>/<nombre>.md --figs <prefijo> --root docs/site
```

Saca los diagramas a `figs/<prefijo>-NN-<título>.svg`, pasa la ficha al frontmatter y vuelve a renderizar el `.md` para comparar el texto con el original. Sale con 0 solo si es idéntico, y lista las diferencias y lo que no ha podido traducir: clases inventadas, anclas de avisos o SVG sin `<desc>`. La fuente es la versión publicada del artefacto. Después, el artefacto se marca como movido al sitio, sin borrarlo.

## Páginas HTML (site.py)

Todo lo hace `scripts/site.py` de esta skill, desde la raíz del repo de gestión. `<site>` es la carpeta de esta skill, la que tiene este `SKILL.md` (como plugin, `${CLAUDE_PLUGIN_ROOT}/skills/site`; instalada con APM, `.claude/skills/site` o `~/.claude/skills/site`). Necesita `uv` (o Python 3.11+ con `markdown` instalado):

```bash
S="uv run --no-project --with markdown python <site>/scripts/site.py"
```

### Un proyecto nuevo

1. Copia `<site>/templates/site/site.toml` y `home.md` a `docs/site/` y rellena lo que va entre `{{…}}`: el nombre, la marca, las secciones (una por parte del sistema, en el orden en que fluyen los datos; «Método» primero) y la portada.
2. El sistema llega de jsDelivr, fijado al tag de esta skill: `system` no se pone y no hay nada que copiar. Solo si la documentación tiene que verse sin red, `system = "docs/design-system"` y `$S vendor` (abajo, «Copia o jsDelivr»).
3. `$S build`: escribe `index.html` y pone la barra en las páginas del mapa.

### Una página nueva

1. `$S new <implementation|technical|design|document> <ruta.html> --title "…"`. Rellénala con la skill `document`.
2. Añádela a `site.toml` en su sección, con `title`, `path` y `type`. Si estaba anunciada (sin `path`), basta con ponerle la ruta.
3. `$S build`, y commit de la página, `site.toml`, `index.html` y las páginas cuya barra cambió, en la rama de su ficha.

`build` solo toca lo que hay entre `<!-- site:nav -->`/`<!-- /site:nav -->` y `<!-- site:css -->`/`<!-- /site:css -->`, y el atributo `data-palette` de `<html>`, así que la barra puede entrar en una página fechada sin cambiar su contenido: es navegación, no texto. Ejecutarlo dos veces deja los ficheros igual; `$S build --check` sale con 1 si algo cambiaría (para CI).

Una página que regenera otro script entera pierde la barra: vuelve a ejecutar `build` después.

### Una paleta de marca

Con `palette = "<id>"` en `[project]` de `site.toml` (una de `color.palettes` de `tokens.json`, p. ej. `merkle`), `build` pone `data-palette` en `<html>` de la portada y de cada página del mapa; sin ella, la quita. El claro sigue siendo el tema de partida y el conmutador alterna claro y oscuro dentro de la paleta. Una página enlazada a una copia del sistema anterior a 0.15 no tiene paletas: se queda con la base. `site-md` lee la misma clave: pone `data-palette` en cada página que genera, y `check` y `build` fallan si la copia del sistema no trae esa paleta.

### Copia o jsDelivr

`[project] system` en `site.toml` decide de dónde salen las hojas, los tokens, las fuentes y `library-fold.js`:

| | jsDelivr (por defecto) | Copia |
|---|---|---|
| `system` | Sin poner: el tag de esta skill. U otra URL, `https://cdn.jsdelivr.net/gh/AS-prog/asprog-design-system@vX.Y.Z/system` | `docs/design-system` |
| En el repo | Nada | `docs/design-system/vX.Y/`, ≈ 0,7 MB, una sola versión |
| Sin red | El contenido sin estilos | Se ve igual, con doble clic |
| Subir de versión | Actualizar el plugin (o cambiar el tag) y `$S build` | Actualizar el plugin, `$S vendor` y `$S build` |

En los dos casos, `build` lleva las hojas de cada página del mapa a la versión de `site.toml`, también las de una página fechada: el repo nunca tiene dos versiones. Con copia, `vendor` deja solo la versión actual y borra las anteriores. La copia es para la documentación que se lee sin red; el ejemplo de este repo la usa para poder abrirse desde una sesión en la nube, que no llega a jsDelivr.

Para pasar un proyecto de la copia a jsDelivr: quita `system` de `site.toml`, ejecuta `$S build`, comprueba con `delphos-check` que ninguna página del mapa enlaza ya la copia y borra `docs/design-system/` entero en el mismo commit (queda en el historial de git, y cada versión sigue en jsDelivr por su tag). `delphos-check` valida las clases contra el `classes.json` del tag que enlaza la página.

## Cómo se ve

- **Portada** (`index.html`): el texto de `home.md` y «Qué hay en el sitio», una entrada por sección con sus páginas y el tipo de cada una.
- **Barra lateral**: fija a la izquierda; arriba, el enlace a la portada; debajo, las secciones. La página abierta va marcada con `aria-current="page"`. Una página anunciada sale atenuada y sin enlace, para que se vea qué falta.
- **Niveles plegables**: `build` pone en la barra `<script src="…/js/library-fold.js">`, que añade una flecha (`button.lib-fold`, con `aria-expanded`) a cada entrada con una lista dentro. Empiezan abiertos los niveles que contienen la página actual y el resto plegados; se alternan con la flecha, con una etiqueta (como «Solución») o con el enlace de la página actual. Sin JavaScript todo queda desplegado. Un generador propio que escriba la barra puede cargar el mismo script justo después de `nav.lib-nav`. En `site-md`, cualquier `[[section.page]]` puede anidar subniveles con `[[section.page.page]]` (o `children`), con o sin `path` propio.
- **Solución**: las páginas de una solución implementada cuelgan de la entrada de su propuesta, como un grupo con etiqueta sobre una sombra verde. La propuesta es una entrada normal:

  ```html
  <li><a href="propuesta.html">1. Nombre</a>
    <ul class="lib-solutions">
      <li class="lib-solution"><span>Solución</span>
        <ul><li><a href="…">Página</a></li>…</ul>
      </li>
    </ul>
  </li>
  ```

  Desde 0.9.0 `li.lib-solution` ya no es la entrada de la propuesta: es el grupo que cuelga de ella. `site.py build` aún no lo genera (`site.toml` no tiene cómo describirlo): lo usa un proyecto que escribe su barra con un generador propio en lugar de `build`.
- **Secciones de la página abierta**: un `<ul aria-label="Secciones de esta página">` dentro del `li` de la página cuelga un nivel por debajo y se pliega como los demás.
- **Móvil**: por debajo de 56rem la barra se pliega arriba tras un botón «Índice». Dentro, los niveles se pliegan igual que en escritorio.
- Se abre con doble clic en `index.html`, o con `python -m http.server` desde la raíz. Con jsDelivr hace falta red para los estilos.
