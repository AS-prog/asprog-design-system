---
status: accepted
implemented_in: pendiente
---

# Cada pregunta se contesta con una casilla y una aclaración; cada ronda, con una dirección

Cada pregunta lleva su recomendación, una casilla «Acepto la recomendación», una caja de aclaración y una casilla para pedir un diagrama («Explícamelo con un diagrama» o «Amplía este diagrama»). No hay casilla de rechazo: quien no acepta, escribe por qué. La sesión lee cada respuesta así:

```mermaid
flowchart TD
  env[Envías la ronda] --> dir{¿Hay dirección?}
  dir -- no --> fr[Frontera con tus respuestas]
  dir -- añade --> nueva[Rama nueva en la frontera]
  dir -- sáltate --> salt[Rama Saltada, queda en el camino]
  dir -- terminar --> vac{¿Frontera vacía?}
  vac -- sí --> fin[Exporta el .md y cierra]
  vac -- no --> conf[Pregunta: ¿cierro con N abiertas?]
```

1. Si hay aclaración, manda la aclaración.
2. Si no, y la casilla está marcada, la recomendación queda aceptada.
3. Si no hay ninguna de las dos, la pregunta sigue abierta y vuelve en la ronda siguiente.

Cada ronda termina con una caja de dirección, que la sesión lee antes que las respuestas. «Añade X» abre una rama en la frontera; «sáltate X» deja la rama en el camino como Saltada; «terminar» con preguntas abiertas pide confirmación antes de cerrar.
