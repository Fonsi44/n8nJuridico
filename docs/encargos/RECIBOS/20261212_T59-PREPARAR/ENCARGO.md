# T59-PREPARAR · `preparar` se niega a reutilizar la rama de otra tarjeta o un worktree sucio (pjm #0006)

Complejidad: baja (una función pura y su llamada en herramientas/, solo Node y tests de herramientas)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: incidencia projectmem #0006 (fuera de los planes de docs/superpowers/plans/)

## Antecedentes

- Incidencia #0006 (`.projectmem/issues/0006-*.md`): `preparar` en `herramientas/codex.mjs:48-69` trata como
  reencargo cualquier rama `codex/<slug>` que ya exista, sea de quien sea. T58 tomó en silencio la rama
  `codex/redactor` de T37, con cambios sin comitear y una base del 11-12. El único aviso es la línea
  `reencargo: reutilizo …` (`herramientas/codex.mjs:58`).
- Reencargo legítimo: `preparar <TARJETA>B <slug>` con el mismo slug (`.claude/skills/integrar-encargo/SKILL.md`,
  paso 5). La tarjeta nueva comparte el identificador de la anterior: `T58-REDACTOR` → `T58B-REDACTOR`.
- Ramas que dos tarjetas usaron de forma legítima: `codex/auditoria` (T04, T16) y `codex/citas` (T03, T18). En los dos
  casos la segunda llegó después de integrar y borrar la rama, así que `existe` era falso y se creó una rama nueva.
  Esa vía no cambia.
- Búsquedas: `rg -i "reutilizo|reencargo" docs/` solo encuentra diffs antiguos y `T16-AUDITORIA/RESULTADO.md:15`
  («un reencargo puede acreditar un recibo anterior», otra cuestión). `pjm search "preparar reencargo rama"`:
  sin resultados.

## Lo que hay que hacer

1. En `herramientas/lib/codex.mjs`, una función pura `motivoReutilizacion({ tarjeta, rama, recibos, sucio })`, donde
   `recibos` es la lista de `INICIO.json` ya leídos (`{ tarjeta, rama, creado_utc }`) y `sucio` es la salida de
   `git status --porcelain` del worktree. Devuelve `null` si la reutilización es legítima, o un texto con el motivo.
   El motivo es uno de estos:
   - ningún recibo tiene esa `rama`: «la rama <rama> no tiene recibo; revísala a mano»;
   - el último recibo con esa `rama` (por `creado_utc`) es de una tarjeta cuyo identificador (`^[A-Z]\d+`, p. ej.
     `T58` en `T58-REDACTOR` y en `T58B-REDACTOR`) no es el de la nueva: «la rama <rama> es de <tarjeta dueña>»;
   - el worktree tiene cambios fuera de `tmp_codex/`: «el worktree <ruta> tiene cambios sin comitear».
2. En `preparar` (`herramientas/codex.mjs`), cuando `existe` y el worktree existe: lee los `INICIO.json` de
   `RECIBOS`, ejecuta `git status --porcelain` en el worktree, llama a la función y, si devuelve un motivo,
   `fallar(motivo)` **antes** de crear el directorio del recibo. Si devuelve `null`, el reencargo sigue como hoy.

## Comprobación previa

- Rojo observado por lectura, no por ejecución: `herramientas/codex.mjs:55-58` solo comprueba `existe`, `auditoria`
  y si existe el worktree. No lee ningún `INICIO.json` ni el estado del worktree, así que hoy cualquier tarjeta reutiliza
  cualquier rama. El caso real de T58 sobre T37 está en la incidencia #0006.
- `node --test herramientas/lib/codex.test.mjs` sobre `main` (586d81e): 31 pasan y 0 fallan. Ningún test cubre la
  reutilización.
- Compatibilidad: la función es pura, así que los tests no necesitan `.git` ni worktrees. La orden de «## Tests» es
  la que ejecuta el gancho de pre-commit.

## Archivos que puedes tocar

`herramientas/codex.mjs`, `herramientas/lib/codex.mjs`, `herramientas/lib/codex.test.mjs`, `tmp_codex/RESULTADO.md`.

## Tests

En `herramientas/lib/codex.test.mjs`, primero en rojo:
- rama de otra tarjeta (`T37-REDACTOR` dueña, nueva `T58-REDACTOR`) → el motivo nombra `T37-REDACTOR`;
- `T58-REDACTOR` dueña y nueva `T58B-REDACTOR`, worktree limpio → `null`;
- dos recibos con la misma rama: decide el más reciente por `creado_utc`;
- rama sin recibo → motivo «no tiene recibo»;
- worktree con `" M src/x.ts"` → motivo de cambios sin comitear; con solo `"?? tmp_codex/RESULTADO.md"` → `null`.

Órdenes, a 0 y pegadas en RESULTADO.md: `node --test herramientas/lib/*.test.mjs`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos.
- `preparar` no crea ningún directorio de recibo cuando se niega.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
