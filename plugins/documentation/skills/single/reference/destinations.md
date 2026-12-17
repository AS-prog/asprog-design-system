# Destinos de un solo fichero

Qué cambia según dónde acaba la página. El esqueleto, las clases y los diagramas son siempre los mismos.

| Destino | `--target` | Fuentes | Qué lleva | Límite |
|---|---|---|---|---|
| Artifact de claude.ai | `artifact` | `google` | El documento entero, con `<!doctype html>`, `<html>`, `<head>` y `<body>`: el servidor de artefactos lo exige. Lleva `<title>` y `meta[name=description]` | 16 MB |
| Artefacto de una issue de GitHub | `file` | `cdn` | El documento completo | El de GitHub para artefactos |
| Fichero suelto o enlace | `file` | `cdn` | El documento completo. Se abre con doble clic; sin red, con las fuentes de respaldo | Ninguno práctico |
| Adjunto de correo | `file` | `embed` | El documento completo | El del correo, a menudo 10 a 25 MB |

## Artifact de claude.ai

- La CSP solo deja cargar hojas y fuentes de `fonts.googleapis.com` y `fonts.gstatic.com`, y scripts de unos pocos CDN. Por eso `artifact` pide las tres familias (Newsreader, Hanken Grotesk, DM Mono) a Google Fonts. Si no llegan, la página cae a la pila de respaldo de cada familia.
- El `<title>` es un nombre de dos a cuatro palabras, no una frase. La frase va en `meta[name=description]` y en la descripción del Artifact.
- Sin `window.print()`, sin descargas y sin `alert()` ni `confirm()`. El conmutador de tema es el único script.
- `localStorage` puede fallar en una ventana privada o en la vista previa. El script ya lo envuelve en `try`, y la página se ve bien sin él.
- El margen lateral respeta `env(safe-area-inset-*)`, así que en un móvil con muesca el texto no queda debajo.

## Fichero, issue o correo

- Por defecto (`cdn`) las fuentes salen del tag del sistema en jsDelivr, el mismo que la versión del bloque, y la página pesa unos 30 KB. Sin red, los estilos siguen dentro y solo cae a las fuentes de respaldo.
- Para el correo o lo que tenga que verse igual sin red, `--fonts embed` mete las fuentes como data URI (unos 700 KB en total). Así la página no pide nada a nadie, ni en `file://` ni en un visor de correo que bloquea lo remoto.
- `--fonts google` también pesa unos 25 KB, pero depende de Google.
- Un enlace a otra página del repo no lleva a nada fuera de él. Si hace falta, se enlaza por su URL de GitHub.
- Para un issue: `gh issue artifact create <N> <ruta.html>`. El nombre del fichero solo lleva letras, números, puntos, guiones y guiones bajos.
