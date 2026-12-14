# P3-WEB · Primera entrega local del asunto 024

Base del worktree `48b0b9140967d116de51fe6c21faa2061749c73a`. Sin commit, integración ni publicación. P3-WEB sigue abierta.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar habilidades según el encargo y el rol de ejecución.
- `superpowers:test-driven-development` para reproducir los fallos, introducir las pruebas de comportamiento y comprobar el verde.
- `accessibility-inclusive-design` para el avance seleccionable, la estructura del informe, las fechas, el enlace nativo, el reflujo y los recorridos de teclado y sin JavaScript.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la sonda, los informes por archivo y los nombres de esquemas.
- `cierre-de-sesion` en la parte de Codex, con este recibo. `encargo-codex` e `integrar-encargo` reservan la preparación y la integración al coordinador.

## Bloqueado

- La comprobación en navegador queda reservada al coordinador. No inicié Next ni ejecuté Playwright. No hay observaciones de navegador, capturas, resultados de axe ni prueba manual de lector, foco, contraste, colores forzados o ampliación al 200 %. La prueba de bytes aquí cubre el texto y el enlace renderizado. Falta comprobar la descarga efectiva y la geometría del primer pantallazo, incluidas las posiciones de F1, el resaltado y la regla a 390 × 844.
- Siguen pendientes del propietario la atribución definitiva por uso del BOE, la revisión legal, los precios y la publicación. No se ofrece servicio, piloto ni garantía. No se ha consultado el BOE en vivo ni llamado a un modelo.

## Cambiado

- `web/app/page.tsx` comparte una ficha obtenida de una lectura, diferencia fallos y sello nulo, presenta límites y privacidad y corrige el alcance del buscador.
- `web/app/layout.tsx` cambia únicamente la descripción.
- `web/app/portada.css` compone el avance sobre la foto y la ficha con los tokens existentes, columnas adaptables y enlaces visibles.
- `web/lib/caso-alquiler.ts` valida la identidad y el literal, comprueba la redacción en la copia y genera el TXT desde una ficha congelada.
- `web/componentes/CasoAlquiler.tsx` presenta avance, informe y descarga nativa en el servidor.
- `web/pruebas/caso-alquiler.test.ts` contrasta las grabaciones, la unicidad, las variantes de copia y los bytes independientes.
- `web/pruebas/portada-publica.test.tsx` comprueba la composición del servidor, metadatos, fechas, enlaces, pie, fallos y descarga decodificada.
- `web/recorridos/portada-alquiler.spec.ts` prepara recorridos de escritorio, móvil y HTML sin JavaScript con bloqueo de terceros, chat y métodos distintos de GET.

## Encontrado

- Las búsquedas de projectmem y los dos prechecks confirman el aviso #0084 y cambios recientes en portada y layout. El orden de `rankNormas` da prioridad a las normas estatales y mantiene las autonómicas. Quedan fuera `/normas` (A) y los borradores legales (P4-LEGAL). #0083 requiere contraste con lector y navegador en navegación normal y compacta. No cambié Navegacion ni cerré los avisos.
- La sonda sin entorno de aplicación pasó de 3 y 1 menciones restrictivas a 0 y 0. Los dos soportes pasaron de ausentes a presentes. El resto de ambas salidas coincide byte por byte desde la cuarta línea. Se conservan `answer`, `abstention`, un folio de BOE-A-1994-26003, a9, cuatro citas únicas y «o de siete años si el arrendador fuese persona jurídica». Referencia 2026-12-12, publicación 2026-10-07, inicio 2026-10-08, disposición BOE-A-2026-20823 y marca 20261113T084105Z.
- En la lista sintética única el índice es 0 y la ruta es `/normas/BOE-A-1994-26003?bloque=a9&redaccion=2026-10-08&fijada=BOE-A-2026-20823#articulo`. Con duplicado se obtiene `undefined`. La comparación al cargar exige los cuatro campos de la versión. Una clave ausente, repetida o divergente conserva el pasaje y retira la ruta. El enlace general al BOE apunta al artículo. La prueba no acredita vigencia para el caso ni conservación futura.
- Usé la presentación general cuando falta la ficha y su espacio para el avance cuando hay evidencia. Con datos y sello nulo se envía la cadena vacía a Publica para impedir la sustitución por el máximo global. Sin datos se conserva el comportamiento general del pie. La consolidación grabada y el sello simulado de la copia son fechas distintas en las pruebas.
- La elección y motivo de fecha, la consulta libre por norma y fecha (A, integración pública en E), el relevo efectivo, Word, coste total tras P2-PLANES e historial operativo quedan abiertos. La medición corresponde a P3-MEDICION después de F6-PUBLICAR.

## Órdenes ejecutadas

Desde la raíz, salvo donde se indica. `TMPDIR="$PWD/tmp_codex"`, salidas en `tmp_codex/salidas/`. Las comprobaciones largas tienen tope de 285 s y 3 s de gracia. Los tiempos de pared incluyen la cola.

- `git status --short`, `git rev-parse HEAD`, lecturas locales con `head`, `tail`, `sed`, `cat`, `rg` y `grep` de instrucciones, fuentes, pruebas, planes, decisiones y guías instaladas de metadata, cookies, Vitest y Playwright, rc 0. La búsqueda de memoria personal por nombre del encargo no dio información aplicable.
- En el principal, `pjm search "P3-WEB"`, `pjm search "portada"`, `pjm search "aria-current"`, `pjm precheck web/app/page.tsx` y `pjm precheck web/app/layout.tsx`, rc 0 cada una. La consulta de portada no dio coincidencias. `rg -i 'P3-WEB|portada|demo sin registro|grabación|alcance estatal' docs/`, rc 0.
- `node herramientas/pesado.mjs estado`, rc 0. Desde web, sonda literal del encargo con `env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module`, rc 0 antes y después (`sonda-rojo.txt`, `sonda-verde.txt`). `diff` desde la cuarta línea, rc 0. Sonda auxiliar de anchos con fontkit local y las mismas opciones, rc 0, solo orientativa.
- Exploración auxiliar sin efecto sobre las verificaciones. Un patrón de zsh no encontró ficheros, una consulta a una ruta .ts inexistente se corrigió a .mts, búsquedas sin coincidencias y detección de binarios opcionales dieron rc 1. `ps` no estaba permitido y se usó la salida propia de la cola. Las ediciones y el formateo local con Prettier de web dieron rc 0.
- `git diff --exit-code -- web/fixtures/chat-respuesta.sse web/fixtures/chat-abstencion-auditoria.sse web/proxy.ts web/lib/csp.ts` y `git diff --check`, rc 0.

### TDD y verificación

El primer rojo encontró el módulo ausente, la descripción antigua y el sello incorrecto. También detectó un problema del entorno DOM de prueba. Con las firmas vacías y el DOM corregido quedaron 11 fallos y 16 aciertos, entre ellos la muestra y la ruta ausentes, la pérdida del pasaje, el ámbito restrictivo y el pie. La biblioteca pasó 12/12. Al renderizar la región nombrada fue necesario adjuntar el contenido al documento de JSDOM para resolver aria-labelledby. El primer lint rechazó el ancla interna a privacidad. Se aplicó Link con prefetch desactivado a ambos destinos.

La última focal pasó 27/27 en 3 archivos. La suite pasó 815/815 en 63 archivos, sin omisiones informadas. Typecheck y lint terminaron sin errores. Next compiló, generó 27/27 páginas estáticas y dejó la portada dinámica. En el registro siguiente el nombre inicial identifica el fichero de salida .txt.

```text
rojo rc=1 4s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/caso-alquiler.test.ts pruebas/portada-publica.test.tsx pruebas/tokens.test.ts
rojo2 rc=1 2s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/caso-alquiler.test.ts pruebas/portada-publica.test.tsx pruebas/tokens.test.ts
libro rc=0 1s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/caso-alquiler.test.ts
vista rc=1 3s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/caso-alquiler.test.ts pruebas/portada-publica.test.tsx pruebas/tokens.test.ts
vista2 rc=0 3s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/caso-alquiler.test.ts pruebas/portada-publica.test.tsx pruebas/tokens.test.ts
tipos1 rc=0 3s pnpm -C web typecheck
lint1 rc=1 4s pnpm -C web lint
tipos2 rc=0 1s pnpm -C web typecheck
focal rc=0 2s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/caso-alquiler.test.ts pruebas/portada-publica.test.tsx pruebas/tokens.test.ts
typecheck rc=0 1s pnpm -C web typecheck
lint rc=0 4s pnpm -C web lint
suite rc=0 70s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
build rc=0 34s node herramientas/pesado.mjs ejecutar -- pnpm -C web build
mut-lib rc=0 95s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/caso-alquiler.ts
mut-componentes rc=1 106s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/CasoAlquiler.tsx
focal2 rc=0 3s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/caso-alquiler.test.ts pruebas/portada-publica.test.tsx pruebas/tokens.test.ts
mut-page rc=1 31s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/page.tsx
focal3 rc=0 3s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/caso-alquiler.test.ts pruebas/portada-publica.test.tsx pruebas/tokens.test.ts
typecheck3 rc=0 3s pnpm -C web typecheck
lint3 rc=0 3s pnpm -C web lint
mut-componentes2 rc=0 26s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/CasoAlquiler.tsx
mut-page2 rc=0 30s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/page.tsx
mut-layout rc=0 39s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/layout.tsx
suite2 rc=0 45s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
mut-lib2 rc=0 58s env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/caso-alquiler.ts
```

### Mutación y limpieza

Antes de cada ejecución siguiente se copió el JSON a `tmp_codex/salidas/<nombre>.json` y se resumió con Node en `<nombre>-analisis.txt` con SHA-256, estados y ubicaciones. Las copias terminaron con rc 0. La comprobación de cada análisis dio rc 0 salvo las dos primeras pasadas al 75 % (rc 1). El cotejo final de los cuatro JSON con `Buffer.equals` sobre las fuentes del worktree dio rc 0. Cada informe contiene únicamente la ruta solicitada.

| Fuente relativa a web | Informe final | Total | Killed | CompileError | Survived | NoCoverage | Timeout | Ignored | RuntimeError | Puntuación | Stryker / pared | rc |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| lib/caso-alquiler.ts | mut-lib2 | 100 | 89 | 11 | 0 | 0 | 0 | 0 | 0 | 100 % | 56 / 58 s | 0 |
| componentes/CasoAlquiler.tsx | mut-componentes2 | 6 | 4 | 2 | 0 | 0 | 0 | 0 | 0 | 100 % | 24 / 26 s | 0 |
| app/page.tsx | mut-page2 | 14 | 8 | 6 | 0 | 0 | 0 | 0 | 0 | 100 % | 28 / 30 s | 0 |
| app/layout.tsx | mut-layout | 10 | 7 | 3 | 0 | 0 | 0 | 0 | 0 | 100 % | 25 / 39 s | 0 |

El cálculo usa Killed dividido por Killed + Survived + NoCoverage. Los 22 mutantes que no compilaron quedan excluidos. Ninguna fuente vacía, omisión ni espera agotada. El 100 % del componente corresponde a solo cuatro mutantes puntuables. Las comprobaciones literales y de bytes cubren también contenido JSX que Stryker no altera.

- `mut-componentes` dio 3 detectados, 2 errores de compilación y un superviviente de 6. El mutante 1 en la línea 20 eliminaba el espacio entre procedencia y referencia al copiar. Se exige el texto contiguo.
- `mut-page` dio 6 detectados, 6 errores de compilación y dos supervivientes de 14. Los mutantes 6 y 7 en las líneas 66 y 69 activaban la precarga. Se comprueban las propiedades recibidas en la frontera de Next conservando el renderizado de Link.
- Ambas correcciones se limitaron a pruebas. Se repitieron la focal, tipos, lint y la suite completa. La biblioteca se midió dos veces con idéntico resultado. El build corresponde a los bytes finales de producto.
- En `web`, con `NODE_ENV=test TSX_DISABLE_CACHE=1 node --import tsx --input-type=module`, se utilizó el entorno de pruebas y `enWeb`, con validación de base y rol. Consulta de solo lectura `SELECT nspname FROM pg_catalog.pg_namespace WHERE nspname ~ '^web_prueba_[a-f0-9]{24}$' ORDER BY 1`. Las cuatro lecturas dieron rc 0. Se compararon los nombres completos antes, tras cada suite y al final (`antes.txt`, `tras-suite.txt`, `despues.txt`, `final.txt`). Los tres `diff -u` dieron rc 0. Persisten los mismos 52 esquemas previos de #0082, sin altas ni bajas observadas. No se retiró ninguno. `test ! -d web/.stryker-tmp` dio rc 0.

### Verificación delegada al coordinador

Con puertos propios y sin servidor reutilizado, quedan sin ejecutar `pnpm -C web exec playwright test portada-alquiler.spec.ts portada.spec.ts diseno.spec.ts grabacion.spec.ts paginas.spec.ts normas.spec.ts` y después `pnpm -C web exec playwright test`. Registrar navegador y resultado por vista, incluida la prueba manual de cabecera, lector, teclado, foco, contraste, colores forzados, ampliación y descarga con y sin JavaScript. Axe por sí solo no acredita conformidad WCAG.

Siguiente paso: auditar el cambio local y ejecutar los recorridos y controles manuales reservados, manteniendo P3-WEB abierta.
