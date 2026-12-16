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

# D1-PLANTILLASD — Probar la recuperación de citas y el rechazo de la entrega por HTTP

Complejidad: alta (autorización por expediente, interfaz y persistencia real)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0171 (eec5c22, Plan 6 fase 1, D24 y D27). Antes de la C reservada para folios. Lee ENCARGO, RESULTADO y revisión de `docs/encargos/RECIBOS/20261216_D1-PLANTILLASB/`, `docs/conocimiento/paginas/trampas-encargos.md` y la guía de Route Handlers del Next instalado. Comprueba SHA256 2acf03fc9cc7c65ad88b4a53710a7aadf8aa1b3fceb204a20ddd07d1ffa727a5 de su codex.diff. El archivo nuevo de prueba de B sigue reservado. Cambia en memoria solo sus dos cabeceras de parche. En la raíz de tu árbol ejecuta `sed '/^diff --git /s|web/pruebas/redactor-cita-ausente.test.tsx|web/pruebas/redactor-citas-incompletas.test.tsx|g; /^+++ b\//s|web/pruebas/redactor-cita-ausente.test.tsx|web/pruebas/redactor-citas-incompletas.test.tsx|' docs/encargos/RECIBOS/20261216_D1-PLANTILLASB/codex.diff | git apply --check -` y si pasa `sed '/^diff --git /s|web/pruebas/redactor-cita-ausente.test.tsx|web/pruebas/redactor-citas-incompletas.test.tsx|g; /^+++ b\//s|web/pruebas/redactor-cita-ausente.test.tsx|web/pruebas/redactor-citas-incompletas.test.tsx|' docs/encargos/RECIBOS/20261216_D1-PLANTILLASB/codex.diff | git apply -`. Antes de editar exige que `git hash-object web/pruebas/redactor-citas-incompletas.test.tsx` dé `10beee47dc1747fe711a427886cca4533f5f0b7b`, contenido íntegro de B. Detente y documenta cualquier discrepancia. Nunca escribas la ruta anterior ni modifiques el recibo. Conserva el comportamiento de B y sus casos.

## Lo que hay que hacer

1. Reproduce el fallo focal de B con Vitest versionado. En las dos rutas de la lista limita el cambio a sustituir el prefijo de importación @/ por ../../../../../ hacia los mismos módulos. No cambies configuración, condiciones ni respuestas. Importa GET y PUT reales de borrador y POST real de escrito en la regresión. Ninguna configuración temporal.
2. En la prueba de B:99–140 usa Postgres real y esquema desechable. Para la consulta vigente usa `reservar(cuenta.id)`, `guardarTurno(reserva, "Consulta", resultado)` de web/lib/chat/historial.ts:64–108 con Final decodificado de la grabación sintética de B y `modificarExpediente(cuenta, id, {accion:"guardar", turno:reserva.turno})` de web/lib/expedientes/escritura.ts:153–162. Solo inserta por SQL parametrizado el borrador histórico. Verifica una nota vigente y dos ausentes, aviso, bloqueo, cupo, foco y conservación del texto, retirada parcial y total, persistencia solo tras PUT expreso, reapertura y GET ajeno 404. Mantén el límite de 30 s de B para el recorrido.
3. Antes de retirar, sustituye la aserción interna de B:195 por POST con Request de mismo origen, cuenta propietaria, versión vigente, permiso de prueba y orden revisar válida de B. Usa transporte local simulado de motorDisponible con salidas, bandera del servicio activada solo en el test, autorizar para la misma cuenta, despacho y expediente, consultar con revisión aprobada vigente según pruebas/ejemplo-motor.ts:281. Restaura entorno y dobles. Ejecuta conCuenta, operarEscrito (web/lib/salidas/operar.ts:141–176), carga y errorDeSalida reales. Exige HTTP 409 y campo message exacto de CitaAusente de web/lib/salidas/error-http.ts:11, sin llamadas a revisar ni confirmar del transporte. Descarta un 409 de revisión distinta. Verifica la llegada al transporte de revisión tras guardar el escrito válido con su nueva versión. Sin red ni credenciales.
4. Cubre ambas rutas con casos de entrada inválida, permisos, versión obsoleta, servicio desactivado y ausencia de motor según sus ramas. Conserva composición estricta fuera del editor. No cambies controles para alcanzar cobertura.

## Comprobación previa

El RESULTADO de B registra fallo de carga de la prueba con la orden focal, 12 pruebas de las otras suites en verde. Las 14 solo pasaron con configuración temporal. No repetí esas ejecuciones. La sonda local confirmó que los cinco imports con alias de borrador y nueve de escrito tienen destino .ts relativo y que web/vitest.config.mts carece de resolución del alias. git apply --check correcto.

## Archivos que puedes tocar

- `web/lib/redaccion/escrito.ts`
- `web/componentes/redaccion/Redactor.tsx`
- `web/componentes/redaccion/Hoja.tsx`
- `web/pruebas/redactor-citas-incompletas.test.tsx`
- `web/app/api/expedientes/[id]/borrador/route.ts`
- `web/app/api/expedientes/[id]/escrito/route.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/redactor-citas-incompletas.test.tsx pruebas/escrito.test.ts pruebas/exportacion.test.ts pruebas/escrito-nube.test.ts`
- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/redaccion/escrito.ts,componentes/redaccion/Redactor.tsx,componentes/redaccion/Hoja.tsx,app/api/expedientes/*/borrador/route.ts,app/api/expedientes/*/escrito/route.ts'`

## Aceptación

Registra rojo y verde versionados, respuestas de rutas, cero entregas con cita ausente, limpieza del esquema y 85 % de mutación por cada una de las cinco fuentes sin contar agotados. Verifica que aparecen las dos rutas exactas. Todo resultado incompleto queda en Bloqueado.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
