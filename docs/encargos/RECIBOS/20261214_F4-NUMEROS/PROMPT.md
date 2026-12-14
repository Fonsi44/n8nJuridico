# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# F4-NUMEROS · Los números de artículo y los importes no son fechas

Complejidad: media (una función pura y sus pruebas; la regla y el oráculo están cerrados en este encargo)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md, F4-FECHAS (reparación estrecha sobre main, fuera de la serie de letras)

## Antecedentes

- Incidencia #0152 (auditoría completa de Claude, 14/12): `fechasExplicitas` (`src/pipeline/plan.ts:51-67`) toma
  como año cualquier número aislado de cuatro cifras. `validarFechaDelPlan` (`:69-75`) exige entonces que la
  propuesta del planificador empiece por ese «año»; si no, devuelve `null` y `runQuestion` (`src/pipeline/run.ts:95`
  y `:363`) se abstiene con `fecha_por_precisar` sin buscar. «¿Qué dice el artículo 1902 del Código Civil?» y «multa
  de 3000 euros» se abstienen siempre: todo artículo a partir del 1000 y todo importe de 1000 a 9999.
- La línea F4-FECHAS (recibos `docs/encargos/RECIBOS/20261214_F4-FECHAS*`, la última G devuelta) rediseña la
  función de la fecha por la construcción de la pregunta. Su worktree G da el mismo `null` para 1902 (comprobado por
  Claude con tsx). Este encargo NO continúa F ni G y no abre letra H: parte de main y solo retira dos familias de
  falsos años. Lo demás de F4-FECHAS (fechas de actos, «Constitución de 1978», conflictos, ámbitos) queda fuera.
- Búsquedas: `rg -i "1902|cuatro cifras|importe" docs/` → sin antecedentes sobre artículos o importes (las únicas
  coincidencias de «1902» son partes de nombres de archivo como `20261214-190230`). `pjm search "1902"` → solo #0152.
  `eval/cases/v1.0.jsonl` y `v1.1.jsonl` no contienen «artículo NNNN» ni «NNNN euros» (grep de Claude), por eso la
  batería no lo detectó. `eval/cases/` está sellado: no se toca.
- No hay librerías nuevas ni API externas.

## Lo que hay que hacer

1. En `src/pipeline/plan.ts`, haz que `fechasExplicitas` deje de devolver un número aislado de cuatro cifras
   (la última alternativa del regex `temporal`, grupo `anio`) cuando:
   a. funciona como número de artículo: va justo después de «artículo», «artículos», «art.», «arts.» o «art»
      (mayúsculas o minúsculas, con o sin tilde en «artículo», con espacios), o forma parte de una enumeración
      que empieza así, con «,», «y» o «e» entre números («artículos 1902 y 1903», «arts. 1902, 1903 y 1904»);
   b. funciona como importe: va seguido, con o sin espacio, de «euros», «euro», «€» o «%».
   Solo cambia la rama del año aislado. Las fechas ISO, numéricas (d/m/aaaa) y literales («1 de enero de 2021»,
   «marzo de 2015») no cambian. Las demás menciones de años tampoco: «en 2015», «de 1978», «Ley 39/2015».
2. No cambies la firma ni el contrato de `validarFechaDelPlan` ni de `fechasExplicitas`, ni `run.ts`.
3. Oráculo cerrado. `validarFechaDelPlan(propuesta, '2026-12-14', [texto])` debe dar:

| # | texto | propuesta | resultado esperado | hoy en main |
|---|---|---|---|---|
| 1 | ¿Qué dice el artículo 1902 del Código Civil? | 2026-12-14 | 2026-12-14 | null |
| 2 | ¿Qué dice el artículo 1902 del Código Civil? | 1902-01-01 | 2026-12-14 | 1902-01-01 |
| 3 | ¿Qué establecen los artículos 1902 y 1903 del Código Civil? | 2026-12-14 | 2026-12-14 | null |
| 4 | Según los arts. 1902, 1903 y 1904 CC | 2026-12-14 | 2026-12-14 | null |
| 5 | ¿Prescribe la acción del Art. 1964 CC? | 2026-12-14 | 2026-12-14 | null |
| 6 | ¿Qué sanción corresponde a una multa de 3000 euros? | 2026-12-14 | 2026-12-14 | null |
| 7 | Una deuda de 1500 € | 2026-12-14 | 2026-12-14 | null |
| 8 | Un recargo del 2000 % | 2026-12-14 | 2026-12-14 | null |
| 9 | ¿Qué decía el artículo 1902 del Código Civil en 2015? | 2015-06-30 | 2015-06-30 | 2015-06-30 |
| 10 | ¿Qué decía el artículo 1902 del Código Civil en 2015? | 2026-12-14 | null | null |
| 11 | ¿Qué decía el artículo 1 del Estatuto en 2015? | 2026-12-14 | null | null |
| 12 | Ley 39/2015, artículo 21 | 2026-12-14 | 2026-12-14 | 2026-12-14 |
| 13 | ¿Qué dice el artículo 14 de la Constitución de 1978? | 2026-12-14 | null | null |
| 14 | ¿Qué decía el artículo 9 el 1 de enero de 2021? | 2021-01-01 | 2021-01-01 | 2021-01-01 |

   La fila 13 se queda en `null` a propósito (es del contrato F4-FECHAS); su prueba lleva un comentario que lo dice.
   El historial cuenta igual que la pregunta: repite las filas 1 y 6 con el texto en un mensaje anterior del usuario.
4. Recuento de impacto, sin red: un script de solo lectura en `tmp_codex/salidas/` que, para cada pregunta (y su
   historial de usuario) de `eval/cases/v1.0.jsonl` y `eval/cases/v1.1.jsonl`, compare
   `validarFechaDelPlan(hoy, hoy, mensajes)` entre main (`git show main:src/pipeline/plan.ts` en un archivo temporal)
   y la rama. Pon en RESULTADO el número de casos que cambian y sus ids; lo esperado es 0.

## Comprobación previa

Claude ejecutó sobre main (cd413cf) con `pnpm exec tsx` un script que importa `validarFechaDelPlan` de
`src/pipeline/plan.ts` con hoy = 2026-12-14:
`¿Qué dice el artículo 1902 del Código Civil?` → `null` con propuesta 2026-12-14; `multa de 3000 euros` → `null`;
`artículo 33 CE` → `2026-12-14`; `¿Qué dice el artículo 14 de la Constitución de 1978?` → `null`;
`¿Qué decía el artículo 1 del Estatuto en 2015?` → `null` con hoy y `2015-06-30` con 2015-06-30;
`Ley 39/2015 artículo 21` → `2026-12-14`. Son las columnas «hoy en main» de la tabla. `run.ts:363` convierte el
`null` en `abstain(state, 'fecha_por_precisar')` antes de `findEvidence`. Cotejo: los tres archivos permitidos cubren
la función y sus dos pruebas; las órdenes de «## Tests» son las mismas que comprueba la aceptación; ninguna cifra
sale de fuera de este texto salvo los recuentos del paso 4, que calcula Codex.

## Archivos que puedes tocar

src/pipeline/plan.ts
tests/pipeline/plan.test.ts
tests/pipeline/run.test.ts

## Tests

- `tests/pipeline/plan.test.ts`: `describe('validarFechaDelPlan: números que no son fechas')` con un `it.each` de las
  14 filas del oráculo (texto, propuesta y resultado exactos) y las dos filas de historial.
- `tests/pipeline/plan.test.ts`: una prueba de propiedad con fast-check (ya es dependencia del repo; compruébalo en
  `package.json`), 1.000 ejecuciones con semilla `20261214`: para cualquier N de 1000 a 9999 y cualquier marcador de
  artículo de la lista, «¿Qué dice el <marcador> N del Código Civil?» con propuesta hoy da hoy; y «multa de N euros»
  da hoy.
- `tests/pipeline/run.test.ts`: con el `setup()` existente, `runQuestion` para «¿Qué dice el artículo 1902 del Código
  Civil?» con el planificador devolviendo `refDate` de hoy NO se abstiene con `fecha_por_precisar`, llama a
  `connector.search` y la evidencia lleva `refDate` de hoy. Otra igual para «multa de 3000 euros».
- Las pruebas existentes de `fecha_por_precisar` (`tests/pipeline/run.test.ts:236-343`) siguen pasando sin cambios.
- Órdenes que deben salir a 0:
  `pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts tests/eval/run.test.ts`,
  `pnpm typecheck`, `pnpm lint`, y Stryker focal de `src/pipeline/plan.ts` al 85 % según las reglas del lanzador.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos.
- Las 14 filas del oráculo y las dos de historial dan exactamente el resultado esperado; las filas 9-14 no cambian
  respecto a main.
- Ninguna prueba existente se modifica para que pase; si una prueba existente tiene que cambiar, detente y explícalo
  en RESULTADO en vez de cambiarla.
- RESULTADO incluye el recuento del paso 4 (casos de v1.0 y v1.1 cuya fecha cambia, con ids) y la orden que lo produjo.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
