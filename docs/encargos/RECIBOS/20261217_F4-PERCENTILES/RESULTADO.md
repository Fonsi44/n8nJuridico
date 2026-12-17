# F4-PERCENTILES · Registro provisional

## Skills usadas

- superpowers:using-superpowers y superpowers:test-driven-development para elegir el ciclo y confirmar el rojo antes del producto.
- superpowers:verification-before-completion para exigir evidencia de la focal, la general y la mutación.
- cierre-de-sesion en su modalidad Codex, con registro local. encargo-codex e integrar-encargo son del coordinador.

## Bloqueado

Pendientes verificación tras refactorización y mutación. Context-mode no accede al socket de Colima. Las pruebas se ejecutan por la terminal autorizada con el verificador, la cola compartida sin cambios y las salidas en tmp_codex/salidas.

## Cambiado

- eval/run.ts — Acumulador de tokens por réplica, cierre de cada intento en finally y resumen por rango superior después del drenaje. Solo se añade tokensSalidaVerificador a la raíz.
- tests/eval/run.test.ts — Cobertura de proveedor y liquidación, #0287, trazas, rangos 100 y 101, mezcla, reintentos, concurrencia, cierres, rechazo, corte, informes y aislamiento.
- tmp_codex/RESULTADO.md — Registro de ejecución y límites para el coordinador.

## Encontrado

La revisión citada con fecha 16 está en docs/encargos/RECIBOS/20261217_F4-METAPRUEBAS/REVISION.md. Se consultó esa versión. La base local mostraba f42a73e9. Dependencias presentes, sin instalación. Ninguna llamada real, uso de credenciales del proveedor ni medición de pago. D32 y D33 quedan en manos de coordinación para la interpretación y auditoría.

La unidad es la salida comprobada durante el intento, no el caso. Se conservan las muestras de intentos repetidos o sin detalle, incluidas las de valor cero. Las ausencias se cuentan aparte. output_tokens puede incluir razonamiento. Estos estadísticos no miden el tamaño del JSON ni determinan por sí solos la causa de un fallo particular.

## Órdenes ejecutadas

Se exportaron en cada shell COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Guarda de los dos .env.local, incluidos enlaces, rc 0 antes de probar. Sin cambios de rama o commits.

- Lecturas locales por context-mode con pwd, git status --short, git rev-parse --short HEAD, ls, wc, grep, head, tail, find y sed de instrucciones, guías, decisiones, evidencia, revisión, código, configuración y registros. Consultas correctas, salvo la ruta de revisión del 16 ausente y búsquedas sin coincidencia (grep rc 1). mkdir -p tmp_codex/salidas rc 0.
- En el repo principal pjm brief, pjm search "percentiles verificador" y pjm precheck eval/run.ts rc 0. La búsqueda no devolvió coincidencias.
- Ediciones locales por python3 de las pruebas, la implementación y la simplificación del condicional rc 0 cada una.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts` en context-mode rc 1, 0 s, socket denegado (rojo.txt). Misma orden en terminal rc 1, 59 s, 14 fallos por propiedad ausente y 150 verdes (rojo-terminal.txt). Misma orden tras implementar rc 0, 15 s, 164 verdes (verde.txt).
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` rc 1, 66 s, tipos correctos y complejidad 11/10 en comprobarSalida (verificar.txt). Se unificó la guarda de intento activo para la atribución y el recuento.
- git diff --check y git diff --cached --check rc 0 ambos.

- Misma verificación general tras simplificar rc 0, 100 s (verificar2.txt). Tipos y lint correctos, 93 archivos, 3607 verdes y 4 omitidas, 99,93 % de líneas y 2 clones (0,11 %).
- Misma focal tras simplificar rc 0, 163 s con cola (verde2.txt), 164/164.

### Mutación de eval/run.ts (931 líneas)

Cada tramo usa `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:INICIO-FIN"`. Se conserva la cola en todas las ejecuciones. Los tiempos incluyen la espera. El inventario se genera con el instrumentador local de Stryker solo sobre esta fuente.
- Inventario previo con timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=module -e (Instrumenter.instrument de @stryker-mutator/instrumenter 10.1.1 en eval/run.ts, mutate true) rc 0, 2 s. 1207 entradas en salidas/inventario.json.
- 1-245 rc 124, 280 s, sin informe completo (133/220 en el último avance). Se subdivide sin contar el intento parcial.
- Inspección python3 con context-mode de inventario y JSON por tramo. Primer cotejo rc 1 por Counter.total no disponible en Python local, corregido con sum(values). En cada cotejo se comparan los bytes de la fuente y el multiconjunto de inicio y fin (línea y columna), operador y reemplazo. Se revisan status y statusReason. Se conservan informes completos en salidas/mINICIO-FIN.json.
- 1-122 rc 0, 178 s. Cotejo rc 0, 84/84, 23 CompileError, 1 superviviente, 60 Killed, 0 agotados. Neto 60/61 (98,36 %).
- m123-186 rc=1 t=91s. Cotejo rc 0. esperados 85 informe 85 faltan 0 sobran 0 · {'CompileError': 32, 'Killed': 45, 'NoCoverage': 2, 'Survived': 6} · agotados en Killed 0  sin motivo 0 · neto 45 53 84.91.
- m187-245 rc=0 t=142s. Cotejo rc 0. esperados 51 informe 51 faltan 0 sobran 0 · {'CompileError': 19, 'Killed': 32} · agotados en Killed 0  sin motivo 0 · neto 32 32 100.0.
- m246-273 rc=0 t=179s. Cotejo rc 0. esperados 63 informe 63 faltan 0 sobran 0 · {'Killed': 39, 'CompileError': 23, 'Survived': 1} · agotados en Killed 0  sin motivo 0 · neto 39 40 97.5.
- m274-304 rc=0 t=54s. Cotejo rc 0. esperados 74 informe 74 faltan 0 sobran 0 · {'CompileError': 25, 'Killed': 42, 'Survived': 6, 'NoCoverage': 1} · agotados en Killed 0  sin motivo 0 · neto 42 49 85.71.
- m305-381 rc=1 t=80s. Cotejo rc 0. esperados 84 informe 84 faltan 0 sobran 0 · {'CompileError': 38, 'Killed': 34, 'Survived': 11, 'Timeout': 1} · agotados en Killed 2  sin motivo 0 · neto 32 46 69.57.
- m382-422 rc=0 t=52s. Cotejo rc 0. esperados 67 informe 67 faltan 0 sobran 0 · {'CompileError': 10, 'Killed': 53, 'Survived': 4} · agotados en Killed 2  sin motivo 0 · neto 51 57 89.47.
