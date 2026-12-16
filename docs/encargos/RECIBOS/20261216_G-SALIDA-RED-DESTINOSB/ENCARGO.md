# G-SALIDA-RED-DESTINOSB — Conservar la autorización de otra selección de destinos

Complejidad: alta (aislamiento de autorizaciones, reentrada y compatibilidad de tipos)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara la primera entrega de G-SALIDA-RED, Plan 3:60–64, spec del motor §6.4 y líneas 274–280. Lee ENCARGO.md, RESULTADO.md y, si existe, REVISION.md de `docs/encargos/RECIBOS/20261216_G-SALIDA-RED-DESTINOS/`. Verifica que codex.diff tiene SHA256 8dfdab1f6345559ac10542ffb0e7654f0df434f37c5028323c589a22b1c21462. En tu worktree ejecuta `git apply --check docs/encargos/RECIBOS/20261216_G-SALIDA-RED-DESTINOS/codex.diff` y después `git apply docs/encargos/RECIBOS/20261216_G-SALIDA-RED-DESTINOS/codex.diff`. Conserva su corpus. Sin HTTPS real, reservas económicas, API ni expedientes reales.

## Lo que hay que hacer

1. Empieza por el rojo de D32. Registro histórico real en memoria con marca openai vigente. Proxy con selección exclusiva contador-ue, mismo ID y cuerpo, consumidor unario de tests/salida/proxy.test.ts:27. Exige rechazo, cero observaciones, resultados y transportes, instantánea con consumida falsa. El proxy legítimo posterior debe poder usar la misma marca exactamente una vez. Repite en sentido inverso y con destino de la misma familia fuera de un subconjunto explícito. Si ambos destinos están dentro de la selección y discrepan, conserva el rechazo con consumo histórico.
2. En src/salida/proxy.ts:46–81 transmite la selección efectiva congelada hasta el registro durante la llamada a consumir. Conserva los adaptadores unarios existentes, incluidos los de las líneas 27 y 66 de la prueba. Para el registro local usa contexto asíncrono limitado a esa llamada como en puerta.ts, con AsyncLocalStorage de selección en autorizaciones.ts y un auxiliar para ejecutar el consumidor en su ámbito. No dependas de que un wrapper reenvíe un segundo argumento. En autorizaciones.ts:32–43, tras localizar la entrada y antes de retirar de pendientes, devuelve null si su marca queda fuera de esa selección. Sin contexto conserva el consumo directo. Mantén en un tramo síncrono sin callbacks externos la comprobación y retirada, antes de consultar vigencia. Sin lectura previa de instantánea ni reinsertar permisos. Mantén cotejos de ID, destino, huella y longitud, vigencia y observación.
3. Comprueba aislamiento entre proxies concurrentes con barreras y reutilización del mismo ID, dos consumos legítimos concurrentes, reentrada en vigencia, excepción, revocación y restauración del contexto tras rechazo. Un consumo legítimo como máximo. Prueba que se conserva la selección copiada ante mutación del argumento original. Mantén en conciliación el rechazo de marcas cruzadas y cubre la selección de registro.ts desde las pruebas autorizadas.
4. En puerta.ts:8,24 conserva la firma histórica sin cuarto argumento mediante sobrecargas o genéricos. Añade a puerta.test.ts una llamada compilable a crearPuerta con callback explícitamente restringido a DestinoHistorico, texto string y retorno Promise<number>. Comprueba en ejecución ambos históricos. Exige que una selección europea no admita un callback solo histórico mediante prueba negativa de tipos verificada con tsc. Mantén la validación en ejecución sin conversiones inseguras ni relajar strict.

## Comprobación previa

git apply --check correcto. Con los módulos reales de la primera entrega transpilados en memoria, cuerpo sintético de un byte y URL .invalid, la petición contador-ue sobre marca openai fue rechazada con cero observaciones y transportes, pero la instantánea dio consumida true y el segundo consumo legítimo devolvió null. El P3 de firma procede de inspección de D32, reproduce su rojo en typecheck. Registro en memoria sin dependencia de Postgres. Verificación global con Postgres temporal del proyecto.

## Archivos que puedes tocar

- `src/salida/registro.ts`
- `src/salida/puerta.ts`
- `src/salida/proxy.ts`
- `src/salida/autorizaciones.ts`
- `src/salida/conciliacion.ts`
- `tests/salida/puerta.test.ts`
- `tests/salida/proxy.test.ts`
- `tests/salida/autorizaciones.test.ts`
- `tests/salida/conciliacion.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `pnpm typecheck`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test tests/salida`
- `pnpm verificar --sin-mutantes`
- `pnpm mutar --mutate src/salida/registro.ts,src/salida/puerta.ts,src/salida/proxy.ts`
- `pnpm mutar --mutate src/salida/autorizaciones.ts,src/salida/conciliacion.ts`

## Aceptación

Registra ambos rojos, verdes, instantáneas y número de usos. Exige 85 % de mutación por cada una de las cinco fuentes sin contar agotados como eliminados. Conserva contratos históricos y deja pendientes los siguientes tramos de red.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
