# F4-RETIRADASE · Descartar recuentos de implicación imposibles y probar la privacidad de la lectura

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0009, #0295, #0296 y #0297. Petición de coordinación del 17/12 05:36:55 tras bloque 11. Parte separada de UNION. Parte de 1acd4271 o su descendiente con RETIRADASD integrada. Lee docs/encargos/RECIBOS/20261217_F4-RETIRADASD/REVISION.md, docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio, docs/DECISIONES.md (D3, D32, D33), src/core/audit.ts, src/pipeline/run.ts:315-325 y src/pipeline/retiradas.ts. En producción hay una sola llamada con la diferencia entre el número de aprobadas y el de conservadas. Los casos imposibles se observan en la factoría aislada. Conserva el contrato de run y de UNION y la interfaz pública. Sin tocar ejecución real, política de auditoría o gasto.

## Lo que hay que hacer

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

1. En crearCanalRetiradas admite como máximo una implicacion(cantidad) por recuento de auditoría vigente. La primera válida, incluido cero, fija origen implicacion y deja retiradas igual a la suma de motivos. La segunda, incluso idéntica o cero, descarta la apertura entera mediante descartar(), también si ya había entregas vinculadas por vincular o rechazo. No sumes llamadas, no satures ni devuelvas el primer recuento como válido. Preserva el retorno sin efecto si no existe recuento o ya se revocó. No uses la cantidad anterior como booleano.

2. Antes de modificar el recuento exige entero seguro no negativo sin conversiones y cantidad <= frases menos retiradas de auditoría. Rechaza el exceso por el mismo descarte aun siendo seguro, incluso en la primera llamada. El límite es el número de aprobadas que quedan, según run.ts:319-324. En una mezcla cuenta solo las aprobadas. La igualdad es válida. Conserva la seguridad aritmética. No añadas lecturas de frases, datos privados, llamadas externas ni estado compartido. Un descarte no debe afectar a una apertura nueva del mismo emisor ni a otra concurrente. Mantén revocación, identidad y parada inmediata de las lecturas de D.

3. En tests/pipeline/retiradas.test.ts sustituye la expectativa positiva contradictoria de 371-377 por descarte con la misma entrada. Conserva la prueba independiente de length máximo y el resto de regresiones. En la prueba de lecturas de 230-248 usa getters que fallen al leer refs o text de la aprobada y text de la retirada. Afirma también cero accesos con espías para detectar lecturas silenciadas. Incluye camino completo con implicación, vinculación y cierre satisfactorios. Mantén orden y comprobaciones en cada punto de revocación.

## Comprobación previa

En principal con RETIRADASD integrada ejecuté node -r tsx/cjs en memoria. Para cada caso, factoría nueva, abrir y tomar mismo emisor, auditoria con n aprobadas cuyos getters refs y text lanzan, implicacion por cada cantidad, vincular y cerrar el mismo objeto. Con dos aprobadas y llamadas [1,1] obtuve retiradas 2 y motivo implicacion 1. Con cero y [4294967296] devolvió 4294967296 en ambos campos. Con una y [0,0] devolvió recuento 0. La sonda salió 1 al recibir diagnósticos repetidos o por encima del total. Control con una y [1] dio 1 y 1. Ningún getter saltó. #0296 cubre una laguna de pruebas.

## Archivos que puedes tocar

- src/pipeline/retiradas.ts
- tests/pipeline/retiradas.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Prueba los tres rojos y el control. Añade mezcla de una retirada sin_cita y dos aprobadas con cantidades 0, 1, 2 válidas y 3 inválida, todas retiradas, cero frases con cero válido, repetición [0,1] y [1,0]. En los válidos exige objeto exacto, suma de los ocho motivos y cota. En inválidos exige cierre undefined, incluso con vínculo o rechazo previo, sin recuperación con llamadas posteriores de la misma captura. Verifica reapertura limpia, captura vieja inerte y ausencia de accesos privados también con cierre por rechazo.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/pipeline/retiradas.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/retiradas.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente con inventario no vacío. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, límites y conciliación de archivos. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición. No hagas commit. No pares a preguntar.
