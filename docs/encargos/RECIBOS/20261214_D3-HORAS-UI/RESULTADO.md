# D3-HORAS-UI · Partes y minuta del asunto

## Skills usadas

- `superpowers:using-superpowers` para comprobar las guías aplicables y `superpowers:test-driven-development` para los ciclos de montaje, lectura, altas y minuta.
- `superpowers:systematic-debugging` para aislar la resolución de alias de Next en jsdom, el atributo de formulario y el estrechamiento de tipos.
- `superpowers:verification-before-completion` para contrastar salidas, recuentos, mutantes y archivos finales.
- Leídas las condiciones locales. `encargo-codex` e `integrar-encargo` corresponden al coordinador. En `cierre-de-sesion` el cierre de Codex es este recibo.

## Bloqueado

- PENDIENTE DEL COORDINADOR. Ejecutar `pnpm -C web exec playwright test` con compilación actual y puertos reservados. El listado descubrió 146 pruebas en 30 archivos. No arranqué servidores ni ejecuté esos recorridos. El 145/146 y la invitación #0051 proceden de una revisión anterior. Aquí no se han reproducido ni descartado.
- PENDIENTE DEL COORDINADOR. Acordar el formato con el programa receptor. Se ha probado la descarga local con respuestas sintéticas y APIs de navegador instrumentadas en jsdom. No se ha conectado un programa receptor.
- PENDIENTE DEL PROPIETARIO. Validación fiscal y jurídica antes de uso real. Sin facturación, impuestos, numeración fiscal, servicios externos ni envío automático.

## Cambiado

- `web/app/expedientes/[id]/page.tsx` incorpora solo el import y el cuarto montaje con su clave después de Asunto.
- `web/componentes/despacho/HorasAsunto.tsx` implementa el panel cliente, la lectura privada, las altas, el cronómetro recuperable, la selección, el cotejo y la descarga confirmada.
- `web/pruebas/despacho-horas-ui.test.tsx` cubre en jsdom la página con parámetros prometidos y el panel con datos sintéticos, peticiones controladas, reloj simulado y limpieza.
- `tmp_codex/RESULTADO.md` recoge decisiones y evidencia. Salidas temporales en `tmp_codex/salidas/`.

## Encontrado

- El worktree partía limpio de `d3baea1`. `ea1f9dc` es ancestro y el diff entre ambos para `web/` estaba vacío. Se mantuvo la rama del lanzador. No se modificaron el servicio, conflictos, migraciones ni pruebas previas.
- La consulta de projectmem en el principal sí devolvió una nota sobre D3-HORAS-UI. Se incluyó la cifra sintética de 9007192438617860 céntimos. La prueba exige 90071924386178,60 € y un total de 90071924386178,61 €. Se separan las dos últimas cifras del entero validado, sin dividir en coma flotante ni rehacer cálculos de negocio.
- En jsdom la importación directa de la página falló al resolver `@/config/motor`. La prueba transpila en memoria el TSX de la página con TypeScript y lo ejecuta con dependencias de servidor y Asunto sustituidos. Renderiza FichaAsunto, Conflictos y HorasAsunto reales. El clic de teclado se simula tras Enter porque jsdom no sintetiza la activación del botón.
- La clave interna separa id, acceso y compartición. Cada GET debe concordar además con las props. Un cambio de alcance o un 409 retira también la selección y exige una lectura nueva. Cada alta conserva su UUID en reintentos sin edición. Una referencia síncrona impide envíos concurrentes. El cierre y desmontaje abortan la petición y se comprueba la cancelación tras leer JSON o blob.
- Los manuales se seleccionan por duración válida aunque su fin sea nulo. La vista solo admite las filas seleccionadas, sin duplicados y con datos idénticos por id. La URL del CSV se revoca a los 60 segundos como en Exportar. No se persisten partes ni revisiones.
- La medición final de Stryker por la orden solicitada dio **97,06 %**. El JSON de `web/reports/mutation/mutation.json` coincide con el contenido actual del componente. De 293 mutantes, Stryker puntuó 204 con 198 muertos, 6 supervivientes, 0 sin cobertura y 0 tiempos agotados. Excluyó 88 errores de compilación y un error de ejecución del mutante 20 al invalidar la unión discriminada. Los cortes de dos intentos anteriores se anotan por separado.
- Supervivientes en `HorasAsunto.tsx` según `salidas/supervivientes-mut5.txt`. En 151 y 273 el cambio por otra dependencia constante conserva el ciclo de los efectos. En 266 la lectura inicial vacía la selección antes de exponerla. En 431 el separador alternativo sigue distinguiendo UUID y booleano. Quedan dos aspectos visuales sin distinguir en jsdom, el desplazamiento horizontal de la tabla (211) y un espacio junto al reloj (376). Conviene verificarlos en pantalla estrecha en la revisión de navegador.

## Órdenes ejecutadas

Todas las comprobaciones largas usaron `TMPDIR="$PWD/tmp_codex"` y `timeout -k 4 290` (segundos). La columna de registro identifica el archivo en `tmp_codex/salidas/`, extensión `.txt`. Los códigos también figuran en `codigos.txt`. Se desactivó la telemetría de Next en build.

### Comprobaciones y repeticiones

| Registro | rc | Orden | Resultado |
| --- | --- | --- | --- |
| rojo1 | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | Faltaba HorasAsunto, falló la importación. |
| montaje | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | El módulo mínimo permitió aislar el alias de Next que jsdom no resolvió. |
| rojoMontaje | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | Rojo funcional. La página devolvió tres paneles y faltaba el cuarto. |
| rojoLectura | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | 21 fallos. Aún faltaban montaje, control y lectura. |
| verdeLectura | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | 21/21. |
| rojoAltas | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | Tres fallos por falta de campos de alta. |
| rojoEstados | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | 10 fallos. También faltaba tratar las respuestas HTTP. |
| altas | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | 30/31. jsdom no reflejó autocomplete como propiedad. La prueba lee el atributo como en Conflictos. |
| tipo1 | 2 | `pnpm -C web typecheck` | TS2345 al inferir campos manuales. Se discriminó el esquema de alta por acción. |
| verdeAltas | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | 31/31. |
| tipo2 | 0 | `pnpm -C web typecheck` | Tipos válidos tras discriminar. |
| rojoMinuta | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | 31 fallos de 62. Faltaban casillas de selección y revisión. |
| minuta | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx` | 62/62. |
| tipo3 | 0 | `pnpm -C web typecheck` | Sin errores. |
| lint1 | 0 | `pnpm -C web lint` | Sin avisos. |
| formato | 0 | `pnpm -C web exec prettier --print-width 100 --write componentes/despacho/HorasAsunto.tsx pruebas/despacho-horas-ui.test.tsx` | Formato de los archivos nuevos. |
| listado | 0 | `pnpm -C web exec playwright test --list` | Solo descubrimiento. 146 pruebas en 30 archivos. |
| mut1 | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/despacho/HorasAsunto.tsx` | 84,80 %. 173 muertos, 31 vivos, 0 agotados, 89 errores de mutante. Se reforzaron las pruebas de estado accesible, selección parcial, cancelación, duplicados y CSV. |
| build | 0 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | Next 16.5.1 compiló la ficha y su ruta de horas. Tras esta compilación solo se ampliaron pruebas. |
| fmt2 | 0 | `pnpm -C web exec prettier --print-width 100 --write pruebas/despacho-horas-ui.test.tsx` | Formato del test ampliado. |
| typecheck | 0 | `pnpm -C web typecheck` | Sin errores. |
| lint | 0 | `pnpm -C web lint` | Sin avisos. |
| focal | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts pruebas/expedientes-ficha.test.tsx pruebas/clientes-conflictos-ui.test.tsx` | 5 archivos, 100/100. Incluye servidor, minuta, ficha y conflictos. |
| suite | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 480/481. Solo pruebas/almacen.test.ts:9 superó 5000 ms, con 5067 ms. Coincidió con dos mutaciones en la cola. No se demostró la causa. |
| mut2 | 124 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/despacho/HorasAsunto.tsx` | Corte externo a los 290 s con 162/293 procesados. No se atribuye una puntuación a una ejecución incompleta. |
| almacen | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/almacen.test.ts` | 1/1 en solitario, sin tocar esa prueba ni su tiempo. |
| suite2 | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 51 archivos y 481/481 en 23,33 s con la misma orden y código. |
| mut3 | 124 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/despacho/HorasAsunto.tsx` | Corte externo a los 290 s con 255/293 procesados. Sin resultado final. |
| mut4 | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/despacho/HorasAsunto.tsx` | Misma mutación, en turno exclusivo de la cola por la contención previa. 96,08 %, 196 muertos, 8 supervivientes, 0 agotados y 89 errores de mutante. Se reforzó la prueba de descarga para observar el enlace fuera del controlador y comprobar la reapertura sin revisión. |
| focal2 | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts pruebas/expedientes-ficha.test.tsx pruebas/clientes-conflictos-ui.test.tsx` | Versión final. 100/100 en 5 archivos. |
| tipoFinal | 0 | `pnpm -C web typecheck` | Versión final sin errores. |
| lintFinal | 0 | `pnpm -C web lint` | Versión final sin avisos. |
| suite3 | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | Versión final. 481/481 en 51 archivos, 28,71 s. |
| mut5 | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/despacho/HorasAsunto.tsx` | 66 pruebas en el arranque en seco. 97,06 % sin tiempos agotados en la medición final. |

### Inspección y edición

- rc 0 en `git status --short`, `git rev-parse HEAD`, `git log -3 --oneline`, `git merge-base --is-ancestor ea1f9dc HEAD`, `git diff --stat ea1f9dc HEAD -- web`, `git diff --check` y `git diff --numstat`. Dos líneas añadidas y ninguna retirada en la página.
- rc 0 en `cd /Users/fonsi/Documents/n8nJuridico && pjm brief` y `cd /Users/fonsi/Documents/n8nJuridico && pjm search "D3-HORAS"`. Solo consulta. rc 0 en `rg -ni 'D3-HORAS-UI|minuta por asunto|cronómetro' docs/superpowers/plans/2026-12-13-despacho.md` y `node herramientas/pesado.mjs estado`.
- Lectura local con `head`, `tail`, `sed`, `rg` y `wc` (rc 0 en las rutas existentes). Incluyó AGENTS raíz y web, docs/README, plan 6, plan de empresa, DECISIONES, páginas de conocimiento, revisiones y guías instaladas de Next sobre page, parámetros prometidos y frontera servidor-cliente. También contratos y pruebas citados. `ls` de `01-app`, del directorio de componentes antes de crearlo y de Vite directo dio rc 1. Se localizaron las guías en `dist/docs/app`. La búsqueda de `web/app/globals.css` dio rc 2 y se revisaron `base.css` y `expedientes.css`. Búsquedas sin coincidencias y el sondeo previo a la aparición del informe dieron rc 1.
- rc 0 en `mkdir -p`, escritura y ajustes locales con redirecciones, parches y `python3`, resúmenes con `node`, `grep`, `head` y `tail`. Las 20 definiciones de pruebas llevan `timeout: 35_000`. No se reinstalaron dependencias ni se hicieron commits.

Siguiente paso: el coordinador debe auditar el diff y ejecutar los 146 recorridos de Playwright en este worktree con compilación actual y puertos reservados antes de integrar.
