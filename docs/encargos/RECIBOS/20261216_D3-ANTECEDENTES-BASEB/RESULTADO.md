# D3-ANTECEDENTES-BASEB

## Skills usadas
- superpowers:systematic-debugging — Diagnóstico de P2 y del contraste ausente en P3.
- superpowers:test-driven-development — Preparación del rojo de cobertura y contraste con el original.

- superpowers:verification-before-completion — Verificación acumulada con resultados nuevos y cotejo final de integridad.

## Bloqueado

Ningún bloqueo pendiente en BASEB. Las nueve órdenes finales devolvieron 0. No hubo vencimientos.

## Cambiado
- web/lib/clientes/datos-antecedente.ts — Contrato de validación y vencimiento íntegro.
- web/pruebas/antecedente-datos.test.ts — Pruebas originales de datos íntegras.
- web/lib/clientes/proteccion-antecedente.ts — Contrato original de protección y revisión íntegro tras retirar la inversión.
- web/pruebas/antecedente-proteccion.test.ts — Se conservan las pruebas y se añade un contraste del orden de dos avisos distintos.
- tmp_codex/RESULTADO.md — Registro incremental.

## Encontrado

- El SHA-256 del recibo y los cuatro blobs iniciales coincidieron. Se cambiaron solo las cabeceras en memoria. Las 1039 líneas originales se conservan. Se añaden seis líneas en la prueba de protección.
- Rojo de cobertura reproducido. Al invertir temporalmente el último argumento del arreglo firmado falló solo el caso nuevo con AssertionError en comprobarCambios. Se retiró la inversión en finally y se cotejó el blob antes del verde. El caso crea una sola vista, conserva las dos filas y sus sobres y permuta exclusivamente dos avisos distintos. El helper coteja cada orden con el oráculo y exige firmas diferentes. No se detectó un defecto funcional.
- Focales sin Git con 9 pruebas de datos, 11 de protección y 7 de conflictos en verde. Typecheck, lint y build correctos. Suite general sin Git con 971 pruebas en 71 archivos, todas en verde.
- D27 en exclusiva con informes nuevos y cotejados antes de sobrescribirlos. Datos 73/74 (98,65 %) frente a 71/72 en la revisión previa. Se informa la ejecución actual sin mezclar conteos. El único superviviente elimina la opción explícita de ajuste del aniversario en L85. El comportamiento coincide con el predeterminado de Temporal. Se conserva el contrato. Protección 83/83 (100 %). Ningún agotado. Los siete estados y las tres tasas constan en cada cotejo.
- Solo datos sintéticos en memoria. Verificar el sello comprueba estructura e integridad en el contexto del despacho sin descifrar. Abrir exige verificarlo, descifrar y validar el contenido y su vencimiento. La forma admitida no demuestra veracidad. Quedan fuera autorización efectiva, expedientes reales, persistencia, interfaz y validación jurídica.
- El subproceso de context-mode recibió EPERM al intentar abrir un temporal en la cola compartida. Tras diagnosticarlo, ejecuté las órdenes encoladas mediante CLI con resumen acotado en memoria. Usé context-mode para cotejar los informes y revisar los resultados. Se conservó la misma cola, sin descargar ni instalar dependencias.
- P2 confirmado en el recibo anterior. META.json indica salida 143 y falta RESULTADO.md. P3 afecta a la cobertura del orden de avisos distintos.
- Se reservan las dos rutas originales conforme al encargo. La consulta adicional git ls-files devolvió 1 porque aquí esas rutas no figuran en el índice. La segunda tanda con retorno 1 superó check y stat, pero falló la consulta auxiliar de mutacion.mjs. La referencia correcta es mutacion-web.mjs. Se verificó el parche por separado.
- Las dependencias locales del árbol declaran el mismo almacén v11 que el principal. Sin instalaciones ni cambios del lockfile. Cola común sin modificar.

## Órdenes ejecutadas
- 16:31:45 UTC · Preparación del entorno sin red e inicio del registro · en curso.
- 16:31:45 UTC · Preparación terminada · retorno 0 · Registro creado. ctx_resume sin entradas.

- 16:31:58 UTC · `Lectura de AGENTS.md, docs/README.md y alcance de skills y contrato` · inicio, pendiente en ese momento.
  - 16:31:58 UTC · terminada · retorno 0 · Tanda de consulta completada.

- 16:32:12 UTC · `Lectura de referencias, contrato funcional, revisión, guías Next y skills TDD y diagnóstico` · inicio, pendiente en ese momento.
  - 16:32:12 UTC · terminada · retorno 0 · Contrato y revisión consultados junto con las referencias del Plan 6 y conocimiento.

- 16:32:25 UTC · `shasum -a 256 "$parche" y cotejo de META, rutas, almacén y contrato D27` · inicio, pendiente en ese momento.
  - 16:32:25 UTC · terminada · retorno 1 · SHA-256 del recibo cotejado, rutas originales reservadas por el encargo y sin RESULTADO en el recibo.

- 16:32:36 UTC · `Diagnóstico de git ls-files y lectura de META.json sin volcar datos` · inicio, pendiente en ese momento.
  - 16:32:36 UTC · terminada · retorno 0 · Se comprueba la ocupación de rutas en disco por separado del índice de Git.

- 16:32:43 UTC · `parche_antecedentes | git apply --check - y git apply --stat -` · inicio, pendiente en ese momento.
  - 16:32:43 UTC · terminada · retorno 1 · Validación de cabeceras en memoria, sin aplicar todavía.

- 16:32:48 UTC · `Verificación aislada de parche_antecedentes | git apply --check -` · inicio, pendiente en ese momento.
  - 16:32:48 UTC · terminada · retorno 0 · Comprobación aislada del parche, cuatro altas y 1039 líneas en el stat anterior.

- 16:33:02 UTC · `Actualizar registro de P2 y P3 y consultar herramientas/lib/mutacion-web.mjs` · inicio, pendiente en ese momento.
  - 16:33:02 UTC · terminada · retorno 0 · Tanda de consulta completada.

- 16:33:02 UTC · `aplicar_fase_antecedentes datos` · inicio, pendiente en ese momento.
  - 16:33:02 UTC · terminada · retorno 0 · Aplicación parcial del recibo con las cabeceras indicadas.

- 16:33:02 UTC · `git hash-object web/lib/clientes/datos-antecedente.ts web/pruebas/antecedente-datos.test.ts` · inicio, pendiente en ese momento.
  - 16:33:02 UTC · terminada · retorno 0 · Ambos blobs de datos coinciden en orden con los exigidos.

- 16:33:30 UTC · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/antecedente-datos.test.ts` · inicio, pendiente en ese momento.
  - 16:33:30 UTC · finalizada con incidencia · retorno 1 · La focal no llegó a ejecutarse. Incidencia de acceso a la cola, diagnosticada como EPERM.

- 16:33:37 UTC · `Diagnóstico de entorno local y lanzador pesado` · inicio, pendiente en ese momento.
  - 16:33:37 UTC · terminada · retorno 0 · Tanda de consulta completada.

- 16:33:41 UTC · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/antecedente-datos.test.ts` · inicio, pendiente en ese momento.
  - 16:33:41 UTC · finalizada con incidencia · retorno 1 · La focal no llegó a ejecutarse. Incidencia de acceso a la cola, diagnosticada como EPERM.

- 16:33:48 UTC · `Inspección de ruta y permisos de la cola común` · inicio, pendiente en ese momento.
  - 16:33:48 UTC · terminada · retorno 0 · Tanda de consulta completada.

- 16:33:52 UTC · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/antecedente-datos.test.ts` · inicio, pendiente en ese momento.
  - 16:33:52 UTC · finalizada con incidencia · retorno 1 · La focal no llegó a ejecutarse. Incidencia de acceso a la cola, diagnosticada como EPERM.

- 16:33:59 UTC · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/antecedente-datos.test.ts` · inicio, pendiente en ese momento.

- 16:34:35 UTC · `Control de persistencia del registro y de la cola` · inicio, pendiente en ese momento.
  - 16:34:36 UTC · terminada · retorno 0 · EPERM al crear el temporal de la cola desde el subproceso de context-mode. Lanzador con salida acotada en la misma cola desde la CLI del árbol.

- 16:34:49 UTC · `Lectura focal del arreglo firmado y pruebas del recibo, sin copiarlo` · inicio, pendiente en ese momento.
  - 16:34:49 UTC · terminada · retorno 0 · Se localizan los casos de orden y el helper de contraste en el contrato.

- 16:34:59 UTC · `Consulta de actividad de la cola sin datos de otros trabajos` · inicio, pendiente en ese momento.
  - 16:34:59 UTC · terminada · retorno 0 · Consulta de actividad sin cambiar la cola.
  - 16:35:09 UTC · terminada · retorno 0 · Datos, 9/9.

- 16:35:14 UTC · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate lib/clientes/datos-antecedente.ts` · inicio, pendiente en ese momento.

- 16:36:31 UTC · `Lectura de criterios de aceptación y límites de apertura y firma` · inicio, pendiente en ese momento.
  - 16:36:31 UTC · terminada · retorno 0 · Se distinguen la comprobación del sello, la apertura y la firma de revisión.
  - 16:37:32 UTC · terminada · retorno 0 · Mutación de datos terminada con informe nuevo.

- 16:37:34 UTC · `Cotejar informe Stryker y calcular tasas de datos` · inicio, pendiente en ese momento.
  - lib/clientes/datos-antecedente.ts · fuente idéntica · Killed 73, Timeout 0, Survived 1, NoCoverage 0, Ignored 0, CompileError 30, RuntimeError 0. Stryker 98.65 %, D27 73/74 (98.65 %), con agotados y errores de ejecución en el denominador 98.65 %.
  - Survived en L85 C76, ObjectLiteral, sustitución {}.
  - 16:37:34 UTC · terminada · retorno 0 · Fuente y umbral D27 verificados.

- 16:37:39 UTC · `aplicar_fase_antecedentes proteccion` · inicio, pendiente en ese momento.
  - 16:37:39 UTC · terminada · retorno 0 · Aplicación parcial del recibo con las cabeceras indicadas.

- 16:37:39 UTC · `git hash-object web/lib/clientes/proteccion-antecedente.ts web/pruebas/antecedente-proteccion.test.ts` · inicio, pendiente en ese momento.
  - 16:37:39 UTC · terminada · retorno 0 · Ambos blobs de proteccion coinciden en orden con los exigidos.

- 16:37:45 UTC · `Inspección de comprobarCambios, ancla de inserción y mutante de datos` · inicio, pendiente en ese momento.
  - 16:37:45 UTC · terminada · retorno 0 · Se comprueba el ancla para una sola inserción y la ubicación del superviviente de datos.

- 16:37:54 UTC · `Añadir un solo contraste de inversión en antecedente-proteccion.test.ts` · inicio, pendiente en ese momento.
  - 16:37:54 UTC · terminada · retorno 0 · Caso independiente insertado, todas las pruebas previas intactas.

- 16:37:59 UTC · Rojo con inversión · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/antecedente-proteccion.test.ts` · inicio, pendiente en ese momento.
  - 16:38:53 UTC · finalizada con incidencia · retorno 1 · Rojo esperado, un único fallo · AssertionError · Inversión retirada en finally. Caso de orden identificado y helper identificado.

- 16:38:53 UTC · `git hash-object web/lib/clientes/proteccion-antecedente.ts` · inicio, pendiente en ese momento.
  - 16:38:53 UTC · terminada · retorno 0 · Producto restituido byte por byte antes del verde.

- 16:38:59 UTC · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/antecedente-proteccion.test.ts` · inicio, pendiente en ese momento.

- 16:39:25 UTC · `Lectura de superpowers:verification-before-completion y preparación de la verificación` · inicio, pendiente en ese momento.
  - 16:39:25 UTC · terminada · retorno 0 · Se exigen resultados recientes y completos para acreditar cada puerta.
  - 16:39:52 UTC · terminada · retorno 0 · Protección, 11/11.

- 16:39:55 UTC · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts` · inicio, pendiente en ese momento.

- 16:40:22 UTC · `pnpm -C web typecheck` · inicio, pendiente en ese momento.
  - 16:40:26 UTC · terminada · retorno 0 · Typecheck correcto.
  - 16:40:26 UTC · terminada · retorno 0 · Conflictos, 7/7.

- 16:40:26 UTC · `pnpm -C web lint` · inicio, pendiente en ese momento.
  - 16:40:30 UTC · terminada · retorno 0 · Lint correcto.

- 16:40:40 UTC · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` · inicio, pendiente en ese momento.

- 16:41:06 UTC · `Revisión del registro incremental y de las altas con git status --short` · inicio, pendiente en ese momento.
  - 16:41:06 UTC · terminada · retorno 0 · Se comprueba que la entrega acumulada sigue limitada a las altas previstas.
  - 16:43:49 UTC · terminada · retorno 0 · 71 passed (71) · 971 passed (971).

- 16:43:53 UTC · `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` · inicio, pendiente en ese momento.

- 16:44:19 UTC · `Cotejar el contenido de las cuatro altas con el recibo en memoria` · inicio, pendiente en ese momento.
  - 16:44:19 UTC · terminada · retorno 0 · Las 1039 líneas originales coinciden. El único añadido son seis líneas de prueba, sin cambiar oráculo ni casos previos.
  - 16:44:34 UTC · terminada · retorno 0 · Build correcto.

- 16:44:37 UTC · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate lib/clientes/proteccion-antecedente.ts` · inicio, pendiente en ese momento.

- 16:45:03 UTC · `Revisión del registro de pruebas y de los retornos antes del cierre` · inicio, pendiente en ese momento.
  - 16:45:03 UTC · terminada · retorno 0 · Suite general con 971 casos y 71 archivos en verde. Tipos, lint y compilación con retorno 0.
  - 16:46:50 UTC · terminada · retorno 0 · Mutación de protección correcto.

- 16:46:53 UTC · `Cotejar informe Stryker y calcular tasas de proteccion` · inicio, pendiente en ese momento.
  - lib/clientes/proteccion-antecedente.ts · fuente idéntica · Killed 83, Timeout 0, Survived 0, NoCoverage 0, Ignored 0, CompileError 41, RuntimeError 0. Stryker 100.00 %, D27 83/83 (100.00 %), con agotados y errores de ejecución en el denominador 100.00 %.
  - 16:46:53 UTC · terminada · retorno 0 · Fuente y umbral D27 verificados.

- 16:47:01 UTC · `git status --short, git diff --check y cotejo final de blobs y retornos` · inicio, pendiente en ese momento.
  - 16:47:02 UTC · terminada · retorno 0 · Sin cambios en archivos versionados. Blobs de producto y prueba de datos idénticos al contrato.

- 16:47:28 UTC · Cerrar y verificar RESULTADO.md · inicio, pendiente en ese momento.
  - 16:47:28 UTC · terminada · retorno 0 · Registro y evidencias verificados.

Siguiente paso: auditar BASEB y mantener D3-ANTECEDENTES pendiente para la integración posterior.
