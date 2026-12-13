# A14-AUDITORIA · Dictamen independiente D33

**0 P1, 5 P2 y 3 P3. La marca puede avanzar hasta `8f1bbaba1a0e249c5192ff801c997d8c4bb0d5a5` según D33.** No la moví. Las decisiones de integración se sostienen parcialmente. Los recibos documentan dos ejecuciones en la base de mantenimiento, descargas externas, una aceptación de 5/6 y un encargo aún disponible que pide una interfaz incompatible con la ya integrada. La cola también deja fuera del ensayo varias piezas que se separaron de tarjetas anteriores.

Corte `06e05be574502d38141baaf0affd07f5331d7246..8f1bbaba1a0e249c5192ff801c997d8c4bb0d5a5`. El worktree estaba en `3a1720a3b01bfaeace9d9c2451c27d607254d8e1`. Usé los objetos del rango. De 44 commits, el clasificador del proyecto devuelve exactamente los 26 pedidos y 18 excluidos. Hice 22 revisiones documentales y cuatro limitadas a una sola ruta cada una. No revisé como cambios de Claude las demás rutas de los mixtos.

## Skills usadas

- `superpowers:using-superpowers` para determinar el alcance de las guías. `encargo-codex` excluye expresamente al ejecutor. No lancé, integré ni cerré ramas.
- `superpowers:requesting-code-review` para una segunda revisión independiente de planes, tarjetas y recibos, con contraste posterior de cada conclusión.
- `superpowers:verification-before-completion` para cotejar el rango, repetir pruebas locales y distinguir recuentos reproducidos de los históricos.

## Bloqueado

- Ningún bloqueo para dictaminar. No repetí migraciones, comprobaciones en la base de mantenimiento, sesiones reales, navegador, sandbox de Darwin, red ni servicios externos. La verificación completa y Stryker escriben fuera de las salidas permitidas. Las cifras de integración, mutación, Postgres y navegador se atribuyen a los recibos. Los ensayos locales usan copias aisladas y datos sintéticos.
- Faltan al corte los comprobantes de cierre indicados en A14-06. Quedan pendientes el sexto recorrido y la comprobación de los arreglos por el auditor. No certifico estado de producción, ausencia de cambios en bases reales ni validez jurídica.

## Cambiado

- `tmp_codex/RESULTADO.md` — este dictamen.
- `tmp_codex/salidas/*` — evidencias de Git, registros de órdenes, comprobadores, pruebas aisladas y salidas. El inventario por archivo está en `salidas/inventario.txt`.
- Sin cambios en archivos versionados, ramas, marca ni projectmem.

## Encontrado

Las líneas corresponden al árbol final del rango salvo indicación expresa. `R/T` designa `docs/encargos/RECIBOS/20261213_T/`, con T igual al nombre de la tarjeta. J designa `herramientas/tarjetas.json`. M, D y L son los planes `docs/superpowers/plans/2026-12-12-motor-expedientes.md`, `2026-12-13-despacho.md` y `2026-12-13-plataforma-y-lanzamiento.md`. En las pruebas, `S=$PWD/tmp_codex/salidas`, `A` y `B` son los dos hashes completos del rango, exportados como en `repetir.zsh`. La orden **E** es `python3 -B "$S/evidencia.py" > "$S/evidencia.txt"`, rc 0. Cada bloque da ruta y número de línea. Para verificar una referencia sin los auxiliares basta `git show "${B}:$ruta" | nl -ba | sed -n 'inicio,finp'` sustituyendo ruta y líneas.

### P2

**A14-01 · Dos revisiones omitieron migraciones sobre la base de mantenimiento.** `8653566`, `49c2250`, `f05b9ef`, `dd6afa2`. R/G-APROBACION-PERSISTIR y R/G-COLA, en ese orden, PROMPT.md:18 en ambos, ENCARGO.md:38 y 59, RESULTADO.md:38–42 y 29–31, REVISION.md:13–20 y 11–19. E devuelve que los primeros rojos con `/postgres` ejecutaron 67 y 72 archivos y aplicaron las seis migraciones del núcleo en la base de mantenimiento. Ambas revisiones dicen «Ninguno P1 ni P2». Los dos ejecutores declararon limpieza y que no usaron `chat`. Al primero le faltaba una captura previa completa. #0056 trata de temporales huérfanos, un incidente distinto.

Reproducción inocua del filtro en `$S/ensayo`, con el script test de B, las pruebas de marcas y un testigo independiente. `GIT_DIR=/nonexistent pnpm test -- tests/comprobador/marcas.test.ts` dio 2 archivos y 18 pruebas. Sin el separador dio 1 archivo y 17 pruebas, ambos rc 0. El primer comando reenvía `-- -- tests/…`. En `matriz.txt`, 12 encargos distintos usan esa forma. El separador explica la ampliación. La elección de la base explica el destino. No reproduje escrituras. P2 por repetición y por el riesgo de modificar objetos ajenos, sin evidencia de pérdida ni de afectación a la base del proyecto. Coordinación debe corregir la receta, exigir una temporal desde el primer rojo y registrar la excepción en ambas revisiones.

**A14-02 · Se aceptaron ejecuciones con tráfico externo pese a la prohibición expresa.** `e939f43`, `64cdf15`. R/G-CONCILIACION, ENCARGO.md:49, RESULTADO.md:3,14 y REVISION.md:3,18–20. R/G-PROXY-AUTORIZACION, ENCARGO.md:54, RESULTADO.md:3,16 y REVISION.md:3,16–22. E devuelve «Sin tráfico» y «Ninguna llamada externa», 643 descargas de pnpm en cada primer intento y dos SÍ. La primera revisión declara «Ninguno» y la segunda solo señala la separación de procesos en sus hallazgos. El modo sin conexión posterior no cubre el rojo. El mismo patrón figura en R/I2-CORREO:14, R/P1-INVITACION-RECORRIDOS:13 y R/F2-MARCAS:16 de sus RESULTADO.md. F2 sí deja constancia en REVISION.md:18. Son informes del ejecutor sobre el registro de paquetes, sin evidencia de envío de datos de clientes o llamadas de pago. Ampliar #0050, descrita para web, al núcleo y a la preparación previa a cualquier orden de pnpm. Documentar la excepción de aceptación o repetir desde el inicio sin tráfico. Dueño propuesto, coordinación de herramientas.

**A14-03 · Invitaciones figura hecha con cinco de los seis casos exigidos.** `f05b9ef`, `bd9a847`, `dd6afa2`. R/P1-INVITACION-RECORRIDOS, ENCARGO.md:31–36 y REVISION.md:3,11–16,35–38. J:71 y docs/PLANES.md:174. E devuelve «seis de seis», «integrar la rama: SÍ» y «pasan cinco de los seis». La nota posterior identifica la lectura de la respuesta tras recargar. R/G-MFA-UI/REVISION.md:8–10 aún registra 145/146 con `expedientes.spec.ts:48` fallido. Los seis descubiertos mediante listado no satisfacen el criterio en navegador. No atribuyo este fallo al servidor. Carril E y coordinación deben conservar el caso abierto en #0051 hasta acreditar los seis juntos o consignar expresamente una aceptación parcial.

**A14-04 · La cola ofrece G-PROXY con el contrato anterior a su división.** `90489fe`, `8653566`, `f65313d`, `8f1bbab`. J:58, M:89,95–99, R/G-PROXY/ENCARGO.md:16–17,20–26,38,46 y R/G-PROXY-AUTORIZACION/ENCARGO.md:9. `node "$S/control.mjs"` da `G-PROXY true []` (ofrecido y sin problemas formales). El encargo pide repetir piezas ya entregadas y pasar listas de marcas planas a `conciliarPeriodo`. `src/salida/conciliacion.ts:11,26,80–90` exige la marca y el estado de consumo. `GIT_DIR=/nonexistent node "$S/ensayo/prueba.mjs"` dio `G-PROXY No se pudo conciliar el periodo`, `G-CONCILIACION true`, `sin consumo false`, rc 0. La misma marca sintética y observación se usaron en los tres casos. El riesgo es perder la distinción de consumo o rehacer dependencias si se lanza literalmente. No consta que se lanzara esa versión. Coordinación debe actualizar el encargo y la base antes de lanzarlo y conservar el contrato ya probado.

**A14-05 · La división de tarjetas permite llegar al ensayo y a la apertura sin cinco entregas nuevas.** `aad0d64`, `8653566`, `35be331`. J:69,80,99,110,115,150,161. D:60–61,70–77, L:60,133–135 y M:80–88. `node "$S/control.mjs"` da para P6-ENSAYO y P6-APERTURA `errores 0 ofrecida true` con `P1-CUENTA-UI D2-LEXNET-UI G-MFA-MULTI D3-ANTECEDENTES D3-HORAS-UI` pendientes. El fixture conserva lo hecho y marca solo los antecesores transitivos de cada destino en memoria. El caso más relevante es el cotejo sin clientes retirados, exigidos por D:74 y `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:189`. También se pueden omitir las pantallas de dos funciones del catálogo de beta (`docs/empresa/plan-de-empresa.md:165–167`). Se demuestra la selección, sin afirmar una apertura real ni que todas las funciones sean incondicionales. Coordinación debe enlazar las obligatorias y explicitar la exclusión o condición de las demás, conservando el visto bueno legal sobre retención.

### P3

**A14-06 · G-PROXY-TRABAJADORB quedó hecha antes de versionar su evidencia.** `64cdf15`, `8f1bbab`. J:61, docs/PLANES.md:164 y R/G-PROXY-TRABAJADORB/ENCARGO.md:39–46. `git ls-tree --name-only "${B}:docs/encargos/RECIBOS/20261213_G-PROXY-TRABAJADORB"` devuelve solo `ENCARGO.md` e `INICIO.json`, rc 0. La aceptación pide el resultado interno y dos casos reales fuera del sandbox. Los resultados de la tarjeta anterior son previos al cambio en las omisiones. La comparación de nombres con el checkout más nuevo muestra seis archivos añadidos después. Limito el hallazgo al desfase de evidencia. No infiero fallos de esas pruebas. Coordinación puede verificar el recibo posterior en la siguiente auditoría.

**A14-07 · La definición de G-MFA-UI contabiliza funciones aún pendientes.** `35be331`, `79333a7`, `64cdf15`. M:85–87, docs/PLANES.md:159–160, R/G-MFA-UI/ENCARGO.md:9,29–30 y REVISION.md:20, R/G-MFA-RECUPERACIONB/REVISION.md:23. E y `git show "${B}:docs/PLANES.md" | grep -n '^| G-MFA-UI'` muestran la primera hecha y la segunda pendiente. El plan atribuye códigos, recuperación y restablecimiento a ambas. El encargo los aplaza y la revisión dice que los descarta. La recomendación de regeneración tampoco figura en M:86–87. Corregir el reparto en el plan y resolver esa recomendación en el carril E. La tolerancia a campos adicionales sí concuerda con la transición acordada.

**A14-08 · La recarga diaria de versiones se remite a un plan que no la asigna.** `90489fe`, `f7eec03`, `98fefc1`. R/F1-FUTURAS/ENCARGO.md:40 encarga al coordinador conectar la carga tras una copia correcta. RESULTADO.md:48 lo reitera. REVISION.md:19–20 la declara sin dueño y la remite al plan 5. `git grep -n -E 'indice:cargar-versiones|cargarIndiceVersiones' "$B" -- herramientas/ .github/ docs/superpowers/plans/ package.json` devuelve solo `package.json:25`, rc 0. El plan `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:45–52,67,100` describe la carga y la sincronización estable sin asignar ese enlace. Riesgo de copia histórica desactualizada. No se ha comprobado si existe una programación externa. Coordinación debe identificar responsable, disparador y evidencia de actualización tras una copia válida.

### Seguimiento de A13

`node "$S/control.mjs"`, E y `git show b3ec7a9` confirman marca igual a A, 15 incidencias con dueño (6 P2, 9 P3) y tres con anotación de arreglo antes de B. No dupliqué las restantes como hallazgos nuevos.

- **Verificadas #0035, #0040 y #0043.** L:55–57 distingue emisión por PATCH y canje por POST. P6-ENSAYO ya requiere P1-INVITACION-UI por H06-PUERTOS (J:65,72,150). El fallo del recorrido es A14-03. J:100 exige G-SALIDA-RED para MIGRAR. `mesa-redactor.md:27–28` enlaza `redactar-encargos.md:11–17` con las secciones completas y la validación. Estas páginas están en `docs/conocimiento/paginas/`.
- **Parciales #0036, #0037 y #0038.** D:31–43 conserva D0 cerrada. La prueba civil sí acredita abstención para otras jurisdicciones. El informe D0:33,57–60,194–199 conserva las carencias de entradas y verificación. `integraciones-proveedores.md:12–16,29` mejora el alcance de Gmail y Drive y recoge Calendar, Tasks y Contacts de I0:35–45. Persisten «los de Meet» como sensibles y «atestación opcional». I0:32,65–67,89,175–177 distingue un ámbito no sensible, la condición de tratamiento y una inferencia pendiente. D0 e I0 son `docs/empresa/fuentes/2026-12-13-verificacion-{d0,i0}.md`.
- **#0039 continúa.** El escenario I1-ENTRADA se ofrece con cero errores y P0-DECISIONES, P4-LEGAL y P5-DESPLIEGUE pendientes (J:153, I0:90–91).
- **#0041, #0042 y #0044 a #0049 sin cierre acreditado.** E confirma igualdad de los archivos afectados entre A y B para Verifactu, configuración de mutación, test de arquitectura, ejemplo F1-PROVEEDOR, atribución T57B, plan de empresa, exención y nota de fuentes. #0042 se repite en `redactar-encargos.md:24` («por archivo tocado»), frente a `web/stryker.config.json:14–19` y R/G-MFA-UI/REVISION.md:11–12, que excluyen las páginas TSX. La revisión de igualdad no repite los experimentos de A13 ni comprueba servicios externos.

### Contraste por commit

Las referencias a recibos indican evidencia histórica revisada. Las pruebas que ejecuté se identifican en el apartado de órdenes.

| SHA | Decisión, motivo y comprobación |
|---|---|
| b3ec7a9 | Avanzar A13 sin P1 y completar la guía truncada. Marca, tramo, recuento y propietarios concordantes. Seguimiento anterior. |
| 90489fe | Separar carga histórica, persistencia y salida. Los tres encargos pasan la validación formal. El de proxy perdió vigencia con la partición posterior (A14-04). |
| aad0d64 | Reordenar B/E, corregir productor de invitaciones y fijar TOTP y copias. L:55–57 y M:67,80–88 recogen las decisiones. A14-05. |
| d43498e | Acotar identificadores, permisos y serialización por expediente. R/G-APROBACION-PERSISTIR/codex.diff:13,30,44,70–78,140 refleja límites, permisos diferenciados y bloqueo. |
| f7eec03 | Limitar el cálculo a civil, escalonar proxy y recuperación y exigir RED. La dependencia y las abstenciones se sostienen. La recarga sigue sin asignación en el plan (A14-08). |
| 98fefc1 | Solo `package.json:25`. Nuevo script coherente con la carga existente, sin cambio de dependencias. El recuento y huellas de ids del recibo no acreditan el contenido de cada fila. |
| 8653566 | Separar reglas, antecedentes y conciliación. La revisión de aprobaciones coincide en 75 focales y 65/69 mutantes computables. Omite A14-01. Partición incompleta en A14-04 y 05. |
| 49c2250 | D2 acota las fechas civiles y los estados de abstención. Los dos archivos de pruebas dan 77/77 por zona. Se precisa que las órdenes de aprobaciones las repite integrar. |
| 4eb5f15 | Ampliar recorridos y pruebas de auth ante el cambio a 202 y preparar persistencia de claves. El recibo posterior de MFA recoge el alcance y 28 eliminados en auth. |
| 9535d1a | Dividir cuatro entregas B y recuperar revisiones de conflictos y correo. Conflictos 7/7 local. I2 declara recorridos pendientes y texto legal anterior, luego anotado en #0052. |
| 3446804 | Idempotencia 17/17 local. MFA pasó con seis fallos previos y dos del formulario según el recibo. La relajación de un criterio se reconoce en 35be331. |
| 9f5a9dc | Solo `web/.env.example:36`. Una única entrada vacía WEB_MFA_KEY, tal como pide R/G-MFA/ENCARGO.md:56. |
| 35be331 | Aclara el criterio de MFA y los recorridos de correo, distribuye interfaz y recuperación. R/G-MFA/REVISION.md:40–48 documenta el corte temporal del acceso. A14-05, 07 y #0038. |
| f05b9ef | Exigir canje en seis recorridos y diseñar transiciones durables. Alcance y resultados contrastados en A14-01 y 03. |
| e939f43 | Recuperar el acceso web y aceptar dominio de conciliación y retención. Localmente 36/36 y 18/18 respectivamente. 35/30 son parámetros probados. A14-02. |
| bd9a847 | Aceptar invitaciones y trabajador. La revisión de Darwin aporta 35 pasadas y una omitida fuera del entorno restringido. No acredita la B posterior. A14-03. |
| dd6afa2 | Separar carga en frío de recuperación y aceptar cola. R/G-COLA/RESULTADO.md:70–73 respalda 214 focales, 174 de cola y 105/106 mutantes. A14-01 y 03. |
| 79333a7 | Permitir campos adicionales en la confirmación para compatibilizar las dos entregas. Coincide con R/G-MFA-UI/REVISION.md:13–14. A14-07. |
| 4ae69bc | Separar horas de facturación y documentar residuos. R/D3-HORAS/REVISION.md:8–14 conserva la 025 para horas. #0056 registra una base y cuatro roles. |
| f2dd128 | Rechazo justificado por falta de RESULTADO pese a exit 0. META registra 547 s de sesión y ocho archivos en el diff. La causa inicial se revisó después. |
| dd7addc | El log de recuperación:216–220 termina con «Turn completion inferred» sin cierre visible de mutacion2. Justifica #0057 y el recibo temprano. La causa interna exacta del corte sigue sin probarse. |
| f65313d | Reaplicar sin índice, separar autorización y marcas. R/G-MFA-RECUPERACIONB/RESULTADO.md:118,250,254 acredita aplicación y comprobación inversa. El lanzador añade después los archivos al índice (`herramientas/codex.mjs:292–295`). |
| 64cdf15 | Recuperación B aporta prueba del contador (codex.diff:326–339) y 62/65, 101/107 y 8/8 eliminados. Autorización informa 21 y 44 eliminados. F2 y autorización declaran fallos de Darwin en verificar. La B exige repetir fuera. |
| 868f006 | Solo `tests/comprobador/marcas.test.ts`. 17/17 reproducidas, incluidas reconstrucción, coste mínimo y frontera 1800/1801. El 91,67 % histórico incluye cinco tiempos agotados. Solo eliminados 83/96 = 86,46 %. |
| db2f68c | Solo `web/migraciones/026_e_mfa_recuperacion.sql:1–6`. El contenido coincide byte a byte con la 025 del diff B. Número libre tras horas, referencia con cascada, huella hexadecimal única e índice por cuenta. No ejecuté SQL. |
| 8f1bbab | Tabla y JSON concuerdan. Se ofrecen G-PROXY, F2-COMPARADOR y G-MFA-UI-RECUPERACION. El NO de la primera recuperación tiene B aceptada. A14-04 y 06. |

## Órdenes ejecutadas

Las órdenes y sus códigos por tanda están en `salidas/ordenes.txt` y `salidas/revisor-ordenes.txt`. `salidas/shows.txt` incluye los 26 `git show <hash>` con las rutas de los cuatro mixtos y rc individual. Los archivos `<sha corto>.txt` conservan las salidas. Las consultas de Git se hacen con Git disponible. Los tests se repiten con `GIT_DIR=/nonexistent`.

| Orden o comprobación | rc y salida observada |
|---|---|
| `git rev-parse HEAD`, `git log --reverse --format=%H "$A..$B"`, clasificación por `commitsDelRango` y `pendientesDeAuditar` | 0. HEAD posterior, 44/26/18 y lista exacta. Cada show dio 0. |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm search "A13-AUDITORIA"` | 0, «No matches». Usé el registro versionado en B. |
| `node "$S/matriz.mjs"` | 0. Las 22 instantáneas documentales dan cero errores en comprobarTarjetas. 27 versiones de ENCARGO pasan comprobarEncargo con nombres históricos de migraciones y sin simular ocupación de otros worktrees. 17 META con huella de encargo coincidente, cero rutas de diff ajenas a las listas y un resultado ausente declarado. |
| `node "$S/control.mjs"`, E y `GIT_DIR=/nonexistent node "$S/ensayo/prueba.mjs"` | 0 cada una. Resultados en A14-01 a 08, seguimiento y tabla. |
| `pnpm test -- tests/comprobador/marcas.test.ts` y `pnpm test tests/comprobador/marcas.test.ts` en la copia ensayo | 0 cada una con y sin Git. 18 con testigo y 17 focales. El testigo no cuenta como prueba de producto. |
| `TZ=UTC pnpm test --reporter=default --no-silent` y repetición con `TZ=Europe/Madrid` en puras | 0 en ambas zonas con y sin Git. 155 pruebas por ejecución en seis archivos. Total junto a marcas, 172 pruebas distintas. |
| `timeout 120 zsh "$S/repetir.zsh"` | 124 en una repetición al esperar la cola para la primera orden sin Git. El modo normal ya había terminado. `node herramientas/pesado.mjs estado` dio 0 y 0 procesos disponibles. |
| `timeout 190 zsh "$S/singit.zsh"` | 0. Repetición completa sin Git por la misma cola. Las salidas con sufijos normal y singit concuerdan. |
| `git diff --check`, `git status --porcelain` y control final del recibo | 0, sin cambios registrados ni errores de formato. |

Los fixtures usan Node 24.22.2, pnpm 12.8.1 y Vitest 5.1.2. Como faltaba node_modules local, enlacé solo dependencias instaladas desde el principal en las copias de salidas. Sin instalación, con `COREPACK_ENABLE_NETWORK=0`, `pnpm_config_offline=true`, `pnpm_config_verify_deps_before_run=false`, sin DATABASE_URL y con cola dentro de salidas. No ejecuté el producto en el repo principal.

Para reproducir el filtro sin la suite completa, copiar de B el script test de package.json, herramientas/pesado.mjs, sus auxiliares ayuda y pesado, la prueba de marcas y su módulo en una carpeta aislada. Añadir `tests/testigo.test.ts` con `import {test} from 'vitest'; test('testigo',()=>{})`. Repetir las dos órdenes de marcas del cuadro. Para A14-04, usar una marca de UUID válido, destino openai, SHA-256 de la cadena vacía y cero bytes. Pasar como observación esa marca y como primera fuente sucesivamente la marca plana, `{marca, consumida:true}` y `{marca, consumida:false}`, en listas de un elemento resueltas por funciones asíncronas. La función es pura y no contacta a ningún proveedor.

Siguiente paso: coordinación puede avanzar la marca hasta 8f1bbab, asignar los ocho hallazgos sin duplicar #0050 ni #0051 y someter los arreglos y el recibo posterior del trabajador a verificación.
