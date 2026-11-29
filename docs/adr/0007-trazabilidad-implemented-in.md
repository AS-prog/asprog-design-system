---
status: accepted
implemented_in: pendiente
---

# Cada decisión enlaza la PR que la implementa y el commit se resuelve solo

Quien consulta un desarrollo va al documento, y desde el documento llega al código. Cada ADR es un `.md` fuente con `implemented_in:` en el frontmatter; el HTML lo genera `site` con Delphos, nunca a mano, y enseña ese campo como enlace, o como «Pendiente» mientras no haya PR.

```mermaid
flowchart LR
  adr["ADR .md con implemented_in: #NN"] --> site[site lee el ADR]
  site --> log["git log busca «(#NN)»"]
  log --> commit[El commit de la fusión]
  commit --> impl[«Implementado en»: PR y commit]
```

La sesión que implementa escribe el número de la PR en `implemented_in:` dentro de esa misma PR, porque la PR se conoce desde que se abre. El commit de una fusión por squash no existe hasta que se fusiona: al generar el libro, `site` busca en `git log` el commit cuyo mensaje termina en «(#NN)» y lo enlaza. Nadie escribe un hash a mano.
