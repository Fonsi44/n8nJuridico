# F4-SITIOS · Provisional

## Skills usadas

- superpowers:test-driven-development para reproducir los fallos en la base integrada 90dfa805 antes de modificar el evaluador.
- superpowers:verification-before-completion para contrastar salidas, códigos y cobertura de mutación antes del cierre.
- Revisé la aplicabilidad de las skills del repo. Preparación, integración y cierre del coordinador quedan fuera del encargo.

## Bloqueado

Pendientes verificación final y mutación por tramos. El socket de Docker fue denegado en context-mode. La terminal ordinaria permitió usar el verificador con su base efímera y la cola compartida.

## Cambiado

- eval/run.ts — Recogida por intento activo, agregación por réplica de cuatro sitios y reutilización del resumen del verificador, con ceros normalizados en la copia estadística.
- tests/eval/run.test.ts — Contratos exactos en memoria, pendientes y definitivos, cruces de paradas y bytes, traza del cliente, reintentos, concurrencia, cierres y regresión de -0.
- tmp_codex/RESULTADO.md — Recibo de comprobaciones y límites.

## Encontrado

- La revisión de METAPRUEBAS se encuentra en docs/encargos/RECIBOS/20261217_F4-METAPRUEBAS/REVISION.md. Falta la ruta indicada del 16. Consulté también la revisión de PERCENTILES.
- El doble usa una marca de 19 bytes ampliada a 24 en las dos pruebas de proveedor simulado. Se conservan las comprobaciones de accesos, orden, identidad y cargos. El valor -0 del fallo se conserva en memoria. El cálculo común de percentiles se llama ahora resumirMuestras.
- Los bytes son los del string UTF-8 devuelto, incluyendo espacios. La intersección se acumula en el momento de la entrega. No se guarda texto ni pares, ni se infiere razonamiento o causa de parada. Sin red, proveedor externo, advisor, credenciales, gasto ni evaluaciones reales. Sin instalar dependencias.

## Órdenes ejecutadas

En cada shell, `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"`. Guarda de ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0 antes de las pruebas. Salidas en tmp_codex/salidas.
- Inspección local con pwd, mkdir -p, git status, git log, git ls-files, git diff, wc, grep, sed, head, tail, awk, find, ls, node, pnpm -v y python3 mediante context-mode. Lectura de AGENTS, mapa, páginas, decisiones D3/D32/D33, tercera terna, guía Vitest, revisiones y fuentes, rc 0 salvo ls de la ruta del 16, rc 1. Consulta pjm search "F4-PERCENTILES" desde el principal, rc 0.
- Ediciones locales con python3 y escritura del recibo con cat, rc 0.
- Focal en cada ejecución con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts`.
  - rojo rc 1, 0 s, permiso del socket en context-mode. rojo-terminal rc 1, 12 s, 16 fallidas, 153 verdes. Salidas por sitio ausentes en la base y Object.is falso para +0.
  - verde rc 0, 8 s, 169 pruebas.
- General con `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`. verificar rc 2, 7 s, TS7053 al indexar con string. Se sustituyó por un switch de claves fijas.
- verde2, focal rc 0, 48 s, 169 pruebas.
- git diff --check y git diff --cached --check, rc 0 cada uno antes y después de corregir los tipos.

Cada tramo usa `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:INICIO-FIN"`. Tiempos con espera de cola incluida.
- verificar2 rc 0, 253 s. 93 archivos, 3612 pruebas verdes y 4 omitidas de 3616. Cobertura global de líneas 99,93 %. Tipos, lint y duplicados superados.
- Inventario completo con timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=module -e (Instrumenter.instrument de @stryker-mutator/instrumenter 10.1.1 local con mutate true solo para eval/run.ts). inventario rc 1, 124 s, faltaba excludedMutations. inventario2 con lista vacía rc 0, 211 s, 1275 mutantes para las 998 líneas. Cotejos python3 en context-mode por texto fuente, posiciones inicial y final, operador, sustitución y multiplicidad.
- El primer cotejo de 1–245 por línea de inicio dio rc 1. Stryker exige que el mutante quepa entero. Tres bloques cruzan la línea 245 (239–262, 243–252, 245–248). Repito desde 239 y descuento las coincidencias en el cómputo final.
- m1-245 rc=0 t=242s. Cotejo rc 0, 241 entradas idénticas. Neto 149/159.
- m239-400 rc 124, 280 s. Interrumpido tras 195/225. Se descarta y se subdivide sin cambiar la cola.
- m239-308 rc=0 t=121s. Cotejo rc 0, 63 entradas idénticas. Neto 45/45.
