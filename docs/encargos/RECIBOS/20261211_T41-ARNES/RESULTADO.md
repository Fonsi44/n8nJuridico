# T41-ARNES

Base del worktree: `1d5d6b9`.

## Skills usadas

- `superpowers:using-superpowers` al seleccionar el flujo de trabajo.
- `superpowers:brainstorming` y `superpowers:writing-plans` al concretar selección sellada, unidad de medida, presupuesto y verificación dentro del encargo ya aprobado. El plan se ejecutó por tandas en los archivos autorizados.
- `superpowers:test-driven-development` al ejecutar primero el test con proveedor falso sin el módulo de medición y después con la implementación.
- `superpowers:systematic-debugging` al revisar el selector de archivos de Stryker y acotar la mutación tras el timeout global.
- `superpowers:verification-before-completion` al cotejar sellos, revisar el diff y repetir las comprobaciones en el propio worktree.
- `cierre-de-sesion` al comprobar el lint de conocimiento y preparar este recibo. El encargo reserva la integración y el registro en projectmem al coordinador.

## Bloqueado

- La eficacia con Haiku real y la cobertura exigida para activar D31 quedan pendientes de la medición autorizada. En T41 el proveedor del modelo fue simulado en todos los tests.
- La mutación global de `pnpm verificar` excedió los 285 s permitidos. El último progreso registrado fue 162/4567. La suite, sus umbrales de cobertura y duplicados sí terminaron.
- Incidencia de la primera orden de prueba: pnpm detectó metadatos de instalación distintos en la copia local de `node_modules` e inició automáticamente descargas del registro de paquetes. Se interrumpió ese intento y se fijaron `npm_config_offline=true` y `npm_config_verify_deps_before_run=false` para las órdenes posteriores. El rastro está en `salidas/dependencias-intento.txt`. No hubo llamadas a Anthropic ni al BOE.

## Cambiado

- `eval/contradicciones.ts` expone el cargador que reutilizan el validador local y el arnés.
- `eval/medir-contradicciones.ts` mide por línea, protege el conjunto sellado y el gasto, registra réplicas y guarda un informe único.
- `package.json` añade el script `contradicciones:medir`.
- `tests/eval/contradicciones-medicion.test.ts` cubre recuentos, sellos, umbrales, prevalidación, coste e invalidación con proveedor falso.
- `tests/eval/contradicciones-cli.test.ts` prueba el cableado con las entradas selladas reales y dobles de Git, proveedor y Postgres.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` contienen el recibo y la evidencia local.

## Encontrado

- El validador actual da 69 contradichas válidas en ajuste y 66 en final. Hay 38 oros distintos por mitad. Los SHA-256 de los tres archivos coinciden con el prerregistro.
- Cada réplica mide todas sus contradichas y una vez cada oro por caso, línea y pregunta. Un oro puede contribuir a varios tipos si tiene variantes de esos tipos. Así, la réplica final usa 104 llamadas y la cifra global de falsas retiradas usa 38 oros. La pregunta llega al modelo como dato; el motivo del anotador queda fuera del mensaje.
- El código es 0 cuando todas las réplicas alcanzan ambos umbrales, 1 si alguna réplica válida incumple un umbral y 2 ante invalidación. Si una línea devuelve una salida inválida o lanza un error técnico, la réplica queda marcada sin tasas parciales y el lote se detiene. El informe conserva lo liquidado hasta el fallo.
- El CLI congela la configuración de D31, toma la revisión de Git antes de medir y reutiliza la guarda de árbol sucio de `eval/run.ts`. Antes de la primera llamada al proveedor, calcula la cota del lote a partir de los mensajes producidos localmente, la compara con el saldo que incluye reservas activas y conserva la reserva y liquidación por llamada del proveedor de evaluación. `aprobado` indica el resultado de los umbrales de contradicciones, dentro de la regla de activación que también exige la cobertura del juez v2.
- `pnpm verificar` requiere Postgres. El intento de inicializar un PostgreSQL aislado local falló en `shmget` por el sandbox. La verificación de producto usó el contenedor local de pruebas `n8njuridico-db-1`, que ya estaba levantado y tenía la imagen disponible. El producto completó sus tests con Postgres.

## Órdenes ejecutadas

- Lecturas de `AGENTS.md`, `docs/README.md`, el prerregistro y las skills, 0. Consultas `pjm brief`, `pjm search 'contradicciones'` y `pjm precheck eval/contradicciones.ts` desde el repo principal, 0 cada una.
- Copia local de `node_modules` desde el checkout principal, 0. Primer `node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval/contradicciones-medicion.test.ts`, interrumpido con 130 durante el autoarranque de pnpm.
- Misma orden con pnpm offline y autoarranque desactivado, 1 en rojo. Vitest: «Cannot find module '../../eval/medir-contradicciones'», archivo aún ausente. Evidencia en `salidas/tdd-rojo.txt`.
- `node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval`, 0 en verde inicial. Vitest: «11 passed (11)», «243 passed | 1 skipped (244)».
- `pnpm typecheck`, 2 en los intentos intermedios por el tipo inferido de `mitad` y el `NODE_ENV` obligatorio en los dobles. `pnpm typecheck` y `pnpm lint`, 0 tras las correcciones. La verificación de producto volvió a ejecutar ambos.
- `pnpm test tests/eval/contradicciones-cli.test.ts`, 0. «3 passed (3)» con el proveedor de prueba.
- `pnpm contradicciones:medir --mitad final --replicas 1` y la forma con separador `pnpm contradicciones:medir -- --mitad final --replicas 1`, 2 como se esperaba. «Evaluación cancelada: hay cambios sin comitear en src/, eval/ o tests/fixtures/.»
- `pnpm contradicciones:validar`, 0. «ajuste: 69 válidas (negacion=38, cantidad=8, sujeto=23)», «final: 66 válidas (negacion=38, cantidad=6, sujeto=22)», «Descartes: 29».
- `shasum -a 256 eval/cases/contradicciones-v1{.jsonl,.validas-ajuste.txt,.validas-final.txt}`, 0. Huellas `833f25f2…`, `656c0530…`, `951de193…`.
- `initdb -D "$TMPDIR/salidas/pg-t41" -A trust --no-locale -E UTF8`, 1 por «could not create shared memory segment: Operation not permitted». Comprobaciones locales de Docker para imagen y servicio de pruebas, 0.
- `node herramientas/saber.mjs lint`, 0. «ok: 17 páginas», con avisos de topes para CLAUDE.md y DECISIONES.md.
- Primera mutación focal, 1 por los errores de tipos intermedios que detectó el checker. La segunda se interrumpió con 130. Otro intento con selector entre llaves se interrumpió con 130 tras detectar que Stryker lo interpretaba como dos patrones. La comprobación definitiva usó dos rutas separadas por coma.
- `node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval`, 0 final. «12 passed (12)», «252 passed | 1 skipped (253)».
- `pnpm verificar --tempDirName tmp_codex/salidas/stryker-verificar --reporters clear-text,progress`, 124 bajo `timeout 285`. «42 passed (42)», «813 passed (813)» y «No duplicates found». Stryker global quedó parcial en 162/4567. Registro `salidas/verificar.txt`.
- `pnpm verificar --concurrency 5 --mutate eval/medir-contradicciones.ts --testFiles tests/eval/contradicciones-cli.test.ts,tests/eval/contradicciones-medicion.test.ts --tempDirName tmp_codex/salidas/stryker-verificar-focal --reporters clear-text,progress`, 0. Tipo y lint en verde, «813 passed (813)», 99,93 % de cobertura de líneas y 0 duplicados. Stryker del archivo nuevo: **85,43 %**, 169 eliminados, 28 supervivientes, 1 timeout, 1 sin cobertura y 88 errores de mutante según el contador de Stryker. Registro `salidas/verificar-focal.txt`.
- Tras la verificación se movieron `coverage/` y `tsconfig.tsbuildinfo` a `tmp_codex/salidas/`, 0 en ambas órdenes.
- `git diff --check`, 0. `git status --short`, 0. Solo se observan los cinco archivos versionables autorizados.

Siguiente paso: auditar e integrar el arnés antes de cualquier medición con Haiku real.
