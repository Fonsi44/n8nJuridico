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
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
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

# D1-PLANTILLASE — Distinguir versión obsoleta de huella incorrecta en la revisión de escritos

Complejidad: alta (autorización por expediente, interfaz y persistencia real)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

## Antecedentes

Repara #0171 (Plan 6 fase 1, D24 y D27) tras D y antes de C, reservada para folios. Lee docs/conocimiento/paginas/trampas-encargos.md, la guía instalada de Route Handlers de Next y ENCARGO.md y RESULTADO.md de docs/encargos/RECIBOS/20261216_D1-PLANTILLASD/. D venció con informe parcial. D32 detectó un falso positivo y falta de evidencia por fuente. Mantén todo el comportamiento de D.

## Lo que hay que hacer

1. Crea antes de empezar `tmp_codex/RESULTADO.md` con Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas. Actualiza antes y después de cada puerta, incluidos intentos con salida 124. En árbol nuevo verifica `shasum -a 256 docs/encargos/RECIBOS/20261216_D1-PLANTILLASD/codex.diff` igual a 2da34c299e9f94a5cdd420eb4fb546d927d8cacd571a95c287ee0f8064e9aa14. Remapea solo las dos cabeceras del alta con `sed -E '/^(diff --git |\+\+\+ b\/)/s|web/pruebas/redactor-citas-incompletas.test.tsx|web/pruebas/redactor-version-huella.test.tsx|g' docs/encargos/RECIBOS/20261216_D1-PLANTILLASD/codex.diff | git apply --check --numstat -` y si pasa `sed -E '/^(diff --git |\+\+\+ b\/)/s|web/pruebas/redactor-citas-incompletas.test.tsx|web/pruebas/redactor-version-huella.test.tsx|g' docs/encargos/RECIBOS/20261216_D1-PLANTILLASD/codex.diff | git apply -`. Exige `git hash-object web/pruebas/redactor-version-huella.test.tsx` igual a 2c6d9775c2b3ceb5f8c1e911ddeafff9b587e4de. Ante discrepancia documenta el bloqueo. No apliques B ni crees la ruta original.
2. Solo modifica esa prueba. Conserva los cinco blobs de producción de D, incluidas las importaciones relativas de las dos rutas. Mantén el esquema temporal de Postgres real, GET, PUT y POST reales, estado histórico con citas ausentes, retirada parcial y total, guardado expreso, reapertura, autorización, cuenta ajena y composición estricta. Conserva el rechazo anterior de CitaAusente y el transporte de motor local simulado de D.
3. Tras reabrir en D:519–534 construye una sola orden válida nueva con guardado.version y `await huellaVista(componer(esperado, guardado.citas))`. Verifica que cambió la versión. Observa por petición las llamadas a huellaVista de redaccion/impresion en la ruta real con espía que siempre delegue en la función original. Excluye la construcción de la orden de esos recuentos. Restaura espías y entorno en finally.
4. Primero caracteriza el rojo exigiendo que la petición doblemente inválida de D llegue a comprobar la huella. Luego separa tres casos. Copia de nueva cambiando solo version por la anterior, cero cálculos en servidor. Otra copia cambiando solo un dígito hexadecimal de huella_vista, misma longitud y formato, con cálculo efectivo. En ambos exige 409 y texto exacto «Revise y apruebe los datos actuales del expediente y el contenido final.», sin revisar ni confirmar y sin alterar el borrador. Finalmente envía nueva intacta, exige cálculo real, 200 revisar en modo crear, una revisión con versión nueva y contexto correcto y cero confirmaciones.
5. Registra el esquema propio antes de probar, asegura cierre y limpieza en finally y acredita su ausencia consultando pg_namespace tras la prueba. Documenta también cualquier limpieza pendiente tras interrupción. Nunca borres esquemas ajenos.

## Comprobación previa

En 571f2789 el parche remapeado pasa git apply --check con seis rutas. En D:263–272 la orden antigua tiene también 64 ceros. En web/lib/salidas/escrito.ts:57–81 fallan con idéntico 409 la selección por versión, la comparación de huella y el UPDATE condicionado por versión. Incluso con huella correcta, perder el filtro del SELECT podría quedar oculto por el UPDATE. El cálculo observado distingue los caminos. No modifiques SQL ni producción para obtener el rojo.

## Archivos que puedes tocar

- `web/lib/redaccion/escrito.ts`
- `web/componentes/redaccion/Redactor.tsx`
- `web/componentes/redaccion/Hoja.tsx`
- `web/pruebas/redactor-version-huella.test.tsx`
- `web/app/api/expedientes/[id]/borrador/route.ts`
- `web/app/api/expedientes/[id]/escrito/route.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/redactor-version-huella.test.tsx pruebas/escrito.test.ts pruebas/exportacion.test.ts pruebas/escrito-nube.test.ts`
- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'lib/redaccion/escrito.ts'`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'componentes/redaccion/Redactor.tsx'`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'componentes/redaccion/Hoja.tsx'`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'app/api/expedientes/*/borrador/route.ts'`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'app/api/expedientes/*/escrito/route.ts'`
- `git diff HEAD --check`

En serie desde la raíz. Limita cada orden de pruebas a 280 segundos con `timeout -k 8 280 env N8N_LIVE=0` delante. Mantén la cola común en reintentos. Conserva cada informe por separado en tmp_codex/salidas antes de la orden siguiente. No repitas el lote agrupado de D.

## Aceptación

Rojo y verde observados con configuración versionada, tres casos aislados, focal y suite, tipos, lint y build verdes, limpieza acreditada. Por fuente coteja ruta exacta y source con los bytes finales, exige al menos 85 % sin contar agotados como eliminados. Anota cifras, códigos y pendientes por puerta antes de seguir. Si vence una comprobación, márcala en Bloqueado.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
