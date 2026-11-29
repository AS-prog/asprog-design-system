---
grill: grill-guiado
date: 2026-11-29
status: abierto
refs: "#48"
---

# Camino del grill guiado

Diseñar el grill interactivo

Exportado del artefacto «Camino de grill» (https://claude.ai/artifact/LMft42JL3tpYGbyW6Hghrb). Diseño: issue #48. Decisiones: `docs/adr/0001` a `0007`. Términos: `GLOSSARY.md`.

## Ronda 1 · Cómo se conduce la sesión

Respondida en el hilo, no en el camino: «Ok a todo». Se cuenta como aceptada entera.

### Q1 · ¿La sesión se conduce desde un artefacto como este?

Cada ronda se añade al camino. Al enviar, el artefacto se guarda con tus respuestas y eso despierta la sesión, que escribe aquí la ronda siguiente.

➡️ Recomendación: Sí. El artefacto es el camino y el volante; el chat queda para avisos cortos.

- [x] Acepto la recomendación

### Q2 · ¿El camino se exporta a Markdown al terminar?

Un artefacto vive en claude.ai, y el acuerdo de trabajo pide que nada quede solo en la sesión.

➡️ Recomendación: Sí. Al cerrar, la skill escribe el camino como `.md` (casilla y callout por pregunta) en el repo o el vault y lo enlaza en la issue.

- [x] Acepto la recomendación

### Q3 · ¿Basta con la casilla vacía y la aclaración para rechazar?

La otra opción es una segunda casilla, «Rechazo», junto a «Acepto».

➡️ Recomendación: Sí. Una sola casilla; si no aceptas, escribes por qué. La aclaración manda sobre la casilla.

- [x] Acepto la recomendación

### Q4 · ¿Cada ronda lleva una caja de dirección?

Además de contestar, puedes querer cambiar de rumbo: añadir un tema, saltarte una rama o terminar.

➡️ Recomendación: Sí. Una caja «Dirección» al final de cada ronda, que la sesión lee antes de calcular la frontera. Esta ronda ya la tiene.

- [x] Acepto la recomendación

### Q5 · ¿La skill es `grill`, propia, en el plugin documentation?

La otra opción es una referencia dentro de `method`.

➡️ Recomendación: Sí. `grill` lleva dentro la plantilla de este artefacto en Delphos y el formato de exportación.

- [x] Acepto la recomendación

## Ronda 2 · La idea toma forma

Pele (Q1) y la dirección (Q4) las aceptaste en el chat («ok a todo») y pediste diagrama: van en la ronda 3. Q6 y Q7 se plantearon y aceptaron en el chat.

### Q1 · ¿El diagrama de la idea lo dibuja Pele?

Mermaid escrito por la sesión y convertido en SVG con Pele, con los colores de Delphos. tldraw lo probamos en un lienzo aparte.

➡️ Recomendación: Sí. Pele aquí y en los documentos, porque el Mermaid se guarda en el `.md`. tldraw queda para una app local si algún día hace falta mover cajas a mano.

- [x] Acepto la recomendación
- [x] Explícamelo con un diagrama

### Q2 · ¿El camino se exporta a Markdown al terminar?

Un artefacto vive en claude.ai, y el acuerdo de trabajo pide que nada quede solo en la sesión.

➡️ Recomendación: Sí. Al cerrar, la skill escribe el camino como `.md` (casilla y callout por pregunta) en el repo o el vault y lo enlaza en la issue.

- [x] Acepto la recomendación

### Q3 · ¿Basta con la casilla vacía y la aclaración para rechazar?

La otra opción es una segunda casilla, «Rechazo», junto a «Acepto».

➡️ Recomendación: Sí. Una sola casilla; si no aceptas, escribes por qué. La aclaración manda sobre la casilla.

- [x] Acepto la recomendación

### Q4 · ¿Cada ronda lleva una caja de dirección?

Además de contestar, puedes querer cambiar de rumbo: añadir un tema, saltarte una rama o terminar.

➡️ Recomendación: Sí. Una caja «Dirección» al final de cada ronda, que la sesión lee antes de calcular la frontera. Esta ronda ya la tiene.

- [x] Acepto la recomendación
- [x] Explícamelo con un diagrama

### Q5 · ¿La skill es `grill`, propia, en el plugin documentation?

La otra opción es una referencia dentro de `method`.

➡️ Recomendación: Sí. `grill` lleva dentro la plantilla de este artefacto en Delphos y el formato de exportación.

- [x] Acepto la recomendación

### Q6 · ¿La skill trae un plan B si la sesión no despierta sola?

Que el republicado despierte a la sesión es lo único sin comprobar.

➡️ Recomendación: Sí. La página avisa «Enviada; si la sesión no responde, escríbele *sigue*», y la skill relee el artefacto en cuanto despierta por cualquier mensaje.

- [x] Acepto la recomendación

### Q7 · ¿El glosario usa estos pares?

camino · path, ronda · round, frontera · frontier, instantánea de la idea · idea snapshot, aclaración · clarification, dirección · direction.

➡️ Recomendación: Sí, con esos pares español·inglés en `GLOSSARY.md`.

- [x] Acepto la recomendación

## Ronda 3 · Del diseño a la construcción

Las ocho decisiones de antes están cerradas. Esta ronda baja a cómo se construye y trae los dos diagramas que pediste.

### Q1 · ¿Pele viaja como fichero junto a la página, no desde jsDelivr?

Pele en jsDelivr no está probado dentro de la app y la nube no llega a jsDelivr. `pele.global.js` pesa 734 KB: incrustarlo en cada republicado lo haría pesado. Un artefacto puede publicar ficheros junto a la página, y un republicado conserva los que no toca.

```mermaid
flowchart LR
  ses[Sesión escribe Mermaid]:::done --> st[state.ideaHistory]:::done
  st --> pg[Página del camino]:::done
  pg --> fl{¿Pele cargado?}:::open
  fl -- sí --> svg[SVG con tokens Delphos]:::done
  fl -- no --> txt[Muestra el Mermaid como texto]:::new
  js[pele.global.js junto a la página]:::new -.-> fl
  cdn[jsDelivr]:::next -.-> fl
  st --> md[El .md guarda el mismo Mermaid]:::done
```

➡️ Recomendación: Sí. La skill lleva `pele.global.js` (1.13.0, MIT) dentro de su carpeta y lo publica como fichero del artefacto. Si no carga, la página muestra el Mermaid como texto. Falta comprobar que el autoguardado de la página conserva el fichero.

- [x] Acepto la recomendación
- [ ] Amplía este diagrama

### Q2 · ¿La dirección se lee antes que las respuestas y puede podar ramas?

Es el diagrama que pediste para la caja de dirección.

```mermaid
flowchart TD
  env[Envías la ronda]:::done --> dir{¿Hay dirección?}:::open
  dir -- no --> fr[Frontera con tus respuestas]:::done
  dir -- «añade X» --> nueva[Rama nueva en la frontera]:::new
  dir -- «sáltate X» --> salt[Rama Saltada, queda en el camino]:::new
  dir -- «terminar» --> vac{¿Frontera vacía?}:::open
  vac -- sí --> fin[Exporta el .md y cierra]:::done
  vac -- no --> conf[Pregunta: cierro con N abiertas]:::new
  nueva --> fr
  salt --> fr
```

➡️ Recomendación: Sí. «Sáltate X» deja la rama en el camino como Saltada (y así entra en el `.md`); «terminar» con preguntas abiertas pide confirmación antes de cerrar.

- [x] Acepto la recomendación
- [ ] Amplía este diagrama

### Q3 · ¿El `.md` final va a `docs/grill/AAAA-MM-DD-<slug>.md` del repo?

Ya decidiste repo por defecto y vault si no hay repo. Falta la ruta.

➡️ Recomendación: Sí. Una carpeta `docs/grill/` por repo, enlazada desde la issue y desde los ADR que salgan del grill.

- [x] Acepto la recomendación

### Q4 · ¿Cada grill es un artefacto nuevo, «Grill · <objetivo>»?

La otra opción es reutilizar una página para varias sesiones.

➡️ Recomendación: Sí. Uno por sesión, privado, y su enlace en el `.md` y en la issue. Este camino de #48 sigue siendo este.

- [x] Acepto la recomendación

### Q5 · ¿La capa Delphos va en `document.css` y el puente de Pele en `view.css`?

Las clases `doc-round`, `doc-q` y `doc-path` pintan una ronda exportada en `single` y `site`. El puente `--pele-*` sirve para cualquier Mermaid, no solo el grill.

➡️ Recomendación: Sí: rondas en `document.css` con prefijo `doc-`; puente `--pele-*` y estados `done/open/next/new` en `view.css`. Solo tokens.

- [x] Acepto la recomendación

### Q6 · ¿Se construye en dos PR?

La lista de la issue tiene cuatro piezas: skill, capa Delphos, `delphos-check` y ejemplo.

➡️ Recomendación: Sí. PR 1: skill `grill` (plantilla, esquema, ciclo, plan B, exportación), sube la menor. PR 2: capa Delphos, `delphos-check` y el ejemplo de riego, sube la menor.

- [x] Acepto la recomendación

### Q7 · ¿Agrupo lo decidido en cinco ADR?

`docs/agents/domain.md` pide un ADR por decisión cerrada. Propongo agrupar por tema.

➡️ Recomendación: Sí: 0001 camino en un artefacto que se republica (ciclo y plan B); 0002 Pele frente a tldraw; 0003 respuesta con casilla, aclaración y dirección; 0004 skill `grill` en `documentation`; 0005 exportación a `.md`. Más `GLOSSARY.md`.

- [x] Acepto la recomendación

> [!tip] Dirección
> Los dar se debe. Expresar en el.mismo lenguaje .md y html es decir si to quiero consultar determinado de darrollo iré al docuentbo que tendrá el commit - por en donde se implemento

## Ronda 4 · De la libreta al libro

Tomo dos direcciones tuyas. En la ronda 3: «los ADR se expresan en el mismo lenguaje, .md y HTML; si quiero consultar un desarrollo, voy al documento, que tendrá el commit o la PR donde se implementó». En el chat: «que el usuario sienta que está en una libreta definiendo ideas y, al implementarse, se sienta como un libro técnico». Un dato: tu envío de la ronda 3 no me despertó solo; me enteré por tu mensaje en el chat. El plan B hace falta.

### Q1 · ¿Libreta y libro son dos estados del mismo contenido?

Mientras se decide, es una libreta: el camino, con borrador, rondas y tachones. Cuando se implementa, el mismo contenido se lee como un libro técnico. Nada se reescribe a mano entre un estado y otro.

```mermaid
flowchart LR
  lib[Libreta: el camino]:::done --> md[docs/grill/fecha-slug.md]:::done
  md --> adr[ADR y glosario .md]:::done
  adr --> pr[PR que lo implementa]:::open
  pr -- se fusiona --> cap[Capítulo del libro]:::new
  adr -. site genera .-> html[HTML Delphos]:::new
  html --> cap
  cap -- «Implementado en» --> git[PR y commit]:::new
```

➡️ Recomendación: Sí. La libreta es el camino; al cerrar el grill queda el `.md`, y el libro se genera de ese `.md` y de los ADR cuando la PR que los implementa se fusiona.

- [x] Acepto la recomendación
- [ ] Amplía este diagrama

### Q2 · ¿Cada ADR es un `.md` fuente y un HTML generado, con «Implementado en»?

Es tu dirección de la ronda 3: el mismo lenguaje en `.md` y en HTML, y desde el documento se llega al código.

➡️ Recomendación: Sí. El `.md` manda y el HTML lo genera `site` con Delphos, nunca a mano. Cada ADR lleva `implemented_in:` en el frontmatter y el HTML lo enseña como enlace. Mientras no hay PR, sale como «Pendiente».

- [x] Acepto la recomendación

### Q3 · ¿El ADR guarda la PR y el commit se resuelve solo?

El commit de un squash no existe hasta que se fusiona; la PR se conoce desde que se abre.

➡️ Recomendación: Sí. La sesión que implementa escribe la PR en `implemented_in:` dentro de la misma PR. Al generar el libro, `site` busca en `git log` el commit que termina en «(#NN)» y lo enlaza. Nadie escribe un hash a mano.

- [x] Acepto la recomendación

### Q4 · ¿Un grill es un capítulo del libro, con esta forma?

Propuesta de anatomía del capítulo.

```mermaid
flowchart TD
  c[Capítulo N · el objetivo del grill]:::new --> a[N.1 La pregunta de partida]:::new
  c --> f[N.2 La idea final · Figura N.1]:::new
  c --> d[N.3 Decisiones · una sección por ADR]:::new
  d --> i[Implementado en · PR y commit]:::new
  c --> h[N.4 Cómo llegamos · las rondas, plegadas]:::new
  g[Glosario al final del libro]:::done -.-> d
```

➡️ Recomendación: Sí. Capítulo por grill: la pregunta de partida, la idea final como figura numerada, una sección por decisión con su «Implementado en», y «Cómo llegamos» plegado con las rondas. El glosario va al final del libro, como índice.

- [x] Acepto la recomendación
- [ ] Amplía este diagrama

### Q5 · ¿La libreta se siente así: papel de puntos, folio y notas al margen?

Delphos ya trae el papel de puntos. Falta lo que hace que parezca una libreta y no un formulario.

➡️ Recomendación: Sí. Cada ronda como una página, con su número de folio en el margen; la recomendación como nota al margen en pantallas anchas (debajo en móvil); y las respuestas sin cajas, sobre la pauta. Misma tipografía y solo tokens: nada de fuentes manuscritas ni texturas. Lo pruebo en este mismo camino en la ronda siguiente.

- [x] Acepto la recomendación

### Q6 · ¿El libro vive en el sitio `site` del repo?

`site` ya hace la biblioteca con navegación lateral (`lib-`).

➡️ Recomendación: Sí. Una sección «Libro» en el sitio de cada repo: capítulos por grill, ADR y glosario. Se publica donde ya se publica el sitio, sin un sistema nuevo.

- [x] Acepto la recomendación

## Ronda 5 · La libreta, a prueba

Esta página ya lleva la piel de libreta que aceptaste: las preguntas sin cajas, las aclaraciones en cursiva sobre la pauta y la recomendación al margen en pantallas anchas. Los envíos de las rondas 3 y 4 no me despertaron solos: los dos me llegaron por tu mensaje. Si esta ronda no trae objeciones, cierro el grill y lo paso al repo.

### Q1 · ¿Esta libreta es la base de la plantilla?

Míralo en esta misma ronda: escribe una aclaración de prueba para ver la pauta.

➡️ Recomendación: Sí. Con esta piel nace `templates/camino.html` de la skill. Lo que quieras cambiar, en la aclaración.

- [x] Acepto la recomendación

### Q2 · ¿El aviso «escribe sigue» pasa a ser el camino principal?

Dos envíos seguidos y ninguno despertó a la sesión. Ya he puesto el aviso en esta página: al enviar te dice que escribas «sigue».

```mermaid
flowchart LR
  env[Envías la ronda]:::done --> pub[La página se republica]:::done
  pub -.-> wake[Despierta sola a la sesión]:::next
  pub --> aviso[La página dice: escribe «sigue»]:::new
  aviso --> chat[«sigue» en el hilo]:::new
  chat --> lee[La sesión relee el camino]:::done
  wake -.-> lee
```

➡️ Recomendación: Sí. El aviso es el camino principal. El despertar automático se investiga en la PR 1; si funciona, el aviso desaparece.

- [ ] Acepto la recomendación
- [x] Amplía este diagrama

### Q3 · ¿Añado dos ADR a los cinco?

Las rondas 3 y 4 cerraron dos decisiones nuevas.

➡️ Recomendación: Sí: 0006 libreta y libro, dos estados del mismo contenido; 0007 trazabilidad con `implemented_in:` y el commit resuelto por `site`. Siete en total.

- [x] Acepto la recomendación

### Q4 · ¿El libro va en una PR 3, con su propia issue?

Las PR 1 y 2 hacen la skill y la capa Delphos. El libro toca `site`.

➡️ Recomendación: Sí. Abro una issue «Libro técnico en site» que enlaza #48, y va después de las otras dos.

- [x] Acepto la recomendación

### Q5 · ¿Cierro el grill con esta ronda?

No quedan ramas abiertas en el árbol de decisiones.

➡️ Recomendación: Sí. Escribo en la rama `claude/project-thread-ge8ce2` los siete ADR, `GLOSSARY.md` y `docs/grill/2026-11-29-grill-guiado.md`, y abro una PR en borrador que enlaza #48. Este grill es el primer capítulo del libro.

- [x] Acepto la recomendación

## Ronda 6 · Cómo se entera la sesión

Aceptaste cerrar el grill y todo lo demás de la ronda 5. Queda abierta una sola pregunta, la del despertar, y pediste ampliar su diagrama. Mientras la contestas, ya escribo en el repo los ADR y el glosario; esta respuesta entra en el ADR 0001.

### Q1 · ¿El aviso «sigue» es el camino principal y el comentario a Claude se prueba en la PR 1?

Hay cuatro formas de que la sesión se entere del envío. A funciona hoy. B, el republicado, falló dos veces. C: la plataforma despierta a la sesión cuando alguien deja un comentario para Claude en el artefacto; falta ver si la página puede dejarlo sola al enviar. D funciona, pero gasta turnos aunque no hayas enviado nada.

```mermaid
flowchart TD
  env[Envías la ronda]:::done --> pub[La página se republica]:::done
  pub --> a[A · Aviso: escribe «sigue» en el hilo]:::new
  pub -.-> b[B · Despertar por republicado]:::next
  pub -.-> c[C · La página deja un comentario para Claude]:::open
  pub -.-> d[D · La sesión revisa el camino cada pocos minutos]:::next
  a --> lee[La sesión relee el camino y escribe la ronda]:::done
  b -. falló dos veces .-> lee
  c -. por probar .-> lee
  d -. gasta turnos en vacío .-> lee
```

➡️ Recomendación: Sí. A es el camino principal desde ya. En la PR 1 se prueba C; si funciona, sustituye al aviso. B y D se descartan.

- [ ] Acepto la recomendación
- [ ] Amplía este diagrama

_Ronda abierta: falta la respuesta._
