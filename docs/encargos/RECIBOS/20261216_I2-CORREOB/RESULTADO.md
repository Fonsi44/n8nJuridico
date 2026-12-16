## Skills usadas

- `superpowers:verification-before-completion` para comprobar el diff, el enlace entre guías y el resultado de Vitest en ambos modos.

## Bloqueado

- La cola predeterminada devolvió EPERM. Las ejecuciones con pnpm quedaron sin resultado al faltar las dependencias del worktree y se interrumpieron tras los reintentos de descarga. El mismo archivo pasó con Vitest en una copia temporal de web con las dependencias instaladas del repo principal y la configuración aislada de la suite.

## Cambiado

- `web/INTEGRACIONES.md` documenta el .eml local, la retirada de Gmail, el inventario histórico de Google Cloud y el estado, alcance y comprobaciones de Outlook.
- `web/README.md` actualiza el procedimiento de importación, la búsqueda por Message-ID y el enlace a Correo de Outlook.
- `tmp_codex/RESULTADO.md` registra el cotejo y las comprobaciones.

## Encontrado

- La comprobación documental previa encontró las instrucciones obsoletas de la bandera y el permiso de Gmail en ambas guías. El cotejo posterior confirmó que las menciones de la variable solo documentan su ineficacia y que el enlace apunta al encabezado «Correo de Outlook».
- `web/lib/integraciones/activas.ts` excluye Gmail aun con la bandera antigua. `web/app/expedientes/[id]/page.tsx` filtra los buzones con esa función y obtiene el límite local del almacén configurado. La ruta de importación verifica la selección y el permiso. `web/lib/correo/buzon.ts` solo admite Outlook y `web/lib/integraciones/servicios.ts` declara Mail.Read.
- Se mantuvo el procedimiento E2E local de la guía. El encargo documental no requiere mutación ni operaciones nuevas en Postgres. Las pruebas usaron el setup de la suite sin conexiones reales a proveedores.

## Órdenes ejecutadas

- Lectura de AGENTS.md, mapa, fase 2, revisión de I2-CORREO y skill con context-mode, rc 0.
- Búsqueda previa de instrucciones obsoletas con rg, rc 0 con coincidencias.
- Cotejo de código, ancla y `rg -n 'WEB_GMAIL|gmail\.readonly|Message-ID|WEB_OUTLOOK' web/README.md web/INTEGRACIONES.md`, rc 0. Sin coincidencias de gmail.readonly.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/conexiones.test.ts`, rc 1 con y sin GIT_DIR por EPERM. Reintento con cola en tmp_codex y ejecución directa con pnpm interrumpidos sin código observado.
- `node_modules/.bin/vitest run pruebas/conexiones.test.ts` en la copia temporal, rc 1 en ambos modos al intentar escribir la configuración compilada en las dependencias enlazadas.
- Mismo comando con un directorio node_modules local y enlaces a las dependencias, rc 0 y 19/19 en modo normal. Con `GIT_DIR=/nonexistent`, rc 0 y 19/19.
- `git diff --check`, rc 0.

Siguiente paso: revisión documental del coordinador.
