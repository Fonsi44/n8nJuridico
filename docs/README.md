# Mapa de la documentación

Todo lo que se decide, se aprende o se encarga queda aquí, en Markdown, versionado con git.
Adaptado del «segundo cerebro» de corpushonduras, en versión ligera (decisión D8).

## Dónde va cada cosa

| Qué | Dónde | Cómo |
|---|---|---|
| Decisión del propietario o técnica | [DECISIONES.md](DECISIONES.md) | Una fila: Id, Fecha, Quién, Regla. Con cita literal si es del propietario. Si cambia, se reescribe su fila; el porqué va en el commit. |
| Término del dominio | [GLOSARIO.md](GLOSARIO.md) | Una línea por término. |
| Algo aprendido y comprobado (API, fuente, herramienta) | `conocimiento/paginas/<slug>.md` | Frontmatter `titulo`, `fuentes`, `actualizado`. Máximo 60 líneas. Enlaces `[[slug]]`. |
| Error ya visto y su arreglo | `conocimiento/paginas/errores/<slug>.md` | Frontmatter `titulo`, `patron`, `causa`, `arreglo`, `actualizado`. |
| Diseño aprobado | `superpowers/specs/` | Lo escribe el brainstorming; no se toca sin aprobación. |
| Plan de implementación | `superpowers/plans/` | Tareas TDD. Las casillas se marcan al integrar. |
| Encargo a Codex y su recibo | `encargos/RECIBOS/<AAAAMMDD>_<TARJETA>/` | Solo `ENCARGO.md`, `INICIO.json`, `PROMPT.md`, `codex_salida.log`, `RESULTADO.md`, `codex.diff`, `META.json` y `REVISION.md`; nada de scripts. Ver [[encargos-codex]]. |
| Ciclo de trabajo que se repite | `.agents/skills/<nombre>/SKILL.md` (≤ 60 líneas, `name` = carpeta) | Guía corta que remite a su página; `.claude/skills` es un enlace a esa carpeta. |
| Algo que debe cumplirse siempre | Un test o una comprobación en `herramientas/` | No un texto: un texto se olvida. |

El índice de páginas, [conocimiento/indice.md](conocimiento/indice.md), lo genera
`node herramientas/saber.mjs indice`. `node herramientas/saber.mjs lint` comprueba frontmatter,
fuentes locales y enlaces. Para buscar: `rg -i "<tema>" docs/`.

## Reglas

- Topes que comprueba `saber.mjs lint`, con aviso desde el 80 %: CLAUDE.md ≤ 40 líneas sin contar el
  bloque de projectmem; DECISIONES.md ≤ 30 filas (al acercarse, se fusionan las que se solapan).
- Los documentos dicen solo lo vigente: nada de tachados (`~~`) ni `sustituye a` (D25; lo comprueba el lint).
  Lo anterior está en git.

- Antes de investigar algo, busca si ya está: `rg -i "<tema>" docs/`.
- Lo verificado lleva su fuente (ruta del repo, URL oficial o ruta absoluta de otro proyecto local;
  el lint solo comprueba las del repo) y la fecha de la comprobación.
- Lo que no está verificado se dice («sin verificar»), no se omite.
- Esta documentación es **memoria del desarrollo**. El chat nunca responde desde aquí: responde
  solo con evidencia oficial recuperada y verificada en el momento (ver D10).
- projectmem (`.projectmem/`) es el registro de eventos de sesión. Las decisiones se anotan en
  los dos sitios: `add_decision` y una fila en DECISIONES.md.
