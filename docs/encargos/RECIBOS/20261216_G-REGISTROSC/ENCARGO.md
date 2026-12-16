# G-REGISTROSC — Comprobar el registro de un 503 después de rechazos silenciosos

Complejidad: alta (D24, privacidad de registros de servidor)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

## Antecedentes

Seguimiento de #0273 de projectmem tras G-REGISTROSB integrada en 8363f37f. Lee docs/evidencia/auditorias-claude/20261216-8363f37-sonnet.md, docs/conocimiento/paginas/trampas-encargos.md y la guía de instrumentación de Next instalada en web/node_modules/next/dist/docs/app/guides/instrumentation.md. El contrato de routeType en web/node_modules/next/dist/server/instrumentation/types.d.ts:4 admite render, route, action y proxy. Conserva los dos grupos de Next, los límites del cuerpo, los orígenes, la lectura de dos cuentas con Postgres real, el navegador y la caída del sumidero. La incidencia trata de la capacidad de las pruebas para detectar regresiones.

## Lo que hay que hacer

1. Desde la primera orden usa `export pnpm_config_offline=true`, solo el almacén local acreditado del repositorio principal, sin copiar cachés de árboles hermanos, y lock congelado. Si falta caché, deja constancia en Bloqueado sin intentar descargas. Mantén la cola común en todos los reintentos. Antes de editar crea `tmp_codex/RESULTADO.md` con Skills usadas, Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas. Actualízalo al iniciar y terminar cada puerta. Trabaja sobre el test integrado. No reapliques B.
2. En los dos casos de errores-web.test.ts:92-118 y 120-138 conserva todas las aserciones, en especial la ausencia total de llamadas antes del control positivo. Justo después y con el mismo espía activo, invoca `fallo("control_privado", 503)` real. Exige estado 503 y compara el historial completo mediante `expect(salida.mock.calls).toEqual([[JSON.stringify({ evento: "fallo_http", estadoHttp: 503 })]])`. Un solo argumento, una sola llamada y sin mensaje, URL, cuerpo ni cabeceras. Puedes extraer esa comprobación común a un helper tipado con `ReturnType<typeof sumidero>`. No limpies el historial ni sustituyas el espía. Conserva la distinción entre rechazos silenciosos y el fallo independiente posterior. Sin dobles de http, registro-servidor o instrumentación.
3. En capturar junto a la conversión de tipo explica que los valores desconocidos son entradas negativas deliberadas fuera del contrato instalado para ejercitar la lista permitida en ejecución. No atribuyas a Next la emisión de esos valores. Mantén los casos válidos e inválidos y la comprobación exacta de omisión del sitio desconocido. Sin ampliar tipos de producción, sin any ni supresiones.
4. TDD de cobertura. Añade las dos expectativas positivas y comprueba el rojo aislado omitiendo temporalmente solo la invocación positiva en cada caso. Con el historial vacío cada uno debe fallar por esperar la llamada exacta. Restituye la llamada real en ambos y repite en verde. Para comprobar que también se detecta salida indebida, introduce temporalmente una llamada sintética adicional antes de la aserción de silencio y verifica que falla. Retírala antes del verde. No dejes sondas ni cambios de producto. Usa exclusivamente marcadores inventados y registra solo estado y conteos.

## Comprobación previa

En cad174e7 el test tiene blob 14f72c4145cbe485304a61468caf6d32cf73814a. Sin cambios desde 8363f37f en prueba, http y registro-servidor. Las líneas 43-76 ya contrastan 200 y 404 con 503, y 78-90 distinguen 400 y 499 de 500, 502 y 599. En memoria compilé con TypeScript los tres cuerpos de prueba de 78-138, http y registro-servidor, con sumidero en memoria y aserciones equivalentes. En la variante sin registrarFalloHttp falló 78-90 y pasaron los dos casos siguientes. En otra variante inhibí el registro solo tras exceso de content-length o tras origin nulo literal, reiniciando la variante en cada caso. Los tres pasaron y el 503 posterior a cada grupo produjo cero llamadas frente a una en el original. Al añadir en memoria las dos comprobaciones propuestas fallaron ambos casos en las dos variantes y pasaron en el original. Son sondas locales de cobertura, sin ejecutar Vitest ni Postgres. El defecto reproducido es la ausencia de esa comprobación local.

## Archivos que puedes tocar

- `web/pruebas/errores-web.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Desde la raíz, en serie, máximo cinco minutos por orden incluida la cola. Usa la primera orden para cada rojo y verde. Mantén los esquemas aislados reales y su limpieza en finally, sin migrar bases persistentes, sin servicios externos ni datos privados.

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/errores-web.test.ts`
- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `git diff HEAD --check`

## Aceptación

Ambas secuencias detectan una llamada prematura y la ausencia del 503 posterior. Los rechazos conservan sus resultados y la salida queda limitada al evento exacto. Los valores deliberadamente ajenos a routeType quedan explicados y se mantiene la comprobación del filtro. Todas las órdenes finales a cero. Entrega solo el cambio de prueba y RESULTADO con rojos y verdes observados y cualquier pendiente explícito. No hay fuente de producción modificada que puntuar por mutación.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
