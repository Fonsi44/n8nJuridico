---
titulo: Calidad del código con herramientas probadas (D27)
fuentes: [package.json, stryker.config.json, .jscpd.json, knip.json, vitest.config.ts, eslint.config.mjs, https://stryker-mutator.io/docs/stryker-js/vitest-runner/]
actualizado: 2026-12-11
---

`pnpm verificar` (pre-push y CI) = Postgres sano + typecheck + lint + `test:cobertura` + `duplicados` + `mutar`.

Arranca Docker (`colima start`) antes de verificar en local o hacer push. La verificación usa `docker-compose` para
levantar `db`, espera hasta 60 s al healthcheck y usa la `DATABASE_URL` de `.env.example`. GitHub Actions suministra
su propio servicio Postgres 17. Los tests de integración aplican las migraciones que necesitan.
Con `N8N_VERIFICAR=1`, Vitest falla si falta `DATABASE_URL`. En el uso diario de `pnpm test`, los casos de Postgres
pueden saltarse si no se ha configurado la URL.

| Qué mide | Herramienta | Umbral |
|---|---|---|
| Funciones simples | regla `complexity` de ESLint | ≤ 10 por función |
| Código probado | cobertura v8 de Vitest (`pnpm test:cobertura`) | ≥ 90 % por archivo de `src/` |
| Duplicados | jscpd 5 (`pnpm duplicados`) sobre `src/` y `herramientas/` | ≤ 1 % (50 tokens) |
| Propiedades que siempre se cumplen | fast-check 4 + `@fast-check/vitest` (`test.prop`) | 100 casos generados por propiedad; el fallo se reduce al caso mínimo |
| Tests que de verdad prueban | Stryker 10 + vitest-runner + typescript-checker (`pnpm mutar`) | corte del 85 % |
| Código o dependencias sin usar | knip 6 (`pnpm sin-usar`) | bajo demanda, antes de borrar o mover |

## Trampas comprobadas (2026-12-11)
- **Stryker con pnpm**: no encuentra sus plugins por sí solo (busca en su carpeta aislada de `.pnpm`), así que
  van en `plugins` de forma explícita.
- **Stryker copia el proyecto a un sandbox** y falla con el enlace simbólico `.claude/skills` (ENOTSUP), así que
  `ignorePatterns` excluye lo que no es código.
- **La caché incremental de Stryker engaña**: dio por superviviente un mutante que un test nuevo ya mataba.
  Está desactivada (`incremental: false`); con este tamaño, la ejecución completa tarda unos 16 s.
- **Primera medición**: 75,7 % en el código de T01 y T02. Los tests añadidos (versión retroactiva,
  texto antes o después del marcador, mensajes de error) la subieron a 94,3 %. Los 4 supervivientes que quedan son
  equivalentes: `>=` dentro de un `if` que ya excluye la igualdad, `\S*$` tras un `trim` y `\s` en lugar de `\s+`,
  que el margen `{0,200}` absorbe.
- **knip** señala como sin usar las dependencias que se instalaron para tareas posteriores. No se borra nada sin
  comprobar el plan.
- **Comparar texto jurídico por subcadena engaña**: «30 días» está dentro de «130 días». Las cifras del auditor
  (T04) se buscan como palabra completa, con los bordes `(?<![\p{L}\p{N}])` y `(?![\p{L}\p{N}])`.
- **fast-check encuentra lo que nadie escribe a mano** (H02): `normalizeText` no era idempotente con `<<>>` y la
  vigencia dependía del orden de las versiones con fechas idénticas. Una propiedad que falla se deja en `test.skip.prop`
  con su contraejemplo hasta que se decide.
- **El juez también se mide** (T12): Stryker y la cobertura incluyen `eval/`. Una cobertura de ramas alta no basta: con el
  97 % de ramas, `judge.ts` dejaba vivos 93 mutantes (68 %).

## Convertir mutantes pendientes en encargos

- `pnpm mutar` genera `reports/mutation/mutation.json`. Ejecuta
  `node herramientas/mutantes.mjs [informe]` desde la raíz para obtener por stdout un
  borrador de `ENCARGO.md`. Si hay pendientes, guarda el borrador y pásalo al recibo
  que crea `node herramientas/codex.mjs preparar <TARJETA> <slug>`. Completa la lista
  de archivos permitidos y las órdenes de prueba antes de lanzarlo.
- El borrador agrupa los supervivientes y los mutantes sin cobertura por archivo.
  Indica la línea, el mutador, el código original y el reemplazo. Usa la cobertura del
  informe para localizar un test y, si falta, busca un test homónimo. Si no quedan
  pendientes, imprime «nada que matar» y sale a 0.
- `pnpm mutar:herramientas` toma un turno exclusivo en la cola común y ejecuta
  `node --test herramientas/lib/*.test.mjs` para mutar las librerías. El runner de
  comandos comprueba el estado de salida de la suite y carece de cobertura por test.
  Pasa `tmp_codex/salidas/mutacion-herramientas.json` a `mutantes.mjs` para revisar sus pendientes.
  El corte inicial es 70 % y la medición se ejecuta por separado de `pnpm verificar`.
