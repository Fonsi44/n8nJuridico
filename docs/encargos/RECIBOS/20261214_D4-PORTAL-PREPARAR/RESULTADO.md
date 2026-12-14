# D4-PORTAL-PREPARAR · Carril C

## Skills usadas

- Superpowers `using-superpowers` para identificar las guías aplicables al encargo.
- Superpowers `test-driven-development` para reproducir primero la falta de tabla y servicio y luego probar el esquema, las operaciones y HTTP.
- Superpowers `systematic-debugging` para distinguir el fallo de esquema del de importación y la espera en la cola de un fallo de ejecución.
- Superpowers `verification-before-completion` para contrastar resultados, códigos y mutación por fuente.

## Bloqueado

El portal de cliente completo sigue aparcado por alcance. Quedan abiertos el contrato de acceso por enlace, la interfaz interna y la del cliente, la recepción y entrega externas y la aprobación del contenido final por la puerta del motor. EIPD propia pendiente. Antes de usar datos reales o abrir al cliente, el propietario debe resolver revisión legal, identificación del destinatario, política de acceso, duración y conservación.

## Cambiado

- `web/migraciones/028_c_portal.sql` crea la tabla con claves compuestas, límites temporales y unicidad de la operación.
- `web/lib/despacho/portal.ts` valida, autoriza, cifra y gestiona preparación, lectura y cancelación bajo el bloqueo del asunto.
- `web/app/api/expedientes/[id]/portal/route.ts` ofrece GET y POST privados de sesión con respuestas sin caché.
- `web/pruebas/despacho-portal.test.ts` comprueba restricciones y comportamiento con Postgres, PDF sintético, permisos, concurrencia, integridad y pérdida de clave.
- `docs/evidencia/d4-portal-eipd-tecnica.md` describe flujos, pruebas, datos expuestos, límites y decisiones pendientes.
- `tmp_codex/RESULTADO.md` recoge el resultado para coordinación.

## Encontrado

- HEAD local `1081819`. El último SQL era `027_c_conflictos.sql`. Se usó el 028 indicado. Coordinación debe comprobar la numeración al integrar.
- `pjm brief` sin avisos activos. La búsqueda de «portal de cliente» no devolvió resultados. «EIPD» ya devolvió una nota sobre el lanzamiento (`evt_e15f1f0cf5f64083a8f1`). El precheck de la fuente no dio avisos.
- El alta de pedir se probó en un asunto con PDF sin agregar documentoId a su cuerpo. El servicio comprueba la existencia de datos protegidos en todo el asunto si falta la clave. Los orígenes de cliente se ensayaron con su ficha obligatoria por FK. Las filas auxiliares de otros servicios verifican existencia, sin acreditar su descifrado ni ejecutar integraciones.
- Se usó el reloj de Postgres después de los bloqueos y precisión de milisegundos para las fechas públicas. La igualdad se prueba de forma pura. Para reproducir la caducidad sin espera se volvió a cifrar un caso sintético con fechas pasadas en el esquema de prueba.
- Las pruebas HTTP sustituyeron la lectura de sesión. Sin servidor, migración manual, llamadas externas ni datos reales. La confirmación solo guarda o cancela una preparación privada.
- La primera mutación detectó que el cambio de >= a > en cancelación sobrevivía al probar la igualdad solo en el estado. Unifiqué alta, estado y cancelación con la misma función pura para comprobar el límite exacto sin depender de la velocidad de Postgres. La comprobación de orígenes precede a la de clientes porque todo origen tiene una ficha asociada.

## Órdenes ejecutadas

Desde la raíz del worktree, con `TMPDIR="$PWD/tmp_codex"`. El prefijo `timeout -k 5s 285s` acotó las órdenes de pruebas, compilación y análisis. Los números corresponden a `tmp_codex/salidas/<número>.txt`, con códigos por tanda en `tmp_codex/salidas/rc.txt`.

| Tanda | Orden o comprobación | rc y resultado |
| --- | --- | --- |
| Inicial, 1–2, 4, 6–14 | `pwd`, `git status --short`, `mkdir -p tmp_codex/salidas`, `rg`, `cat`, `head`, `tail`, `sed`, `git rev-parse --short HEAD`, versiones y rutas. Reglas, skills, guía de Next, antecedentes, código, migraciones y pruebas. | 0 por tanda |
| 3, 5 | Desde el principal, `pjm brief`, `pjm search "portal de cliente"`, `pjm search "EIPD"`, `pjm precheck web/lib/despacho/portal.ts` | 0 cada una. La primera invocación por bucle fue `pjm brief brief`, rc 2. Corregida en 5. |
| 15, 19, 21 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-portal.test.ts` | 1 en las tres. En 15 fallaron la lista de columnas vacía y la importación del servicio. En 19 y 21 falló la carga por el módulo aún ausente. |
| 18 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-portal.test.ts -t '028 repetible'` | 0, prueba de esquema superada, otra excluida por el filtro. |
| 23 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-portal.test.ts` | 0, 22/22. Entró en ejecución tras la creación de la ruta mientras esperaba en la cola. |
| 26–27 | `python3` para ordenar importaciones, `mkdir -p`, escritura de la ruta y `web/node_modules/.bin/prettier --write --print-width 100` sobre las tres fuentes TypeScript del encargo | 0 |
| 28, 53 | `pnpm -C web typecheck` | 0 y 0 |
| 29, 54 | `pnpm -C web lint` | 0 y 0 |
| 31, 52 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-portal.test.ts pruebas/migraciones.test.ts pruebas/despacho-horas.test.ts` | 0 y 0, 33/33 en 3 archivos. 52 incluye la refactorización con `python3`. |
| 33, 48 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/despacho/portal.ts,app/api/expedientes/[[]id[]]/portal/route.ts'` y lectura del JSON con `node --input-type=module` | 0 y 0. Primera medición conservadora de 86/92 en servicio y 5/5 en ruta. Cinco tiempos agotados sin crédito en servicio. |
| 38 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0, 500/500 en 52 archivos antes de la refactorización. |
| 42 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0, ruta dinámica del portal. |
| 16–17, 20, 22, 24–25, 30, 32, 34–37, 39–41, 43–47, 49–51, 56–57 | Inspecciones con `rg`, `head`, `sed`, `tail`, `ls`, `wc`, `git status`, `git diff`, `node herramientas/pesado.mjs estado` y escritura de evidencia y recibo con `cat`. | 0 por tanda. Dos patrones sin coincidencias se resolvieron leyendo las rutas existentes. El informe de mutaciones aún no existía en 43 y se verificó en 47–48. |
| 55 | Repetición de la orden de mutación de 33 sobre la refactorización | 124 por el límite de 285 s, con varias tareas pesadas en curso y solo 51/185 procesados. No se usó como medición. |
| 58–59, 62–65, 67–68, 70 | Actualización del recibo, `node herramientas/pesado.mjs estado`, `date -u`, revisión de salidas y de rutas con `git`, `rg`, `ls`, `head` y `tail` | 0 por tanda |
| 60 | `tail` del avance y `date -u` seguidos de `ps -p 75824 -o etime,comm` | 127, el entorno no permitió consultar el proceso. Se usaron el estado de la cola y la salida de Stryker. |
| 61 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0, 500/500 en 52 archivos después de la refactorización. |
| 66 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0, incluye la ruta dinámica `/api/expedientes/[id]/portal`. |
| 69 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/despacho/portal.ts,app/api/expedientes/[[]id[]]/portal/route.ts'` | 0, 185 mutantes en 2 fuentes. Ejecución inicial de 22 pruebas. |
| 71–72, 74 | `cat`, `python3` con `git ls-files` y `git diff`, `tail`, `date -u`, `ls`, `git status --short` | 0. Solo las cinco rutas nuevas previstas fuera de temporales, sin cambios de índice. |
| 73, 75 | `node --input-type=module` para recalcular por fuente y comparar el texto del JSON con los ficheros | 0. Ambas fuentes coinciden literalmente. |
| 76 | `node --input-type=module` para limpiar el sandbox temporal de Stryker tras cotejar su hora de creación con 55 | 0 |
| 77 | `cat`, verificación de apartados del recibo con `python3` y `git status --short -uall` | 0 |

El informe final está en `web/reports/mutation/mutation.json`. Para el corte usé Killed dividido por Killed + Survived + NoCoverage + Timeout. Excluí los errores de compilación o ejecución del mutante como en la herramienta del repositorio. El único tiempo agotado quedó en el denominador, sin crédito.

| Fuente | Killed | Timeout | Survived | NoCoverage | CompileError | RuntimeError | Resultado |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `lib/despacho/portal.ts` | 89 | 1 | 0 | 0 | 72 | 2 | 98,89 % |
| `app/api/expedientes/[id]/portal/route.ts` | 5 | 0 | 0 | 0 | 16 | 0 | 100 % |

La mutación que agotó tiempo vaciaba el bloque de `hayDatosProtegidos` en la línea 66. Los ensayos de pérdida de clave pasaron con la fuente real. No se cuenta ese mutante como eliminado.

Siguiente paso: coordinación debe auditar la preparación privada y comprobar el número 028 al integrar, manteniendo cerrado D4-PORTAL hasta las decisiones del propietario y la EIPD propia.
