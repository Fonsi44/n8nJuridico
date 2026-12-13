# G-CLAVES-RETENCION · 13/12/2026 · HEAD 9f5a9dc

## Skills usadas

- superpowers:using-superpowers para seleccionar las guías. Las tres skills del repositorio reservan al coordinador el encargo, la integración y el cierre de sesión.
- superpowers:test-driven-development para comprobar el fallo por módulo ausente antes de implementar.
- superpowers:systematic-debugging para identificar el motivo del rojo y comprobar el alcance real de Vitest con y sin separador.
- superpowers:verification-before-completion para contrastar ambas zonas, cobertura y estados individuales de Stryker.

## Bloqueado

Nada pendiente dentro de la tarjeta. La verificación general declaró una prueba omitida.

## Cambiado

- src/expediente/claves/retencion.ts — política estricta, categorías derivadas de los cinco campos y cálculo UTC con validación en cada llamada.
- tests/expediente/claves/retencion.test.ts — 18 pruebas sintéticas de campos, ventanas, fechas, errores, independencia entre despachos e inmutabilidad.
- tmp_codex/RESULTADO.md — recibo de ejecución.

## Encontrado

- La única relación entre campos es copiasClaves < copiasDatos. Los 35 y 30 días son parámetros obligatorios del despacho sin valores predeterminados. El límite de Date se comprueba al calcular el vencimiento. Se usa el mensaje fijo «Retención inválida» para no revelar entradas.
- Los plazos sintéticos de 0, 30 y 35 días desde 2024-12-31T23:30:00.000Z dieron 2024-12-31, 2025-01-30 y 2025-02-04 a la misma hora UTC en ambas zonas. Sin atribución de efecto jurídico.
- Se acredita la validación y el cálculo. Quedan fuera la programación y ejecución de copias o borrados, la persistencia, el Llavero y la restauración. La categoría registros es general. El registro independiente de borrados debe conservarse al menos durante copiasDatos y sus marcas deben aplicarse antes de servir una restauración. Estas pruebas no acreditan ninguno de esos controles.
- El separador de las órdenes solicitadas hizo que Vitest ejecutara la suite general. Repetí sin separador para verificar el archivo aislado. La verificación usó el flujo local de entornoPostgres para base temporal verif_ en Docker 127.0.0.1:5433. jscpd señaló siete líneas de cache/migrate.ts e indice/cargar.ts, fuera del encargo.

## Órdenes ejecutadas

TMPDIR apuntó a tmp_codex. Salidas en tmp_codex/salidas/. Límite de 280 segundos por ejecución de pruebas y controles.

| Orden o consulta | rc | Evidencia |
|---|---:|---|
| mkdir -p tmp_codex/salidas, git status --short, git rev-parse --short HEAD | 0 | Inicio limpio, 9f5a9dc |
| cat, head, tail, sed y rg sobre AGENTS.md, mapa, trampas, plan, spec, decisiones, skills, memoria, borrado.ts, configuraciones y herramientas | 0 | D7, D33, D35 y aislamiento revisados |
| rg por encabezados de decisiones | 1 | Se localizaron por filas de tabla con rg, rc 0 |
| rg -n 'G-CLAVES-RETENCION\|ventana.*copias' docs/superpowers | 0 | Separación de persistencia |
| rg -n 'retencion\|politicaRetencion\|vencimiento' src/expediente/claves tests/expediente/claves | 1 | Sin módulo previo |
| pjm brief, pjm search "retención", pjm precheck src/expediente/claves/retencion.ts desde el principal | 0 cada una | Sin coincidencias ni avisos |
| ls de node_modules local y ruta numerada de guía Next | 1 | Ausentes al buscar. Se localizó app/guides/testing/vitest.md con rg y se leyó con head, rc 0 |
| node -v, pnpm -v, pnpm exec vitest --version | 0 | Node 24.22.2, pnpm 12.8.1, instalación automática y Vitest 5.1.2 |
| cat > tests/expediente/claves/retencion.test.ts | 0 | Pruebas primero |
| TZ=UTC GIT_DIR=/nonexistent pnpm test -- tests/expediente/claves/retencion.test.ts | 1 | rojo.txt, Cannot find module ../../../src/expediente/claves/retencion |
| cat > src/expediente/claves/retencion.ts | 0 | Implementación |
| TZ=UTC GIT_DIR=/nonexistent pnpm test -- tests/expediente/claves/retencion.test.ts | 0 | 1264 pasaron, 108 omitidas |
| TZ=Europe/Madrid GIT_DIR=/nonexistent pnpm test -- tests/expediente/claves/retencion.test.ts | 0 | 1264 pasaron, 108 omitidas |
| TZ=UTC GIT_DIR=/nonexistent pnpm test tests/expediente/claves/retencion.test.ts | 0 | 18/18 |
| TZ=Europe/Madrid GIT_DIR=/nonexistent pnpm test tests/expediente/claves/retencion.test.ts | 0 | 18/18 |
| pnpm verificar --sin-mutantes | 0 | Tipos, lint, cobertura y duplicados. 72 archivos, 1371 pruebas pasaron y 1 omitida |
| pnpm mutar --mutate src/expediente/claves/retencion.ts | 0 | 100 % frente a 85 % exigido, solo esta fuente |
| grep y node -e sobre salidas, coverage/coverage-final.json y reports/mutation/mutation.json | 0 | 15/15 sentencias, 2/2 funciones, 4/4 ramas. 12 mutantes eliminados, 7 CompileError excluidos, 0 supervivientes |
| git diff --check y git status --short | 0 | Dos archivos nuevos sin añadir al índice. El diff no incluye archivos nuevos sin seguimiento |

Siguiente paso: auditoría del coordinador e integración sin alterar los controles de persistencia.
