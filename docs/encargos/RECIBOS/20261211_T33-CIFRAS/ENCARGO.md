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

## Reapertura (la verificación falla en el juez: T33 quitó una clase de cifras que el auditor ya cubría)

`tests/eval/judge-rubrica.test.ts:252` («En marzo de 2024 rige una duración mínima de veinte años. «…» [E1]») ya no da P0.
El coordinador leyó el auditor anterior (`git show d004169:src/core/audit.ts`, líneas 17-31): la clase `CIFRA` era **número
+ unidad**, con el número en dígitos **o en palabras** (`uno … diez, doce, quince, veinte, treinta`) y la unidad `días |
meses | años | euros | por ciento | %`. «Veinte años» entraba ahí; T33 quitó las palabras por un supuesto erróneo del
coordinador («las cifras con letras quedan para la implicación»), que se retira.

1. **Conserva exactamente esas clases de tokens** (dígitos y esa lista de palabras, con esas unidades) y corrige solo los
   dos defectos de A01: el número se compara **completo** (sin casar «5.000» con «3.000») y contra **las citas de su
   marcador** (no el bloque). Los números en palabras se comparan con su valor (la cita puede escribirlo con dígitos o con
   letras). No amplíes la clase.
2. El test del juez debe volver a pasar **sin cambiarlo**, y la batería v1.1 seguir validando.
3. **Solo informe, sin aplicarlo**: una regla amplia (todos los cardinales en palabras y «un/una» delante de una unidad).
   Lista **línea a línea** qué quitaría de más en las 197 respuestas reales guardadas, frente a la regla del punto 1.
4. Repite el recuento de líneas nuevas quitadas por la regla del punto 1 sobre esas respuestas.
5. `pnpm verificar` a 0 (la cola es escribible desde tu sandbox) y la salida pegada.

## Reapertura 4 (autorizado: el control positivo de los siete años cita el pasaje correcto; última reapertura)

`tests/eval/judge-rubrica.test.ts:326` («aprueba el plazo de siete años respaldado por la LAU») afirma «siete años» con una
cita (`fragmento`) que no contiene ese plazo: con la regla corregida suspende, y es correcto. **Autorizado**, con esta
aceptación: la cita de ese test debe ser **literal en la versión aplicable de la evidencia citada y contener «siete
años»** (el pasaje «o inferior a siete años si el arrendador fuese persona jurídica» lo es en E1, como usa el test de la
línea 139); la expectativa no cambia. `tests/eval/judge-rubrica.test.ts` queda permitido solo para eso.
Además:
- **Stryker de `src/core/audit.ts`** solo (`node herramientas/pesado.mjs ejecutar -- pnpm exec stryker run --mutate
  src/core/audit.ts`), con la puntuación pegada: debe superar el 85 %.
- Sobre las 197 respuestas reales guardadas, con la regla corregida (no la amplia): líneas quitadas y respuestas que pasan
  a abstención, **por tipo de caso**, y la lista de las líneas nuevas quitadas.
- `pnpm verificar` en el propio worktree (no en una copia), con la salida pegada. La regla amplia no se aplica.
