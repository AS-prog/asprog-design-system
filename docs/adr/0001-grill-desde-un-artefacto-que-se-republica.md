---
status: accepted
implemented_in: pendiente
---

# El grill se conduce desde un artefacto que se republica

Un grill en el chat llega como un muro de texto y obliga a contestar a mano («Q1 sí, Q2 no porque…»). El grill se conduce desde un artefacto de claude.ai, el camino, que guarda todo su estado en `<script type="application/json" id="state">`. Al enviar una ronda, la página se republica a sí misma con las respuestas; la sesión la lee, calcula la frontera y republica la ronda siguiente. No hay servidor propio ni copiar y pegar.

## Consecuencias

- Que el republicado despierte solo a la sesión no funciona hoy: falló en las rondas 3, 4 y 5 del grill de #48 aunque la suscripción constaba activa. El camino principal es un aviso en la página, «escribe *sigue* en el hilo», y la skill relee el artefacto en cuanto despierta por cualquier mensaje.
- Se decide en la ronda 6 si la página puede despertar a la sesión dejando un comentario para Claude; si funciona, sustituye al aviso.
- Cada grill es un artefacto nuevo y privado, «Grill · <objetivo>», enlazado desde su `.md` y su issue.

## Opciones descartadas

- **Las rondas en el chat**: es el problema de partida.
- **Que la sesión revise el camino cada pocos minutos**: funciona, pero gasta turnos aunque nadie haya enviado nada.
