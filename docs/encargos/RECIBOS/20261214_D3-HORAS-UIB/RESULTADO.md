# D3-HORAS-UIB · Foco y límite de la minuta

## Skills usadas

- `superpowers:using-superpowers` para identificar las prácticas aplicables y `superpowers:systematic-debugging` para localizar la pérdida del nodo con foco, medir los dos JSON y aislar una casilla de conflictos que interfería en la prueba.
- `superpowers:test-driven-development` para reproducir los dos defectos antes de cambiar el componente y contrastar el resultado con las mismas pruebas.
- `superpowers:verification-before-completion` para cotejar las salidas, el contenido medido y el alcance del diff. En las guías locales, `cierre-de-sesion` remite a Codex a este recibo. `encargo-codex` e `integrar-encargo` corresponden al coordinador.

## Bloqueado

- PENDIENTE DEL COORDINADOR. Ejecutar `pnpm -C web exec playwright test` con compilación actual y puertos reservados, probar teclado y foco durante las dos esperas y registrar el resultado. Solo se descubrieron 146 pruebas en 30 archivos. El 145/146 y el fallo de invitación en `expedientes.spec.ts:48` son antecedentes de REVISION.md. No se reprodujeron aquí. Sin arranque de servidores.
- PENDIENTE DEL COORDINADOR. Acordar el formato con el programa receptor. Se probaron la revisión y la descarga local con datos sintéticos, fetch y APIs de descarga controlados en jsdom. Sin conexión al receptor ni envío automático.
- PENDIENTE DEL PROPIETARIO. Validación fiscal y jurídica antes de uso real. Sin facturación, impuestos ni numeración fiscal.

## Cambiado

- `web/componentes/despacho/HorasAsunto.tsx` conserva el foco al retirar controles, rechaza UUID repetidos aun con mayúsculas y limita revisión y envío a 414 partes.
- `web/pruebas/despacho-horas-ui.test.tsx` añade regresiones de foco y cancelación, controles y cuerpos de 414 a 418 partes, y acota estados y avisos al panel.
- `tmp_codex/RESULTADO.md` recoge decisiones y evidencia. Registros temporales en `tmp_codex/salidas/`.

## Encontrado

- HEAD del worktree `af2defc`, descendiente de `d3baea1`. El índice recibido coincide con `docs/encargos/RECIBOS/20261214_D3-HORAS-UI/codex.diff` por SHA-256 `f47123bb8f33955d34d3187d23b77b41a6ba7ec68cb7ae9c9c70e90245cc5d0c`. Las tres rutas estaban aplicadas. Conservé íntegro el montaje ya preparado en `web/app/expedientes/[id]/page.tsx`. La reparación está en el árbol de trabajo, sin manipular el índice ni hacer commit.
- El precheck actual de projectmem sí devolvió un aviso sobre la referencia al componente en el principal. En este worktree comprobé el archivo y reproduje los hallazgos de REVISION.md. Se conservan las comprobaciones de 90071924386178,60 € y 90071924386178,61 €.
- Al retirar los datos se desmontaba el control activo. Ahora se consulta el foco real inmediatamente antes de retirarlos y, si está dentro del panel, pasa a «Horas y minuta». Este botón permanece disponible al terminar la lectura. No se programa una restauración posterior que pueda quitar el foco de «Nombre». En jsdom se simuló Intro con keydown y el clic de activación. Se separaron el POST y el GET, incluidos fallo, cierre y cambio de acceso.
- Elegí el máximo común del contrato. Con UUID canónicos, alcance privado y JSON compacto, 414 partes ocupan 16 263 y 16 354 bytes. Con 415 ocupan 16 302 y 16 393. Con compartición se resta un byte. De 415 a 417 solo cabe la vista y con 418 fallan ambas lecturas. El ensayo de tamaño usa el lector real con z.unknown(). Las pruebas del panel comprueban por separado los mensajes completos, los 414 ids en orden y la nueva revisión de la respuesta al confirmar. Cada estado de compartición reutiliza un montaje para todas las cantidades.
- La validación de UUID repetidos en el GET compara sin distinguir mayúsculas porque el contrato de horas los convierte a minúsculas. Se mantienen los ids recibidos en la selección. Los únicos controles de selección son casillas de partes cerrados y cualquier cambio descarta la vista. No se divide la selección ni se amplían los límites.

## Órdenes ejecutadas

Temporales bajo `TMPDIR="$PWD/tmp_codex"`, con `TSX_DISABLE_CACHE=1`. Para órdenes largas se usó `timeout -k 4 290`. Registros en `tmp_codex/salidas/<registro>.txt`. En la tabla, T equivale a `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y U a `pruebas/despacho-horas-ui.test.tsx`.

| Registro | rc | Orden y resultado |
|---|---:|---|
| rojo | 1 | T U `-t 'conserva el foco al releer\|limita la revisión'`. Fallaron las tres acciones con BODY y las dos variantes de 415 con la revisión habilitada. |
| rojo2 | 1 | T U `-t 'mismo UUID\|dos cuerpos completos\|trasladado a Nombre\|protege los datos y el foco'`. Dos pasaron, seis fallaron. El selector global recogía la casilla de conflictos. |
| uib-rojo3 | 1 | Misma orden, con la consulta acotada. Tres pasaron y cinco fallaron por BODY y dos filas del mismo UUID. |
| tipos-previo | 0 | `pnpm -C web typecheck` durante el desarrollo de las pruebas. |
| uib-bytes | 0 | `(cd web && node --import tsx -)` con el ensayo de lectura del encargo, 20 cuerpos sintéticos. |
| uib-focal | 0 | T U `pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts pruebas/expedientes-ficha.test.tsx pruebas/clientes-conflictos-ui.test.tsx`. 113/113 en cinco archivos. |
| uib-tipos | 0 | `pnpm -C web typecheck`. |
| uib-lint | 0 | `pnpm -C web lint` con cero avisos. |
| uib-listado | 0 | `pnpm -C web exec playwright test --list`. 146 en 30 archivos. |
| uib-suite | 0 | T. 557/557 en 52 archivos. |
| uib-mut | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/despacho/HorasAsunto.tsx`. Arranque en seco 79 pruebas. Stryker comunicó 98,66 % incluyendo seis tiempos agotados. |
| uib-mut-analisis | 0 | `node -` sobre `web/reports/mutation/mutation.json`. Única fuente idéntica al TSX. 318 mutantes, 215 eliminados, 3 supervivientes, 0 sin cobertura, 6 agotados, 93 errores de compilación y 1 de ejecución por discriminante inválido del mutante 21. Sin tiempos agotados entre los eliminados. |
| uib-build | 124 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`. Límite externo de 290 s esperando un turno exclusivo ajeno. Registro vacío, sin iniciar Next. |
| uib-build2 | 0 | Misma orden. Next 16.5.1 compiló la ficha dinámica `/expedientes/[id]` y generó 25/25 páginas estáticas. |
| uib-mut2 | 124 | Repetición de uib-mut para contrastar los seis tiempos agotados. Arranque en seco 79 pruebas. Corte externo de 290 s con 26/318 procesados, incluida la espera en cola. Sin puntuación nueva. |
| uib-mut3 | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/despacho/HorasAsunto.tsx`. Repetición en turno exclusivo. Misma distribución que uib-mut. |
| uib-estados1, uib-mut-analisis3 | 0 | `node -` para conservar los estados y comparar por id, posición, mutador, reemplazo y estado. Coinciden los 318. Se volvió a comprobar la identidad de la fuente y la ausencia de tiempos agotados de Vitest en los 215 eliminados. |

### Cómputo de mutación

Excluyendo seis agotados, **215/218 = 98,62 %** en `HorasAsunto.tsx`. Incluso penalizándolos como supervivientes, **215/224 = 95,98 %**. Ambos superan el 85 %. En los dos informes completos se agotaron los mismos mutantes. El 15 cambia la comparación de UUID a mayúsculas (línea 33), el 135 quita el desplazamiento horizontal (216), el 163 cambia la selección inicial (271), el 183 las dependencias constantes (281) y el 210 y el 212 afectan a la defensa del envío (308). El control deshabilitado impide alcanzar esa defensa en las pruebas de interacción. No se atribuye muerte a ninguno de los seis. Sobrevivieron 69, 305 y 330, relativos a dependencias constantes (156), espacio junto al reloj (388) y separador de clave (448).

### Inspección y edición

- rc 0 en `pwd`, `git rev-parse HEAD`, `git log -3 --oneline`, `git merge-base --is-ancestor d3baea1 HEAD`, `git diff --numstat d3baea1 HEAD` para página y contratos consultados, `git diff --cached --binary | shasum -a 256`, `shasum -a 256` del diff recibido, componente y prueba, `git status --short`, `git diff` y `git diff --cached` con `--stat`, `--name-status` y `--check`, y `git diff --exit-code -- 'web/app/expedientes/[id]/page.tsx'`.
- rc 0 desde el principal, solo consulta mediante `pjm brief`, `pjm search "D3-HORAS-UI"` y `pjm precheck web/componentes/despacho/HorasAsunto.tsx`.
- rc 0 en `node -v`, `pnpm -v`, `command -v pnpm`, `command -v pjm`, `which timeout`, `node herramientas/pesado.mjs estado` y `date -u`. La consulta auxiliar `ps -p 73764 -o etime,comm` fue denegada por el entorno, rc 127. Se usó el estado de la cola.
- rc 0 en las lecturas locales con `cat`, `ls`, `wc`, `head`, `tail`, `sed`, `cut`, `grep` y `rg` sobre las rutas encontradas. Se revisaron AGENTS raíz y web, mapa, recibo original, plan 6, plan de empresa, decisiones, páginas citadas, reglas del lanzador, Next local, componentes, página, ruta, contratos, pruebas, configuración y registros. La búsqueda de memoria local no encontró referencias directas. rc 1 al probar el patrón de Next con prefijos numéricos y al buscar configuración Prettier en web. Se localizaron las guías en `web/node_modules/next/dist/docs/app/`. rc 1 en `ls` del binario Prettier de raíz ausente.
- rc 0 en ediciones con `python3`, redirecciones, parche local y `web/node_modules/.bin/prettier --print-width 100 --write web/pruebas/despacho-horas-ui.test.tsx web/componentes/despacho/HorasAsunto.tsx`. Los recuentos con `grep -c` dan 26 definiciones de pruebas y 26 tiempos de 35 000 ms. Sin reinstalaciones ni cambios a pruebas de servidor.

Siguiente paso: coordinación debe auditar el diff conjunto y comprobar en navegador la suite completa y el foco durante POST y GET antes de integrar.
