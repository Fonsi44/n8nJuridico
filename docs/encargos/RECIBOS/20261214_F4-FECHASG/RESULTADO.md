# F4-FECHASG · Fecha de vigencia por la construcción de la pregunta

## Skills usadas

- superpowers:test-driven-development para congelar los pares, comprobar el rojo antes de cada ampliación y repetir el recorrido.
- superpowers:verification-before-completion para contrastar la fuente final, los códigos de salida, la huella del índice y las omisiones.
- Revisé el alcance de las skills locales. El cierre de este worktree se limita a este recibo. Preparar e integrar el encargo corresponde a coordinación.

## Bloqueado

- La aceptación queda pendiente. El contraste de 512 conserva 40 omisiones y cero fechas erróneas. Los cinco patrones afectados se detallan abajo. Reintroducir una excepción por el sustantivo rompería la sustitución exigida por G.
- La prueba acumulada de v1.1 falla con los cuatro relojes. Se conservan las expectativas y se enumeran las discrepancias. La comprobación de producto termina con estas cuatro pruebas fallidas. El Stryker prescrito instrumenta 599 mutantes y se detiene durante su ejecución inicial de pruebas.
- El recuento separado de desarrollo y la repetición de las 738 líneas excluidas quedan reservados a coordinación. Elevo el riesgo de cobertura en TEMPORAL por las omisiones de la prueba heredada. Sin ese recuento no afirmo si se alcanza el 80 %.

## Cambiado

- `src/pipeline/plan.ts` reconoce el alcance del día o mes en la fuente, edición o consulta de estado y separa los años de contexto. El grupo preguntado no se coteja con listas de objetos o plazos.
- `tests/pipeline/plan.test.ts` añade pares de G, propiedades con fast-check, días, meses, rúbricas, hechos, límites y conflictos. Las 738 líneas de F siguen fuera de esta pieza.
- `tests/pipeline/run.test.ts` usa un conector controlado que distingue la disponibilidad de evidencia y comprueba la fecha efectiva, el texto del redactor y los cortes anteriores a la búsqueda.
- `tests/eval/bateria.test.ts` incorpora seis controles públicos y mantiene las aserciones acumuladas.
- `tmp_codex/RESULTADO.md` recoge decisiones, salidas resumidas, huellas y órdenes.

## Encontrado

### Decisión temporal y prueba de extremo a extremo

La reproducción histórica dio cuatro discrepancias de seis con su oráculo intacto. La matriz de G ya esperaba el día en #0140 al ejecutarla en rojo. F falló 54 de 108. El primer intento de Vitest encontró EPERM en el candado de pesado. Tras situarlo en tmp_codex, el rojo funcional dio 15 fallos de 340, entre ellos la pérdida de anclajes y el paso al conector en negativos. Se repitieron los ciclos de rojo y verde para las ampliaciones de producto. Tras el primer informe sobre la fuente final se añadieron pruebas de regresión contra mutantes supervivientes de límites, abreviaturas y rúbricas. No hubo cambios de producto después de esas pruebas.

Por la resolución de mesa de las 19:15, #0140 y preaviso conservan 2028-07-14. Se observa la huella del plan en ambos. Preaviso llega al redactor solo con la versión elegida. Zupimiento realiza una búsqueda, termina en sin_evidencia y omite lectura del bloque, verificación y redacción. #0139, las fechas de hechos y los conflictos ensayados se detienen antes del primer conector. #0141 conserva el día. Los equivalentes de #0089 se prueban separadamente para febrero de 2012 y el 2 de marzo de 2017, también con edición expresa. Un mes permite propuestas dentro de ese mes.

Las construcciones admitidas son acotadas. Se conserva la compatibilidad con referencias aisladas y remisiones abreviadas de T39. En las rúbricas del artículo sin edición expresa se conserva la distinción heredada entre un segundo hecho fechable y un trámite. Esta parte todavía depende del vocabulario de la rúbrica. La propiedad con fast-check sustituye el objeto preguntado, el nombre del plazo y la materia, con anclaje explícito en el caso de la rúbrica. No demuestra independencia para cualquier rúbrica sin anclaje.

### Contrastes finales

| Control | Aciertos | Fechas erróneas | Omisiones |
|---|---:|---:|---:|
| Matriz G | 108/108 | 0 | 0 |
| D independiente | 112/112 | 0 | 0 |
| Relevo D | 472/512 | 0 | 40 |
| Relevo E | 128/128 | 0 | 0 |

Relevo D esperaba 2024-06-30 y recibió fecha_por_precisar sin llamada al conector. Cada fila representa ocho combinaciones de «a» o «a fecha de», con o sin historial y dos relojes.

| Familia | Construcción antes de la fecha | Omisiones |
|---|---|---:|
| breve-requisitos | Para un ejercicio cerrado en 2013, ¿qué requisitos exige el artículo | 8 |
| breve-documentos | Para un ejercicio cerrado en 2013, ¿qué documentos exige el artículo | 8 |
| breve-tipos de permisos | Para un ejercicio cerrado en 2013, ¿qué tipos de permisos exige el artículo | 8 |
| texto-requisitos | ¿Qué requisitos determina el texto aprobado en 2013 | 8 |
| texto-documentos | ¿Qué documentos determina el texto aprobado en 2013 | 8 |

El mismo guion pide precisar cuando cambia solo el objeto por pagos, saldos, intereses o existencias. Elegí precisar para la familia entera en presente ambiguo sin un anclaje de vigencia. Con «establecía» o con una edición normativa inequívoca se conserva el corte. No modifiqué los guiones ni su oráculo.

### Discrepancias de la prueba heredada

Estas son las aserciones de Vitest que devolvieron null con los relojes de evaluación, real, 1991-04-25 y 2065-01-02. Proceden del registro de pruebas. No ejecuté fechas-anclaje-desarrollo.cjs ni ajusté el código a preguntas de desarrollo.

| Identificador | Día esperado |
|---|---|
| der-lau-competencia-2001 | 2001-02-01 |
| der-lau-competencia-2026 | 2026-10-02 |
| der-lau-procedimiento-2001 | 2004-01-19 |
| der-lau-procedimiento-2026 | 2026-10-02 |
| der-lau-retracto-2026 | 2026-10-02 |
| temp-lau-a38-octubre-ocho | 2026-10-08 |
| temp-lau-a38-octubre-uno | 2026-10-01 |
| temp-lgt-recargo-mensual | 2025-03-10 |
| temp-lgt-recargo-original | 2005-04-04 |
| temp-lsc-capital-euro | 2025-03-10 |
| temp-lsc-capital-formacion | 2017-01-18 |
| temp-lsc-formulacion-posterior | 2025-03-10 |
| temp-lsc-retribucion-posterior | 2025-03-10 |
| temp-rgpd-apercibimiento | 2022-10-11 |
| temp-rgpd-declaracion | 2024-06-03 |

### Comprobaciones de entrega

| Prueba | Resultado resumido |
|---|---|
| Tres ficheros sin .git | Tests  4 failed | 465 passed (469) |
| Los mismos tres, aislando los cuatro relojes de v1.1 | Tests  465 passed | 4 skipped (469) |
| pnpm verificar --sin-mutantes | Tests  4 failed | 2283 passed | 3 skipped (2290) |
| Cobertura auxiliar de producto aislando solo esos cuatro relojes | Tests  2283 passed | 7 skipped (2290), tres omisiones propias y cuatro filtradas, plan.ts al 100 % en sentencias, ramas, funciones y líneas |
| Duplicados | rc 0, dos coincidencias, 13 líneas sobre 11 352 |
| Tipos, ESLint y comprobaciones de espacios | rc 0 en la fuente final |
| Mutación prescrita | rc 1 en la prueba inicial heredada de v1.1, sin porcentaje |

El intento inicial de verificación encontró un exceso de complejidad que se corrigió. El primer filtro focal estaba sobreescapado y no aisló los cuatro relojes. Se repitió con el patrón corregido. Las ejecuciones completas conservan todos los controles.

### Mutación auxiliar del archivo completo

Los dos primeros ensayos auxiliares con --testFiles sobre estados intermedios dieron 45,91 % y 49,39 %. En el segundo, 200 mutantes estáticos sobrevivieron y ninguno murió. Al pasar --testFiles, la versión local del planificador usa un filtro global que activa mutantes en tiempo de ejecución. Para evaluar también las inicializaciones estáticas volví a ejecutar con los tests de plan y run seleccionados en la copia de trabajo de Stryker por --ignorePatterns. Esta selección auxiliar deja fuera la batería acumulada que impide arrancar el comando prescrito. El primer pase de este tipo sobre la fuente final dio 82,19 %. Reforcé los controles de límites, contexto y sustituciones.

El último pase auxiliar sobre la fuente final dio **89.27 %** con 452 pruebas de plan y run en el arranque (169 y 283). El JSON enumera 448 entradas en testFiles (169 y 279). Se consignan ambas cifras. Hay 599 mutantes en una sola instrumentación, de ellos 37 multilínea. El contenido de la fuente en el JSON coincide con el fichero entregado. Se mantuvo el umbral del 85 %. Este porcentaje solo acredita la ejecución focal y no sustituye al comando prescrito.

- Estados del informe — 104 CompileError, 441 Killed, 1 RuntimeError, 53 Survived.
- SHA-256 de las claves ordenadas por identificador, operador, ubicación y reemplazo — ad57fed590e8df37e619c40db54ec72ed9a964e878dc1f26da30441deb390dab.
- El RuntimeError corresponde al mutante 13, líneas 31 a 37, fuera de la ejecución de un test. No se cuenta como muerto.
- El resumen de cada tanda y las órdenes quedan en salidas. Se usó Postgres de Docker en 127.0.0.1:5433 mediante el envoltorio de producto, con base temporal propia. Sin servicios de pago ni API de Anthropic.

### Huellas SHA-256

```text
7ad91b5a58c5824cf94f299e683fef4800dbd521398923c521e7d7d50f9726f2  git diff --cached
48593f263db1527e1b089e9ac6ae81301ad0be3e361cadf59510da7de5712acc  /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/fechasf-independiente.md
c3355f2af1e4e4d710a78231f2d60ac15b82e307ef691d95aed96e1f37e58c8e  /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/respuestas/20261214-190230-F4-FECHASF.md
2a18ed5a7ebd2069654f87c8d1c3303c8ed2be00cd6677b6766bedb66763eafd  /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/respuestas/20261214-191554-F4-FECHASG.md
707d219160796e9487af4d9d9f84b7b81ab006d0b3cf77c03905b44e68309365  /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/fechasg-matriz.sh
afbff133cac2e26ff1c5ae4a627730808768b1b4130b5810a991a1908b2fcc11  /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/fechas-dos-preguntas-publicas.jsonl
c740de8e084f608294d21a669a973eb76224ae7b3a787cbbbb3b8799edfe8ab3  /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-d-independiente.sh
d07d48fb6e0ff165310bfc313c7ef6683523a2e58bb73ad2091d95f0d049eb56  /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-relevo-d.sh
7f4690f931506dd6109078b9ebb8d58967cad782cca9afd73162d21066642053  /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-relevo-e.sh
a40fb43854060ec7938ac65a4625ee3040f81b0442415bfb0dd5d04084159a01  src/pipeline/plan.ts
ab3a9b30e2997189d879a2618dc0dfc81ecaefda6dce365d9be7d2862296fbe5  tests/pipeline/plan.test.ts
0ebc04b6a490b6453b5e487c27a5a1b4f609f92bb2c18221c8c7e3bae24ef8f7  tests/pipeline/run.test.ts
ce81495500b50454b9be32a06d055da34461e19f180367238dee729f2f5a1186  tests/eval/bateria.test.ts
f894b65d4a72e18fffaa566e48fce155b91896fd0f741f5655f7f1927b68c532  reports/mutation/mutation.json
```

## Órdenes ejecutadas

Lecturas y preparación con context-mode, en tandas breves. No se midió la duración individual de la exploración ni de las ediciones.

- rc 0 para las lecturas con sed, head, grep, cat, rg y Python de AGENTS.md, docs/README.md, guía local de Next y Vitest, skills, resoluciones, pruebas, código, guiones y configuración. Las búsquedas sin coincidencia devolvieron 1. Se corrigió la ruta del informe de mutaciones a mutation.json después de una lectura fallida.
- rc 0 para la comprobación de entorno sin .env.local ni enlaces en raíz o web, git status --short, git diff --stat, git diff --cached, shasum -a 256, inspección de los informes y escrituras de este encargo. Una edición generó por error plan.test.ts.bak junto a la prueba. Se eliminó esa copia inmediatamente. La prueba conservada está en la ruta autorizada.
- rc 0 para pnpm exec stryker run --help. Solo se mutó src/pipeline/plan.ts. Sin división por líneas ni ajustes de umbral.
- rc 0 para las comprobaciones del índice. Se mantuvo la huella de partida. Sin cambios de rama, operaciones de integración ni commits.

Cada línea siguiente consigna etiqueta, rc, segundos de pared con espera incluida y orden. Se aplicó `timeout -k 8 280` a cada orden. Se exportaron TMPDIR=$PWD/tmp_codex, GITHUB_ACTIONS=false y N8N_LIVE=0. Tras el primer EPERM se usó N8N_PESADO_DIR=$TMPDIR/pesado. Los registros están en tmp_codex/salidas, con el nombre de la etiqueta y extensión .txt. En repeticiones de etiqueta se conserva la última salida. Las órdenes de producto utilizan la base temporal del envoltorio. La variable ignoradas de los ensayos auxiliares conserva las exclusiones de stryker.config.json y añade los ficheros tests/**/*.test.ts salvo tests/pipeline/plan.test.ts y tests/pipeline/run.test.ts. El valor expandido figura en salidas/ordenes.txt.

```text
historico rc=0 0s /bin/bash -c "sed -n '97,128p' /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/fechasf-independiente.md | /bin/bash"
matriz-roja rc=1 0s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/fechasg-matriz.sh
rojo rc=1 1s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
rojo2 rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
intento rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
matriz rc=0 0s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/fechasg-matriz.sh
d-independiente rc=0 0s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-d-independiente.sh
relevo-d rc=1 1s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-relevo-d.sh
relevo-e rc=0 0s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-relevo-e.sh
tipos rc=0 2s env GIT_DIR=/nonexistent pnpm typecheck
lint rc=0 2s env GIT_DIR=/nonexistent pnpm exec eslint src/pipeline/plan.ts tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
rojo3 rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
intento2 rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
verificar1 rc=1 5s env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
rojo4 rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
intento3 rc=1 1s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
verificar2 rc=1 13s env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
intento4 rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
verificar3 rc=1 12s env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
mutar rc=1 16s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
rojo5 rc=1 3s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
rojo6 rc=1 4s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
intento5 rc=1 4s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
lint2 rc=0 2s env GIT_DIR=/nonexistent pnpm exec eslint src/pipeline/plan.ts tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
mutar-aux rc=1 177s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts --testFiles tests/pipeline/plan.test.ts,tests/pipeline/run.test.ts
rojo7 rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
rojo8 rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
intento6 rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
lint3 rc=0 1s env GIT_DIR=/nonexistent pnpm exec eslint src/pipeline/plan.ts tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
matriz rc=0 1s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/fechasg-matriz.sh
d-independiente rc=0 0s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-d-independiente.sh
relevo-d rc=1 0s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-relevo-d.sh
relevo-e rc=0 0s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-relevo-e.sh
focal rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts -t '^(?!.*el filtro temporal de v1\.1)'
focal2 rc=0 106s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts -t '^(?!.*el filtro temporal)'
diff rc=0 3s git diff --check
staged rc=0 0s git diff --cached --check
rojo9 rc=1 1s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm exec vitest run tests/pipeline/plan.test.ts
intento7 rc=1 3s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm exec vitest run tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
intento8 rc=0 5s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm exec vitest run tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts -t '^(?!.*el filtro temporal)'
matriz rc=0 1s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/fechasg-matriz.sh
d-independiente rc=0 2s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-d-independiente.sh
relevo-d rc=1 3s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-relevo-d.sh
relevo-e rc=0 1s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-relevo-e.sh
mutar-aux2 rc=1 257s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts --testFiles tests/pipeline/plan.test.ts,tests/pipeline/run.test.ts --coverageAnalysis all
final rc=1 12s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
verificar-final rc=1 7s env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
mutar-final rc=1 17s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
diff-final rc=0 0s git diff --check
staged-final rc=0 0s git diff --cached --check
cierre rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
matriz-cierre rc=0 0s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/fechasg-matriz.sh
d-independiente-cierre rc=0 1s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-d-independiente.sh
relevo-d-cierre rc=1 0s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-relevo-d.sh
relevo-e-cierre rc=0 0s /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/contraste-relevo-e.sh
verificar-cierre rc=1 12s env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
mutar-cierre rc=1 19s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
diff-cierre rc=0 0s git diff --check
staged-cierre rc=0 0s git diff --cached --check
verde rc=0 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts -t '^(?!.*el filtro temporal)'
duplicados rc=0 2s env GIT_DIR=/nonexistent pnpm duplicados
limites rc=0 1s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm exec vitest run tests/pipeline/plan.test.ts
mutar-aux3 rc=1 205s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts --ignorePatterns "$ignoradas"
limites2 rc=0 0s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm exec vitest run tests/pipeline/plan.test.ts
entrega rc=1 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
verde-entrega rc=0 2s env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts -t '^(?!.*el filtro temporal)'
verificar-entrega rc=1 13s env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
mutar-entrega rc=1 19s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
diff-entrega rc=0 0s git diff --check
staged-entrega rc=0 0s git diff --cached --check
mutar-focal rc=0 183s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts --ignorePatterns "$ignoradas"
cobertura-aux rc=0 10s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test:cobertura -t '^(?!.*el filtro temporal)'
gitfinal rc=0 0s git diff --check
indicefinal rc=0 0s git diff --cached --check
```

Siguiente paso: coordinación debe resolver las cinco familias incompatibles de Relevo D y el contrato heredado de v1.1, ejecutar el agregado reservado y repetir la verificación con las 738 líneas de F.
