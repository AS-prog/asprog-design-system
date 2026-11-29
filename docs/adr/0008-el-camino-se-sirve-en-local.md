---
status: superseded
superseded_by: https://github.com/AS-prog/compass/blob/main/docs/adr/0001-el-camino-se-sirve-en-local.md
implemented_in: https://github.com/AS-prog/compass
---

# El camino se sirve en local, sobre AI SDK UI y UI SDK, y despierta a la sesión al enviar

El camino en un artefacto no despierta a la sesión al enviar una ronda: falló cuatro veces seguidas en el grill de #48, y hoy hay que escribir «sigue» en el hilo (ver [0001](0001-grill-desde-un-artefacto-que-se-republica.md)). Cuando la sesión corre en una máquina con terminal, el camino se sirve desde un servidor local mínimo. La página nace de [AI SDK UI](https://ai-sdk.dev/docs/ai-sdk-ui/overview) (`useChat` y su protocolo) y de [UI SDK](https://ui-sdk.dev/) (componentes sin estilo y puente para agentes). El modelo es la propia sesión de Claude Code: el servidor no llama a ninguno.

> [!note] Sustituido
> La app sale a su propio repo, [AS-prog/compass](https://github.com/AS-prog/compass), la interfaz para grill y planificación. Allí este ADR es el 0001 y sigue vivo; aquí queda como historia. El servidor `camino.mjs` pasa a `compass.mjs` y la skill `grill` deja el plugin `documentation`.

```mermaid
sequenceDiagram
  participant S as Sesión
  participant C as camino.mjs
  participant P as Página (useChat)
  S->>C: round 1 (stdin JSON)
  C-->>P: stream: text, data-snapshot, tool-askQuestion
  S->>C: wait, en segundo plano
  P->>C: POST /api/chat con addToolOutput
  C-->>S: wait sale con las respuestas
  C-->>P: data-status «la sesión piensa»
  S->>C: round 2
  C-->>P: el mismo POST sigue: ronda 2 y finish
```

## Decisiones

1. **Arranque.** La skill `grill` levanta el servidor con `camino.mjs start` al abrir un grill o una planificación. No hay hook.
2. **Pila de la página.** React 19, `@ai-sdk/react` (`useChat`) y `@ui-sdk/react`, compilados con Vite a un bundle que viaja dentro de la skill, con versiones fijadas. Medido en el pico: 497 KB, 151 KB con gzip.
   Mientras UI SDK siga en beta, va solo en el Mac mini de Andrés: el plugin publicado lleva componentes propios con Delphos y el mismo protocolo, y adopta UI SDK y su puente cuando salga la 1.0.
3. **Ronda.** Cada pregunta es una tool de cliente, `askQuestion`, sin `execute`: llega como parte `tool-askQuestion` en `input-available`. La respuesta es su salida, `{accepted, clarification, wantsDiagram}`. La intro es una parte de texto; la instantánea, `data-snapshot`; el estado de la sesión, `data-status` transitorio; la dirección, un mensaje de usuario. Las respuestas esperan en la página y «Enviar ronda» las añade todas con `addToolOutput`.
4. **Protocolo.** El UI message stream v1 de AI SDK: la página hace `POST /api/chat` con sus `messages` y el servidor responde con SSE y la cabecera `x-vercel-ai-ui-message-stream: v1`. La respuesta queda abierta hasta que la sesión escribe la ronda siguiente.
5. **Servidor.** Un solo fichero en Node puro (`node:http`) que escribe el protocolo a mano, sin el paquete `ai`. Un proceso por grill, puerto libre en `127.0.0.1` y token en la URL. Se apaga al cerrar el grill o tras dos horas sin actividad. Las dependencias de npm solo existen al compilar la página.
6. **Escucha.** La sesión lanza `camino.mjs wait` como Bash en segundo plano, con un límite de dos horas. Sale al llegar el POST e imprime las respuestas en JSON, y el aviso de salida despierta a la sesión.
7. **Puente de UI SDK.** La página crea `createAgent()`. El CLI añade `camino.mjs peek`, que devuelve el `snapshot` del borrador sin que el desarrollador envíe, y `camino.mjs act`. El `allow` del puente rechaza cualquier cambio sobre un campo que el desarrollador ya haya tocado.
8. **Estado.** Los `messages` viven en `.grill/<slug>.json`, dentro del repo e ignorado por git. Al recargar, la página arranca con ellos. Al cerrar se exporta a `docs/grill/` según [0005](0005-el-camino-se-exporta-a-markdown.md).
9. **Delphos.** UI SDK no trae estilos. Las clases del ADR [0004](0004-skill-grill-en-documentation.md) (`doc-round`, `doc-q`, `doc-path`) pintan sus atributos `data-slot` y `data-*` con tokens, en `document.css`. Sin Tailwind.
10. **Acceso desde otro dispositivo.** Por defecto solo `127.0.0.1`. Con `--host tailscale` escucha en la IP de Tailscale del Mac mini, siempre con token.
11. **ADR 0001.** Sigue en vigor, sin portar, para las sesiones en la nube, donde el navegador no llega al servidor. En local manda este ADR.
12. **Planificación.** La misma app con `kind: plan`. Al cerrar exporta a la issue o a la PR, no a `docs/grill/`.
13. **Prototipo.** La rama `feat/grill-me-ui` se cierra sin fusionar cuando esta app funcione; de ella quedan el token y el `wait`.
14. **Rehacer una pregunta.** En cada pregunta, «Pedir diagrama» (o «Rehaz el diagrama» si ya lo hay) y «Reformula la pregunta». Envían en el acto, sin esperar al resto de la ronda, y despiertan a la sesión. El diagrama va por `POST /api/diagram/request`: la sesión responde con `camino.mjs diagram <slug> <Qn>`, el dibujo aparece en esa misma pregunta y lo ya contestado se conserva. No es un mensaje de usuario: pedir un dibujo no es un turno de la conversación, y la respuesta cambia una pregunta que ya está en la página. Reformular llega en el paso 6 de #52.
15. **Términos de uso.** El diseño cumple los de Anthropic, Google y OpenAI con cuatro líneas rojas: el servidor no llama a modelos ni lee credenciales; ninguna ronda sale sin que el desarrollador envíe; el servidor no se ofrece a otras personas; y un agente no invoca a otro. Revisión completa en [docs/research/2026-11-29-terminos-camino-local.md](../research/2026-11-29-terminos-camino-local.md).
16. **La app es también el visor del Markdown.** En el repo no vive HTML: la fuente es solo Markdown (`docs/grill/`, `docs/adr/`, `GLOSSARY.md` y el libro). `camino.mjs open <carpeta>` arranca en modo lectura y la página convierte cada `.md` en vista Delphos en el navegador: texto, casillas y callouts, y los bloques `mermaid` en SVG con Pele. Un grill cerrado se reconstruye desde su `.md`, así que el formato del ADR 0005 va y vuelve sin pérdida; `.grill/<slug>.json` es solo la caché de un grill abierto. Cada arranque da el mismo resultado: el conversor de Markdown y Pele van fijados dentro del bundle, sin red y sin datos que cambien de una vez a otra (fechas, orden o identificadores al azar).

## Comprobado

Un pico en `/mnt/project-files/camino-local/spike/` (70 líneas de servidor, una página con `useChat`) recorrió el ciclo en Chromium: ronda 1 por el stream, el puente leyó los cuatro campos y escribió una aclaración con `setValue`, «Responder» añadió las salidas, `sendAutomaticallyWhen` hizo el POST con `output-available` y llegó la ronda 2. Sin errores de consola.

## Consecuencias

- El HTML que hoy está en git (`docs/index.html`, `docs/adr/figs/*.svg` de #49 y `docs/registro/…/plantilla-pr.html`) sale del repo en una PR aparte; lo sustituye el visor. La skill `site` y el libro de #50 se replantean sobre él.
- El aviso «escribe *sigue* en el hilo» solo queda en la variante de artefacto.
- La skill pasa a tener un paso de compilación: `npm run build` genera el bundle de la página.
- UI SDK está en beta (`0.1.0-beta.17`) y su README la somete al Public Beta Agreement de Vercel, que limita el uso a personal o interno. Por eso no viaja en el plugin hasta la 1.0 (decisión 2).
- `.grill/` entra en el `.gitignore` de los repos que usen la skill.

## Opciones descartadas

- **SSE propio con `GET /events` y `rev`**: funciona, pero reinventa lo que AI SDK UI ya da.
- **`@ui-sdk/web` sin React**: más ligero, pero `useChat` no existe para Web Components y habría que escribir el cliente del protocolo a mano.
- **El paquete `ai` en el servidor**: sus ayudas parten de `streamText` y de un modelo; aquí el modelo es la sesión.
- **Un hook SessionStart**: levantaría un servidor en cada sesión, haya grill o no.
- **Monitor**: caduca a los treinta minutos y avisa por línea; aquí basta un aviso por ronda.
