# A10-AUDITORIA · D33 · Única reapertura

**NO CONFORME. La marca debe quedarse en `cb034e5`.** Persisten dos P2 (H6 y H8) y cinco P3 (H1, H2, H7, H9 y H11). H3, H4 y H5 están corregidos en los documentos. H10 queda declarado con fecha y consulta. Ningún P1 nuevo. El autor corrige lo pendiente para la siguiente auditoría, sin otra reapertura de A10.

**Corte de la marca.** Cubro los 299 pendientes de `cb034e5727a43e1a00bb53c079d1dc72e4861ec7` exclusivo a `8a8684618a37fa6b80d4baf4c05a2ffc602c6379` inclusive. **Corte de las correcciones.** Verificadas hasta `73a41594ec712f7c561b22300fb332f43e4c86a4` inclusive, también el barrido de `db13901`, las aprobaciones de `fc3dc8d` y la evidencia añadida en la última reapertura. Esto no extiende D33 al desarrollo posterior de T67 ni de H02.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las instrucciones aplicables. Las tres skills del repositorio reservan al coordinador el encargo, la integración y el cierre de sesión.
- `superpowers:requesting-code-review` para fijar ambos cortes y contrastar por separado los planes y las cifras. Reproduje las discrepancias en el árbol final.
- `superpowers:verification-before-completion` para cotejar objetos, resultados, retornos y límites antes del dictamen.

## Bloqueado

- Ningún bloqueo para el dictamen documental. Por alcance quedaron fuera la BD del proyecto, servicios, APIs, secretos, pruebas de intrusión, Stryker global y el verificador completo. Sin TDD de implementación. Los tiempos, los 206 tests web, el muestreo de memoria y los eventos de reposo proceden de los recibos del coordinador. No hay aquí una repetición de esas mediciones.
- No dispongo de los dos logs de Stryker con sus 37 filas ni de la instantánea completa del BOE del día 13. El inventario de 78 residuos se remite al scratchpad en el mensaje de `db13901`. Verifiqué el diff y las repeticiones en los documentos, sin certificar la cardinalidad de esa lista privada. Para precios y competencia usé los dossieres locales.
- D7 solo sustenta continuar en local con material ficticio o propio sin terceros. Los dos P1 ya registrados como #0017 y #0018 siguen bloqueando la exposición y los datos reales. La asignación a tarjetas no acredita que estén resueltos.

## Cambiado

- `tmp_codex/RESULTADO.md` — este dictamen.
- `tmp_codex/salidas/` — lecturas y registros de reapertura (`previo.txt`, `base.txt`, `reglas.txt`, lecturas de skills, `a10r-*`, `re*`, `rplan*`, `rcif*`). Detalle de rutas y órdenes en los anexos ahí guardados. Se conservó el inventario de la primera ronda.
- Ningún cambio versionado, de rama, de base de datos o de marca.

## Encontrado

### Alcance comprobado

El dictamen de partida es `git show b9df988:docs/encargos/RECIBOS/20261213_A10-AUDITORIA/RESULTADO.md`. Repetí `git show` y cotejé la huella abreviada del mensaje y parche de los 347 objetos del inventario anterior. Coinciden 347/347. El rango tiene 425 commits, 299 pendientes y 126 excluidos. Respeté las rutas de los cinco mixtos (`6597293`, `055053c`, `f8ee5c3`, `68868a3`, `15d7633`). Conservo el grado de revisión anterior de los 270 pendientes hasta `46e4e20` por continuidad con A09 y el de los 29 posteriores, incluidos ocho de la rama web. La igualdad de huellas permite reutilizar esa revisión. La lectura nueva se centra en los once hallazgos.

- **A09.** `docs/evidencia/2026-12-12-brazos.md:98-99,150-156` mantiene la distinción entre el agregado del coordinador y la salida por réplica de `2026-12-12-validez.py:18`. Repetí el primer T44B. Salieron 0/100, 0/100 y 3/100, tercera réplica inválida, sin agregado sobre 300. Residuo cerrado.
- **Web.** Los 47 commits quedan cubiertos por A10-AUDITORIA-WEB y su revisión D7. `git diff --exit-code f6871cc HEAD -- web` dio 0. La fusión frente al primer padre excluyó `web/**` del ESLint raíz y añadió instalación, tipos y lint en el trabajo web. Las pruebas web con Postgres siguen fuera de ese trabajo (`eslint.config.mjs:27`, `.github/workflows/verificar.yml:74-91`). Los informes de lectura de D7 y la configuración no cambiaron desde `8a86846`. No repetí el barrido.
- **Correcciones.** `28238f2` actualiza la fusión y el reparto de tareas. `8169034`, `78af3b7` y `5913e13` cambian el diagnóstico de T67. `fc3dc8d` registra el visto bueno de los diseños 5–8, coherente con `docs/DECISIONES.md:37` y `docs/PLANES.md:26-30`. Es distinto del permiso remoto de D2, línea 9. `b9df988` y `db13901` corrigen el texto y sus repeticiones. `de1ad41` permite contrastar el estado de H02. `9f5fdb8`, `2c68913` y `73a4159` precisan la reapertura, añaden pruebas y completan tandas. La regla de parada se aplica a los dos cortes.

### Referencias para reproducir

Las líneas corresponden a `73a4159` salvo indicación expresa. Desde la raíz, `E=docs/empresa/plan-de-empresa.md`, `N=docs/empresa/fuentes/2026-12-13-competencia-nativos.md`, `P=docs/superpowers/plans/2026-12-13`, `M=docs/superpowers/plans/2026-12-12-motor-expedientes.md`, `X=$P-ejecucion-en-paralelo.md`, `D=docs/evidencia/2026-12-13-tanda-0.md`, `R=docs/encargos/RECIBOS`, `T=$R/20261212_T63-STRYKER-RAPIDO`, `W=$R/20261213_A10-AUDITORIA-WEB`. El comando focal es `node --input-type=module < tmp_codex/salidas/re-focal2.txt`. Los números de línea permiten repetir cada extracción con `git show "73a4159:$archivo" | nl -ba | sed -n 'inicio,finp'` sustituyendo los límites.

### H6 · P2 · Abierto por asignación y orden de la tanda 2

**Prueba.** `rg -n 'G-WEB-MIGRACION|carril C o E|C · Despacho|B · Motor' "$M" "$X" "$P-despacho.md"` y `nl -ba "$E" | sed -n '665,675p'`. El ensayo focal devuelve «G-WEB-MIGRACION de B» y «encargo del carril C o E». `M:59-61` identifica `web/lib/expedientes/escritura.ts`. El fichero existe y `X:36-46` reserva ese directorio a C. `X:95` y `P-despacho.md:46-47` condicionan D1-ASUNTOS a esa migración. Con la separación prevista en H04 se puede esperar una entrega de B que su ámbito de archivos impide. El conflicto es documental, sin ejecución observada.

Además, `E:665,670,672,675` exige la base común antes de G y ambas antes de las integraciones. `X:33-34,79,95` reúne G e I1-NUBE con el proveedor, la prueba del contrato y las cuotas de esa base, sin imponer esa secuencia. El carril 0 debe ir solo. Hace falta identificar la pausa para su prueba y el responsable de la migración. Sí se separaron definición y consumo del contrato, PWA tras G, Word tras el comprobador y medición tras F6-PUBLICAR. F1-FUTURAS e I3-NATIVA ya tienen turno (`X:95-99`).

### H8 · P2 · Abierto por el alcance del 6/11

**Prueba.** `rg -ni 'fusión de campos|combinación de correspondencia|mail merge' docs/empresa/fuentes/2026-12-13-competencia-*.md` y `nl -ba "$E" | sed -n '161p'`. Solo salen `N:87,115`. La fila 115 agrupa «Redacción y plantillas (editor, fusión de campos)» para H, L, P, LA, SD y M. La corrección de `E:161` convierte la fusión en requisito de los seis. Solo la ficha de Sudespacho la menciona expresamente. Las fichas de los otros cinco no acreditan ese desglose. Mantener el 6/11 para la categoría agrupada o documentar cada caso. Esta prueba no permite inferir que los demás carezcan de esa función.

Sí quedan acotados los recuentos de expedientes, biblioteca, colaboración, correo y API o MCP (`E:61,155-156,171,173,175`, `N:108,112-113,119,122,126`). El criterio corregido incluye resultados de búsqueda. Dos de los nueve proyectos proceden solo de esa vía.

### H1 · P3 residual · Abierto por contradicción en la prueba de T63

**Prueba.** `rg -n 'tabla por archivo|37 filas|archivo comparada|cuatro procesos' "$T/REVISION.md" "$D"` y prueba focal. `T/REVISION.md:4,24-25` mantiene pendiente la tabla y afirma «Tampoco se comparó». `D:8-18` afirma que se compararon las 37 filas de los dos logs y eran idénticas. Coinciden los cuatro resúmenes de duración, reutilización y puntuación, sin las filas para repetir el cotejo. El enlace nuevo en la línea 46 no explica si se compararon a posteriori. Distinguir la comparación histórica de la que falta tras recalibrar. El push de 1.040/126 s es otro par de ejecuciones (`D:19-21`).

El riesgo original queda **declarado**. `T/ENCARGO.md:34-36,58-60,67-68` exige árbol completo, 25 %, control a cuatro procesos y tiempos agotados. `D:22-24` solo mide Node. `T/REVISION.md:20-25` retira el aval de 1.024 y `P-plataforma-y-lanzamiento.md:39-41` traslada trabajo a H04. La prueba sintética de `herramientas/lib/pesado.mjs:32-35` devuelve cupos 5, 4 y 4 con 1.024, 1.046 y 1.094. El margen sobre 875 es 17,03 %. No prueba agotamiento real. Mantener pendientes el control y los agotados.

### H2 · P3 residual · Abierto por la descripción de los hooks

**Prueba.** Prueba focal y `rg -n 'prepararEsquema|All|finally|limpiar|^test' web/pruebas/{clientes,almacen}.test.ts`. `docs/README.md:52` y `X:64-66` ya distinguen esquema por archivo de independencia por caso. En clientes hay seis casos y una preparación (`web/pruebas/clientes.test.ts:20-23,40-237`). `web/vitest.config.mts:6` fija un trabajador. De los 16 archivos que llaman al preparador, 15 siguen el patrón general. `web/pruebas/almacen.test.ts:9-10,23-24` lo hace dentro del único caso y limpia en `finally`. Contradice el «cada archivo» con `beforeAll` y `afterAll` de `X:64`. Acotar la afirmación para que no se presuponga ese ciclo al añadir casos. Ninguna contaminación observada.

### H7 · P3 residual · Abierto por H02 aún en la cola

**Prueba.** `git merge-base --is-ancestor 8d476af 73a4159` da 0. `rg -n 'H02' docs/PLANES.md "$X"` devuelve «H02 integrados» en el mapa, línea 46, y «Pendiente… H02-VERIFICAR-POR-RUTAS» en `X:93`. `R/20261213_H02-VERIFICAR-POR-RUTAS/REVISION.md:3,15-23` y `D:41-49` coinciden en los cinco casos. La contradicción puede duplicar el encargo antes de H04. El problema original de web y T63 está corregido en el mapa, líneas 42-46 y 51-53, `P-integraciones.md:3-8`, `E:724` y `.projectmem/plan.md:38,65-67`. Tanto `daf9142` como `989d510` son ancestros.

### H9 · P3 · Abierto por plazas y ubicación

**Prueba.** `rg -n '113-132|Teams (desde )?138|132,46|113,46' "$E" "$N" "$M" "$P-plataforma-y-lanzamiento.md"` y prueba focal. `E:27` implica 138 + 3 × 59 = 315 € para cinco usuarios. `E:46,275` y `N:43` dicen 138 € para 2–5 y recargo por extra sin fijar que empiece en la tercera plaza. Falta respaldo para ese umbral. El IVA ya consta sin verificar.

`E:538,550,581,593` decide Alemania y distingue Núremberg (132,46 €) de Helsinki (113,46 €). `M:125-127` y `P-plataforma-y-lanzamiento.md:28-34` aún trasladan 113–132 € como coste de C sin identificar el extremo finlandés. Presupuestar ese mínimo para Alemania resta 19 €/mes. El desglose de AWS ya incluye Vercel y Sentry y la tarifa de Stripe se acota a tarjeta estándar del EEE (`E:539,593,595` y `docs/empresa/fuentes/2026-12-13-plataformas.md:62,74-75`).

### H11 · P3 residual · Abierto por una atribución histórica

**Prueba.** `git show 8a86846:docs/encargos/RECIBOS/20261213_T67-VERIFICAR-AISLADO/REVISION.md | sed -n '6,8p'` devuelve «Causa sin reproducir». `git show 8a86846:.projectmem/plan.md | sed -n '66,68p'` devuelve «La lentitud la introduce T67». La segunda corrección de `R/20261213_T67-VERIFICAR-AISLADO/REVISION.md:11-12` atribuye esa conclusión a la primera corrección del recibo, que sigue diciendo «Causa sin reproducir» en 15-17. La afirmación provenía del plan. Corregir la referencia para que el historial permita distinguir la sospecha del diagnóstico.

La imputación actual a T67 sí se retiró. `git show -s --format='%h %ci' d3f0cec` da 01:06:34 +0100. `D:28-37` registra reposo a las 01:08:51, 137 s después, despertares de mantenimiento y 1.012 s a solas frente a 1.040 en main. El reposo es una explicación respaldada para el corte de 5.449 s. No medí el instante exacto de arranque ni puedo aislar todas las causas con el resumen.

### H3 · Corregido documentalmente

`nl -ba "$W/REVISION.md" | sed -n '11,26p'` limita la conclusión a los dos informes. `P-plataforma-y-lanzamiento.md:51-64` asigna diez puntos a P1-CUENTA con prueba o pendiente explícito, incluidos enumeración, historial opcional y retención. `P-despacho.md:48-50` exige literal y nota completos en el PDF. `P-fuentes-y-comprobador.md:79-80` exige contar solicitudes móviles. Coincide con `W/RESULTADO.md:50,54`. Son condiciones futuras.

### H4 · Corregido

`nl -ba "$E" | sed -n '677,679p'` y `nl -ba "$P-plataforma-y-lanzamiento.md" | sed -n '103,110p'` separan 4 local, 4 bis con visto bueno y ensayo en destino, y 5 dependiente de 4 bis. P4-INTRUSION sigue al despliegue y precede a la apertura. ISO queda después. `X:98-101` separa 5 y R. Desaparece el ciclo señalado.

### H5 · Corregido

`rg -n 'AutoFirma|CASA|gmail.readonly|alojamiento C' "$P"-{despacho,integraciones,plataforma-y-lanzamiento}.md` devuelve firma local y prestador condicionado (Plan 6, 72-80), correo inicial sin ámbitos restringidos y retirada prevista del permiso actual (Plan 7, 45-48), C decidida y gasto pendiente (Plan 8, 28-31). Concuerda con `E:546-555,710`. La retirada es una tarea futura. La discrepancia presupuestaria está en H9.

### H10 · Declarado con método reproducible

`nl -ba "$E" | sed -n '60p'` incorpora el 13/12/2026 y `select metadata->>'ambito', count(*) from source_docs where source='boe' group by 1`. Compatibilidad comprobada en `db/migrations/001_init.sql:17-24`, `src/sources/boe/parse.ts:21` y `src/cache/repo.ts:24,101-104`. La prueba focal lee cinco valores Estatal en el listado real de ejemplo. 8.875 + 3.629 = 12.504 coincide con `R/20261212_T61-BUSQUEDA-LOCAL/RESULTADO.md:46,95`. Queda identificada la procedencia. El desglose es el comunicado por el autor, sin recuento independiente de la base.

## Órdenes ejecutadas

Anexos en `tmp_codex/salidas/`. `reordenes.txt` recoge las órdenes de las tandas con su retorno, `re-show.txt` cada SHA, rc, huellas y rutas, `rplan.log` y `rcif.log` las dos revisiones auxiliares. Las rutas abreviadas de arriba se leen desde la raíz. `TMPDIR=$PWD/tmp_codex`. Resumen de ejecución y excepciones.

| Orden o tanda | rc | Salida resumida |
|---|---|---|
| `pwd`, `git status --short`, `git log -10 --oneline`, `git rev-parse HEAD`, `ls tmp_codex`, `wc -l` y lecturas de AGENTS, mapa, página de encargos, D33, skills y recibo inicial | 0 | 73a4159, sin cambios versionados |
| Búsqueda local de A10 en registro de memoria y segunda búsqueda por A09 | 1, 0 | Sin entrada específica de A10, antecedente A09 contrastado con Git |
| Desde el principal, `pjm brief`, `pjm search A10`, `pjm precheck docs/PLANES.md` | 0, 0, 0 | Contexto de la tanda, cotejado con los objetos |
| `git rev-list`, `git show --format=%B --no-ext-diff --no-color <sha> -- <rutas>`, comparación Python con `commits.txt` | 0 | 347/347, 5 mixtos |
| `git show --format=fuller` para los once objetos de corrección y contexto enumerados arriba, `git show --first-parent daf9142`, `git diff --exit-code`, `git merge-base --is-ancestor` | 0 | Revisión de diffs, identidad y ascendencia |
| Lecturas focales con `nl`, `rg`, `grep`, `sed`, `head`, `tail` y controles de diferencias del anexo | 0 por tanda | Una búsqueda auxiliar con glob `*stryker*` sin coincidencias en zsh (1), localizada la prueba en pesado.test.mjs |
| Filtro de Node para cupo y margen en `herramientas/lib/pesado.test.mjs`, normal y con `GIT_DIR=/nonexistent` | 0, 0 | 2/2 en cada ejecución |
| `node --input-type=module < tmp_codex/salidas/re-focal.txt` en ambos entornos | 1, 1 | El primer lector tomó «1 archivo» por otra métrica. Excluí ese campo auxiliar |
| Mismo comando con `re-focal2.txt`, normal y sin Git, y `cmp` | 0, 0, 0 | Salidas idénticas en `re-con2.txt` y `re-sin2.txt` |
| `python3 -IB docs/evidencia/2026-12-12-validez.py eval/resultados/*823301d9*.json` normal y sin Git, y `cmp` | 1, 1, 0 | Fallo esperado del lote inválido, misma salida |
| `git diff --check` sobre planes, mapa, evidencia y recibos revisados, `git status --short` | 0 | Sin incidencias |

Siguiente paso: el autor corrige los siete residuos y los lleva a la siguiente auditoría D33 con la marca intacta, sin reabrir A10.
