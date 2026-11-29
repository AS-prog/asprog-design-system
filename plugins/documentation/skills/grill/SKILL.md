---
name: grill
description: "Conduce un grill por rondas en una página local: la sesión escribe las preguntas, el desarrollador contesta en el navegador y al enviar la sesión despierta sola. Úsala en una sesión con terminal, cuando pidan un grill guiado, el camino o retomar un grill desde su .md."
argument-hint: objetivo del grill
---

# grill

Un grill es un ciclo: ronda, espera, frontera. Termina con la frontera vacía y el camino exportado a Markdown. Las reglas para preguntar son las de `grilling`; esta skill pone la página y el ciclo.

`<camino>` es `scripts/camino.mjs`, en la carpeta de esta skill. `<slug>` es el objetivo en minúsculas y guiones. Las órdenes se lanzan desde la raíz del repo donde se decide.

## Líneas rojas

1. El servidor no llama a modelos ni lee credenciales.
2. Ninguna ronda sale sin que el desarrollador envíe. La sesión espera su envío; nunca contesta la página ni hace el POST por él.
3. El servidor es de una sola persona: `127.0.0.1` y token. La URL con token se le da a ella y no se escribe en issues, PR ni documentos.
4. Un agente no invoca a otro: ni `claude -p`, ni `codex exec`, ni `agy -p`.

## Ciclo

1. **Arranca**: `node <camino> start <slug> --title "…"`. Da al desarrollador la `url`. Repetirlo devuelve la misma mientras el servidor viva.
2. **Escribe la ronda** con todo lo que hoy está en la frontera y nada que dependa de una respuesta pendiente: `node <camino> round <slug> <n> < ronda.json`. Forma y ejemplo en [reference/round.md](reference/round.md). Cada pregunta lleva su recomendación, escrita para que aceptarla baste.
3. **Espera**: `node <camino> wait <slug>` con Bash **en segundo plano** (`run_in_background`) y termina el turno. Su salida despierta a la sesión; no se sondea.
4. **Lee lo que trae `wait`**:
   - `request`: pidió un diagrama. `node <camino> diagram <slug> <Qn> < diagrama.mmd` y vuelve al paso 3. La ronda sigue abierta.
   - `answers`: envió la ronda. Sigue en el paso 5.
   - código 2: el servidor se apagó. `start` lo levanta con las rondas intactas y se le da la URL nueva.
5. **Calcula la frontera**. Lee primero `direction`: puede añadir una rama, saltarse otra o pedir terminar. Después cada respuesta: la aclaración manda sobre la casilla, y una casilla vacía sin aclaración deja la decisión abierta. Si va a tardar, dilo en la página: `node <camino> status <slug> "…"`. Con frontera, paso 2 con `n + 1`.
6. **Cierra** cuando la frontera esté vacía, o cuando la dirección pida terminar y el desarrollador confirme lo que queda abierto: `node <camino> close <slug>`. Escribe `docs/grill/AAAA-MM-DD-<slug>.md`; con `--out <carpeta>` va al vault si no hay repo. Enlaza ese `.md` desde la issue y desde los ADR que salgan.

El grill está terminado cuando cada pregunta tiene respuesta o está anotada como abierta, y el `.md` existe y está enlazado.

## Retomar

`.grill/<slug>.json` es la caché de un grill abierto; si existe, basta `start`. Si solo queda el `.md`, `node <camino> import <fichero.md>` rehace la caché. Un grill cerrado se puede leer, pero no seguir: se abre otro con otro slug.

El `.md` exportado se puede retocar a mano mientras conserve su forma; `import` dice la línea que no entiende. Los `.md` de `docs/grill/` anteriores a esta skill tienen otra forma y no se importan.

En la nube, donde el navegador no llega a `127.0.0.1`, manda el ADR 0001 y esta skill no aplica.
