---
status: accepted
implemented_in: pendiente
---

# El grill se conduce desde un artefacto que se republica

Un grill en el chat llega como un muro de texto y obliga a contestar a mano («Q1 sí, Q2 no porque…»). El grill se conduce desde un artefacto de claude.ai, el camino, que guarda todo su estado en `<script type="application/json" id="state">`. Al enviar una ronda, la página se republica a sí misma con las respuestas; la sesión la lee, calcula la frontera y republica la ronda siguiente. No hay servidor propio ni copiar y pegar.

```mermaid
flowchart LR
  env[Envías la ronda] --> pub[La página se republica]
  pub --> aviso[Aviso: escribe «sigue» en el hilo]
  aviso --> lee[La sesión relee el camino]
  lee --> esc[La sesión escribe la ronda siguiente]
  esc --> env
  com[Comentario para Claude, por probar] -.-> lee
```

## Consecuencias

- Que el republicado despierte solo a la sesión no funciona hoy: falló en las rondas 3 a 6 del grill de #48 aunque la suscripción constaba activa. El camino principal es un aviso en la página, «escribe *sigue* en el hilo», y la skill relee el artefacto en cuanto despierta por cualquier mensaje.
- La PR 1 de la skill prueba que la página deje un comentario para Claude al enviar, porque la plataforma despierta a la sesión con esos comentarios. Si funciona, sustituye al aviso (ronda 6 del grill de #48).
- Cada grill es un artefacto nuevo y privado, «Grill · _objetivo_», enlazado desde su `.md` y su issue.

## Opciones descartadas

- **Las rondas en el chat**: es el problema de partida.
- **Confiar en el despertar por republicado**: falló en cuatro envíos seguidos.
- **Que la sesión revise el camino cada pocos minutos**: funciona, pero gasta turnos aunque nadie haya enviado nada.
