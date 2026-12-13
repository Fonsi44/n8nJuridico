# G-MFA-UI · Alta y verificación TOTP

Worktree `codex/mfa-ui`, HEAD `79333a7cb8e33bb88fcc2d1f9dbafb7dc6283938`, con `9f5a9dc` como antepasado. Sin commit ni cambios de rama.

## Skills usadas

- `superpowers:test-driven-development` para los rojos del 202, la página, la descripción accesible y la presentación inicial bajo la política de seguridad de contenido (CSP).
- `superpowers:systematic-debugging` para aislar resolución del alias en Vitest, validación nativa, opciones de captura de Playwright y supervivientes de Stryker.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la ruta compilada y el umbral individual de cada componente.
- Revisé el ámbito de las tres guías de `.agents/skills`. El lanzamiento y la integración corresponden al coordinador. Para Codex, la guía de cierre remite a este recibo.

## Bloqueado

El coordinador tiene reservada la ejecución en navegador. El listado descubrió los dos casos. Quedan sin verificar en navegador las cookies, la reentrada con cambio de intervalo, el historial, el teclado, la continuidad del compositor móvil, las capturas y axe. Sin arranque de servidores ni uso de proveedores reales.

## Cambiado

- `web/pruebas/cuenta-mfa-ui.test.tsx` · Pruebas jsdom de la mesa con diálogo, la página en frío, solicitudes exactas, errores y estados de espera, reintento, cierre y accesibilidad.
- `web/componentes/cuenta/Acceso.tsx` · Acepta el 202 estricto, desmonta credenciales y proveedores, mantiene el diálogo y refresca la mesa una vez tras confirmar. Descarta respuestas a formularios cerrados.
- `web/componentes/cuenta/SegundoFactor.tsx` · Preparación única, clave manual solo en alta, código de seis cifras, errores propios, cancelación explícita y control de respuestas tardías.
- `web/app/cuenta/mfa/page.tsx` · Página independiente de retorno con título, destino del salto al contenido y segundo factor sin callbacks.
- `web/recorridos/cuenta.spec.ts` · Solo los dos casos solicitados y su apoyo común. Confirman la ausencia de cookie de sesión antes del TOTP, usan el formulario y conservan las comprobaciones y capturas previas y posteriores.
- `tmp_codex/RESULTADO.md` · Este recibo.

## Encontrado

- La decisión de TOTP de 13/12 consta en el plan y en projectmem, que también registra la integración de G-MFA. El contrato de confirmación admite campos adicionales. Se verifica UUID y correo y se descarta el resto. La pantalla de recuperación queda para G-MFA-UI-RECUPERACION.
- El servidor devuelve 401 al preparar sin reto. La página vuelve a `/mesa#iniciar-sesion`, fragmento que ya abre el diálogo. En confirmación, un 401 también puede significar código incorrecto. Se permite reintentar o cancelar para empezar de nuevo. El 429 indica que hay que esperar.
- Solo Cancelar solicita DELETE. El cierre nativo, incluido Escape, descarta el formulario y el desmontaje aborta la petición pendiente sin enviar un cierre de sesión. El texto sigue en el compositor existente. El flujo local usa `refresh()` con la clave estable de Consulta. El retorno externo usa `replace("/mesa")` tras confirmar o cancelar.
- Vitest no resuelve el alias de retorno en Acceso. Cambié esa importación a relativa antes del rojo funcional. El test monta el diálogo real y simula el selector externo, el router y fetch. La prueba en frío entra directamente por la página. jsdom simula los métodos modales, el cierre nativo y el submit de teclado. El caso real de reentrada usa Enter.
- La reentrada calcula el inicio del intervalo siguiente al usado en alta y solo espera el tiempo restante. El caso dispone de 30 s adicionales. La semilla sintética vive en memoria de cada caso. Playwright 1.66.0 considera captura, vídeo y traza opciones del worker. La extensión de test limita su desactivación a estos dos casos y evita también el árbol accesible en `error-context.md` con `PLAYWRIGHT_NO_COPY_PROMPT`, restaurado al finalizar el worker.
- No se abrió ni imprimió el archivo de entorno. Sin migraciones, llamadas a Anthropic, datos personales ni cuentas reales. El acceso a projectmem fue de lectura por CLI en el repositorio principal.

## Órdenes ejecutadas

Salidas en `tmp_codex/salidas/<nombre>.txt`. Se usó `TMPDIR="$PWD/tmp_codex"` y un tope de 280 s para cada comprobación. Las repeticiones se agrupan por orden.

| Orden o grupo de lecturas | rc y resultado |
|---|---|
| `git status --short`, `git rev-parse HEAD`, `git log -3 --oneline`, `git merge-base --is-ancestor 9f5a9dc HEAD` | 0. Árbol limpio al empezar, base comprobada. |
| `head`, `tail`, `sed`, `rg` sobre AGENTS, mapa, trampas, plan, spec, D7/D33/D35, recibo G-MFA, guías locales page, layouts-and-pages y use-router de Next 16.5.1, código y configuración | 0 en las lecturas. `rg -ni 'segundo factor\|TOTP' docs/` 0. Los sondeos de rutas o patrones ausentes devolvieron 1 o 2, entre ellos la carpeta de la página y node_modules iniciales. |
| Desde el principal, `pjm brief`, `pjm search "segundo factor"`, `pjm precheck web/componentes/cuenta/Acceso.tsx` | 0 cada una. Decisión e integración localizadas, sin avisos de precheck. |
| `node -v`, `pnpm -v`, `pnpm -C web store path` | 0. Node 24.22.2 y pnpm 12.8.1. |
| `pnpm -C web install --frozen-lockfile --offline --store-dir "$TMPDIR/store"` | 1. Faltaban paquetes en el almacén temporal. |
| `cmp web/pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/web/pnpm-lock.yaml` y `cp -R /Users/fonsi/Documents/n8nJuridico/web/node_modules/. web/node_modules/` | 0 ambas. Lockfiles idénticos. En el primer test pnpm repobló automáticamente las dependencias en el worktree. Sin cambios de manifiesto o lockfile. |
| `node herramientas/pesado.mjs estado` | 0 en las consultas de la cola compartida. |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx` | rojo202 1 por alias. rojoAcceso 1 con dos fallos por falta del diálogo de verificación tras 202. rojoPagina y rojoTotal 1 al no existir la página importada. verde1 1 con 53/54, faltaba volver a rellenar la contraseña al cambiar de modo. verde2 0 con 54/54. rojoA11y 1 con dos fallos por ausencia de descripción accesible. verde3 0 con 57/57. |
| `pnpm -C web exec prettier --print-width 100 --write componentes/cuenta/Acceso.tsx componentes/cuenta/SegundoFactor.tsx app/cuenta/mfa/page.tsx pruebas/cuenta-mfa-ui.test.tsx` | 0 en las dos tandas. |
| `pnpm -C web exec playwright test cuenta.spec.ts --list -g 'el alta abre una sesión\|en móvil el acceso desde el compositor'` | 1 en lista por opciones de worker dentro de describe. 0 en lista2, lista3 y listaFinal. Dos casos en un archivo. Solo descubrimiento. |
| `pnpm -C web typecheck` | type1 2 por tipo del cuerpo simulado. type2, type3 y tipoFinal 0. |
| `pnpm -C web lint` | lint1, lint3 y lintFinal 0. |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'componentes/cuenta/Acceso.tsx,componentes/cuenta/SegundoFactor.tsx'` | mutar1 0 global, insuficiente por archivo (Acceso 81,45 %, SegundoFactor 89,57 %). Tras ampliar pruebas, mutar2 0 con 57 pruebas y 334 mutantes. Acceso **93,55 %** (116 detectados, 8 supervivientes), SegundoFactor **90,76 %** (108 detectados, 11 supervivientes). Total 92,18 %. |
| `node` sobre `web/reports/mutation/mutation.json` y los componentes | 0. Solo se mutaron los dos archivos pedidos. Sus fuentes coinciden con las finales. Comprobé ambos umbrales por separado. Se excluyeron del denominador 90 errores de compilación y un mutante que invalida la unión discriminada de Zod en ejecución. Sin tiempos agotados ni mutantes sin cobertura. |
| `node` para comprobar los roles de aria-query y lectura de `web/lib/csp.ts`, `web/proxy.ts` y ajustes de Playwright | 0. El rol code prohíbe nombre accesible. La clave usa una definición etiquetada y el campo referencia las instrucciones. La CSP de producción exige nonce para estilos. La página reutiliza las clases locales en su HTML inicial. |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx -t 'respeta la CSP'` | rojoCsp 1 por estilos en línea en main. Esta prueba adicional y el ajuste posterior de la página no modificaron los componentes mutados. |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx` | verdeCsp 0. **58/58** pruebas de interfaz. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | suite 0 con 348/348 y suiteFinal 0 con **349/349 en 45 archivos**. |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | build y buildFinal 0. El listado de rutas incluye `ƒ /cuenta/mfa` y `ƒ /api/cuenta/mfa`. |
| `mkdir`, `cat`, `python3` para crear las carpetas, editar los archivos permitidos y escribir el recibo, `git diff --check`, `git status --short`, `git ls-files --others --exclude-standard` y comprobación de rutas con Node | 0. Cinco archivos web y este recibo ignorado. |

Siguiente paso: el coordinador ejecuta con el build actual y los puertos reservados `pnpm -C web exec playwright test cuenta.spec.ts -g 'el alta abre una sesión|en móvil el acceso desde el compositor'` y audita antes de integrar.
