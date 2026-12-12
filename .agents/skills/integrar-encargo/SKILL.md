---
name: integrar-encargo
description: Úsala cuando termine un encargo de Codex, para auditarlo, escribir REVISION.md e integrar su rama en main. Solo para el coordinador (Claude).
---

# Auditar e integrar un encargo (D7, B2)

Detalle completo: `docs/conocimiento/paginas/encargos-codex.md`. Skills de apoyo: superpowers:receiving-code-review
y superpowers:verification-before-completion.

1. Lee `META.json` y `RESULTADO.md` del recibo. Confirma que solo cambiaron los archivos permitidos:
   `git -C <worktree> status --short`.
2. Repite tú las órdenes de «## Tests» en el worktree. Comprueba las mutaciones focales que indique el encargo
   (corte del 85 %): cada mutante superviviente es un test que falta o un mutante equivalente que
   hay que justificar en REVISION.md. No mutes a mano (D27).
   Revisa el diff contra el plan, la spec y las Global Constraints.
3. Anota lo aprendido (para escribirlo en el paso 7 en su página de `docs/conocimiento/paginas/` o en DECISIONES,
   nunca solo al recibo): `integrar` exige main limpio, así que no edites páginas versionadas antes de integrar.
4. `REVISION.md` lleva `integrar la rama: SÍ|NO`, los hallazgos P1/P2/P3 y la línea
   `Aprendido: [[página]] | Dnn | nada nuevo` (el lint la exige).
   Añade `## Commit` con el asunto `<TARJETA>: …` en la primera línea y el cuerpo (por qué, qué y pruebas).
5. Si es NO: `preparar <TARJETA>B <slug>` con los hallazgos en el ENCARGO.
6. Si es SÍ, ejecuta desde main `node herramientas/codex.mjs integrar <TARJETA>…` en orden.
   Para cambios del coordinador pasa `--autor-claude 'ruta,otra ruta'` (D33).
   Completa el borrador de revisión si se detiene. El comando valida todos los mensajes antes de comitear,
   añade los trailers, rebasa sobre la punta anterior y verifica una vez en modo push. Solo avanza main
   y cierra los worktrees si pasa la verificación y cada archivo puntuable alcanza el 85 %.
   Si hay un conflicto o falla una comprobación, revisa la salida y reduce el lote si hace falta.
   Si el producto ya estaba verificado (solo cambió `docs/`), no hay informe nuevo de Stryker: hasta que `integrar`
   lo admita (T51), integra ese lote documental a mano.
7. Si cambió el lockfile, ejecuta `pnpm install --frozen-lockfile` en main. Escribe lo aprendido del paso 3, marca
   las casillas en el plan y comitea los docs y recibos.
8. `git push` (el pre-push verifica) y vigila la CI: `gh run watch <id> --exit-status`.
9. Registra en projectmem lo que importe: `pjm note`, `pjm decision`, `pjm fix`.
