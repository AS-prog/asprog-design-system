---
status: accepted
implemented_in: pendiente
---

# Cada decisión enlaza la PR que la implementa y el commit se resuelve solo

Quien consulta un desarrollo va al documento, y desde el documento llega al código. Cada ADR es un `.md` fuente con `implemented_in:` en el frontmatter; el HTML lo genera `site` con Delphos, nunca a mano, y enseña ese campo como enlace, o como «Pendiente» mientras no haya PR.

La sesión que implementa escribe el número de la PR en `implemented_in:` dentro de esa misma PR, porque la PR se conoce desde que se abre. El commit de una fusión por squash no existe hasta que se fusiona: al generar el libro, `site` busca en `git log` el commit cuyo mensaje termina en «(#NN)» y lo enlaza. Nadie escribe un hash a mano.
