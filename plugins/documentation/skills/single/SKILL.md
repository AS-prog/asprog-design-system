---
name: single
description: "Escribe un documento Delphos en un solo fichero HTML, sin sitio ni carpeta al lado: una página de Artifact en claude.ai, un informe que se sube a una issue, un explicador que se manda por enlace o un adjunto de correo. Úsala cuando pidan «artifact», «artefacto», «un solo html», «página suelta para compartir», «autocontenido» o cuando la página no vaya a vivir en el sitio del proyecto."
argument-hint: ruta/al/documento.md
---

# single

Un documento de un solo fichero tiene el mismo esqueleto, las mismas clases y los mismos diagramas que una página del sitio. Lo único que cambia es de dónde salen los estilos. No enlaza hojas: lleva dentro un bloque generado, `<!-- single:style … -->`, con los tokens, `base.css`, `document.css`, `single.css` y `slides.css`. Nada se copia ni se escribe a mano.

Si la página va a vivir en el sitio del proyecto, no es esta skill: es `document`. Si ya existe en el sitio y solo hay que sacarla como artefacto de una issue, es `change/scripts/standalone-html`.

`<skills>` es la carpeta que contiene esta skill y sus hermanas `document`, `check` y `site` (como plugin, `${CLAUDE_PLUGIN_ROOT}/skills`; con APM, `.claude/skills` o `~/.claude/skills`).

## Pasos

1. **Elige el destino** con [reference/destinations.md](reference/destinations.md): `file` (fichero suelto, adjunto o artefacto de una issue) o `artifact` (Artifact de claude.ai). El destino decide las fuentes: `file` las pide al tag del sistema en jsDelivr (`cdn`, la página pesa unos 30 KB) y, sin red, cae a las de respaldo; `--fonts embed` las mete como data URI para un adjunto de correo o lo que se lea sin red; `artifact` las pide a Google Fonts, que es lo único que deja cargar su CSP.
2. **Crea la página desde la plantilla**, no a mano:
   `node <skills>/single/scripts/single-html new <ruta.html> --title "…" --target file|artifact [--fonts cdn|embed|google] [--palette <id>]`.
   Trae el bloque de estilo, el conmutador de tema y el esqueleto de `document`.
3. **Rellena** lo que va entre `{{…}}` desde el `.md`, con la regla visual de [`document/guide.md`](../document/guide.md) §2 a §5: el mismo esqueleto, la misma conversión del Markdown y lo mismo que no se hace. Lo que no aplica se quita.
4. **Diagramas** con la skill `diagram` del plugin `diagrams`: SVG en línea con clases `.d-*`. Nunca un color en un atributo, tampoco `fill="var(--x)"`: muchos navegadores no resuelven `var()` ahí y el diagrama sale en negro o vacío.
5. **Imágenes**, como `data:` URI. Un solo fichero no tiene nada al lado.
6. **Comprueba**: `node <skills>/check/scripts/delphos-check <ruta.html>`. Reconoce el bloque y aplica las reglas de un solo fichero (`--single` las fuerza). No entregues una página que no pase.
7. **Ábrela** en claro y en oscuro, y a 400 px. Con `--fonts embed`, también sin red.
8. **Entrega** según el destino: el Artifact se publica con su herramienta, el fichero va al issue con `gh issue artifact create <N> <ruta.html>` (gh 2.103.0 o posterior), y el adjunto va al correo.

## El bloque de estilo

- Lo escribe `single-html` y lleva en el comentario la versión del sistema, las fuentes y un `sha256` de su contenido. `delphos-check` lo recalcula: si alguien toca el bloque a mano, falla.
- Para pasar a la versión nueva del sistema, o cambiar de fuentes: `single-html build <ruta.html> [--fonts cdn|embed|google] [--palette <id>]`. Solo cambia el bloque.
- El tema por defecto es el claro, también en un Artifact y en el artefacto de una issue: el arranque fija `data-theme="light"` y el bloque de estilo no trae `prefers-color-scheme`, así que sale en claro aunque el visor quite el script o los atributos, como hace GitHub con el artefacto de una issue. El oscuro solo sale si la persona lo elige con el botón, que escribe `light` o `dark` en `<html>` y lo recuerda en `localStorage` si puede.
- La paleta, por defecto, es la de Delphos. Con `--palette <id>` en `new` o `build` (una de `single-html palettes`, p. ej. `merkle`) el bloque trae esa paleta de marca ya resuelta en claro y en oscuro: la página no necesita `data-palette`, así que también vale para un Artifact. La marca del bloque la recuerda (`palette=merkle`) y `build` la conserva; `--palette delphos` vuelve a la base.

## Lista

- [ ] El destino está elegido y la página salió de `single-html new`.
- [ ] No queda ningún `{{…}}` y el esqueleto es el de `document`.
- [ ] Los diagramas usan clases `.d-*`, sin colores ni `var()` en atributos.
- [ ] `delphos-check` pasa.
- [ ] Se ha visto en claro, en oscuro y a 400 px; con `--fonts embed`, también sin red.
