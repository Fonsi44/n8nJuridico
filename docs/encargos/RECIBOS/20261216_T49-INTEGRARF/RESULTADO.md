# T49-INTEGRARF

## Skills usadas
- encargo-codex para delimitar el encargo y superpowers:test-driven-development para el ciclo rojo y verde.
- superpowers:verification-before-completion para contrastar salidas, alcance y límites.
- cierre-de-sesion en modalidad Codex para el recibo y la propuesta D21.

## Bloqueado
El perfil Seatbelt de herramientas/lib/ctx-aislado.test.mjs:155 recibió sandbox_apply: Operation not permitted en ambas pasadas completas (también observado en E). El control Unix y de escritura sin perfil funcionó. El aislamiento del ejecutor impide aplicar el perfil anidado. Se conserva el control sin cambios.

## Cambiado
- `herramientas/codex.mjs` incluye E y comprueba las rutas marcadas contra la salida de su entrada original del índice antes de preparar ambas entregas.
- `herramientas/lib/codex.test.mjs` conserva el corpus de E y añade casos de salida y preparación, captura tipos y modos sin seguir enlaces e inyecta el fallo de Git al leer el objeto.
- `tmp_codex/RESULTADO.md` recoge las puertas y la propuesta D21.

## Encontrado
Base limpia c2eaa75d917f132e10d5ad4bb1eb770d10046b1d. Node v24.22.2 y Git 2.54.0. El almacén de node_modules coincide con el principal (pnpm/store/v11). Sin instalación ni red.

### Evidencia de #0165

| Caso sintético | Con E | Con F |
| --- | --- | --- |
| Reintento válido, src/f1.ts LF, assume-unchanged, autocrlf=input y solo CRLF en disco | La huella de entrada coincide y el CLI cierra con 0 | Rechazo previo, tarjeta y ruta |
| Reintento LF limpio o CRLF con true y primera entrega con eol=crlf | Éxito | Éxito |
| Primera entrega con src/f1.ts visible, hooks operativo, informe y otra.md ajena o permitida bajo assume, skip, baja o solo CRLF | Cinco cierres con 0 | Cinco rechazos previos |
| HEAD A e índice B autorizados, disco A o C bajo assume | Dos cierres con 0 | Dos rechazos previos |
| HEAD A e índice B autorizados, disco B | Publica B | Publica B y mantiene hooks original |
| Cambio de modo, sustitución por enlace roto, filtro o diferencia binaria entre bytes UTF-8 inválidos | Cuatro cierres con 0 | Rechazos previos sin invocar el controlador |
| Matriz de marcas simples y combinadas, bajas, mismo tamaño y fecha, ruta literal, fallo de Git | Corpus E | Verde con el fallo deliberado trasladado de GIT_INDEX_FILE a cat-file |

La primera selección roja dejó ocho cierres indebidos y el control B/B verde. En los rechazos previos de F se exige salida 1, motivo, tarjeta y ruta, sin restore, add, commit, rebase, publicación, verificación ni retirada. Las capturas cotejan bytes o ausencia del índice, entradas y marcas, archivos y ausencias, HEAD, rama, main y recibo mediante lecturas sin refresco. La suite conserva el doble fallo, configuración preparada incluso listada, rebase, nombres inválidos, resumen y cierre Latin-1.

Decisiones conservadoras. Leo ls-files -v --stage con NUL y UTF-8 estricto. Para cada entrada marcada cotejo sus componentes sin seguir enlaces, tipo y bit ejecutable. Enlaces por destino en bytes y blob bruto. Para ficheros regulares compruebo atributos antes de cat-file --filters con ruta literal y OID de etapa cero. Si aparece el atributo filter, incluso sin poder determinar un controlador, rechazo. También rechazo errores, avisos de conversión y salidas mayores que el límite de 64 MiB. Comparo buffers completos sin normalizar. Se mantienen los controles de índice, mensaje y autoría del reintento, las excepciones operativas con skip y el resumen versionado. No se ha tocado el patrón Stryker de herramientas, que excluye CLI y tests.

### Propuesta D21 acumulada de E y F

Para coordinación, contenido propuesto de `docs/conocimiento/paginas/trampas-encargos.md` a 2026-12-16. Se incorporan las condensaciones de D y la propuesta de E, las revisiones C, D y E, el CLI y su prueba. Cotejo en memoria de 59 líneas, 6126 bytes UTF-8 con LF final y 28 fuentes existentes, incluidas las 23 originales. Regenerar el índice al incorporarlo. No se ha editado documentación.

```md
---
titulo: Trampas comprobadas al integrar encargos de Codex
fuentes: [herramientas/lib/codex.test.mjs, docs/encargos/RECIBOS/20261216_T49-INTEGRARE/REVISION.md, docs/encargos/RECIBOS/20261216_T49-INTEGRARD/REVISION.md, herramientas/codex.mjs, docs/encargos/RECIBOS/20261216_T49-INTEGRARC/REVISION.md, herramientas/verificar.mjs, docs/encargos/RECIBOS/20261211_T29-REVISION/ENCARGO.md, docs/encargos/RECIBOS/20261211_T27-ADVISOR/ENCARGO.md, docs/encargos/RECIBOS/20261214_P1-INVITACION-UI/REVISION.md, herramientas/gancho.mjs, herramientas/lib/advisor.test.mjs, package.json, herramientas/lib/postgres.mjs, docs/encargos/RECIBOS/20261214_P1-INVITACION-UIB/REVISION.md, docs/encargos/RECIBOS/20261214_G-MFA-REINSCRIPCION/REVISION.md, docs/encargos/RECIBOS/20261214_D4-FIRMA/REVISION.md, docs/encargos/RECIBOS/20261214_D3-HORAS-UI/REVISION.md, docs/encargos/RECIBOS/20261214_F2-DIMENSIONESB/REVISION.md, docs/encargos/RECIBOS/20261214_F2-REFERENCIASB/REVISION.md, docs/encargos/RECIBOS/20261214_D4-FIRMAB/REVISION.md, docs/encargos/RECIBOS/20261214_F4-LIMITE/REVISION.md, docs/encargos/RECIBOS/20261214_G-BARRIDO/REVISION.md, docs/encargos/RECIBOS/20261214_D4-FIRMAC/REVISION.md, docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACION/REVISION.md, docs/encargos/RECIBOS/20261214_F4-PALANCAS/REVISION.md, docs/encargos/RECIBOS/20261214_G-MFA-MULTI/REVISION.md, docs/encargos/RECIBOS/20261214_P1-SSOB/REVISION.md, docs/encargos/RECIBOS/20261214_F2-CATALOGOB/REVISION.md]
actualizado: 2026-12-16
---

## Los tests no dependen del `.git` del repositorio

Pre-commit y pre-push prueban una copia sin `.git` (T29, T27). Usa un repo temporal o inyecta la salida.
Prueba con `GIT_DIR=/nonexistent pnpm test <ruta>`. Con Postgres usa `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test <ruta>`.
El verificador quita las variables Git del hijo (líneas 30–32 y 318–322). Integrar usa `verificar.mjs push`.

## Incluye los tests afectados

T20 añadió una migración y dejó fuera `tests/cache/migrate.test.ts`.

## Postgres real

Sin `DATABASE_URL` se omiten los tests de BD. `pnpm verificar` levanta el contenedor `db` (D27).
Los roles son del clúster. G-BARRIDO protege la enumeración y los borrados en la misma sesión de
`postgres`. Siembra roles caducados y observa dos arranques esperando el candado antes de liberarlo.
En P1-SSOB, editar el despacho y operar con SSO invirtieron el orden de bloqueo. Incluye las claves ajenas, fuerza ambos órdenes y comprueba la espera por PID, la resolución y el estado final.

## La alerta de un formulario se busca dentro del formulario

En P1-INVITACION-UI, `alert` encontró el anunciador de Next y detuvo Playwright (5/6 y 145/146).
Busca por nombre de formulario y mensaje completo. Comprueba la pérdida de acceso tras la retirada.

## Pruebas de herramientas con las notas locales

En `ea1f9dc`, tres tests de `advisor.test.mjs` esperaban una respuesta vacía y recibieron lecciones de projectmem del principal. `gancho.mjs` lee eventos del directorio de la herramienta. En la copia íntegra del índice con dependencias, `node --test herramientas/lib/*.test.mjs` dio 301/301 antes de `1f276de`.
Anota ambos resultados sin tocar eventos ni ganchos.

## La cola y la base temporal son pasos diferentes

`pnpm mutar` encola Stryker del núcleo. Para mutación focal con BD temporal usa
`node herramientas/verificar.mjs producto pnpm mutar --mutate <fuente>` y comprueba la limpieza de
`verif_*`. En `pnpm test <ruta>` omite el separador `--` antes de la ruta.

## Repetición de pruebas

En G-MFA-REINSCRIPCION cinco agotados sobrevivieron al repetir. Coteja ids, líneas y código. Excluye esperas agotadas del cálculo. En G-MFA-MULTI, 22 agotados dejaron 22 esquemas. Repite en Postgres desechable y coteja nombres de esquemas antes y después y mutantes por ubicación y sustitución.
En F4-PALANCAS, Stryker omitió un contrato de tipos. Exige mutantes puntuables y bytes actuales por fuente. Un informe vacío bloquea aunque pasen los tipos.
En P1-INVITACION-UIB, localizar el aviso en su formulario permitió probar hasta la retirada (6/6).

En D4-FIRMA, Chrome quitó `open` y entregó `close` tras reabrir. Prueba con `fetch` y `blob()` pendientes.
La clave de React reinició el nombre de copia en Word. Repite con `PRUEBA_CONEXIONES=1`.
En MFA un 503 puede llegar tras confirmar. Comprueba el DOM al continuar y al reabrir antes de `close`.

D3-HORAS-UI perdió el foco en Chrome al guardar. Comprueba el foco antes, durante y después del refresco y contrasta la misma minuta en vista previa y exportación. En F2 un entero
puede ser el prefijo de un sufijo, un intervalo o el número de una ley. Cambia espacios, ordinales,
acentos y guiones. Intenta elegir un artículo erróneo. En F2-CATALOGO contrasta prefijos con títulos completos sin punto y fichas que los omiten. Revisa ambigüedades al truncar y opciones heredadas por el cliente pg.
La copia del BOE incluye ids autonómicos como `BOA-d-2006-90022`. Prueba sus bloques y homónimos aunque solo se elijan destinos estatales.

D4-FIRMAB perdió una revisión al permutar claves. Coteja constructor y analizador. F4-LIMITE convirtió Buffer en Uint8Array con `structuredClone`. Coteja bytes. [[encargos-codex]] A22-01 conserva rama y árbol devueltos sin forzar ni borrar aunque coincida el diff (puede perder CRLF). Socket Unix macOS (#0263) elige la primera ruta ≤103 bytes o da `listen EINVAL`.

## Reintentos de integración

Antes de restore/add, coteja altas, bajas e índice con HEAD (diff HEAD oculta A/B/A). En primera entrega se perdió un cambio oculto en `otra.md`. Incluso con permiso exige disco B para índice B de etapa cero. Con assume-unchanged, skip-worktree o ambas marcas compara tipo, modo y bytes de salida Git sin filtros externos (en reintento `core.autocrlf=input` ocultó CRLF frente a LF, `true` lo admite). En reintento exige commit, mensaje, autoría e índice y árbol limpios. Admite copias operativas con skip. Veta preparar `.codex/{config.toml,hooks.json}` aun con permiso. Si falla reponer el índice indica ambas causas, tarjeta, ruta y acción.
```

### Puertas

- CLI final 153/153, sin omisiones. Primera ejecución de herramientas por CLI 465/467 sobre la expectativa anterior de alta tardía y el error de Seatbelt.
- Herramientas final 466/467. Solo falla Seatbelt al aplicar el perfil, sin omisiones ni cancelaciones. El alta tardía corregida pasa en ambas suites finales.
- Producto en cola común con la base temporal del verificador en 127.0.0.1:5433. Tipos y lint correctos, Vitest 3196 pruebas superadas y 4 omitidas en 92 archivos, cobertura de sentencias del 99,7 %. jscpd informó de dos clones y salió con 0.
- Saber lint 29 páginas, con los dos avisos de topes.
- Diff acumulado 853 líneas. CLI +149 −20 y pruebas +512 −15. Índice real sin cambios.

## Órdenes ejecutadas
- 0 en todas las tandas para export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false y TMPDIR="$PWD/tmp_codex" para temporales. Cola común sin modificar.
- 0 en pwd, git status --short, git rev-parse HEAD, mkdir -p tmp_codex/salidas, node -v, git --version, command -v pnpm y cat del recibo.
- 0 en lecturas con wc, grep, sed, ls y rg de reglas, skills, mapa, conocimiento, DECISIONES.md (D21, D24, D27), recibo E y almacenes. Búsqueda rg por encabezado sin coincidencias (1), corregida por filas. Falta web/node_modules en ls conjunto, está node_modules de la raíz.
- 0 en cd al principal y pjm brief, pjm search "0165" y pjm precheck herramientas/codex.mjs.
- 0 en shasum -a 256 docs/encargos/RECIBOS/20261216_T49-INTEGRARE/codex.diff y test de igualdad. a8c53a7eb0dd1bdf51a3928c9bee82ec9a48216ba52177e828a4463187b4fd80  docs/encargos/RECIBOS/20261216_T49-INTEGRARE/codex.diff
- 0 en git apply --check --numstat docs/encargos/RECIBOS/20261216_T49-INTEGRARE/codex.diff y test de las dos filas exactas (+126 −20 y +445 −15).
- 0 en git apply docs/encargos/RECIBOS/20261216_T49-INTEGRARE/codex.diff una vez. D sin aplicar.
- 0 en python3 (ampliación de pruebas), node --check herramientas/lib/codex.test.mjs y git diff | wc -l. Primer rojo con E, 8 fallos de 9, solo pasa B/B.
- 1 · GIT_DIR=/nonexistent node --test --test-name-pattern="marcada — (modo|tipo|filtro|binario|eol)|limpio assume CRLF" herramientas/lib/codex.test.mjs (salidas/rojo-extra.txt)
- 1 · GIT_DIR=/nonexistent node --test --test-name-pattern="CRLF assume|primera entrega marcada" herramientas/lib/codex.test.mjs (salidas/rojo.txt). El eco con comillas anidadas interpretó la barra como tubería. Recuento de grep, ocho cierres y ocho salidas 0 frente a 1.
- 0 en python3 y node --check para casos extra. 2 en sh por comillas del registro, corregido al repetir la selección. En E pasan las dos conversiones legítimas, se publican indebidamente modo, tipo, filtro y binario.
- 0 · GIT_DIR=/nonexistent node --test --test-name-pattern="CRLF|primera entrega marcada|reintento literal" herramientas/lib/codex.test.mjs (salidas/verde1.txt)
- 0 en python3 (CLI y fallo inyectado en cat-file), node --check herramientas/codex.mjs, git diff | wc -l y grep del punto de inyección. Verde focal 18/18.
- 1 · GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs (salidas/herramientas.txt)
- 0 · node herramientas/saber.mjs lint (salidas/saber.txt)
- 1 · GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs (salidas/cli.txt)
- 0 en node herramientas/pesado.mjs estado y git diff --check preliminar. El primer intento pesado desde ctx_execute recibió EPERM al escribir en la cola compartida. Reintento por CLI con redirección y análisis por context-mode, sin mover la cola. Lint de saber correcto en 29 páginas, avisos de CLAUDE.md (40/40) y DECISIONES.md (30/30).
- 0 en python3 para actualizar la expectativa del alta tardía de hooks. La primera pasada CLI (152/153) detectó el formato antiguo de la captura. Se exige también el modo de un archivo regular del fixture.
- 0 · GIT_DIR=/nonexistent node --test --test-name-pattern="alta tardía" herramientas/lib/codex.test.mjs (salidas/tardia.txt)
- 1 · GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs (salidas/herramientas2.txt)
- 0 · GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs (salidas/cli-final.txt)
- 0 en las tandas de lectura y contraste con sed, rg, grep, head, tail, wc, ls, awk, date y python3 sobre CLI, pruebas, avisos, versiones, docs locales de Next, reglas de Stryker, cola, Postgres y resultados. Las búsquedas sin coincidencia se contrastaron con los archivos indicados. Python3 para el recibo y la simulación documental en memoria, sin aplicar D.
- 0 · git diff --check. 0 en git diff --stat, git diff --numstat, git diff | wc -l, git status --short y git diff --cached --quiet.
- 0 · pnpm verificar --sin-mutantes (salidas/producto.txt)
- 1 · GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs (salidas/herramientas-final.txt)
- 0 en python3 para actualizar y comprobar el recibo, grep y rg de métricas y fallo, git diff --check final, git diff --cached --quiet y comprobación del alcance con git diff --name-only y git diff.

Siguiente paso: coordinación debe repetir la suite en macOS con Seatbelt disponible, auditar F e incorporar D21 por separado.
