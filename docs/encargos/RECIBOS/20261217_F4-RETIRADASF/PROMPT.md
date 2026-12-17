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

# F4-RETIRADASF · Conservar íntegro el recuento al registrar un rechazo

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación #0301, 17/12 06:00:44. Coordinación facilita docs/encargos/RECIBOS/20261217_F4-RETIRADASE/codex.diff SHA256 990354642552fc9ac6d41a5fb49cb3cb96756688264b8730832cd54e668cca0f, RESULTADO.md del recibo y tmp_codex/salidas/mesa16/F4-RETIRADASE.d32.md con P2 y P3. Verifica identidad y compatibilidad y recupera solo los dos archivos permitidos sobre la nueva base si coordinación no los dejó ya aplicados. Conserva todos los cambios y pruebas de E descritos en 1–3. Añade el punto 4 y sus regresiones.

#0009, #0295, #0296 y #0297. Petición de coordinación del 17/12 05:36:55 tras bloque 11. Parte separada de UNION. Parte de 1acd4271 o su descendiente con RETIRADASD integrada. Lee docs/encargos/RECIBOS/20261217_F4-RETIRADASD/REVISION.md, docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio, docs/DECISIONES.md (D3, D32, D33), src/core/audit.ts, src/pipeline/run.ts:315-325 y src/pipeline/retiradas.ts. En producción hay una sola llamada con la diferencia entre el número de aprobadas y el de conservadas. Los casos imposibles se observan en la factoría aislada. Conserva el contrato de run y de UNION y la interfaz pública. Sin tocar ejecución real, política de auditoría o gasto.

## Lo que hay que hacer

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

1. En crearCanalRetiradas admite como máximo una implicacion(cantidad) por recuento de auditoría vigente. La primera válida, incluido cero, fija origen implicacion y deja retiradas igual a la suma de motivos. La segunda, incluso idéntica o cero, descarta la apertura entera mediante descartar(), también si ya había entregas vinculadas por vincular o rechazo. No sumes llamadas, no satures ni devuelvas el primer recuento como válido. Preserva el retorno sin efecto si no existe recuento o ya se revocó. No uses la cantidad anterior como booleano.

2. Antes de modificar el recuento exige entero seguro no negativo sin conversiones y cantidad <= frases menos retiradas de auditoría. Rechaza el exceso por el mismo descarte aun siendo seguro, incluso en la primera llamada. El límite es el número de aprobadas que quedan, según run.ts:319-324. En una mezcla cuenta solo las aprobadas. La igualdad es válida. Conserva la seguridad aritmética. No añadas lecturas de frases, datos privados, llamadas externas ni estado compartido. Un descarte no debe afectar a una apertura nueva del mismo emisor ni a otra concurrente. Mantén revocación, identidad y parada inmediata de las lecturas de D.

3. En tests/pipeline/retiradas.test.ts sustituye la expectativa positiva contradictoria de 371-377 por descarte con la misma entrada. Conserva la prueba independiente de length máximo y el resto de regresiones. En la prueba de lecturas de 230-248 usa getters que fallen al leer refs o text de la aprobada y text de la retirada. Afirma también cero accesos con espías para detectar lecturas silenciadas. Incluye camino completo con implicación, vinculación y cierre satisfactorios. Mantén orden y comprobaciones en cada punto de revocación.

4. En rechazo(final) de crearCanalRetiradas copia también el objeto completo de motivos del recuento existente en el instante del rechazo. Solo contiene contadores primitivos. No dejes referencias mutables compartidas con el recuento activo. Conservar origen rechazo, frases, retiradas y los ocho motivos de ese instante. Sin recuento conserva los tres null. No congeles el recuento activo ni alteres vincular, la identidad de final, el descarte de toda la apertura al invalidarse ni el cierre. La primera implicación válida posterior sigue autorizada y cuenta para entregas nuevas. No descartes esa secuencia ni alteres run.ts.

## Comprobación previa

Repetí en memoria con node -r tsx/cjs y typescript.transpileModule la fuente integrada y la fuente con el diff E. En dos factorías independientes, abrir y tomar el mismo emisor, auditoria con una aprobada, rechazo(final), implicacion(1), cerrar(final). Ambas dieron rechazo 1 0 1 para origen, frases, retiradas y motivos.implicacion. Rc 1 al no coincidir total y suma. No se ha observado esa secuencia en run.ts.

En principal con RETIRADASD integrada ejecuté node -r tsx/cjs en memoria. Para cada caso, factoría nueva, abrir y tomar mismo emisor, auditoria con n aprobadas cuyos getters refs y text lanzan, implicacion por cada cantidad, vincular y cerrar el mismo objeto. Con dos aprobadas y llamadas [1,1] obtuve retiradas 2 y motivo implicacion 1. Con cero y [4294967296] devolvió 4294967296 en ambos campos. Con una y [0,0] devolvió recuento 0. La sonda salió 1 al recibir diagnósticos repetidos o por encima del total. Control con una y [1] dio 1 y 1. Ningún getter saltó. #0296 cubre una laguna de pruebas.

## Archivos que puedes tocar

- src/pipeline/retiradas.ts
- tests/pipeline/retiradas.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD para #0301. Con la secuencia anterior exige el objeto de rechazo exacto con una frase y todos los contadores a cero, incluso implicacion. Prueba también una retirada sin_cita y una aprobada. Registra rechazo para un primer objeto, aplica implicacion(1) y registra rechazo para un segundo objeto distinto. En aperturas independientes que repitan la secuencia cierra por cada identidad. La primera conserva retiradas 1, sin_cita 1 e implicacion 0. La segunda tiene retiradas 2, sin_cita 1 e implicacion 1. Afirma suma, cota y campos restantes a cero. Mantén rechazo sin auditoría con null y descarte incluso de entregas previas si se repite implicación. No accedas a datos privados ni abras el canal de producción para estas sondas.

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
