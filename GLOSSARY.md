# asprog-design-system

El sistema de diseño Delphos y el método de documentación de los proyectos. Cada término da el par español·inglés: en español lo que se lee en documentos y conversación, en inglés lo que se escribe en el código.

## Grill guiado

**Grill** · `grill`:
Una sesión de diseño en la que Claude entrevista al desarrollador, ronda tras ronda, hasta que no queda ninguna decisión sin tomar.
_Evitar_: entrevista, cuestionario, encuesta

**Camino** · `path`:
La página donde vive un grill: sus rondas en una línea vertical, la idea dibujada arriba y la ronda siguiente punteada.
_Evitar_: formulario, app, panel

**Ronda** · `round`:
Un turno del grill: las preguntas que la sesión hace a la vez y las respuestas que el desarrollador envía juntas.
_Evitar_: paso, iteración, tanda

**Frontera** · `frontier`:
Las decisiones que ya se pueden preguntar porque todo aquello de lo que dependen está decidido.
_Evitar_: pendientes, backlog

**Recomendación** · `recommendation`:
La respuesta que la sesión propone para una pregunta, escrita para que aceptarla baste.
_Evitar_: sugerencia, propuesta por defecto

**Aclaración** · `clarification`:
El texto libre con el que el desarrollador matiza o cambia una recomendación. Manda sobre la casilla.
_Evitar_: comentario, nota, rechazo

**Dirección** · `direction`:
El texto de una ronda que cambia el rumbo del grill: añade un tema, se salta una rama o pide terminar.
_Evitar_: feedback, instrucciones

**Instantánea de la idea** · `idea snapshot`:
El diagrama de lo que se está diseñando tal como queda después de una ronda.
_Evitar_: mapa del grill, diagrama de preguntas

## Libreta y libro

**Libreta** · `notebook`:
El estado de un contenido mientras se decide: el camino, con borrador, aclaraciones y ramas descartadas.
_Evitar_: borrador, sandbox

**Libro** · `book`:
El estado del mismo contenido cuando ya se ha implementado: capítulos que se leen como un libro técnico y enlazan el código.
_Evitar_: wiki, manual, documentación generada

**Capítulo** · `chapter`:
La parte del libro que nace de un grill: su pregunta de partida, la idea final, sus decisiones y cómo se llegó a ellas.
_Evitar_: sección, página del grill

**Implementado en** · `implemented_in`:
El enlace de una decisión a la PR que la lleva al código y, una vez fusionada, a su commit.
_Evitar_: referencia, ticket asociado
