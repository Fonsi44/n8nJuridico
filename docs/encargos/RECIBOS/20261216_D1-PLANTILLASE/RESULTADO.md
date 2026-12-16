# D1-PLANTILLASE
## Skills usadas
- superpowers:test-driven-development para caracterizar en rojo la doble invalidez y comprobar después cada petición de forma aislada.
- superpowers:verification-before-completion para contrastar salidas, esquemas, blobs y datos de mutación.
- Leída encargo-codex para comprobar aplicabilidad. Está reservada al coordinador.

## Bloqueado
- redactor agotó 280 segundos (124).
- lib agotó 280 segundos (124).
- suite agotó 280 segundos (124).
## Cambiado
- `web/app/api/expedientes/[id]/borrador/route.ts` mantiene las cinco importaciones relativas de D.
- `web/app/api/expedientes/[id]/escrito/route.ts` mantiene las nueve importaciones relativas de D.
- `web/componentes/redaccion/Hoja.tsx` permite retirar cada referencia ausente en su posición como en D.
- `web/componentes/redaccion/Redactor.tsx` conserva el aviso, el cupo y el bloqueo hasta retirar las ausentes de D.
- `web/lib/redaccion/escrito.ts` conserva la composición estricta y la tolerancia del editor de D.
- `web/pruebas/redactor-version-huella.test.tsx` registra ambos esquemas, verifica limpieza y distingue la versión y la huella en POST con espía por petición.
- `tmp_codex/RESULTADO.md` recoge las comprobaciones y remite a los informes de salidas/.

## Encontrado
- D enviaba la versión antigua junto con 64 ceros. El SELECT por versión detiene la petición antes de componer. El mismo 409 puede proceder de la huella o del UPDATE. Los cálculos esperados son 0, 1 y 1 con el mismo transporte local de D.
- La construcción de nueva ocurre antes de instalar vi.spyOn. El espía delega por defecto y se restaura en finally. Se relee el borrador completo tras cada rechazo. La modificación del primer dígito conserva 64 caracteres hexadecimales.
- Cada prueba de Postgres registra su nombre aleatorio antes de preparar el esquema. La limpieza específica de prepararEsquema se ejecuta en finally y una nueva consulta comprueba pg_namespace antes de cerrar. Los nombres se escriben directamente en stderr para conservarlos si Vitest se interrumpe.
- Se mantuvieron el permiso y el rechazo específico de la cita ausente, el guardado expreso, GET/PUT/POST reales, el contexto del motor y los 404 de cuenta ajena. No se aplicó B.

## Órdenes ejecutadas
- Todas las órdenes desde la raíz con pnpm_config_offline=true, pnpm_config_verify_deps_before_run=false y TMPDIR="$PWD/tmp_codex". Cola común sin modificar. Las redirecciones conservan las salidas completas. Los resúmenes se extraen mediante context-mode.
- mkdir -p tmp_codex/salidas y alta del recibo, git status --short (limpio), git rev-parse --short HEAD (f9c77920), wc, find y lecturas locales con Python, grep, sed, tail y cat, código 0. Consultados AGENTS, mapa, trampas, encargo e informe D, guía instalada de Route Handlers y skills. encargo-codex excluye al ejecutor.
- Pendiente verificar SHA256 de D.
- shasum -a 256, código 0, 2da34c299e9f94a5cdd420eb4fb546d927d8cacd571a95c287ee0f8064e9aa14  docs/encargos/RECIBOS/20261216_D1-PLANTILLASD/codex.diff
- Remapeo para las dos tuberías siguientes `sed -E '/^(diff --git |\+\+\+ b\/)/s|web/pruebas/redactor-citas-incompletas.test.tsx|web/pruebas/redactor-version-huella.test.tsx|g' docs/encargos/RECIBOS/20261216_D1-PLANTILLASD/codex.diff`
- Comienza comprobación del parche.
- Remapeo | git apply --check --numstat -, código 0.
- Comienza aplicación.
- Remapeo | git apply -, código 0. Comienza cotejo del alta.
- git hash-object web/pruebas/redactor-version-huella.test.tsx, código 0, 2c6d9775c2b3ceb5f8c1e911ddeafff9b587e4de
- Inspección con grep, awk, sed, git status, git diff --name-only y git hash-object (0). Python edita la prueba (0) para exigir un cálculo con la orden de D tras reabrir. Se registran y comprueban ambos esquemas propios.
- Inicio rojo · `timeout -k 8 280 env N8N_LIVE=0 GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/redactor-version-huella.test.tsx`
  - Fin rojo, código 1. Salida en salidas/rojo.txt.
  - Rojo confirmado, 6/7. La orden anterior con 64 ceros produjo 0 llamadas a huellaVista frente a 1 exigida. Ausencia de web_prueba_3224669ed28ae92161e2ebdb acreditada en pg_namespace. Lectura de evidencia y de leerBorrador por grep y sed, código 0.
- Python separa las dos copias y conserva la orden intacta, código 0.
- Inicio focal · `timeout -k 8 280 env N8N_LIVE=0 GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/redactor-version-huella.test.tsx pruebas/escrito.test.ts pruebas/exportacion.test.ts pruebas/escrito-nube.test.ts`
  - Fin focal, código 0. Salida en salidas/focal.txt.
  - Verde, 4 archivos y 19/19. El informe de Vitest omite console.info al pasar. Para conservar evidencia de creación y ausencia en las salidas redirigidas se usa el descriptor 2 síncrono. Inspección con grep, head, ls y cat (0).
- Edición del registro con Python, código 0.
- Inicio focal-final · `timeout -k 8 280 env N8N_LIVE=0 GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/redactor-version-huella.test.tsx pruebas/escrito.test.ts pruebas/exportacion.test.ts pruebas/escrito-nube.test.ts`
  - Fin focal-final, código 0. Salida en salidas/focal-final.txt.
  - Verde final, 19/19 en 4 archivos. Ambos registros de alta seguidos de ausencia en pg_namespace, web_prueba_eed818118ba4e21c2119626a y web_prueba_41fcc4d3a26abf19918f668e. Sin limpieza pendiente.
- Inicio tipos · `timeout -k 8 280 env N8N_LIVE=0 pnpm -C web typecheck`
  - Fin tipos, código 0. Salida en salidas/tipos.txt.
  - tsc --noEmit sin diagnósticos.
- Inicio lint · `timeout -k 8 280 env N8N_LIVE=0 pnpm -C web lint`
  - Fin lint, código 0. Salida en salidas/lint.txt.
  - ESLint sin avisos ni errores.
- Inicio suite · `timeout -k 8 280 env N8N_LIVE=0 GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
  - Fin suite, código 124. Salida en salidas/suite.txt.
  - Suite interrumpida por SIGTERM después de arrancar Vitest, sin totales ni esquemas registrados por la prueba. No se hallaron almacenes locales pendientes. No se puede certificar la limpieza de otras pruebas interrumpidas. Inspección con wc, grep, ls y pesado.mjs --help y estado (0), dos procesos en curso y tres en cola.
- Inicio build · `timeout -k 8 280 env N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
  - Fin build, código 0. Salida en salidas/build.txt.
  - Build finalizado, 27/27 páginas. Comprobaciones grep y pesado.mjs estado (0). Para cada mutación se marca el inicio con touch, se conserva solo el JSON nuevo y se contrasta por ruta y bytes. Porcentaje estricto = Killed / (Killed + Survived + NoCoverage + Timeout).
- Inicio lib · `timeout -k 8 280 env N8N_LIVE=0 GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'lib/redaccion/escrito.ts'`
  - Fin lib, código 124. Salida en salidas/lib.txt.
  - No hay informe JSON nuevo en web/reports/mutation/mutation.json.
  - Análisis Python de lib (0). Sin evidencia por fuente. esquemas visibles 0, sin cierre registrado [].
  - lib.txt vacío, sin constancia de inicio de Stryker ni esquemas propios pendientes. Actualización del recibo con Python, tail, wc y pesado.mjs estado (0).
- Inicio redactor · `timeout -k 8 280 env N8N_LIVE=0 GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'componentes/redaccion/Redactor.tsx'`
  - Fin redactor, código 124. Salida en salidas/redactor.txt.
  - No hay informe JSON nuevo en web/reports/mutation/mutation.json.
  - Análisis Python de redactor (0). Sin evidencia por fuente. esquemas visibles 0, sin cierre registrado [].
- Inicio hoja · `timeout -k 8 280 env N8N_LIVE=0 GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'componentes/redaccion/Hoja.tsx'`
  - Fin hoja, código 0. Salida en salidas/hoja.txt.
  - cp del informe nuevo a salidas/hoja.json, código 0.
  - Análisis Python de hoja (0). Rutas ['componentes/redaccion/Hoja.tsx']. source idéntico True (SHA256 7faa436ae1935eb6af9fbd5dc8ebfc05e597dbf94d8285a81601d835c900c8b6). {'CompileError': 13, 'Killed': 40, 'Timeout': 5, 'Survived': 3} · 40/48 · 83.33 %. no cumple. esquemas visibles 0, sin cierre registrado [].
