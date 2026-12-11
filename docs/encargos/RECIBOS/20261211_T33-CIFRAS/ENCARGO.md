# T33-CIFRAS · El auditor coteja las cifras con la cita de su marcador

Complejidad: alta (decide qué cifras llegan al usuario; cambia la batería de contradicciones)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Auditoría A01, hallazgo P1-1 (`docs/encargos/RECIBOS/20261211_A01-AUDITORIA/RESULTADO.md`): en `src/core/audit.ts` la comprobación de cifras (1) compara por sufijo, así que
  «5.000 euros» casa con «3.000 euros» (ambas leen `000 euros`), y (2) busca la cifra en **todo el texto del bloque**
  (`version.text`), así que «20 por ciento» pasa porque aparece en otro párrafo, aunque la cita dice 25.

## Lo que hay que hacer

1. Las cifras con dígitos de una línea se normalizan (separadores de miles y decimales, `%` y «por ciento») y se
   comparan como número completo, nunca por sufijo.
2. Se cotejan con **las citas vinculadas a su marcador** (reutiliza la vinculación de `src/core/citas.ts`), no con el
   bloque entero. Una cifra que no está en su cita → `cifra_sin_respaldo`.
3. Las cifras escritas con letras («nueve meses») quedan fuera de este control: las cubre la comprobación de
   implicación. Dilo en un comentario y en un test.
4. **Solo informe** (sin cambiar nada más): vuelve a auditar las respuestas reales guardadas en los informes de
   `eval/resultados/` que llevan `respuestas`, con la regla vieja y con la nueva, y cuenta cuántas líneas pasa a quitar
   la nueva. Es el coste en cobertura del arreglo.

## Archivos que puedes tocar

`src/core/audit.ts`, `src/core/citas.ts`, `tests/core/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo, a partir de las reproducciones de A01 (guiones en `/Users/fonsi/Documents/n8nJuridico-wt-auditoria-a01/tmp_codex/salidas/repro/tmp_codex/` y salidas junto a `docs/encargos/RECIBOS/20261211_A01-AUDITORIA/RESULTADO.md`; léelos y
  conviértelos en tests). Después, el cambio mínimo.
- Los tests no dependen del `.git` del repositorio (`docs/conocimiento/paginas/trampas-encargos.md`).
- Órdenes (todas a 0), con su salida pegada en RESULTADO.md: los tests del área, `pnpm typecheck`, `pnpm lint`,
  `GIT_DIR=/nonexistent` delante de los tests del área, y `pnpm verificar` (la cola es escribible desde tu sandbox).
- Prohibido llamar a la API de Anthropic o a la red.

## Aceptación

- RESULTADO.md, con «## Skills usadas», enumera cada punto → test → archivo:línea. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
