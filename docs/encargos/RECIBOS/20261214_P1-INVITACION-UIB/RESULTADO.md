# P1-INVITACION-UIB · 14/12/2026

## Skills usadas

- superpowers:systematic-debugging para cotejar el selector con los dos registros de coordinación y el formulario.
- superpowers:test-driven-development para partir del rojo de navegador y comprobar las regresiones sobre los componentes recibidos.
- superpowers:verification-before-completion para contrastar salidas, mutación, índice y alcance.
- cierre-de-sesion para el recibo de Codex y la comprobación documental. La integración corresponde al coordinador.

## Bloqueado

Queda reservada a coordinación la ejecución real con la build actual y los puertos reservados. Los listados descubrieron 6 casos en 5 archivos y 146 en 30, sin diferencia en los totales. No ejecuté navegadores ni arranqué servidores. Siguen sin acreditarse en dos sesiones el campo vacío tras el rechazo, la retirada, la actividad y la desaparición de la colaboración al recargar. #0051 y #0062 siguen abiertos.

## Cambiado

- web/recorridos/expedientes.spec.ts (101–116) exige el formulario visible en la cuenta invitada y limita a él el campo, botón y alerta exacta del segundo envío.
- web/pruebas/cuenta-invitaciones-ui.test.tsx (208 y 342) añade dos casos independientes con 35 s por caso, uno para el aviso durante el reintento y otro para los roles y la retirada por fila.
- tmp_codex/RESULTADO.md recoge evidencias y pendientes.

## Encontrado

### Evidencia heredada

En HEAD 76d9e67 el índice original coincide con el recibo de P1-INVITACION-UI por SHA-256 7cf676c10ea02f16348f10efae37ceb4bc0f77db3fc896e22a9043ba0977b294. Sin reaplicar ni modificar el índice. REVISION.md registra 61/61, 431/431, Equipo 87/90 e Invitaciones 102/105. #0050 y #0061 siguen abiertos por la descarga de la preparación anterior. No se acredita ausencia de tráfico en aquella ejecución.

Comprobé en tmp_codex/salidas/coord-e2e.VCH2XM/{seis,completa}.log el rojo previo de coordinación (rc 1 en ambos, 5/6 y 145/146). La línea 113 resolvía dos alertas, incluida next-route-announcer. El fallo interrumpía la prueba antes de la retirada. No demuestra un error de permisos.

### Verificación de la reparación

Las dos regresiones pasaron de entrada con el producto recibido. Son cobertura añadida. El reintento libera la respuesta en finally mediante el ayudante con act. La otra prueba vincula ambos roles al correo dentro de su li. Equipo.tsx e Invitaciones.tsx permanecen idénticos al índice. El diff del recorrido conserva protecciones, ambos envíos, colaboración, limpieza, captura posterior, accesibilidad, retirada, cierre del contexto y demás casos incluidos los 404.

Vitest focal 63/63 en 3 archivos y completo 454/454 en 51. Los listados incluyen clientes, correos, documentos, los dos casos de expedientes y redacción. No hice instalaciones, descargas ni consultas externas. Sin commit.

## Órdenes ejecutadas

Desde la raíz con TMPDIR="$PWD/tmp_codex", límite de 280 s por comprobación y logs uib-*.txt en tmp_codex/salidas. Códigos de salida de las órdenes internas en uib-rc.txt.

- rc 0 en las consultas locales con cat, head, tail, grep, rg, sed, wc, find, ls y which sobre instrucciones, skills, documentación, guías Next, fuentes, herramientas y registros. Lectura de AGENTS.md, docs/README.md, revisión y encargo anterior, plan 8, D7/D27/D35, trampas-encargos y redactar-encargos.
- rc 0 en el repo principal para `pjm brief`, `pjm search "invitación"` y `pjm precheck web/recorridos/expedientes.spec.ts`. La búsqueda identifica #0051 y el precheck no da avisos.
- rc 0 en `git status --short`, `git rev-parse --short HEAD`, `git diff --cached --binary | shasum -a 256`, `shasum -a 256 docs/encargos/RECIBOS/20261214_P1-INVITACION-UI/codex.diff` y `node herramientas/pesado.mjs estado`.
- rc 0 en `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-invitaciones.test.ts pruebas/cuenta-recuperacion.test.ts`
- rc 0 en `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- rc 0 en `pnpm -C web typecheck`
- rc 0 en `pnpm -C web lint`
- rc 0 en `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- rc 0 en `pnpm -C web exec playwright test clientes.spec.ts correos.spec.ts documentos.spec.ts expedientes.spec.ts redaccion.spec.ts -g 'las fichas siguen los permisos|la asignación al expediente rige|el acceso al contenido depende|el titular puede incorporar|se comprueba el permiso al compartir|el borrador sigue privado' --list`
- rc 0 en `pnpm -C web exec playwright test --list`
- rc 0 en `node herramientas/saber.mjs lint` con 23 páginas y avisos de topes en CLAUDE.md (40/40) y DECISIONES.md (30/30).
- rc 0 en `git diff --check`, `git diff --cached --check`, `git diff --stat`, `git diff --unified=0 web/recorridos/expedientes.spec.ts` y `git diff --exit-code -- web/componentes/cuenta/Equipo.tsx web/componentes/cuenta/Invitaciones.tsx`.
- rc 0 en `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx,componentes/cuenta/Invitaciones.tsx`
- rc 0 en las consultas de Node sobre `web/reports/mutation/mutation.json` por estado, línea, killedBy y nombre de prueba. Arranque en seco de 39 pruebas. De 241 mutantes se eliminaron 191, con 4 supervivientes, 0 sin cobertura, 0 tiempos agotados y 46 errores excluidos.

| Componente | Eliminados/evaluables | Porcentaje | Supervivientes por línea | Tiempos agotados | Errores de compilación | Errores de ejecución |
| --- | --- | --- | --- | --- | --- | --- |
| Equipo | 88/90 | 97,78 % | 2 (38 y 113) | 0 | 26 | 0 |
| Invitaciones | 103/105 | 98,10 % | 2 (36 y 88) | 0 | 18 | 2 (32 y 33) |

La nueva prueba de roles (33) eliminó los cinco mutantes ejecutables de Equipo:204. La del reintento (13) eliminó el 239 en Invitaciones:150. Ambos componentes superan el 85 % sin contar tiempos agotados.

Siguiente paso: coordinación debe ejecutar los dos comandos de Playwright anteriores sin --list, primero 6/6 y después 146/146, y comprobar la retirada en las dos cuentas antes de cerrar #0051 y #0062.
