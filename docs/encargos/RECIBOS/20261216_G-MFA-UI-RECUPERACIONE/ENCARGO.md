# G-MFA-UI-RECUPERACIONE — Recuperar el restablecimiento de Equipo y acreditar su mutación

Complejidad: muy alta (autenticación y vigencia de operaciones asíncronas)
Carril: E
Skills: superpowers:systematic-debugging, superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

Verifica en particular el caso de renombrar que informa de errores sin refrescar. Falló en una repetición de coordinación sobre D. Si falla en la focal, repite el caso aislado y documenta el resultado.

## Antecedentes

Plan 3, docs/superpowers/plans/2026-12-12-motor-expedientes.md:82–112 y docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240–245. Lee D7, D27 y D35, docs/conocimiento/paginas/trampas-encargos.md y ENCARGO.md del recibo docs/encargos/RECIBOS/20261216_G-MFA-UI-RECUPERACIOND/. D agotó el plazo durante la primera mutación, sin RESULTADO. D32 devuelve por aceptación incompleta y dos P3 de cobertura de SegundoFactor. E y F son independientes. G recoge el recorrido tras F. Ninguna entrega parcial cierra #0130 ni #0131. No cambies servidor, reloj, QR, controles ni recorridos.

Crea al empezar `tmp_codex/RESULTADO.md` con Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas. Actualízalo antes y después de cada prueba costosa. Comprueba con `shasum -a 256 docs/encargos/RECIBOS/20261216_G-MFA-UI-RECUPERACIOND/codex.diff` la huella eeeb723340850aba826784e5eec52e71603a0be4eac862bff2e56bf61e5d6adc. Si falta o difiere algún insumo, documenta el bloqueo sin forzar ni tocar otros árboles.

## Lo que hay que hacer

1. Extrae de D únicamente Equipo y su prueba en tu árbol nuevo. Cambia en memoria solo las cabeceras diff y +++ del alta de la prueba. Ejecuta `sed -E '/^(diff --git |\+\+\+ b\/)/s|web/pruebas/cuenta-equipo-mfa.test.tsx|web/pruebas/cuenta-equipo-recuperacion.test.tsx|g' docs/encargos/RECIBOS/20261216_G-MFA-UI-RECUPERACIOND/codex.diff | git apply --include=web/componentes/cuenta/Equipo.tsx --include=web/pruebas/cuenta-equipo-recuperacion.test.tsx --numstat --check -`. Exige exactamente +195 −18 y +515 −0 en las dos rutas permitidas. Solo entonces ejecuta `sed -E '/^(diff --git |\+\+\+ b\/)/s|web/pruebas/cuenta-equipo-mfa.test.tsx|web/pruebas/cuenta-equipo-recuperacion.test.tsx|g' docs/encargos/RECIBOS/20261216_G-MFA-UI-RECUPERACIOND/codex.diff | git apply --include=web/componentes/cuenta/Equipo.tsx --include=web/pruebas/cuenta-equipo-recuperacion.test.tsx -`.
2. Verifica antes de probar y al terminar con `git hash-object web/componentes/cuenta/Equipo.tsx web/pruebas/cuenta-equipo-recuperacion.test.tsx` los blobs 0ee0dadf42bb4fcd7378cc7ddcd0b9dbf63935cf y c68002df968bc72b8f57b86421f33ab10a900b08 en ese orden. Conserva los dos literalmente. No crees el nombre anterior ni reapliques C. Comprueba también el alta con `git status --short`.
3. Acredita con la prueba heredada la selección del miembro, un solo envío confirmado, cancelación y Escape con devolución del foco y la invalidación de respuestas y lecturas tardías al cerrar y reabrir. Ante un fallo nuevo registra el caso mínimo sin modificar los blobs.

## Comprobación previa

En fbab5e93 el filtrado y remapeo pasan git apply --numstat --check con esas cifras. C y D coinciden byte a byte en ambos archivos. No procede fabricar un rojo nuevo en una extracción literal. La observación de Equipo de C no se reprodujo en interacción ordinaria. Falta acreditar la mutación sobre el resultado.

## Archivos que puedes tocar

- `web/componentes/cuenta/Equipo.tsx`
- `web/pruebas/cuenta-equipo-recuperacion.test.tsx`
- `tmp_codex/RESULTADO.md`

## Tests

Desde la raíz, en serie. Antepón `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0` a cada orden Node. Git usa el repositorio real. Cola común incluso en reintentos. Sin puertos ni navegador. Usa únicamente datos sintéticos. Desactiva los volcados de DOM en errores y evita guardar o imprimir secretos, trazas o capturas.

- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-equipo-recuperacion.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx`
- `node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx`
- `git diff HEAD --check`

## Aceptación

Focal final verde, informe de la única fuente solicitada con source idéntico a los bytes finales y ≥ 85 % de mutación sin contar agotados como eliminados. Deja explícitas las puertas pendientes de coordinación, suite completa, tipos, lint, build, listas y navegador por entrega aplicable y en conjunto. Registra cualquier vencimiento o insuficiencia sin relajar controles ni declarar verde lo pendiente.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
