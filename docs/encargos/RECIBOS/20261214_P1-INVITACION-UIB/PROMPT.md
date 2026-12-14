# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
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

# P1-INVITACION-UIB · Acotar la alerta del segundo canje y verificar la retirada en las dos cuentas

Complejidad: media (reparación del selector, dos regresiones y comprobación integral de la entrega)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Reparación prioritaria de `docs/encargos/RECIBOS/20261214_P1-INVITACION-UI/REVISION.md:8-51`. Lee esa revisión y su `ENCARGO.md` completo. Plan 8 `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:55-59,86-88`, D7, D27 y D35 en `docs/DECISIONES.md` y `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'P1-INVITACION-UI|invitación' docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md` y `pjm search "invitación"` sitúan el canje por la persona invitada y la regresión #0051.
- Coordinación deja la entrega original completa aplicada sobre la base actualizada y se ocupa de la sesión de verificación. Usa los cuatro archivos presentes en el worktree, sin volver a aplicar el parche, sin red externa, instalaciones ni descargas. Las líneas siguientes corresponden al contenido entregado de `codex.diff` en el recibo, revisado sobre `a0a0f86`. El bloqueo P2 está en el selector del recorrido. No hay un fallo de permisos demostrado.
- En la revisión del 14/12, Vitest dio 61/61 en la focal y 431/431 en la completa. Se conservaron 87/90 en Equipo y 102/105 en Invitaciones sin tiempos agotados. Son resultados históricos (`REVISION.md:15-24`). No acreditan la reparación. Siguen abiertos #0050 y #0061 por la descarga de la preparación anterior. No atribuyas a esa ejecución ausencia de tráfico.

## Lo que hay que hacer

1. Parte del rojo observado de Playwright de la comprobación previa. En `web/recorridos/expedientes.spec.ts:101-114`, en la página `otra` de la persona invitada, define `const formulario = otra.getByRole("form", { name: "Aceptar invitación" })`. Exige que el formulario esté visible. Usa `formulario.getByLabel("Código de invitación")` y `formulario.getByRole("button", { name: "Aceptar invitación" })` para el canje. Mantén los dos envíos del mismo código tomado de la pantalla y la comprobación de la colaboración tras el primero. Sustituye la consulta global de línea 113 por `await expect(formulario.getByRole("alert")).toHaveText("La invitación no es válida o ha caducado.");`. Comprueba después el campo vacío como en 114. El formulario del diff tiene `aria-label="Aceptar invitación"` y contiene la alerta en `web/componentes/cuenta/Invitaciones.tsx:165-189`. No uses `first`, `last`, `nth`, índices ni coincidencias parciales para resolver la ambigüedad.
2. Mantén íntegras las protecciones de `expedientes.spec.ts:48-62`, los dos contextos, el nombre del despacho, el código visible una sola vez, su validación booleana y la ausencia del miembro antes de aceptar (`:64-99`). Tras el segundo canje conserva todas las aserciones de `:116-128`, captura posterior sin códigos, accesibilidad, retirada, actividad y pérdida de la colaboración al recargar la cuenta invitada. Mantén el cierre del segundo contexto en `finally`. No se elimina ni se debilita ninguna aserción de `.miembros-despacho`, de retirada ni de acceso por permisos. No cambies los demás casos, incluidos los 404. Sin códigos en mensajes, aserciones impresas, capturas, vídeo, trazas ni volcado accesible de fallo.
3. Añade dos regresiones independientes en `web/pruebas/cuenta-invitaciones-ui.test.tsx`. Reutiliza el montaje jsdom, `vi.stubGlobal`, los métodos de diálogo con evento de cierre y `cleanup` del diff (`:18-41`). Usa `{ timeout: 35_000 }` en los dos casos de Vitest para cubrir las esperas y el arranque en seco de Stryker, según el precedente de `tests/indice/embeber.test.ts:119`. Conserva todas las pruebas existentes.
   - Monta un titular y un miembro con correos diferentes como en `:317-318`. Localiza cada fila por el correo dentro de `.miembros-despacho` y usa `within` en su propio `li`. Exige «Titular» solo con el correo del titular y «Miembro» solo con el otro. El botón «Retirar a …» pertenece únicamente a la segunda fila (`web/componentes/cuenta/Equipo.tsx:198-217`). Una etiqueta intercambiada debe romper la prueba.
   - En `CanjearInvitacion` produce antes un aviso de código inválido y exige su texto exacto dentro del formulario. Después inicia un canje válido con `aplazar()` y `canjear()` (`:54-67,208-237` del test). Antes de resolver la petición exige que desaparezca el aviso previo, que no haya éxito, que el botón siga bloqueado y que no se refresque. Resuelve con `aceptada` dentro de `act` mediante el ayudante y comprueba el estado final, campo vacío y un único refresco. Libera la espera en `finally` si una aserción falla. Esta prueba debe detectar la supresión de `avisar("")` en `web/componentes/cuenta/Invitaciones.tsx:150`.
4. Preserva la implementación entregada en los dos componentes. Solo modifica producto si una prueba reproduce un fallo real dentro de este alcance. No cambies PATCH de emisión, POST del canje, permisos, avisos genéricos, limpieza de datos, controles o proveedores. Si las dos pruebas adicionales ya pasan con los componentes recibidos, regístralas como cobertura añadida. No inventes un rojo de Vitest.

## Comprobación previa

- Comprobé con `shasum -a 256 docs/encargos/RECIBOS/20261214_P1-INVITACION-UI/codex.diff` y `git -C /Users/fonsi/Documents/n8nJuridico-wt-invitacion-ui diff --cached --binary | shasum -a 256` la misma huella `7cf676c10ea02f16348f10efae37ceb4bc0f77db3fc896e22a9043ba0977b294` de la revisión. Leí el contenido de cada ruta del índice con `git -C /Users/fonsi/Documents/n8nJuridico-wt-invitacion-ui show :web/recorridos/expedientes.spec.ts | nl -ba` y el equivalente de los componentes y el test. Línea 113 del recorrido entregado: `otra.getByRole("alert")` global. `node herramientas/codex.mjs carriles` dio `2091 rutas, 0 sin asignación única` en `main` (`ea1f9dc`).
- Rojo real de coordinación con las órdenes de navegador del apartado Tests, ambas rc 1. Comprobé en el worktree de la entrega `rg -n -o 'strict mode violation|resolved to 2 elements|next-route-announcer|expedientes.spec.ts:113|[0-9]+ (failed|passed)' tmp_codex/salidas/coord-e2e.VCH2XM/{seis,completa}.log`. En `seis.log:28-52` salió `1 failed` y `5 passed` y en `completa.log:170-194` salió `1 failed` y `145 passed`. Ambos muestran dos elementos, el anunciador de Next y la referencia a la línea 113. La prueba se interrumpió antes de verificar la retirada. No se repitió Playwright desde la mesa.

## Archivos que puedes tocar

`web/componentes/cuenta/Equipo.tsx`, `web/componentes/cuenta/Invitaciones.tsx`, `web/pruebas/cuenta-invitaciones-ui.test.tsx`, `web/recorridos/expedientes.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Ejecuta las órdenes originales completas. Mantén en Vitest la cobertura de emisión, canje y errores de ambos componentes, las dos nuevas regresiones y todas las pruebas existentes de renombrar y retirar. No arranques servidores. Los dos listados acreditan solo descubrimiento.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-invitaciones.test.ts pruebas/cuenta-recuperacion.test.ts` (sin editar las dos regresiones del servidor), `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx,componentes/cuenta/Invitaciones.tsx` y `pnpm -C web exec playwright test clientes.spec.ts correos.spec.ts documentos.spec.ts expedientes.spec.ts redaccion.spec.ts -g 'las fichas siguen los permisos|la asignación al expediente rige|el acceso al contenido depende|el titular puede incorporar|se comprueba el permiso al compartir|el borrador sigue privado' --list`. El listado debe enumerar los seis casos de #0051. Ejecuta también `pnpm -C web exec playwright test --list` para contrastar el total sin lanzar servidores.
- PENDIENTE DEL COORDINADOR: con la build actual y los puertos reservados, ejecuta `pnpm -C web exec playwright test clientes.spec.ts correos.spec.ts documentos.spec.ts expedientes.spec.ts redaccion.spec.ts -g 'las fichas siguen los permisos|la asignación al expediente rige|el acceso al contenido depende|el titular puede incorporar|se comprueba el permiso al compartir|el borrador sigue privado'` y verifica los seis, incluidos clientes y documentos. A continuación ejecuta la suite completa con `pnpm -C web exec playwright test`. Si el total difiere del recibo, identifica los casos nuevos o ausentes sin retirar ningún caso.

## Aceptación

- Todas las órdenes a cero. ≥ 85 % de mutación por componente sin contar tiempos agotados (`docs/conocimiento/paginas/redactar-encargos.md:24` y regla 8g). Informa por separado supervivientes, tiempos agotados y errores. RESULTADO distingue evidencia heredada, pruebas de la reparación y comprobaciones de coordinación. Solo archivos permitidos, ninguna reinstalación ni red externa.
- Antes del dictamen favorable coordinación exige 6/6 recorridos focales y 146/146 completos en el worktree con las dos sesiones, campo vacío, retirada y pérdida de la colaboración efectivamente comprobadas. Sin acreditar esto, #0051 y #0062 no se dan por cerrados.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
