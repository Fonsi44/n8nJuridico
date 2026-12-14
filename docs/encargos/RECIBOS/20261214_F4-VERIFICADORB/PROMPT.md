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

# F4-VERIFICADORB · Aislar excepciones y exigir una sola observación por frontera

Complejidad: alta (dos fronteras efectivas y aislamiento de fallos privados)
Carril: A
Skills: superpowers:systematic-debugging, superpowers:test-driven-development, superpowers:verification-before-completion
No pares a preguntar. Documenta los bloqueos en `tmp_codex/RESULTADO.md`.

## Antecedentes

Reparación de F4-VERIFICADOR sobre el acumulado de `diagnostico-verificador`, base `11ada24`. El diff completo en la revisión independiente y el recibo `docs/encargos/RECIBOS/20261214_F4-VERIFICADOR/codex.diff` tienen el SHA-256 `c87d9c0b80d539acc86a3444b07b92e42d299096f2d61420bda3e12659bf1116`. Conserva los seis inválidos, los tres controles, el contrato de `diagnosticarVerificadorSintetico()` y el recorrido real del encargo anterior. Lee `/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/verificador-independiente.md:7-59` y los pasos 2, 4 y 6 del `ENCARGO.md` del recibo. #0009 sigue abierta. Esta reparación es de evaluación privada y sintética.

- P1. La excepción de la devolución efectiva cruza el observador. El pipeline registra `error.name` en la vía ordinaria antes de que la captura exterior sanee el rechazo.
- P2. El observador del cliente vuelve a asignar la parada cuando el proveedor llama por segunda vez a V, aunque use el texto de la primera devolución. El informe acepta una pareja de observaciones que no corresponde a una única llamada.

## Lo que hay que hacer

1. En `eval/diagnostico-verificador.ts`, protege los dos límites efectivos, `cliente.messages.create` y `observador.complete`, incluidos el rechazo síncrono, el asíncrono y la lectura de la devolución para observarla. Al fallar, marca el escenario como incompleto y propaga al siguiente límite solo un error nuevo y fijo, `new Error('Diagnóstico sintético incompleto')`, sin causa ni datos de la excepción original. Mantén la captura exterior y su contrato. La marca local debe impedir un informe aunque el adaptador reintente o consuma el fallo y el recorrido parezca válido. No leas ni serialices la excepción original y no cambies el registro general del pipeline.
2. En cada frontera anota por separado, por escenario, la primera entrada efectiva de V antes de delegar y su única devolución satisfactoria. Conserva la observación de la parada en la devolución efectiva del cliente y el texto en la devolución del proveedor. Una segunda entrada o devolución de V en cualquiera de las fronteras debe marcar el fallo antes de sustituir cualquier valor. En `leer()` exige el estado íntegro, ambas observaciones únicas y las rutas completas esperadas para el caso. Aplica la misma regla con llamadas concurrentes y si la primera falla. No cambies el orden ni el contenido de la salida nominal, ni uses los argumentos del generador original para reconstruir texto o parada.
3. En los tests, captura el rechazo exterior y todos los registros, excepciones interceptadas y proyecciones observables, incluidos `publicos`, stderr y el informe ordinario. Introduce marcadores sintéticos diferentes en `name`, `message` y `cause`. Exige su ausencia en todos esos canales y en cualquier excepción que cruce hacia el pipeline. Compara los resultados booleanos con etiquetas de caso para que un rojo no imprima los marcadores. Añade un rechazo síncrono de proveedor y otro asíncrono originado por el cliente, además de un fallo en la lectura de la devolución. Cubre un intento que falla y después intenta recuperar el resultado.
4. Prueba el duplicado que consigue usar el texto de la primera V y cambiar la parada con la segunda. Cuenta las entradas con un espía situado antes de la barrera y comprueba el rechazo fijo exterior, sin informe parcial ni intercambio de estado entre invocaciones. Comprueba también un proveedor que oculta el segundo rechazo y devuelve el primer texto, y el límite de `complete` con dos entradas del mismo escenario mediante el arnés existente. Mantén el control que reemplaza una devolución única válida para demostrar que se mide la salida de las fronteras efectivas y los tres controles recorren su ruta habitual.

## Comprobación previa

Repetida por redacción sobre el acumulado, con Node limitado a lectura y el guion independiente. La primera línea del guion cambia al worktree auditado. Omítela para probar en el worktree asignado tras aplicar los tests y al terminar la reparación. Ejecuta las órdenes desde la raíz asignada.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local &&
test ! -e web/.env.local && test ! -L web/.env.local || exit 3
sed -n '66,127p' /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/verificador-independiente.md | bash
```

Antes: base con 1 llamada, fuga 0, informe 6/3 y `end_turn`; error con fuga 1 aunque el rechazo exterior es fijo; doble con 2 llamadas, fuga 0 e informe 6/3 con `max_tokens`. Después: mismo control, error con fuga 0 y rechazo fijo, doble con rechazo fijo y ningún informe. Los recuentos de entradas al delegado pueden bajar si la segunda entrada se rechaza antes de delegar. En las pruebas de rojo, las dos regresiones deben fallar por esas causas.

## Archivos que puedes tocar

- `eval/diagnostico-verificador.ts`
- `tests/eval/diagnostico-verificador.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

`tests/eval/diagnostico-verificador.test.ts` cubre `eval/diagnostico-verificador.ts` con los rojos anteriores y conserva las pruebas nominales, de orden e invocaciones paralelas. Repite el bloque de verificación del `ENCARGO.md` original desde el export y la función `verificar_diagnostico` hasta `git diff --check`. Ejecuta rojo, focal, núcleo y mutación en ese orden, cada uno por separado y con su límite de 280 s más 8 s. Conserva el informe por ejecución, los siete estados y el cotejo de bytes. Repite en exclusiva según el mismo encargo si hay agotados y nunca los cuentes como muertos. Ante un entorno presente, detén las pruebas sin abrir, retirar, crear ni enlazar el archivo o enlace. Usa solo las bases `verif_*` del envoltorio cuando la puerta las necesite.

## Aceptación

- Los dos rojos reproducidos pasan a verde. Cero marcadores en canales ordinarios, rechazo fijo ante excepción o duplicado efectivo, y seis inválidos y tres controles intactos en el nominal. Pase de las pruebas focales, núcleo y mutación de la única fuente ≥ 85 % según D27, sin otorgar crédito a agotados. Sin red, coste, datos reales ni cambios en producción. Registra los rc y las incidencias en `tmp_codex/RESULTADO.md`.

## Dudas para el coordinador

- El cotejo previo sobre la entrega de PALANCASEC verificó el control basal del chat. La prueba conjunta de los dos acumulados sigue pendiente de un árbol que contenga ambas entregas.
