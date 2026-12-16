# G-MFA-UI-RECUPERACIONE
## Skills usadas
- superpowers:using-superpowers para seleccionar las guías aplicables al encargo.
- superpowers:systematic-debugging para separar el problema de acceso a la cola de un fallo de Vitest y comprobar el caso de renombrar.
- superpowers:test-driven-development para revisar los casos y aserciones heredados. La extracción literal excluye fabricar otro rojo.
- superpowers:verification-before-completion para contrastar salidas, estados de mutantes, bytes y alcance.
## Bloqueado
En curso. Sin aceptación todavía.
## Cambiado
- `web/componentes/cuenta/Equipo.tsx` recuperado literalmente de D, con restablecimiento por miembro y control de cada apertura.
- `web/pruebas/cuenta-equipo-recuperacion.test.tsx` alta de la prueba de D, con cambio de ruta solo en las cabeceras diff y +++ del parche en memoria.
- `tmp_codex/RESULTADO.md` abierto al inicio.
## Encontrado
Árbol limpio de partida en f9c77920. La referencia de comprobación previa es fbab5e93.
- fbab5e93 es ancestro de HEAD. La huella, las dos estadísticas y los dos blobs coinciden. No se aplicó C ni se creó el nombre de prueba antiguo.
- La prueba heredada (líneas 78–112) comprueba el destinatario, cero envíos antes de confirmar y un único POST con su miembroId incluso con doble clic. Las líneas 155–176 comprueban que cancelar, descartar y Escape devuelven el foco sin enviar.
- Las líneas 178–207 comprueban que una respuesta anterior no refresca ni altera el nuevo diálogo. Las líneas 209–226 rechazan una lectura JSON pendiente tras cerrar y reabrir, sin alerta ni refresco y con foco en Cancelar.
- El caso de renombrar de cuenta-invitaciones-ui.test.tsx (línea 401) comprueba los avisos y la ausencia de refresco. La focal incluyó ambos archivos sin omisiones.
- Quedan para coordinación la suite completa, tipos, lint, build, listas y navegador por entrega aplicable y en conjunto. F aborda SegundoFactor y G recoge el recorrido tras F. E no cierra #0130 ni #0131.
## Órdenes ejecutadas
Todas las órdenes de shell empiezan con `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Temporales locales en tmp_codex. Las anotaciones del recibo se hacen por escritura local.
- 0 · pwd, git status --short, git rev-parse --short HEAD, mkdir -p tmp_codex, ls -la tmp_codex | head -8, command -v timeout pnpm node, wc -l de guías.
- 0 · cat de apertura. Lecturas locales (awk, rg, sed, find, wc, ls) de AGENTS.md, docs/README.md, D7, D27 y D35, trampas-encargos, plan 3 y diseño en los tramos pedidos, ENCARGO.md de D, skills, Next local (use-client, vitest), cola, configuración de Stryker y caso de renombrar. Dependencias locales presentes. git merge-base --is-ancestor fbab5e93 HEAD dio 0.
- 0 · `shasum -a 256 docs/encargos/RECIBOS/20261216_G-MFA-UI-RECUPERACIOND/codex.diff` dio eeeb723340850aba826784e5eec52e71603a0be4eac862bff2e56bf61e5d6adc.
- 0 · test de ausencia de los dos nombres de prueba. `sed -E '/^(diff --git |\+\+\+ b\/)/s|web/pruebas/cuenta-equipo-mfa.test.tsx|web/pruebas/cuenta-equipo-recuperacion.test.tsx|g' docs/encargos/RECIBOS/20261216_G-MFA-UI-RECUPERACIOND/codex.diff | git apply --include=web/componentes/cuenta/Equipo.tsx --include=web/pruebas/cuenta-equipo-recuperacion.test.tsx --numstat --check -` dio Equipo +195 −18 y prueba +515 −0.
- 0 · `sed -E '/^(diff --git |\+\+\+ b\/)/s|web/pruebas/cuenta-equipo-mfa.test.tsx|web/pruebas/cuenta-equipo-recuperacion.test.tsx|g' docs/encargos/RECIBOS/20261216_G-MFA-UI-RECUPERACIOND/codex.diff | git apply --include=web/componentes/cuenta/Equipo.tsx --include=web/pruebas/cuenta-equipo-recuperacion.test.tsx -`
- 0 · `git hash-object web/componentes/cuenta/Equipo.tsx web/pruebas/cuenta-equipo-recuperacion.test.tsx` dio 0ee0dadf42bb4fcd7378cc7ddcd0b9dbf63935cf y c68002df968bc72b8f57b86421f33ab10a900b08 antes de las pruebas.
- 0 · git status --short (M Equipo, ?? prueba nueva), test ! -e del nombre anterior y consulta del límite DOM. Pruebas en serie con DEBUG_PRINT_LIMIT=0, COLORS=false, NO_COLOR=1, filtro de salida en memoria y pipefail. Cola común sin modificar.
- Inicio de focal · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-equipo-recuperacion.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx`
- 1 · Primera focal. El filtro no identificó el motivo ni confirmó que Vitest arrancara. Pendiente de diagnóstico.
- Inicio de repetición focal con diagnóstico filtrado · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-equipo-recuperacion.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx`
- 1 · Repetición mediante ctx_execute. EPERM al crear el temporal de la cola común en ~/.cache/n8njuridico/pesado, antes de Vitest. No hubo fallo del caso de renombrar. Consulta de entorno, scripts, cola y nombres de pruebas (pwd, tail, command -v, ls, rg, git status --short) 0.
- Inicio de focal por CLI con resumen acotado y la misma cola · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-equipo-recuperacion.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx`
- 0 · Comprobaciones de acceso (ls -ld, test -w por CLI, tail, git status). La consulta test -w desde ctx_execute devolvió 1. Se mantuvo la misma cola mediante CLI con resumen limitado en memoria. Consultas awk, rg y Python de pruebas, verificación y estado de cola 0.
- 0 · Focal final con Vitest 5.1.2, 2/2 archivos, 72/72 pruebas, 2,43 s. Pasó «renombrar informa de errores sin refrescar», sin motivo para repetirlo aislado.
- Inicio de mutación exclusiva · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx`
- 0 · Inspección con rg, awk y Python de las aserciones, configuración de Stryker y estado de la cola. Comprobada la entrada en exclusiva tras esperar. Sin informe preexistente.
- 124 · Primera mutación. Venció el límite de 280 s incluida la cola tras llegar a Stryker y DryRunExecutor. No se acredita la puntuación con la salida parcial.
- 1 · Validación local con Python tras el vencimiento. No se generó web/reports/mutation/mutation.json.
- Inicio de primer reintento de mutación exclusiva · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx`
- 0 · Consulta de tickets y estructura del recibo con Python. El ticket 31 seguía esperando al consultar.
- 124 · Primer reintento de mutación. Agotó 280 s sin constancia de inicio de Stryker en la salida filtrada.
- 1 · Validación Python tras el primer reintento. Sin informe en web/reports/mutation/mutation.json.
- 0 · date -u, rg de pesado.mjs y sondeo de tickets con Python. Persistían cuatro tickets tras 120 s de espera.
- Inicio de segundo reintento de mutación exclusiva · `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx`
- 0 · Sondeo Python. El ticket 43 seguía esperando a los 90 s.
- 124 · Segundo reintento de mutación. Stryker llegó a 193/261 con 8 supervivientes y 19 agotados en la última muestra. Datos parciales, sin puntuación válida.
- 1 · Validación Python tras el segundo reintento. Falta el informe. Se espera un intervalo libre para dedicar más de los 280 s disponibles a Stryker.
