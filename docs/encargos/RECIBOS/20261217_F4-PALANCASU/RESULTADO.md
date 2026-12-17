# F4-PALANCASU · Observación de una réplica sintética

## Skills usadas

- superpowers:test-driven-development para reproducir la ambigüedad con el brazo real, comprobar el rojo del contrato y cerrar los ciclos de prueba y corrección.
- superpowers:verification-before-completion para ejecutar el focal, la verificación sin mutantes y Stryker focal, cotejar el inventario y conciliar archivos y códigos.
- Se revisó el alcance de las skills del repo. La de cierre remite al ejecutor Codex a este RESULTADO.md. Preparación, integración y registro en projectmem quedan en coordinación.

## Bloqueado

Nada pendiente para este tramo sintético. El acceso a Docker desde context-mode falló por permisos. La terminal ordinaria autorizada pudo usar el verificador con su base efímera y la cola compartida sin cambiar gestor, permisos ni variables de cola. No se instaló nada.

## Cambiado

- `eval/observacion-articulo.ts` añade la sesión privada, el plan efectivo y las instantáneas de llamadas y eventos, con cotejo de traza y cierre.
- `tests/eval/observacion-articulo.test.ts` añade 41 pruebas sintéticas con el transporte, los brazos y el pipeline reales.
- `tmp_codex/RESULTADO.md` recoge comprobaciones, fallos y límites.

Conciliación sobre `codex/f4-palancas-u`, HEAD `ebe3840a`. Estado inicial limpio. Al terminar solo aparecen los dos TypeScript nuevos sin seguimiento. El recibo y los temporales están ignorados. Índice intacto, sin commit ni operaciones de integración. SHA-256 de la fuente `3b9039e9c9dcbc5ef769fb7fa6b1c1ed7368811161d75d91f1799a871cb00992` y de la prueba `9ab4aa1226e30380ec9521f74c6b7c93c81085499a107d80b9fff26530e9afa0`.

## Encontrado

- La versión 4 del cribado coincide byte a byte con HEAD. Último cambio de la página en `5fffefac`, SHA-256 `ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45`. Se mantuvo la regla de #0180 sobre el reintento por parsePlan nulo. La ventana para validar la fecha conserva el contenido completo del usuario.
- El rojo inicial confirmó que dos estructuras distintas pueden dar la misma huella de búsqueda. La sesión conserva por separado los arrays, la salida íntegra, las lecturas y los eventos. Las versiones proceden de proyectarEvidencia. La observación devuelta es una copia transitoria sin función certificadora. Solo el transporte original conserva las crudas hasta reproducirlas o liberar la sesión.
- Se delegan en crearPlanesReplica la reserva, las fases, el límite de tokens, el corte y la validación del par. La barrera adicional exige que la observación haya terminado. Se fijan los métodos con su receptor y se evita incluso acceder al proveedor en variante. Dos pruebas negativas usan espías transparentes para examinar el callback real y desincronizar un cierre con una ejecución real. La fuente no ofrece vías de inyección.
- No se ejecutaron ensayos, no se invocaron proveedores reales ni hubo gasto. No se cambió el productor, el juez, la planificación, la búsqueda ni el verificador. Los casos pequeños no representan el universo de 105 ni el denominador ordinario de 75. Estas pruebas no acreditan mejora jurídica ni autorizan medición.
- La primera mutación completa agotó el límite de la orden. El inventario por tramos detectó validaciones insuficientemente probadas. Se reforzaron los negativos y se repitió la fuente entera con la misma cola. El informe definitivo cubre los 290 mutantes de la fuente actual sin sumar corridas.

## Órdenes ejecutadas

Cada shell empezó con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"`. El control `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3` pasó en todas. Las órdenes pesadas se lanzaron por separado, con 280 s de límite y 8 s de gracia. Los nombres de las tandas corresponden a `tmp_codex/salidas/<nombre>.txt`.

| Orden o grupo de consultas | rc | Resultado |
| --- | --- | --- |
| ctx_resume, pwd, git status --short, mkdir -p tmp_codex/salidas, ls, which, node -v, pnpm -v | 0 | Entorno sin cambios iniciales. Node 24.22.2, pnpm 12.8.1. Almacén v11 coincidente con el principal. |
| cat, grep, sed, awk, find, head, tail, wc sobre reglas, mapa, skills, guía Vitest de Next, mesa, evidencia, conocimiento, decisiones, código y configuración | 0 | Consultas acotadas con context-mode. Una búsqueda de D3/D32/D33 como encabezados dio 1, corregida a filas. Un filtro sed dio 1 por escape, corregido con grep. |
| git log, git show HEAD:docs/evidencia/2026-12-14-cribado-articulo.md, sha256sum, git rev-parse | 0 | Versión 4 e identidad comprobadas. |
| Desde el principal, pjm brief, pjm search "0180", pjm search "cribado", pjm precheck eval/observacion-articulo.ts | 0 | Solo lectura. La búsqueda temática recuperó #0180 y su corrección. |
| Escrituras con cat y apply_patch y filtrado de salidas con Python | 0 | Solo los dos archivos permitidos y temporales del encargo. |
| node --input-type=module con Instrumenter local sobre la única fuente | 1, luego 0 | Al primer adaptador de registro le faltaba info. Corregido para extraer el inventario sin ejecutar mutantes adicionales. |
| Python de conciliación y copias temporales de los informes de tramo | 1, luego 0 | Se sustituyó Counter.total, ausente en el Python local, por sum de multiplicidades. |
| git diff --check | 0 | Sin incidencias. |
| git diff --cached --check | 0 | Sin incidencias. |
| git status --short --branch, git ls-files --others --exclude-standard, git check-ignore tmp_codex/RESULTADO.md, control de espacios de ambos archivos nuevos con Python | 0 | Solo dos archivos nuevos, 268 y 459 líneas, sin espacios finales. |

### Focal

`timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/observacion-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts`

| Tanda | rc | Tiempo | Resultado |
| --- | ---: | ---: | --- |
| rojo | 1 | 0 s | Acceso denegado al socket Docker desde context-mode. |
| rojo-terminal | 1 | 2 s | Rojo de comportamiento. Tras confirmar ambos cortes, estructuras y huellas, la traza sola carecía de plan y secuencia. 1 fallo y 128 verdes. |
| rojo-contrato | 1 | 3 s | Módulo nuevo aún ausente. Las 128 acumuladas pasaron. |
| verde1 | 0 | 3 s | 153 verdes. |
| rojo-metodos | 1 | 3 s | Dos accesos indebidos al proveedor. Se conservó solo el resumen del fallo. |
| verde2 | 0 | 5 s | 157 verdes. |
| focal | 0 | 5 s | 166 verdes con las pruebas de datos y receptores. |
| desfase | 0 | 60 s | 168 verdes, incluido cierre desincronizado. |
| focal-final | 1 | 3 s | El test tomó el cuarto argumento en vez del quinto al inspeccionar guardar. |
| focal-ok | 0 | 3 s | 169 de 169 en 3 archivos. |

### Verificación

`timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`

| Tanda | rc | Tiempo | Resultado |
| --- | ---: | ---: | --- |
| verificar1 | 2 | 6 s | Fecha string frente a IsoDate. Corregida con parseIsoDate. |
| verificar2 | 0 | 180 s | 3729 verdes y 4 omitidas. |
| verificar-final | 0 | 50 s | Tipos, lint, cobertura y duplicados verdes. 95 archivos, 3745 verdes y 4 omitidas. Cobertura de la fuente de 99,33 % sentencias, 100 % ramas, 97,22 % funciones y 99,25 % líneas. |

### Mutación

`timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/observacion-articulo.ts`

| Tanda | Sufijo de la fuente | rc | Tiempo | Resultado |
| --- | --- | ---: | ---: | --- |
| mutar1 | entera | 124 | 280 s | Límite de orden. Sin usar para puntuar. |
| mutarB | `:158-268` | 1 | 137 s | 138 inventariados, 41 muertos, 18 supervivientes, 1 sin cobertura, 78 de compilación. |
| mutarA | `:1-157` | 0 | 249 s | 152 inventariados, 67 muertos, 10 supervivientes, 1 agotado, 74 de compilación. |
| mutar-final | entera | 0 | 133 s | 41 pruebas focales. 125 muertos, 12 supervivientes, 1 agotado, 0 sin cobertura y 152 de compilación. |

La conciliación de los tramos iniciales dio 108/138 netos (78,26 %). La final cotejó `reports/mutation/mutation.json` con los bytes de la fuente y el inventario local por inicio y fin con columnas, operador, reemplazo y multiplicidad. En ambos cotejos hubo 290 esperados, 290 observados, cero ausencias y cero sobrantes. En la final Stryker da 91,30 %. El agotado 77, BlockStatement en líneas 71–80, permanece solo en el denominador. Excluidos los 152 errores de compilación, el resultado neto es **125/138 = 90,58 %**, por encima del 85 % exigido.

Siguiente paso: auditoría D33 por coordinación antes de abordar el cotejo de rutas, índice y bolsas.
