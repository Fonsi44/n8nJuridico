---
titulo: Auditoría cruzada, Codex audita a Claude (D33)
fuentes: [herramientas/lib/auditoria.mjs, herramientas/codex.mjs, docs/DECISIONES.md]
actualizado: 2026-12-18
---

- `node herramientas/codex.mjs auditar` inicializa `docs/encargos/AUDITADO_HASTA` con el commit raíz
  si falta. Si hay pendientes, prepara el siguiente `A<nn>-AUDITORIA` con el rango fijado a hashes,
  pide una auditoría de solo lectura y muestra la orden `lanzar`. Si ya está al día, imprime «nada que auditar».
- Se auditan los commits desde la marca hasta HEAD. En un commit mixto, añade al bloque final de trailers
  `Autor-codigo: codex` y `Autor-claude: docs/ci.md, docs/ganchos.md`. Indica rutas exactas del commit,
  relativas a la raíz, separadas por comas. También puedes repetir `Autor-claude:`; usa un commit separado
  para rutas que contengan comas. El encargo lista las rutas de Claude que debe auditar. Si alguna
  ruta declarada está vacía o falta en el commit, se audita el commit completo.
- Quedan fuera los marcados solo con el trailer de autoría `Autor-codigo: codex` y los que solo tocan
  memoria regenerada (excepto `.projectmem/plan.md`, que edita Claude), entregas o revisiones de Codex,
  recibos de auditoría o la marca. Los cambios de `ENCARGO.md` de encargos ordinarios se auditan,
  igual que los commits que mezclan rutas excluidas con cambios auditables.
- El autor corrige y el auditor verifica el arreglo. Registra la confirmación en una línea
  `verificado: SÍ` en el `REVISION.md` del recibo de auditoría. Ejecuta
  `node herramientas/codex.mjs auditado <hash>` para avanzar la marca. El rango del `ENCARGO.md`
  del recibo debe incluir el destino y cubrir todos los pendientes hasta ese commit.
  La marca la escribe `escribirMarca` (`lib/auditoria.mjs`): cerrojo `wx`, relectura de la marca y renombrado
  atómico. Si otra sesión tiene el cerrojo o la marca cambió, falla sin tocarla.
  Solo se acreditan los commits **listados** en ese `ENCARGO.md`, no todo el rango. Un encargo terminado
  (`META.json`) sin `REVISION.md` no cuenta como «en curso» en el gancho de cierre.

Ver [[encargos-codex]].
