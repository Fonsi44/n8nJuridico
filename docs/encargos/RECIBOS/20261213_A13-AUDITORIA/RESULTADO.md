# A13-AUDITORIA · Dictamen independiente D33

**Sin P1. Puede avanzar la marca hasta `06e05be574502d38141baaf0affd07f5331d7246` según D33.** Hay 6 P2 y 9 P3 para registrar con dueño y volver a verificar. El riesgo inmediato está en los encargos que la cola ya ofrece con requisitos incompletos. No moví la marca ni registré incidencias.

Revisé los **30 pendientes de 57 commits** de `4affe9ed631e77739588acd9310df55175494340..06e05be574502d38141baaf0affd07f5331d7246`. La selección de D33 coincide en identidad, orden y rutas mixtas. El HEAD local `4421916e85763e24707c28bb7883a1a72d347082` añade únicamente ENCARGO e INICIO de A13. Comprobé la igualdad del resto antes de usar los archivos locales. Las referencias de línea corresponden al extremo fijado, salvo indicación expresa.

## Skills usadas

- `superpowers:using-superpowers` para delimitar el trabajo. Las guías del repositorio reservan al coordinador la preparación, integración y cierre de la tanda.
- `superpowers:requesting-code-review` para delimitar base, punta y contratos. Dos revisores independientes contrastaron I0/D0 y los encargos de índice y embeddings. Volví a cotejar las pruebas de sus observaciones.
- `superpowers:verification-before-completion` para repetir pruebas con y sin Git, validar las cifras y comprobar el árbol. La excepción a TDD está en la comprobación previa del encargo.

## Bloqueado

- Ningún bloqueo para el dictamen local. El alcance permite fixtures y lectura. Quedan sin repetición la carga de chat, las ejecuciones en Postgres, macOS/Llavero, navegador, CI, OSV, Vitest y Stryker. No hay `node_modules` local. No instalé dependencias, usé bases, ejecuté `pnpm verificar`, hice solicitudes externas ni leí secretos. Las cifras de esas ejecuciones se atribuyen a los recibos o al mensaje que las declara.
- I0 y D0 se verificaron por coherencia de las citas, conclusiones y dependencias locales. Quedan pendientes el cotejo externo de las fuentes, la vigencia normativa, las condiciones de cada proveedor y las autorizaciones. No se envió la consulta de LexNET.

## Cambiado

- `tmp_codex/RESULTADO.md` — este dictamen, la matriz de commits, las órdenes y la reproducción.
- `tmp_codex/salidas/mostrar.sh`, `historia.mjs`, `pruebas.mjs`, `excepcion.mjs`, `cotejo.sh` y `repetir.sh` — auxiliares locales de lectura y fixtures sin red.
- `tmp_codex/salidas/*.txt` — inventario, un diff por SHA, extractos y salidas de las comprobaciones. No hay cambios en archivos versionados.

## Encontrado

### Cómo leer las pruebas

Desde la raíz, `s=tmp_codex/salidas`. **C n** equivale a `sh "$s/cotejo.sh" n` con el número indicado. **P** equivale a `node "$s/pruebas.mjs" > "$s/pruebas-normal.txt"` y la línea indicada. Todas estas órdenes dieron **rc 0**. El anexo conserva los fixtures y selectores para que la verificación no dependa de que sobreviva el worktree.

Rutas abreviadas para las referencias de línea:

- J = `herramientas/tarjetas.json`. R = `docs/encargos/RECIBOS/20261213_` seguido de la tarjeta y el archivo.
- M = `docs/superpowers/plans/2026-12-12-motor-expedientes.md`. D = `docs/superpowers/plans/2026-12-13-despacho.md`. L = `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md`.
- D0 = `docs/empresa/fuentes/2026-12-13-verificacion-d0.md`. I0 = `docs/empresa/fuentes/2026-12-13-verificacion-i0.md`. E = `docs/empresa/plan-de-empresa.md`.

Los escenarios de cola marcan en memoria solo los prerrequisitos transitivos de cada destino, conservan lo ya hecho, ejecutan `validarTarjetas` y preguntan a `siguientes`. «Ofrecida» acredita selección. No acredita ejecución, autorización ni apertura real. El coordinador es el dueño propuesto de las correcciones de contrato, tabla y documentación. Para el test de A13-10 corresponde al autor del cambio mixto.

### P2

**A13-01 · La tarjeta de invitaciones indica el extremo equivocado para recoger el código.** `6e29c79a`, L:55–57 y J:59,131,142. C 1 muestra que el plan atribuye el código a `/api/cuenta/invitaciones`. R P1-CUENTA-VERIFICACION/ENCARGO.md:30–35 y `web/recorridos/asignaciones.spec.ts:6–11` lo obtienen de `message` en `PATCH /api/despacho`. El POST de canje recibe el código y responde «Se ha incorporado al despacho.» (`web/app/api/cuenta/invitaciones/route.ts:13–18`). Si se sigue el plan, el titular pierde el único valor que debe entregar. P:2,4 ofrece ensayo y apertura con `P1-INVITACION-UI` pendiente. Corregir el productor y el consumidor, probar el recorrido visual y ligar la tarjeta al ensayo del equipo. No reabro por ello los fallos de identidad #0017 y #0018.

**A13-02 · El cierre de D0 habilita trabajo que aún necesita verificaciones.** `8b4bc690`, J:20–23,65,94 y D:33–43. C 2 devuelve «hecha» para conflictos, firma e inhábiles. D0:50–51 declara sin verificar el formato de los boletines locales. D0:194,198–199 deja pendientes el Código Deontológico, la conservación y la base jurídica. P:1 ya ofrece `D2-CALCULO` y `D3-CLIENTES`. El EGAE y los calendarios generales sí están documentados. D0:226,232 dice «No abrir D0-FIRMA» salvo demanda de un piloto y desconoce API, precio y contrato. Separar el trabajo completado de los requisitos pendientes antes de consumirlos. Mantener la firma con prestador como condicional, sin obligar a contratarlo.

**A13-03 · Faltan entradas para calcular plazos administrativos.** `8b4bc690`, D0:33,57–60. C 3 reproduce «en que residiese el interesado […] o a la inversa» y una lista de entradas limitada a «municipio y CCAA de la sede». Con sede hábil y dos interesados en municipios distintos, uno con festivo local y otro sin él, las entradas propuestas son idénticas y el resultado exigido por la propia cita difiere. Incorporar la residencia y ambos calendarios para LPAC o abstenerse si faltan. Es un defecto de especificación. No se ha observado un vencimiento erróneo de producto.

**A13-04 · La síntesis I0 amplía las conclusiones de su fuente.** `b2fd8cf7`, `docs/conocimiento/paginas/integraciones-proveedores.md:12–15,27`. C 4 devuelve «Sin gmail.readonly no hay CASA», todos los ámbitos de Meet como sensibles y «atestación opcional». I0:32,65–67,89,175–177 clasifica `meetings.space.settings` como no sensible, advierte de CASA con otros ámbitos restringidos según el tratamiento por servidores y califica la exención de Word de inferencia que se debe confirmar. El diseño acotado a `drive.file` es coherente. Aplicar la frase general a grabaciones o al envío a Partner Center puede omitir revisión, plazos y coste.

**A13-05 · La cola permite verificar el origen definitivo antes de decidir dominio y privacidad.** `06e05be5`, J:36,92,134 y L:29–31,108–110. C 5 recoge en I0:90–91 «no se puede pedir antes (I1-ENTRADA)» y en E:622 «tras marca, dominio, privacidad y revisiones». P:5 devuelve `I1-ENTRADA ofrecida, errores 0` con `P0-DECISIONES`, `P4-LEGAL` y `P5-DESPLIEGUE` pendientes. El arreglo de A12 sí exige I0 y ensayo. Faltan los requisitos del origen definitivo o una tarjeta previa que acredite esos entregables. La autorización del propietario sigue siendo independiente.

**A13-06 · La migración de llamadores se ofrece antes de disponer del envío real.** `81243970`, `10496298` y `e85906fa`, J:53,84 y M:62–64,70–71. C 6 muestra que ambas tarjetas dependen solo de G-SALIDA. R G-SALIDA/ENCARGO.md:21–22 limita esa pieza a un puerto con doble. P:1 y `node herramientas/tarjetas.mjs siguientes` devuelven simultáneamente `G-SALIDA-RED` y `G-SALIDA-MIGRAR`. La segunda exige vaciar la lista, incluidos embeddings, antes de tener garantizado el transporte que aporta B. La tanda solo agrupa. Exigir RED para cerrar MIGRAR o separar explícitamente la adaptación previa del cambio efectivo. Se prueba el orden permitido, sin afirmar que se haya roto el envío.

### P3

**A13-07 · Verifactu mezcla evidencia y puntos sin confirmar.** `8b4bc690` y `06e05be5`, D0:145,157,160–161 y `docs/conocimiento/paginas/despacho-normas.md:17–19`. C 7 enumera como requisitos las letras f–l del art. 15.1 y luego dice «Letras f en adelante» bajo «Sin confirmar». La síntesis da por resuelto el alcance del aplazamiento que el informe deja abierto. Marcar los extremos provisionales antes de reutilizarlos. D:73–78 y P:2 sí preservan D0-VERIFACTU-ESPEC antes de la implementación. No se concluye que las letras sean jurídicamente falsas.

**A13-08 · El 85 % documentado tiene un alcance menor del que anuncia el plan.** `10496298`, `18bb0138` y `6e29c79a`, L:48–51, R D1-ASUNTOS/ENCARGO.md:23–24 y REVISION.md:8–9,14–15. C 8 y P:10–11 dan `D1 6 5 sin puntuar [ 'web/app/expedientes/[id]/page.tsx' ]`. `web/stryker.config.json:14–19` incluye app/**/*.ts y excluye de hecho las páginas TSX. Es una exclusión deliberada del encargo. Los cinco archivos puntuados sí superan el corte. No hay evidencia de una puntuación inferior al 85 % en la página. Precisar «por archivo puntuable» en la promesa o ampliar la cobertura si la regla debe incluir páginas.

**A13-09 · La página rectora del redactor está truncada.** `06e05be5`, `docs/conocimiento/paginas/mesa-redactor.md:27–28,52–57`. C 9 termina el paso 2 en «y valores exactos),» seguido de una comilla invertida suelta. P:9, al usar solo los epígrafes allí enumerados, devuelve ausencias de Comprobación previa, Archivos que puedes tocar, Tests, Aceptación y «No pares a preguntar» (`herramientas/lib/codex.mjs:8–15,185`). El validador protege el lanzamiento. Completar la sección o remitir directamente a la plantilla íntegra.

**A13-10 · El test acredita presencia de texto como necesidad de una excepción.** `00e2aa35`, `tests/salida/arquitectura.test.ts:37,45–47,64–65`. C 10 y `node "$s/excepcion.mjs"` (rc 0) dan para un archivo cuyo único contenido es un comentario de dominio `fallos con excepción [] al quitarla [ 'src/indice/embeber.ts' ]`. Sin dominio el resultado se invierte. El cambio amplía el conjunto de excepciones necesarias de importación a coincidencia textual. El nombre del test y R T57B/REVISION.md:13–16 prometen importación o llamada. Diferenciar el veto textual de la prueba de uso real. Fixture aislado del predicado y de `revisar`, sin importaciones ni constructor. No demuestra una excepción obsoleta en producción.

**A13-11 · Ejemplo de aceptación anterior al cambio de contrato.** `27a22112`, R F1-PROVEEDOR/ENCARGO.md:24–25,49,53. C 11 exige `copiaDerogada`, rechaza campos de más y pide `derogada: true` en la respuesta. RESULTADO.md:22 distingue el campo público del almacenado. Ajustar el ejemplo para evitar un falso rechazo al repetir la prueba.

**A13-12 · T57B atribuye a D3 una regla de OpenAI.** `50cf9908`, R T57B/ENCARGO.md:9,18. C 12 devuelve «D3: el tope nunca se rebaja ni se ignora». `docs/DECISIONES.md:10,17` trata en D3 el gasto en Claude y la autorización para subirlo, y en D12 distingue los topes. `docs/encargos/RECIBOS/20261212_T57-EMBEDDINGS/REVISION.md:17` documenta 22 USD históricos. Separar la decisión específica de T57B de la regla del propietario. No se infiere sobrecoste.

**A13-13 · Presupuesto y próximos pasos desactualizados.** `b2fd8cf7`, `92a44219` y `06e05be5`, E:603–604,724. C 13 conserva «Precio oficial por verificar», «si procede, adaptación» y «cerrar T57B». I0:245 recoge 99 USD anuales y 25 USD una vez, D34 exige cumplir como productor y J:62,95 da T57B hecha y exige D3-VERIFACTU. Sincronizar la tabla de costes y el pendiente. La contratación sigue condicionada.

**A13-14 · #0029 se acotó, pero la justificación sigue siendo falsa.** `06e05be5`, `.gitleaks.toml:5–8` y `docs/README.md:69`. C 14 confirma `targetRules = ["generic-api-key"]` y mantiene «solo ids». P:8 devuelve `texto libre []` al añadir una tanda ordinaria sin uso. `herramientas/lib/tarjetas.mjs:22–24` solo exige nombres únicos no vacíos. Corregir la descripción para no atribuir al validador una garantía inexistente. No usé secretos ni comprobé detecciones.

**A13-15 · #0032 conserva la afirmación que corrige al final.** `06e05be5`, `docs/empresa/fuentes/2026-12-13-tanda1-fuentes.md:17,77,87–90`. C 15 devuelve «Texto completo pide sesión» en la tabla y «no pide sesión» en la nota final. La decisión actual se entiende leyendo el final. Un lector de la fila aislada aún recibe la indicación contraria. Marcarla allí mismo como histórica y remitir a la nota desde el punto 7. Sin consulta a Petete.

### Contraste por commit pendiente

Cada fila corresponde al `git show` completo del SHA indicado o a las rutas expresamente delimitadas. En los encargos iniciales distingo el problema de partida de la decisión que terminó vigente. Las 30 versiones de la tabla pasaron el cotejo con los planes usando la función de la punta. Los 16 ENCARGO coinciden con el final del PROMPT respectivo, con 15 revisiones SÍ y H18 NO.

| SHA | Motivo y contraste |
|---|---|
| 822e5a31 | Preparar H05. Tres paquetes 10.1.1 en manifiesto y lock, Vitest 5.1.2 y overrides de minimatch 11.0.12 y qs 6.16.3 en workspace y lock. #0025 explica la revisión de H16. Sin repetir instalación ni OSV. |
| 8c9e8eca | El script web resuelve a `stryker run`. El script solo no aplica el corte individual. |
| 86a775d9 | H05 prepara la medición focal. Su recibo registra 131 mutantes en 152 s y 48/69 puntuables detectados, 69,57 %. Escrito.ts no adquirió un 85 % por ese ensayo. |
| b8450f58 | Separa medición y puerta H13. Configuración de limpieza permanente y recibo de esquemas 0 antes y después. Los patrones se repetían entre raíz y web. |
| 8ac6e83f | Quitar la redundancia mantiene ambas exclusiones. La salida atribuida a web/.gitignore:15 corresponde al padre. Tras el cambio mandan .gitignore:20–21. |
| 81243970 | Exportador separado de carga y dominio de salida separado de los consumidores. El reparto de carriles es compatible. Véase A13-06. |
| 10496298 | Identidad por fecha y huella, revalidación al enviar y persistencia separada. E4 exige MIGRAR y E1 exige RED. Quedan A13-06 y 08. |
| e5e4e994 | H15 recupera lecciones por ruta. La suite focal prueba sesiones con eventos ficticios. El paso a hecha de H05 sigue a 63749b0. |
| 2e326a8f | Trata versiones idénticas y derogación sin fecha. Difiere la excepción de embeddings a su integración. H15 distingue issue y fix. |
| 5c8bb69a | Separa tabla de versiones y claves. El primer diseño juntaba el almacén y el registro de borrado y pedía Llavero en el mismo encargo. Se rectifica a continuación. |
| e85906fa | AAD por objeto, registro independiente y prueba de restauración en el contrato revisado. Separa Llavero y persistencia antes de E1. P:13 confirma el nombre del índice añadido. |
| 96fcd0ac | Solo `tests/indice/cargar.db.test.ts`. P:13 coteja exactamente los tres nombres GIN ordenados con el DDL. El recibo previo recoge 1061/1062. No repetí el test de base. |
| 138b71d6 | H16 relaciona #0025, #0026 y #0034, acota el cierre por tanda y recupera lecciones tras compactar. P:12 y los tests de avisos sostienen la decisión. |
| 50cf9908 | T57B distingue estimación y liquidación. Comprobar al cierre detecta exceso ya facturado. El recibo del Llavero atribuye 11/11 a macOS fuera del sandbox. Véase A13-12. |
| 3daf2b09 | Cierra la carga. El mensaje declara 207 s y 673.221 filas. R F1-PROVEEDOR/REVISION.md:8 reproduce el recuento declarado. No hay aquí recálculo de intervalos ni de la huella de chat. |
| 00e2aa35 | Solo `package.json`, `src/salida/excepciones-transitorias.ts` y `tests/salida/arquitectura.test.ts`. Script, cuarta ruta y caso nuevo concuerdan con la decisión de T57B. Véase A13-10. No audité la liquidación implementada. |
| 92a44219 | H16 documenta autorización y distingue sus 267 pruebas y dos archivos sin fast-check del pase completo de otro entorno. Los commits de T57B y Llavero preceden a la marca hecha. |
| 06a40441 | H13, proveedor y registros tienen listas separadas. El proveedor exige la carga. La regla de registros elimina texto libre de error del contrato. |
| 27a22112 | Reserva ambas configuraciones en carriles.json:44 y decide por informe y huella. Añade test sin consola y agrupa por artículo. Véase A13-11. |
| 577e7852 | Introduce base propia del motor y pruebas de separación. La definición de roles queda concretada por la revisión siguiente. |
| 8540b686 | Dos conexiones de aplicación diferenciadas y limpieza de huérfanos en el encargo. R G-AISLAMIENTO/REVISION.md:8–17 declara 22/22 y mantiene pendiente la revisión independiente de fase G. |
| fcb0d737 | Los tres cambios 73c301a, 815d8a1 y 6b635c2 anteceden al cierre. El rechazo histórico de escrito.ts al 69,57 % concuerda con la puerta focal. |
| 18bb0138 | Abre trabajo web tras H13, separa cuenta y asunto y prevé renumerar la 022. El alcance TSX se matiza en A13-08. |
| 85b3aa5b | El contrato definitivo separa cuenta nueva e invitación consentida. Preserva PATCH para emitir y POST para canjear. Es la referencia de A13-01. |
| b2fd8cf7 | I0 documenta límites de proveedores y distingue OneDrive de trabajo. A13-04, 05 y 13 precisan las conclusiones y sus consumidores. |
| 8b4bc690 | La recepción inicial de LexNET y el borrador reservado al propietario son coherentes. La homologación del SaaS sigue abierta en D0:117–119. Véanse A13-02, 03 y 07. |
| 4f8c7470 | El síntoma «sin informe» no probaba un fallo del escape. La hipótesis se descartó en H18. |
| 6e29c79a | Sostengo el NO de H18. Su recibo distingue un archivo seleccionado de cero tests relacionados. D1 sí acredita aritméticamente 211/228 puntuables, 92,54 % con 352 mutantes totales. No suma cobertura visual. Véanse A13-01 y 08. |
| c7374f95 | Solo `web/migraciones/023_c_ficha_asunto.sql`. P:14 confirma 022 de cuentas y 023 de ficha. PK/FK uuid, borrado en cascada, versión y bytea obligatorios. El DDL no prueba por sí solo el cifrado ni el control de acceso de la aplicación. |
| 06e05be5 | Compruebo abajo los arreglos A12. El grafo exige especificación y cumplimiento antes de facturar y medición antes de la deuda web. Persisten A13-05, 07, 09 y 13–15. |

### Seguimiento A12 y límites

| Incidencia | Dictamen con evidencia |
|---|---|
| #0026 | Corregido en los dos casos de D32. El test filtrado comprueba resultado directo y aviso con dos nombres de herramienta. Es una simulación local. |
| #0027 | Corregido. P:3–4 exige P3-MEDICION, F6-V12 y F6-PUBLICAR tanto para E5-BETA como para P6-APERTURA. |
| #0028 | Corregidos ensayo e I0 en P:5–6. El requisito adicional de dominio y privacidad figura en A13-05. |
| #0029 | Corregida la extensión a todas las reglas en la configuración. Resto documental en A13-14. |
| #0030 y #0031 | Corregidos en `docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md:108–113`. Se autoriza la preparación de H05 desde E y el inicio de la verificación documental con el informe en curso. |
| #0032 | Parcial. La nota rectifica el criterio y queda A13-15 en la tabla. |
| #0033 | Corregido. C 15, R H11-GANCHO-ADVISOR/REVISION.md:28, dice «sospecha, no causa probada». |

**Observaciones sin nuevo hallazgo.** P:2,4 dejan D2-LEXNET-RECEPCION e I1-ENTRADA fuera del cierre mínimo. La homologación externa y la apertura limitada a funciones que cumplen su condición impiden deducir de ello una apertura indebida. R F1-INDICE/ENCARGO.md:72 simplifica las rutas de embeddings, que también incluyen pruebas y manifiesto según el recibo de T57, pero la separación de esos encargos se conserva. El mensaje poco informativo de H18 ya consta en su REVISION:14–16. No hay evidencia de que se acepte un archivo puntuable sin informe.

## Órdenes ejecutadas

Se agrupan las lecturas repetidas. Los 30 SHA completos y el rc individual de cada `git show` están en `salidas/registro.txt`. Los auxiliares y sus argumentos se reproducen debajo. Las órdenes de Git que requieren historial se ejecutaron con el repositorio real. Las comprobaciones de datos y tests se repitieron con `GIT_DIR=/nonexistent`.

| Orden o grupo homogéneo | rc y resultado |
|---|---|
| `export TMPDIR="$PWD/tmp_codex" GIT_OPTIONAL_LOCKS=0 PYTHONDONTWRITEBYTECODE=1`, `s="$TMPDIR/salidas"`, `mkdir -p "$s"`, `pwd`, `ls -la tmp_codex`, `git rev-parse HEAD`, `git status --porcelain` | 0 cada una. Árbol versionado limpio. |
| `cat AGENTS.md docs/README.md docs/conocimiento/paginas/encargos-codex.md`, `rg -n D33 docs/DECISIONES.md`, lectura de auditoria-cruzada y skills con `cat`, `head`, `tail`, `rg` | 0. D33 en línea 35. Registro de memoria consultado solo para el método. |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm brief` y allí `pjm search "A13"` | 0 y 0. Los eventos dicen fix para #0027–0033. Cotejados por separado. |
| `which pjm`, `which node pnpm gitleaks`, `which python3`, `node -v`, `node -p "process.getBuiltinModule('module').globalPaths"` | 0. Node v24.22.2. `ls -d node_modules web/node_modules` 1 y `which tsc` 1, ausentes en el worktree o PATH. Consulta de existencia de paquetes del principal con `ls` 0, sin ejecutarlos. |
| `git log --reverse --format='%H %s' "$a..$b"`, `sh "$s/mostrar.sh"`, `node "$s/historia.mjs" "$a" "$b"` | 0 cada una. 57 totales, 30 pendientes, 27 excluidos. 30 de 30 tablas sin errores. |
| `git diff --stat "$b" HEAD`, `git diff --name-only "$b" HEAD`, `git diff --exit-code "$b" -- . ':!docs/encargos/RECIBOS/*_A13-AUDITORIA/*'` | 0 cada una. Solo dos archivos de preparación. |
| `git show <sha>:<ruta>`, `git ls-files`, `git check-ignore -v web/.stryker-tmp/x web/reports/x` | 0. Rutas ignoradas desde la raíz. `git diff --stat "$a" "$b" -- web/.gitignore` 0, sin cambio neto. |
| Lectura dirigida de motivos, diffs, contratos, planes y recibos mediante `rg`, `grep`, `sed`, `awk`, `nl`, `cut`, `wc`, `head`, `tail` y `diff -q` | 0 con coincidencias o igualdad. Búsquedas exploratorias sin coincidencia 1. Los selectores decisivos aparecen en C 1–15. |
| `node herramientas/tarjetas.mjs comprobar`, `node herramientas/tarjetas.mjs siguientes`, `node herramientas/saber.mjs lint` | 0 cada una. Lint 22 páginas, avisos 40/40 en CLAUDE y 30/30 en DECISIONES. |
| `sh "$s/cotejo.sh" n` para cada n de 1 a 15 | Primer intento rc 2 en los 15 por comilla sin cerrar del auxiliar. Tras corregirla, `sh -n "$s/cotejo.sh"` 0 y los 15 rc 0. |
| `node "$s/pruebas.mjs"`, `node "$s/excepcion.mjs"`, `sh "$s/repetir.sh"` | 0. Resultados idénticos con y sin Git, ambos `cmp` 0. Node avisa de que stripTypeScriptTypes es experimental. |
| `node --test herramientas/lib/mutacion-web.test.mjs herramientas/lib/lecciones.test.mjs herramientas/lib/normas.test.mjs` | 0 normal y 0 sin Git. 45/45 por ejecución. |
| `node --test --test-name-pattern='D32 caduca al recibir resultados de' herramientas/lib/advisor.test.mjs` | 0 normal y 0 sin Git. 2/2 por ejecución. Total focal 47 pruebas distintas por modo. |
| `cat` con redirección y `python3 -` para crear y ajustar los auxiliares, elaborar y comprobar el recibo, `git diff --check`, `git status --short` | 0. Sin cambios versionados. |

### Anexo reproducible

Los auxiliares se guardan bajo `tmp_codex/salidas/`. Para repetir en el árbol del extremo, exportar TMPDIR como arriba y definir `a=4affe9ed631e77739588acd9310df55175494340`, `b=06e05be574502d38141baaf0affd07f5331d7246`. Regenerar `git log --reverse --format='%H %s' "$a..$b" > "$s/rango.txt"`, `sh "$s/mostrar.sh" > "$s/registro.txt"` y `node "$s/historia.mjs" "$a" "$b" > "$s/historia.txt"`. Ejecutar `sh "$s/repetir.sh"` y los selectores C necesarios. Los scripts de pruebas no escriben datos del producto.

#### mostrar.sh

```
set -eu
s=tmp_codex/salidas
for h in 822e5a31 8c9e8eca 86a775d9 b8450f58 8ac6e83f 81243970 10496298 e5e4e994 2e326a8f 5c8bb69a e85906fa 96fcd0ac 138b71d6 50cf9908 3daf2b09 00e2aa35 92a44219 06a40441 27a22112 577e7852 8540b686 fcb0d737 18bb0138 85b3aa5b b2fd8cf7 8b4bc690 4f8c7470 6e29c79a c7374f95 06e05be5; do
set --
case $h in
96fcd0ac) set -- tests/indice/cargar.db.test.ts;;
00e2aa35) set -- package.json src/salida/excepciones-transitorias.ts tests/salida/arquitectura.test.ts;;
c7374f95) set -- web/migraciones/023_c_ficha_asunto.sql;;
esac
full=$(grep "^$h" "$s/rango.txt" | cut -d' ' -f1)
git show "$full" -- "$@" > "$s/$h.txt"
echo "$full rc=0 $*"
done
```

#### historia.mjs

```
import {commitsDelRango,pendientesDeAuditar} from '../../herramientas/lib/auditoria.mjs'
import {comprobarTarjetas} from '../../herramientas/lib/tarjetas.mjs'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [a,b]=process.argv.slice(2)
const todos=commitsDelRango('.',a,b), {pendientes,excluidos}=pendientesDeAuditar(todos)
const salida=readFileSync('tmp_codex/salidas/registro.txt','utf8').trim().split('\n')
assert.deepEqual(pendientes.map(c=>c.hash),salida.map(x=>x.split(' ')[0]))
console.log(todos.length, pendientes.length, excluidos.length)
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trimEnd()
for(const [i,c] of pendientes.entries()){
 const h=c.hash.slice(0,8), leer=r=>git('show',h+':'+r)+'\n'
 if(c.autorMixto)assert.deepEqual(c.archivos,salida[i].split(' ').slice(2))
 const e=comprobarTarjetas(leer)
 const cambios=c.archivos.filter(r=>r.endsWith('/ENCARGO.md'))
 console.log(h,'tabla',JSON.stringify(e),c.autorMixto?c.archivos.join(' '):'',...cambios.map(r=>r.split('/')[3]))
}
for (const h of ['b8450f58','8ac6e83f'])for(const ruta of ['.gitignore','web/.gitignore'])console.log(h,ruta,git('show',h+':'+ruta).split('\n').flatMap((x,i)=>/^(reports|\.stryker-tmp)\/$/.test(x)?[i+1+' '+x]:[]))
```

#### pruebas.mjs

```
import {readFileSync as read, readdirSync as ls} from 'node:fs'
import {validarTarjetas,siguientes,comprobarTarjetas} from '../../herramientas/lib/tarjetas.mjs'
import {SECCIONES_OBLIGATORIAS,comprobarEncargo} from '../../herramientas/lib/codex.mjs'
import {motivoCierre} from '../../herramientas/lib/ganchos.mjs'
import {rutasPuntuables} from '../../herramientas/lib/mutacion-web.mjs'
import assert from 'node:assert/strict'
const txt=p=>read(p,'utf8'), json=p=>JSON.parse(txt(p))
const d=json('herramientas/tarjetas.json'), mapa=json('herramientas/carriles.json')
const indice=new Map(d.tarjetas.map(t=>[t.id,t]))
const ids=['D2-CALCULO','D3-CLIENTES','G-SALIDA-MIGRAR','G-SALIDA-RED']
console.log('hoy',siguientes(d).map(t=>t.id).filter(i=>ids.includes(i)))
for (const id of ['P6-ENSAYO','E5-BETA','P6-APERTURA','I1-ENTRADA','P5-DESPLIEGUE','P3-DEUDA-WEB']){
 const x=structuredClone(d), hechas=new Set()
 function marcar(i){if(!hechas.has(i)){hechas.add(i);indice.get(i).depende.forEach(marcar)}}
 indice.get(id).depende.forEach(marcar)
 for (const t of x.tarjetas)if(hechas.has(t.id))t.estado='hecha'
 const falta=lista=>lista.split(' ').filter(k=>!hechas.has(k))
 assert.deepEqual(validarTarjetas(x,mapa),[])
 assert(siguientes(x).some(t=>t.id===id))
 let control=id==='P6-ENSAYO'?'D3-VERIFACTU D0-VERIFACTU-ESPEC':id==='P3-DEUDA-WEB'?'P3-MEDIR-WEB':id==='I1-ENTRADA'?'P6-ENSAYO I0-GOOGLE I0-ENTRA':id==='P5-DESPLIEGUE'?'P6-ENSAYO':'P3-MEDICION F6-V12 F6-PUBLICAR P6-ENSAYO D3-VERIFACTU'
 console.log(id,'ofrecida, errores 0, faltan controles',falta(control),'otros pendientes',x.tarjetas.filter(t=>t.estado!=='hecha' && (id==='I1-ENTRADA'?['P0-DECISIONES','P4-LEGAL','P5-DESPLIEGUE']:id.startsWith('P6')?['P1-INVITACION-UI','D2-LEXNET-RECEPCION','I1-ENTRADA']:[]).includes(t.id)).map(t=>t.id))
}
const x=structuredClone(d); x.tandas.push('Texto ordinario de prueba sin formato de identificador')
console.log('texto libre',comprobarTarjetas(p=>p==='herramientas/tarjetas.json'?JSON.stringify(x):txt(p)))
const mesa=txt('docs/conocimiento/paginas/mesa-redactor.md').split('## Cómo se redacta un encargo')[1]
const modelo=['# XX01 · Ejemplo','Complejidad: alta','Carril: A','Skills: ejemplo',...SECCIONES_OBLIGATORIAS.filter(k=>mesa.includes(k))].join('\n')
console.log('mesa',JSON.stringify(comprobarEncargo(modelo)))
const f='docs/encargos/RECIBOS/20261213_D1-ASUNTOS/RESULTADO.md'
const rutas=Array.from(txt(f).matchAll(/^- `(web\/(?:lib|app|componentes)\/[^\x60]+\.tsx?)`/gm),m=>m[1])
const punt=rutasPuntuables([{tarjeta:'D1-ASUNTOS',rutas}],new Set(rutas),json('web/stryker.config.json').mutate,'web/')
console.log('D1',rutas.length,punt.length,'sin puntuar',rutas.filter(r=>!punt.some(p=>p.ruta===r)))
let total=0,k=0,v=0
for(const m of txt(f).matchAll(/^\| (\w+\.tsx?) \| [\d,]+ % \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \|/gm)){
 const [a,b,c,e,g]=m.slice(2).map(Number);total+=a+b+c+e+g;k+=a+b;v+=a+b+c+e;assert((a+b)/(a+b+c+e)>=.85)
}
console.log('mutantes del recibo',total,k,v,(100*k/v).toFixed(2))
console.log('D33 50,51,1+cierre,51+integrando',[{pendientes:50},{pendientes:51},{pendientes:1,tandasSinCubrir:['0']},{pendientes:51,integrando:true}].map(o=>motivoCierre({rutas:[],lintOk:true,...o})?.decision??'ok'))
const indic=ls('db/migrations').flatMap(n=>[...txt('db/migrations/'+n).matchAll(/CREATE INDEX IF NOT EXISTS (\w+) ON \w+ USING gin/gi)].map(m=>m[1])).sort()
assert.deepEqual(indic,Array.from(txt('tests/indice/cargar.db.test.ts').matchAll(/relname: '(\w+)'/g),m=>m[1]))
console.log('GIN',indic.join(','))
console.log('migraciones',ls('web/migraciones').filter(n=>/^02[23]/.test(n)).join(','))
const w=json('web/package.json'), lock=txt('web/pnpm-lock.yaml')
for(const k of ['core','typescript-checker','vitest-runner']){
 const n='@stryker-mutator/'+k;assert.equal(w.devDependencies[n],'10.1.1');assert(lock.includes(n+'@10.1.1'))
}
console.log('Stryker 3/3',w.scripts.mutar,w.devDependencies.vitest,'script',json('package.json').scripts['indice:embeber'])
const rec='docs/encargos/RECIBOS/'
const rutasEnc=new Set([...txt('tmp_codex/salidas/historia.txt').matchAll(/20261213_[A-Z0-9-]+/g)].map(m=>m[0]))
for(const r of rutasEnc){
 const p=rec+r+'/'
 const e=txt(p+'ENCARGO.md'), rev=txt(p+'REVISION.md')
 console.log(r,txt(p+'PROMPT.md').trimEnd().endsWith(e.trimEnd()),rev.match(/integrar la rama: (SÍ|NO)/)?.[1])
}
```

#### excepcion.mjs

```
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const src=readFileSync('tests/salida/arquitectura.test.ts','utf8')
const parte=src.slice(src.indexOf('function revisar('),src.indexOf('const archivos = new Map'))
const patron=src.match(/constructor, api: (.+) };/)[1]
// Fixtures sin importaciones ni constructor. Se aplica el criterio de URL literal del propio test.
const analizar=Function('ruta','codigo','return {cliente:false,constructor:false,api:'+patron+'}')
const revisar=Function('analizar',stripTypeScriptTypes(parte)+';return revisar')(analizar)
const ruta='src/indice/embeber.ts'
for(const [nombre,codigo] of [['comentario','// api.openai.com'],['sin dominio','// se retiró la llamada'],['literal',"const destino='api.openai.com'"]]){
 const m=new Map([[ruta,codigo]])
 console.log(nombre,'fallos con excepción',revisar(m,[ruta]),'al quitarla',revisar(m,[]))
}
```

#### cotejo.sh

```
set -eu
d=docs/empresa/fuentes/2026-12-13-verificacion-d0.md
i=docs/empresa/fuentes/2026-12-13-verificacion-i0.md
p=docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md
r=docs/encargos/RECIBOS/20261213
j=herramientas/tarjetas.json
case "$1" in
1) sed -n '55,57p' "$p"; sed -n '30,35p' "${r}_P1-CUENTA-VERIFICACION/ENCARGO.md"; sed -n '6,11p' web/recorridos/asignaciones.spec.ts; sed -n '18p' web/app/api/cuenta/invitaciones/route.ts;;
2) sed -n '20,23p;65p;94p' "$j"; sed -n '33,43p' docs/superpowers/plans/2026-12-13-despacho.md; sed -n '50,51p;194p;198,199p;226p;232p' "$d";;
3) sed -n '33p;57,60p' "$d";;
4) sed -n '12,15p;27p' docs/conocimiento/paginas/integraciones-proveedores.md; sed -n '32p;65,67p;89p;175,177p' "$i";;
5) sed -n '134p' "$j"; sed -n '90,91p' "$i"; sed -n '29,31p;108,110p' "$p"; sed -n '622p' docs/empresa/plan-de-empresa.md;;
6) sed -n '53p;84p' "$j"; sed -n '62,64p;70,71p' docs/superpowers/plans/2026-12-12-motor-expedientes.md; sed -n '21,22p' "${r}_G-SALIDA/ENCARGO.md";;
7) sed -n '145p;157p;160,161p' "$d"; sed -n '17,19p' docs/conocimiento/paginas/despacho-normas.md; sed -n '73,78p' docs/superpowers/plans/2026-12-13-despacho.md;;
8) sed -n '48,51p' "$p"; sed -n '23,24p' "${r}_D1-ASUNTOS/ENCARGO.md"; sed -n '14,19p' web/stryker.config.json; sed -n '8,9p;14,15p' "${r}_D1-ASUNTOS/REVISION.md";;
9) sed -n '52,57p' docs/conocimiento/paginas/mesa-redactor.md; sed -n '8,15p;185p' herramientas/lib/codex.mjs;;
10) sed -n '37p;45,47p;64,65p' tests/salida/arquitectura.test.ts; sed -n '13,16p' "${r}_T57B/REVISION.md";;
11) sed -n '24,25p;49p;53p' "${r}_F1-PROVEEDOR/ENCARGO.md"; sed -n '22p' "${r}_F1-PROVEEDOR/RESULTADO.md";;
12) sed -n '9p;18p' "${r}_T57B/ENCARGO.md"; sed -n '10p;17p' docs/DECISIONES.md; sed -n '17p' docs/encargos/RECIBOS/20261212_T57-EMBEDDINGS/REVISION.md;;
13) sed -n '603,604p;724p' docs/empresa/plan-de-empresa.md; sed -n '245p' "$i"; sed -n '62p;95p' "$j";;
14) sed -n '5,8p' .gitleaks.toml; sed -n '69p' docs/README.md; sed -n '22,24p' herramientas/lib/tarjetas.mjs;;
15) sed -n '17p' docs/empresa/fuentes/2026-12-13-tanda1-fuentes.md | cut -d'|' -f6; sed -n '77p;87,90p' docs/empresa/fuentes/2026-12-13-tanda1-fuentes.md; sed -n '28p' "${r}_H11-GANCHO-ADVISOR/REVISION.md";;
esac
```

#### repetir.sh

```
set -eu
export TMPDIR="$PWD/tmp_codex" GIT_OPTIONAL_LOCKS=0
s="$TMPDIR/salidas"
for modo in normal sin; do (
 if test "$modo" = sin; then export GIT_DIR=/nonexistent; fi
 node "$s/pruebas.mjs" > "$s/pruebas-$modo.txt"
 node "$s/excepcion.mjs" > "$s/excepcion-$modo.txt" 2>"$s/avisos-$modo.txt"
 node --test herramientas/lib/mutacion-web.test.mjs herramientas/lib/lecciones.test.mjs herramientas/lib/normas.test.mjs > "$s/test-$modo.txt" 2>&1
 node --test --test-name-pattern='D32 caduca al recibir resultados de' herramientas/lib/advisor.test.mjs > "$s/d32-$modo.txt" 2>&1
 node herramientas/tarjetas.mjs comprobar > "$s/tabla-$modo.txt"
 echo "$modo rc=0"
); done
for f in pruebas excepcion; do cmp "$s/$f-normal.txt" "$s/$f-sin.txt"; done
```

Siguiente paso: el coordinador puede avanzar D33 hasta 06e05be5, registrar A13-01 a A13-15 con dueño y someter los arreglos del autor a la siguiente auditoría.
