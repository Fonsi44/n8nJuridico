# P1-INVITACION-UI · Carril E

## Skills usadas

- Superpowers `using-superpowers` para seleccionar habilidades y `test-driven-development` para las pruebas de contrato antes de la implementación.
- Superpowers `systematic-debugging` para trazar el resultado del PATCH, contrastarlo con el canje y diagnosticar la preparación de dependencias.
- Superpowers `verification-before-completion` para cotejar salidas y códigos de retorno. `cierre-de-sesion` en la modalidad de Codex, con recibo y sin integración. Las habilidades de preparar e integrar encargos corresponden al coordinador.

## Bloqueado

El encargo reserva la ejecución en navegador a coordinación. Playwright enumeró los seis recorridos de #0051 en cinco archivos y 146 en 30 archivos en total. Ejecutados aquí en navegador, cero. El 145/146 de G-MFA-UI pertenece a otra revisión. Quedan por acreditar las dos sesiones, el canje visible, el rechazo del segundo intento, la retirada, la accesibilidad y la suite de 146. #0051 sigue abierto.

## Cambiado

- `web/componentes/cuenta/Equipo.tsx` separa la creación de la invitación de los cambios que refrescan el despacho. Conserva el correo hasta validar la respuesta y mantiene los miembros anteriores.
- `web/componentes/cuenta/Invitaciones.tsx` implementa el diálogo de uso único, la copia explícita y el canje con validación estricta, cancelación y mensajes locales.
- `web/pruebas/cuenta-invitaciones-ui.test.tsx` prueba en jsdom el contrato HTTP, las interacciones, los errores, las respuestas tardías y la regresión de nombre y retirada.
- `web/recorridos/expedientes.spec.ts` cambia solo el caso de pantalla, con dos contextos independientes, sin captura automática, vídeo, traza ni volcado accesible de fallo.
- `tmp_codex/RESULTADO.md` recoge decisiones, alcance y verificaciones.

## Encontrado

- HEAD inicial `a0a0f86`. Frente a la referencia `0ad5ca6`, Equipo y expedientes eran idénticos. Árbol limpio al empezar.
- El PATCH de incorporar devuelve el código en message y registra solo el correo en actividad. El flujo anterior descartaba la respuesta y anunciaba el alta. El POST del destinatario consume la invitación. La colaboración aparece al refrescar tras el 200 exacto. Los permisos por asunto siguen independientes.
- projectmem confirmó #0018, #0035 y #0051. El precheck de Equipo no mostró avisos. El recorrido comprueba el correo dentro de .miembros-despacho antes de aceptar, pues la actividad puede incluirlo desde la emisión.
- El correo puede pertenecer a alguien aún sin cuenta. Los errores de emisión usan un aviso local. El canje trata todos los 400 por igual y oculta los demás cuerpos de error. Cancelar descarta la respuesta local y no garantiza revertir una operación que el servidor ya haya procesado.
- No se abrió ni imprimió el fichero local de entorno. Sin cambios de base, rutas, permisos ni ayudantes. Sin servidores de aplicación, API externas del producto, cambios de rama ni commits.
- La primera medición de Stryker quedó bajo el umbral en Equipo. Los supervivientes mostraron que faltaba observar el borrado de avisos y errores, el foco de Equipo y la prevención del envío nativo. Añadí esas comprobaciones y las de escritura sin corrector. Sin exclusiones de mutantes ni cambios al umbral.
- El segundo rojo reprodujo que un campo retirado del DOM aún contenía 43 caracteres y que pagehide dejaba el diálogo o admitía una respuesta tardía. El campo de lectura recibe el código en su propiedad durante la vida del diálogo y se vacía al desmontarse. Al salir de la página se descartan el código escrito y el emitido y se abortan peticiones para evitar que vuelvan al navegar atrás. Verificado en jsdom con eventos simulados.
- La instalación sin conexión falló por un paquete ausente. Con el lockfile comparado e idéntico copié únicamente las dependencias de web del repositorio principal. Al ejecutar Vitest, pnpm reconstruyó automáticamente la instalación dentro del worktree y descargó dependencias del registro. Ningún cambio al lockfile.

## Órdenes ejecutadas

Directorio de trabajo `n8nJuridico-wt-invitacion-ui`, con `TMPDIR="$PWD/tmp_codex"`. Salidas largas en `tmp_codex/salidas/<tanda>.txt`. Para las ejecuciones de prueba, formato y validación se guardaron también la orden y su rc en `<tanda>.cmd.txt` y `<tanda>.rc.txt`. Límite externo de 289 segundos con 3 de gracia por ejecución.

### Preparación y diagnóstico

| Orden o consulta agrupada | rc | Resultado |
| --- | --- | --- |
| `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse --short HEAD`, `git log -1 --oneline` | 0 | Worktree asignado y base documentada |
| `rg` en el registro local de memoria, `head`, `tail`, `sed`, `grep`, `wc` en AGENTS, mapa, trampas, skills, plan 8, decisiones y revisiones | 0 | Contrato y límites de la tarjeta |
| `rg -ni 'P1-INVITACION-UI\|invitación' docs/` | 0 | Plan y antecedentes |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm brief` | 0 | Consulta de contexto |
| `pjm "$a"` con suborden y argumento juntos en el bucle inicial de zsh | 2, 2 | Argumento único inválido en search y precheck |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm search "invitación"` | 0 | Incidencias históricas |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm precheck web/componentes/cuenta/Equipo.tsx` | 0 | Sin avisos |
| `which node pnpm pjm timeout`, `node -v`, `pnpm -v`, `uname -s`, `test -f web/.env.local` | 0 | Darwin, Node 24.22.2, pnpm 12.8.1 y entorno presente |
| `ls` de node_modules y glob de la guía de Next, `rg --files --no-ignore web/node_modules/next/dist/docs`, `rg` de la guía durante la instalación | 1, 2, 2 | Dependencias locales ausentes al empezar |
| `cmp web/pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/web/pnpm-lock.yaml`, `find` y `rg` de use-router.md en esa instalación y luego en el worktree | 0 | Misma versión y contrato de router.refresh |
| `rg`, `head`, `sed`, `tail` y `nl` sobre componentes, despacho, rutas, migración 022, recorridos, pruebas, CSS y configuración | 0 | Contraste del contrato y de las convenciones |
| `node herramientas/pesado.mjs estado` | 0 | Consultas de cola |
| `cat` y `python3` para escribir pruebas, implementar los dos componentes, sustituir el caso y redactar el recibo | 0 | Se restauró con el contenido de `git show HEAD:web/recorridos/expedientes.spec.ts` el formato de los casos ajenos tras Prettier |
| `node -e` sobre web/reports/mutation/mutation.json | 0 | Análisis de supervivientes por archivo, línea y operador en salidas/supervivientes.txt |
| `git diff 0ad5ca6 HEAD --stat -- web/componentes/cuenta/Equipo.tsx web/recorridos/expedientes.spec.ts` | 0 | Sin diferencias iniciales |
| `node herramientas/saber.mjs lint` | 0 | 23 páginas, avisos previos de CLAUDE.md 40/40 y DECISIONES.md 30/30 |

### Ejecuciones por tanda

- **instalar** (rc 1) `pnpm -C web install --frozen-lockfile --offline` — ERR_PNPM_NO_OFFLINE_TARBALL en @typescript-eslint/types.
- **deps** (rc 0) `cp -R /Users/fonsi/Documents/n8nJuridico/web/node_modules web/ && pnpm -C web exec vitest --version` — Vitest 5.1.2 disponible tras la preparación descrita.
- **rojo** (rc 1) `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-invitaciones.test.ts pruebas/cuenta-recuperacion.test.ts` — 32 fallos de interfaz, 26 aprobadas. Faltaban Crear invitación y Código de invitación. Ambas regresiones de servidor pasaron.
- **verde** (rc 0) `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-invitaciones.test.ts pruebas/cuenta-recuperacion.test.ts` — 58/58 en tres archivos, incluidas 34 de interfaz.
- **formato** (rc 0) `pnpm -C web exec prettier --print-width 100 --write componentes/cuenta/Equipo.tsx componentes/cuenta/Invitaciones.tsx pruebas/cuenta-invitaciones-ui.test.tsx recorridos/expedientes.spec.ts` — Formato inicial. Se repuso literalmente el resto del spec.
- **tipo** (rc 0) `pnpm -C web typecheck` — Sin errores.
- **lint** (rc 0) `pnpm -C web lint` — Sin avisos.
- **seis** (rc 0) `pnpm -C web exec playwright test clientes.spec.ts correos.spec.ts documentos.spec.ts expedientes.spec.ts redaccion.spec.ts -g 'las fichas siguen los permisos|la asignación al expediente rige|el acceso al contenido depende|el titular puede incorporar|se comprueba el permiso al compartir|el borrador sigue privado' --list` — Seis casos enumerados en cinco archivos.
- **lista** (rc 0) `pnpm -C web exec playwright test --list` — 146 casos enumerados en 30 archivos.
- **mutacion** (rc 1) `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx,componentes/cuenta/Invitaciones.tsx` — Equipo 80,90 %, Invitaciones 87,63 %, agregado 84,41 %.
- **suite** (rc 0) `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` — 428/428 en 49 archivos en la primera versión.
- **rojo2** (rc 1) `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-invitaciones.test.ts pruebas/cuenta-recuperacion.test.ts` — 3 fallos de descarte al cerrar o abandonar la página, 58 aprobadas.
- **formato2** (rc 0) `pnpm -C web exec prettier --print-width 100 --write componentes/cuenta/Equipo.tsx componentes/cuenta/Invitaciones.tsx pruebas/cuenta-invitaciones-ui.test.tsx` — Formato de componentes y pruebas unitarias.
- **verde2** (rc 0) `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-invitaciones.test.ts pruebas/cuenta-recuperacion.test.ts` — 61/61 en tres archivos, incluidas 37 en jsdom y 24 en cuenta-invitaciones y cuenta-recuperacion.
- **tipo2** (rc 0) `pnpm -C web typecheck` — Sin errores.
- **lint2** (rc 0) `pnpm -C web lint` — Sin avisos.
- **seis2** (rc 0) `pnpm -C web exec playwright test clientes.spec.ts correos.spec.ts documentos.spec.ts expedientes.spec.ts redaccion.spec.ts -g 'las fichas siguen los permisos|la asignación al expediente rige|el acceso al contenido depende|el titular puede incorporar|se comprueba el permiso al compartir|el borrador sigue privado' --list` — 6 en 5 archivos. Clientes, correos, documentos, dos de expedientes y redacción.
- **lista2** (rc 0) `pnpm -C web exec playwright test --list` — 146 en 30 archivos, coincide el total histórico. Solo listado.
- **suite2** (rc 0) `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` — 431/431, 49/49 archivos. Sin pruebas saltadas.
- **mutacion2** (rc 0) `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx,componentes/cuenta/Invitaciones.tsx` — Equipo 96,67 %, Invitaciones 97,14 %, agregado 96,92 %. Ambos superan el 85 %.
- **build** (rc 0) `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` — Compilación y generación de páginas terminadas.

### Comprobación final

- `node -e` sobre el JSON final de Stryker (rc 0) confirmó 87 mutantes detectados y 3 supervivientes en Equipo, 102 detectados y 3 supervivientes en Invitaciones. Ningún timeout ni mutante sin cobertura. Stryker excluyó de la puntuación 44 mutantes con error de compilación y dos con error del ejecutor al mutar la limpieza de pagehide en Invitaciones (líneas 32 y 33, TypeError al convertir un objeto). Detalle en `salidas/final-mutantes.txt` y `web/reports/mutation/mutation.json`.
- `git diff --check`, `git diff --numstat`, `git status --short`, `git ls-files --others --exclude-standard` y cotejo con `python3` y `git show` (rc 0). Los otros casos de expedientes son idénticos a HEAD. Se ven únicamente los dos archivos modificados y los dos nuevos de web. El recibo y los registros están en tmp_codex.
- Las lecturas de resúmenes y validaciones del recibo con `head`, `tail`, `grep` y `python3` terminaron a 0.

Siguiente paso: Coordinación debe ejecutar con la build actual y los puertos reservados los seis casos de #0051 y después Playwright completo, acreditando 6/6 y 146/146 antes del cierre.
