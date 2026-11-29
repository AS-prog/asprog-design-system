---
status: proposed
implemented_in: pendiente
---

# El camino se sirve en local y despierta a la sesión al enviar

El camino en un artefacto no despierta a la sesión al enviar una ronda: falló cuatro veces seguidas en el grill de #48, y hoy hay que escribir «sigue» en el hilo (ver [0001](0001-grill-desde-un-artefacto-que-se-republica.md)). Cuando la sesión corre en una máquina con terminal, el camino se sirve desde un servidor local mínimo. La página y la sesión hablan por HTTP: SSE hacia la página y JSON hacia el servidor. Enviar una ronda despierta a la sesión sin copiar, pegar ni escribir nada en el hilo.

```mermaid
sequenceDiagram
  participant S as Sesión
  participant C as camino.mjs
  participant P as Página
  S->>C: start (la skill grill)
  C-->>S: url con token
  S->>C: round (JSON por stdin)
  C-->>P: SSE event: state
  S->>C: wait, en segundo plano
  P->>C: POST /api/submit
  C-->>S: wait sale con las respuestas
  Note over S: la sesión despierta y calcula la frontera
  S->>C: round siguiente
```

## Decisiones

1. **Arranque.** La skill `grill` levanta el servidor con `camino.mjs start` al abrir un grill o una planificación. No hay hook.
2. **Servidor.** Un solo fichero en Node puro (`node:http`, sin dependencias), rescatado y recortado del `grill.mjs` del prototipo de la rama `feat/grill-me-ui`. Un proceso por grill, puerto libre en `127.0.0.1` y token en la URL. Se apaga al cerrar el grill o tras dos horas sin actividad.
3. **Estado.** Vive en `.grill/<slug>.json`, dentro del repo e ignorado por git, con el mismo esquema que el `state` del camino. Otra sesión puede retomarlo. Al cerrar se exporta a `docs/grill/` según [0005](0005-el-camino-se-exporta-a-markdown.md).
4. **Acceso desde otro dispositivo.** Por defecto solo `127.0.0.1`. Con `--host tailscale` escucha en la IP de Tailscale del Mac mini, siempre con token, para entrar desde el Air o el teléfono.
5. **Protocolo.** La página abre `GET /events` (SSE) y recibe el estado entero en cada cambio, con un `rev` creciente. Envía la ronda con `POST /api/submit` y el `rev` que tiene; un `rev` viejo da 409. La sesión usa el CLI: `start`, `round`, `status`, `wait` y `close`.
6. **Escucha.** La sesión lanza `camino.mjs wait` como Bash en segundo plano, con un límite de dos horas. El comando sale al llegar el envío e imprime las respuestas en JSON, y el aviso de salida despierta a la sesión. No hay sondeo ni un turno bloqueado.
7. **Plantilla y Delphos.** Una sola plantilla, `templates/camino.html`, con dos transportes: `artifact` republica la página y `local` usa `EventSource` y `fetch`. El servidor inyecta el estado y sirve Delphos desde la copia de `skills/site/system/` y Pele desde el fichero de la skill, sin CDN.
8. **ADR 0001.** Sigue en vigor para las sesiones en la nube, donde el navegador no llega al servidor. En local manda este ADR.
9. **Planificación.** Usa el mismo camino y el mismo servidor, con `kind: plan`. Solo cambian el título y el destino al cerrar: el plan va a la issue o a la PR, no a `docs/grill/`.

## Consecuencias

- El aviso «escribe *sigue* en el hilo» solo queda en la variante de artefacto.
- La rama `feat/grill-me-ui` aporta el servidor; su interfaz propia y el plugin `grill` se descartan en favor del camino.
- `.grill/` entra en el `.gitignore` de los repos que usen la skill.

## Opciones descartadas

- **Un hook SessionStart**: levantaría un servidor en cada sesión, haya grill o no.
- **Un long-poll en primer plano**: bloquea el turno y un Bash en primer plano no pasa de diez minutos.
- **Monitor**: caduca a los treinta minutos y avisa por línea; aquí basta un aviso por ronda.
- **WebSocket**: pide más código en los dos lados para un flujo que va casi siempre en una dirección.
