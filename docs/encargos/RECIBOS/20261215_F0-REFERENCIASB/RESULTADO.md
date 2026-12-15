# F0-REFERENCIASB

## Skills usadas

- superpowers:test-driven-development para reproducir los tres hallazgos antes de editar el producto y ampliar los controles con datos inventados.
- superpowers:verification-before-completion para comprobar la suite focal, la de producto, los informes completos de mutación y los dos diffs.

## Bloqueado

Sin bloqueos pendientes. El primer intento de prueba falló al intentar pnpm reinstalar dependencias desde el registro. Tras comprobar la igualdad de los lockfiles, recuperé las dependencias locales del repo principal y desactivé la reinstalación automática. Usé la cola de trabajo pesado del worktree.

## Cambiado

- `eval/referencias.ts` exige una decisión atestada por entrada, selecciona por dato e identidades verificadas de todos los soportes, comprueba posición de anclas y reconoce cabeceras con sangría sin modificar los bytes.
- `tests/eval/referencias.test.ts` adapta el lector ficticio y prueba permutaciones, ambigüedad, colisiones de identidad, controles de decisión y posiciones UTF-8.

## Encontrado

- En el acumulado, Brojo2 reprodujo los tres hallazgos D32. Fallaron cuatro pruebas y pasaron 31. El soporte fijo primero produjo `regla`. Ambas suplantaciones de respuesta se aceptaron y también la cabecera con sangría. Brojo3 corresponde al contrato de pruebas ampliado antes de implementar la atestación.
- El lector de desarrollo conserva `reglas` como única colección de atestaciones revisadas. Cada registro requiere código, entrada pública completa y decisión explícita. Los tres tipos con evidencia contienen la regla. Los controles solo añaden imposibilidad o norma ausente. El lote verifica la clase de todos sus pares antes de leer bloques.
- La continuidad compara norma y bloque con multiplicidad, con independencia del orden. Para elegir fila se respeta el orden recibido y se incluyen redacción y disposición. El literal, la función y la conclusión se contrastan después de resolver la unicidad.
- En alternativas con varios pasajes se requieren índices privados de anclas para cotejarlos con los revisados. Con un pasaje pueden omitirse porque los cuatro índices solo pueden valer 1. La atestación sigue siendo independiente de la declaración privada.
- Solo datos sintéticos, sin adaptador de actos oficiales ni uso de API. Verificación local con la base efímera de herramientas/verificar.mjs en el Postgres Docker de 127.0.0.1:5433. Sin cambios en el índice de Git.

### Comprobaciones

- Bverde pasó 40 de 40. Bverificar terminó con 89 archivos de pruebas, 2208 pruebas aprobadas y 3 omitidas. El detector de duplicación informó de dos coincidencias en archivos ajenos al encargo.
- La primera llamada a Instrumenter falló por faltar info en el logger auxiliar. Se corrigió el auxiliar y se repitió. `tmp_codex/instrumentarB.mjs` usa la versión instalada, la fuente completa con mutate=true, el campo mutants y los valores del esquema de configuración focal. `tmp_codex/cotejarB.mjs` comprueba ajustes efectivos, fuente exacta y multiconjuntos por tramo y global de ruta, inicio y fin (línea y columna), operador y reemplazo. Solo se excluyen errores de compilación del denominador. Solo Killed suma al numerador.
- La primera pareja de tramos cotejada dio 388/413. Sobrevivieron mutaciones de continuidad y fecha de referencia porque otros controles podían producir el rechazo. Aislé el error de correspondencia y el de continuidad antes de leer, añadí permutación en una sola alternativa y redacción incorrecta con soporte fijo. Repetí ambas tandas completas. Ya no sobreviven esos cuatro mutantes.
- Bverde2 pasó 41 de 41. Bverificar2 pasó con 89 archivos, 2209 pruebas aprobadas y 3 omitidas. Ambos git diff --check terminaron con código 0.
- Informes finales Bfinal1.json y Bfinal2.json frente a integraB.json, cotejados con cotejarBfinal.mjs en tmp_codex. Coinciden los 590 mutantes, incluidos 64 multilínea. Sin tiempos agotados ni mutantes sin cobertura.

| Líneas | Duración | Muertos | Supervivientes | Error de compilación | Puntuables | Muertos/puntuables |
|---|---|---|---|---|---|---|
| 1–182 | 121 s | 212 | 11 | 97 | 223 | 95,07 % |
| 183–322 | 98 s | 180 | 10 | 80 | 190 | 94,74 % |
| Total | 219 s | 392 | 21 | 177 | 413 | 94,92 % |

## Órdenes ejecutadas

Nombre de salida en tmp_codex/salidas, código, duración en segundos enteros y orden. Consultas de lectura agrupadas por paso.

```text
entorno 0 <1s export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0
previa 0 <1s test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local
lecturas 0 <1s por consulta, ctx_execute con sed, grep, rg, head, tail, wc y git show --stat 825a3b3 sobre instrucciones, guía Vitest, skills, contrato, recibo, D32, configuración, código y pruebas
memoria 0 <1s cd /Users/fonsi/Documents/n8nJuridico && pjm search "F0-REFERENCIAS" | head -3
diagnóstico 1 <1s ls -l node_modules/.bin/vitest y búsqueda de opciones de reinstalación en .npmrc
lock 0 <1s cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml
recuperación 0 <1s export pnpm_config_verify_deps_before_run=false PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false N8N_PESADO_DIR="$PWD/tmp_codex/pesado"
ediciones 0 <1s por tanda, cat y python3 para pruebas y producto, cat y sed para auxiliares de tmp_codex
Brojo 1 79s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
Bdeps 0 29s timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
Brojo2 1 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
Brojo3 1 2s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
Bverde 0 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
Bverificar 0 19s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
Bfocal 0 0s node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/eval/referencias.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
Binventario 1 0s node tmp_codex/instrumentarB.mjs
Binventario2 0 0s node tmp_codex/instrumentarB.mjs
Btramo1 0 172s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-182 tmp_codex/focal.json
Btramo1cp 0 0s cp reports/mutation/mutation.json tmp_codex/Btramo1.json
Btramo2 0 205s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:183-322 tmp_codex/focal.json
Btramo2cp 0 0s cp reports/mutation/mutation.json tmp_codex/Btramo2.json
Bcotejo 0 0s node tmp_codex/cotejarB.mjs
Bdiff 0 0s git diff --check
Bcached 0 0s git diff --cached --check
Bverde2 0 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
Bverificar2 0 21s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
Bfinal1 0 121s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-182 tmp_codex/focal.json
Bfinal1cp 0 0s cp reports/mutation/mutation.json tmp_codex/Bfinal1.json
Bfinal2 0 98s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:183-322 tmp_codex/focal.json
Bfinal2cp 0 0s cp reports/mutation/mutation.json tmp_codex/Bfinal2.json
Bcotejofinal 0 0s node tmp_codex/cotejarBfinal.mjs
Bdiff2 0 0s git diff --check
Bcached2 0 0s git diff --cached --check
inspección 0 <1s por consulta, node -e sobre supervivientes de informes, git diff --stat, git status --short
```

Siguiente paso: auditar el acumulado y el contrato de anclas y decisiones antes de integrar.
