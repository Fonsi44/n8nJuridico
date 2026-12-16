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
