# F0-LOCUCIONESB · #0186 y #0206

## Skills usadas

- `superpowers:test-driven-development` para ejecutar la matriz nueva en rojo sobre el acumulado y aplicar la corrección mínima del parser.
- `superpowers:verification-before-completion` para comprobar los recuentos en Vitest y Stryker, el oráculo, el producto en Postgres temporal y el inventario de mutación.

## Bloqueado

- Ningún bloqueo pendiente. La cola predeterminada devolvió `EPERM` al crear sus tickets. El reintento usó el mismo gestor con `N8N_PESADO_DIR="$PWD/tmp_codex/pesado"`.

## Cambiado

- `src/pipeline/plan.ts` reconoce el porcentaje ante barras pegadas o separadas y exige una unidad monetaria para interpretar el sufijo como período válido.
- `tests/pipeline/plan.test.ts` fija el fallo con ambas propuestas y cruza unidades, espaciado y sufijos con controles de porcentaje sin barra, locuciones, cantidades, alternativas, decimales, artículos y fechas completas.

## Encontrado

- Rojo sobre el blob acumulado `3015ecf`. De 167 pruebas fallaron cuatro. La barra pegada con propuesta coincidente devolvió `3000-01-01`. La barra separada devolvió hoy con ambas propuestas. El control de sufijo vacío también falló. La barra pegada con propuesta distinta ya devolvía `null`.
- Verde final con el reloj en `2026-12-14`. Vitest focal puro, Vitest focal con Postgres temporal y ejecución en seco de Stryker ejecutaron 167 pruebas cada uno. El oráculo completó 2408 controles sin discrepancias. Pasaron las propiedades acumuladas de #0206.
- La primera verificación completa señaló complejidad 11 en la función de la matriz. Agrupé las dos expectativas dependientes de la unidad en una sola condición y repetí la verificación y los seis tramos.
- `pnpm verificar --sin-mutantes` pasó en 88 archivos con 2218 pruebas aprobadas, 3 omitidas y 100 % de cobertura de `plan.ts`. El analizador de duplicados informó dos coincidencias en el producto y devolvió código 0.
- El acumulado preparado tiene los blobs `3015ecf` y `57b79d6`. Los cambios de este encargo quedan en el árbol de trabajo. Los blobs finales son `6b81d2f` para el parser y `d281eec` para las pruebas.

- El cotejo final verificó los 344 mutantes de `Instrumenter.instrument()` contra los seis informes por fuente, ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluyó 17 mutantes multilínea. Murieron **292 de 302 mutantes puntuables (96,69 %)**. El denominador incluye nueve supervivientes y un error de ejecución y excluye 42 errores de compilación. El tramo 1–50 devolvió código 1 por su umbral individual y su informe quedó completo y cotejado.

## Órdenes ejecutadas

- Lectura de AGENTS.md, docs/README.md, antecedentes de mesa, regla del oráculo, guía de Vitest de Next y ambas skills. Código 0.
- Consulta `timeout -k 8 20 pjm search '#0186'` desde el repositorio principal. Código 0, aproximadamente 2 s.
- Rojo con `timeout -k 8 280 env GIT_DIR=/nonexistent node node_modules/vitest/vitest.mjs run --config tmp_codex/vitest.focal.mts`. Código 1, 453 ms de Vitest, 4 fallidas y 163 aprobadas.
- La orden de estado del gestor local devolvió código 0. Los reintentos conservaron su gestión de turnos, con `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS` a cargo del gestor.
- Las órdenes y tiempos de la cola predeterminada están en `tmp_codex/salidas/locucionesb/ordenes.txt`. Los del primer reintento y el diagnóstico de ESLint están en `ordenes-reintento.txt` y `verificar-local.txt` en la misma carpeta.

Registro final de órdenes, códigos de salida y duración. Las salidas completas y los seis JSON están en `tmp_codex/salidas/locucionesb/final/`.

```text
entorno rc=0 0s bash -c test\ \!\ -e\ .env.local\ \&\&\ test\ \!\ -L\ .env.local\ \&\&\ test\ \!\ -e\ web/.env.local\ \&\&\ test\ \!\ -L\ web/.env.local 
focal-puro rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node node_modules/vitest/vitest.mjs run --config tmp_codex/vitest.focal.mts 
oraculo rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs 
focal-producto rc=0 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts 
verificar rc=0 15s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes 
diff rc=0 0s git diff --check 
cached rc=0 0s git diff --cached --check 
seco rc=0 14s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/pipeline/plan.ts tmp_codex/focal.json 
inventario rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/inventario-b-final.mjs 
mutar-1-50 rc=1 27s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:1-50 tmp_codex/focal.json 
mutar-51-52 rc=0 35s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:51-52 tmp_codex/focal.json 
mutar-53-59 rc=0 28s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:53-59 tmp_codex/focal.json 
mutar-60-97 rc=0 30s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:60-97 tmp_codex/focal.json 
mutar-98-107 rc=0 36s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:98-107 tmp_codex/focal.json 
mutar-108-121 rc=0 24s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:108-121 tmp_codex/focal.json 
cotejo rc=0 0s timeout -k 8 280 python3 tmp_codex/cotejar-b-final.py
```

Cotejo por tramo.

```text
1-50 cotejado 36 {'CompileError': 12, 'Killed': 15, 'RuntimeError': 1, 'Survived': 8}
51-52 cotejado 81 {'Killed': 80, 'Survived': 1}
53-59 cotejado 66 {'CompileError': 1, 'Killed': 65}
60-97 cotejado 68 {'CompileError': 21, 'Killed': 47}
98-107 cotejado 70 {'CompileError': 1, 'Killed': 69}
108-121 cotejado 23 {'CompileError': 7, 'Killed': 16}
Inventario cotejado 344/344, multilínea 17.
292/302 muertos (96.69 %), {'CompileError': 42, 'Killed': 292, 'RuntimeError': 1, 'Survived': 9}
```

Siguiente paso: auditar e integrar F0-LOCUCIONESB sobre el acumulado.
