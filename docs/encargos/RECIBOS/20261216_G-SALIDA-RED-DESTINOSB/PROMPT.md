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
