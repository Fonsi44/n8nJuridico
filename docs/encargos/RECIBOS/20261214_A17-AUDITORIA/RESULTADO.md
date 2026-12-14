# A17-AUDITORIA · Dictamen independiente D33

**0 P1, 4 P2 y 5 P3 en las decisiones auditadas.** D33 permite a coordinación avanzar la marca hasta `5c4b6f1c9f9f2a6af155a2661c237141953750b4` tras su revisión. La marca sigue en `8eb6fd2fd8d0335d78837afcff308cc4c380d545`. No daría por cerradas sin reservas las reparaciones del reloj, de la identidad de los recibos y de D18. Antes de retirar worktrees comprobaría si una ruta y rama se han reutilizado.

Revisé el intervalo abierto por la izquierda que forman esos dos OID. De 36 commits, el clasificador del repositorio devuelve los mismos 22 pendientes, en el mismo orden, 14 excluidos y ningún commit mixto. Inspeccioné asunto, motivación y diff con `git show` para cada pendiente. Contrasté otras revisiones solo como evidencia de las decisiones del encargo. Los P1 que justificaron rechazar parches de fechas, selección y segundo factor se reprodujeron en sus entregas históricas. Contarlos como P1 nuevos de las decisiones de rechazo invertiría el sentido del dictamen.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar el flujo de auditoría. Leí la delimitación de `encargo-codex`, que reserva la preparación y el lanzamiento a coordinación.
- `superpowers:requesting-code-review` para una segunda revisión independiente de 193e8dc, f059425 y 0a1c00b. Reproduje el fallo de inventario y contrasté las cifras con las salidas locales.
- `superpowers:verification-before-completion` para repetir las sondas en ambos entornos, comprobar los OID, la correspondencia de los parches y el árbol final. La comprobación previa del encargo excluye el ciclo de implementación TDD.

## Bloqueado

- Ningún bloqueo para dictaminar sobre el rango. Por alcance no ejecuté verificaciones globales ni mutación, no realicé cambios de producto, pagos, llamadas a proveedores, consultas de red, lectura de secretos, acceso a bases ni operaciones sobre contenedores o servicios. Compose se usó solo para interpretar configuración con `.env.example`.
- El arranque del servicio BOE, el contenido de su registro, las consultas de la recarga, el libro de gasto, los once lotes T57, la carga de 528.210 vectores y la retirada real de recursos se sostienen aquí en evidencia versionada. No repetí esas operaciones. Tampoco repetí Playwright, cobertura ni mutación de las entregas. Reproduje en memoria las matrices QR, sin decodificador independiente ni lectura física. La residencia europea, la aprobación jurídica, la publicación y la pérdida total de MFA siguen pendientes de sus respectivas puertas.
- Los contrastes jurídicos comparan los documentos locales con sus propias fuentes registradas. No renové la consulta del BOE, AEPD o ACA ni emito dictamen legal. Los avisos y la asignación de incidencias corresponden a coordinación. El autor corrige y otro auditor verifica.

## Cambiado

- `tmp_codex/RESULTADO.md` contiene este dictamen.
- `tmp_codex/salidas/pendientes.txt` identifica los 22 OID y `rango.txt` los 36 del intervalo.
- `tmp_codex/salidas/<sha7>.txt` conserva la salida de cada uno de los 22 `git show`. Los extractos de lectura y el diario de órdenes están en esa misma carpeta.
- `tmp_codex/salidas/verificar.sh` repite las comprobaciones, incluida la identidad de las capturas.
- `tmp_codex/salidas/cotejo.py` coteja 11 recibos y reconstruye en JSON de prueba seis acumulados, validando los fragmentos contra la base y los identificadores de blob del diff.
- `tmp_codex/salidas/correr.sh`, `pruebas.mjs` y `residuo.sh` prueban herramientas, reloj, tablero, contratos y cierre del ensayo.
- `tmp_codex/salidas/contrastes.sh` y `contrastes.cjs` ejecutan los controles de fechas, artículos, gasto, planes y pilotos.
- `tmp_codex/salidas/web.sh`, `web.cjs` y `qr.txt` prueban el informe descargable, el segundo factor y la matriz sintética.
- `tmp_codex/salidas/evidencias.sh`, `cierres.mjs` y `carga.mjs` contrastan cierres, selección explícita, gancho, Compose, costes, emisor y medidas.
- `tmp_codex/salidas/*-normal.txt`, `*-aislado.txt`, `fin-*.txt`, `cotejo.txt`, `verificacion.txt` y demás salidas contienen los resultados y controles. Sin cambios versionados, de índice, rama, marca ni projectmem.

## Encontrado

Las órdenes parten de la raíz con `export TMPDIR="$PWD/tmp_codex" GIT_OPTIONAL_LOCKS=0` y `s=tmp_codex/salidas`. El rc 0 de una sonda de observación significa que pudo ejecutar la comparación. Los defectos se reconocen por el resultado mostrado. En las simulaciones, los procesos, Git y Docker que podrían modificar el entorno se sustituyeron por dobles en memoria. Para reproducir antes de retirar este worktree, ejecutar `/bin/bash "$s/verificar.sh" > "$s/verificacion.txt" 2>&1`. Los datos necesarios para repetir cada caso se describen a continuación.

### A17-01 · P2 · Se pierde tiempo despierto antes de un único reposo

`c9c7941`, `herramientas/lib/reloj.mjs:26-32,39-40,47-51`, `herramientas/codex.mjs:260-261`, `herramientas/pesado.mjs:25,344-347` y `docs/conocimiento/paginas/cola-pesados.md:36-42`. La promesa de exactitud con un reposo no se cumple. El intervalo anterior al reposo siempre se recorta al umbral, incluso si hubo un único reposo bien identificado. Un reposo más corto que el umbral se cuenta entero como actividad.

Prueba con `GIT_DIR=/nonexistent node "$s/pruebas.mjs" > "$s/reloj-comprobacion.txt" && grep -E "umbral|medido|vencido" "$s/reloj-comprobacion.txt"` o consultar `pruebas-aislado.txt:1-45`, rc 0. Inyectar ambos relojes inicialmente a cero, avanzar a 10.840.500 ms, devolver el único reposo de 40.000 a 10.840.000 y revisar un plazo de 30.000. Frente a 40.500 ms despierto se obtienen **3.500 y 15.500**, ambos con `vencido: false`. Controles con 40.500 sin reposo y tres horas de reposo puro dan 40.500 y 0. Dos segundos de reposo puro dan 2.000. El defecto de #0071 se acota en los ejemplos originales y persiste con un bloqueo seguido de suspensión. No medí un Mac dormido.

### A17-02 · P2 · Un recibo anterior puede retirar el árbol de un reencargo

`2afe42f`, `herramientas/codex.mjs:61-79,142-156,174-180`, `herramientas/lib/codex.mjs:307-323,346-349` y `.gitignore:10`. Cada recibo se filtra de forma independiente. La revisión del antiguo sigue habilitando retirar la misma pareja rama y ruta si un recibo posterior aún no se revisó. La comprobación final descarta el directorio de recibo y solo vuelve a mirar integración, rama y bloqueo. Un árbol limpio puede contener el resultado ignorado del nuevo encargo.

`GIT_DIR=/nonexistent node "$s/cierres.mjs" | sed -n '1,7p'`, rc 0. Dos recibos de A15 en días sucesivos, rama integrada `codex/a15`, árbol limpio en `/a15`, segundo sin revisión, sin lanzamiento activo. `motivoReutilizacion` devuelve `null`. El cuerpo de cierre registra **`reutilizada worktree remove /a15, branch -d codex/a15 avisos 0`**. Con rutas distintas solo intenta retirar la antigua. Con cambio de rama o bloqueo no pide retirada. El generador automático usa numeración creciente y rechaza una rama de auditoría viva. El caso simula reutilización por preparación ordinaria o recreación de la misma pareja. No observé una pérdida real. Dar precedencia al recibo vigente antes de cerrar.

### A17-03 · P2 · D18 pierde la denegación con la ruta del envoltorio

`3a73ca5`, `herramientas/lib/ganchos.mjs:9-10,16-28,33-44`, `herramientas/lib/normas.mjs:60-63`, `herramientas/gancho.mjs:290-293` y `docs/conocimiento/paginas/ganchos-codex.md:13-18`. Solo se extrae el nombre de archivo del token de Git. Los envoltorios se buscan por igualdad literal, por lo que las rutas de ejecutables estándar cambian la decisión.

`GIT_DIR=/nonexistent node "$s/cierres.mjs" | tail -4`, rc 0. Envié al gancho real cuatro entradas JSON de Bash con el mismo texto de commit sin verificación. `LANG=C` y `env LANG=C` devuelven `deny`. Con `/usr/bin/env LANG=C` y `/usr/bin/nice -n 1` da **`rc 0 sin respuesta`** en ambos. El control de lectura en `pruebas-aislado.txt:46-51` sigue permitido. Son cadenas de prueba, sin ejecutar la orden representada. #0095 se corrigió para la asignación original. Falta cubrir la ruta del envoltorio en el analizador compartido.

### A17-04 · P2 · La cola puede ofrecer la apertura sin la reparación de MFA ni el QR

`35fa2b3`, `herramientas/tarjetas.json:54-56,61-62,173-174,184`, `herramientas/lib/tarjetas.mjs:128-130` y `docs/superpowers/plans/2026-12-12-motor-expedientes.md:92-105`. El QR espera a B y a BASE correctamente. Ninguna de las tres nuevas entregas es antecesora de los recorridos, el ensayo o la apertura. Los recorridos solo esperan a la interfaz y a la recuperación original devuelta por fallo de confirmación. El tablero podría dar por suficiente una comprobación anterior a la reparación.

`GIT_DIR=/nonexistent node "$s/pruebas.mjs" | grep 'ofrecida'`, rc 0. En una copia por destino se marcan hechas solo sus antecesoras, conservando los demás estados. `validarTarjetas` acepta todas. Para `G-MFA-RECORRIDOS`, `P6-ENSAYO`, `E5-BETA` y `P6-APERTURA` sale **`ofrecida true G-MFA-UI-RECUPERACIONB=en-curso G-MFA-QR-BASE=pendiente G-MFA-QR=pendiente`**. El control de F6 y E5 sí exige `F0-BATERIAS=hecha`. Es un defecto de dependencias. En la cola actual aparece BASE y no se ofrece aún la apertura. Enlazar la comprobación final de MFA con las entregas exigidas o hacer explícita la condición de exclusión.

### A17-05 · P3 · Un cierre fuera de plazo aún puede devolver éxito

`c9c7941`, `herramientas/codex.mjs:267-272,339-349`, `herramientas/pesado.mjs:279-292`, `docs/conocimiento/paginas/cola-pesados.md:31-42`. En el lanzador la revisión final ya marca el vencimiento de #0074, pero el código devuelto depende de que se iniciara el corte. En pesado se devuelve el código del hijo al ver el grupo vacío antes de comprobar el tiempo transcurrido.

`GIT_DIR=/nonexistent node "$s/pruebas.mjs" | grep 'cierre 8s'`, rc 0. Ejecuté las funciones extraídas de HEAD con reloj y procesos simulados. El cierre limpio llega a los 8 s, plazo 6 s, antes de despachar el temporizador. Salen **`rc: 0, vencido: true`** en el lanzador y **`codigo: 0, forzado: false`** en pesado, cuya salida documentada por límite es 124. Un consumidor del código de salida puede aceptar un plazo incumplido. La prueba fuerza ese orden de eventos y no estima su frecuencia.

### A17-06 · P3 · La conversión a milisegundos se valida después de arrancar al hijo

`c9c7941`, `herramientas/lib/codex.mjs:353-361`, `herramientas/codex.mjs:247-248,257-262,279-282` y `herramientas/lib/reloj.mjs:58-59`. El nuevo lector acepta segundos finitos cuyo producto por mil desborda. El error ocurre después del arranque y antes del bloque de limpieza del vigilante.

`GIT_DIR=/nonexistent node "$s/pruebas.mjs" | grep 'spawn simulado'`, rc 0. Con `--timeout 1e306` sale **`plazo inválido: Infinity ms (se requiere positivo y finito) spawn simulado 1`**. No creé un hijo real. La falta de validación previa está probada. Que quede vivo en una ejecución concreta es una sospecha. Aplicar la validación del producto que ya usa `herramientas/pesado.mjs:387-391`.

### A17-07 · P3 · Una selección explícita vacía se convierte en lote automático

`2afe42f`, `herramientas/auditar-claude.mjs:66-76,93` y `docs/conocimiento/paginas/auditorias-claude.md:33-34`. Se confunden la ausencia de la opción y la ausencia de su valor. Si el valor llega de una variable vacía se puede omitir el dictamen o seleccionar un lote ajeno al pedido.

`GIT_DIR=/nonexistent node "$s/cierres.mjs" | grep '^push'`, rc 0. Ejecuté la selección de la CLI en memoria con historial y revisor simulados. Un commit de pruebas explícito devuelve 2, como exige #0097. Tanto `["--commit"]` como `["--commit",""]` devuelven **`[ 'origin/main..HEAD' ] rc 0 revisores 0`** en un lote vacío. La opción sin valor debe dar error de uso antes de elegir rango. Sin push ni invocación a Claude.

### A17-08 · P3 · El ensayo sintético certifica limpieza con un inventario fallido

`f059425`, `docs/evidencia/2026-12-14-pgvector.md:89-91,95-107`. Con `set +e` se concatenan tres inventarios sin comprobar sus códigos. Un error con salida estándar vacía equivale a ausencia de residuos.

`GIT_DIR=/nonexistent /bin/bash "$s/residuo.sh"`, rc 0. Se extrae `fin_prueba` y su trampa del documento. El doble mantiene idéntico el principal, devuelve listas vacías y falla solo en `volume ls` con rc 1. Se observa **«fallo simulado al listar volúmenes»** seguido de **«db, arranque y volumen intactos, cero contenedores, redes y volúmenes del ensayo»**. No se demuestra que quedaran recursos. El guion de la carga completa de 0a1c00b sí conserva un código de error ante este fallo.

### A17-09 · P3 · El resumen del art. 51.4 omite las condiciones de abstención

`18bc5fd`, `docs/conocimiento/paginas/conservacion-y-recuperacion.md:15-16` frente a `docs/empresa/fuentes/2026-12-14-conservacion-antecedentes.md:9` y `docs/superpowers/plans/2026-12-13-despacho.md:76,80-82` de `5c4b6f1`.

`sed -n '15,16p' docs/conocimiento/paginas/conservacion-y-recuperacion.md`, `sed -n '9p' docs/empresa/fuentes/2026-12-14-conservacion-antecedentes.md` y `sed -n '76p;80,82p' docs/superpowers/plans/2026-12-13-despacho.md`, rc 0. La página afirma «obliga a abstenerse ante un antiguo cliente». La ficha circunscribe la abstención a actuar para el nuevo cliente si hay riesgo para el secreto o ventaja indebida. El plan sí ordena mostrar «posible conflicto». Restituir las condiciones en la página evita trasladar a producto una exclusión automática. La discrepancia es documental, sin prueba de un rechazo automático actual.

### Contraste individual y motivación

| Commit | Decisión y evidencia |
| --- | --- |
| `193e8dc` | Llevar la residencia UE y el límite de gasto al plan concuerda con D12 y D9. Solo se permite el dominio global para preguntas públicas de desarrollo. E5 exige acreditar la residencia antes de la primera pregunta real. El sublímite se concreta en 2afe42f. |
| `46339cb` | Es razonable aislar el perfil y devolver C. En ambas etapas C aceptó selección 2/0 por anulación o derogación y 2/2 con título distinto. Al usar la caché la variante perdió ambas evidencias. |
| `133fced` | La reparación D exige identidad de ficha, reparto y preservación del conector. Los tres contrastes anteriores fallan donde corresponde en D y la caché vuelve a dar 2/2. |
| `c9c7941` | El mínimo entre máximos de tickets vivos y la validación de máximos corrigen #0070 y #0073 en clientes actualizados. Se reconoce el límite con versiones antiguas. #0072 rechaza texto y #0074 marca el cierre tardío. Persisten A17-01, 05 y 06. |
| `f059425` | Los parches aprobados de Compose y portada coinciden byte a byte con 11367b0 y 28a784a. El perfil ordinario conserva solo db. La portada conserva la cita y retira el enlace si falta, se duplica o cambia la versión. La recarga documenta 528.303 → 528.315 y 673.221 → 673.234, diferencias +12 y +13. Ver A17-08. |
| `2afe42f` | Funcionan los controles originales de rama cambiada, bloqueo, otro árbol, JSON ilegible y commit no admisible. Falta de INICIO se omite en silencio, JSON roto produce un aviso y el resto continúa. F6 y E5 esperan al juez, F0-FUENTES sigue en curso y las tres F5 esperan. Se aclaran 10/60/15 € por palanca y el total de 200 USD contabilizado como 170 €. Ver A17-02 y 07. |
| `3a73ca5` | El control sobre la asignación de idioma ya deniega la orden. A17-03 delimita el alcance de los envoltorios. |
| `141d59b` | El cambio por componentes corrige el falso externo. Con `/repo/tmp_codex`, `/repo/..datos` y `/respaldo` elige el último. Las pruebas incluyen un hermano de prefijo común y el rechazo de candidatos internos. |
| `819eb63` | D concuerda con eaf0847. Los pares idénticos siguen admitidos. El encargo separado P2 calcula sin publicar una oferta. Con 1, 2 y 10 plazas se obtienen 3.900, 7.900 y 31.100 céntimos. La prueba iniciada el 20/02/2024 termina el 05/03/2024, sin conversión automática. |
| `0a1c00b` | Cinco huellas verificadas. La estimación en tres réplicas da 27.178.020 y 104.899.635 microeuros para artículo y redactor. No cabe asumir que esos pares completos entren en 10 y 60 €. El documento distingue previsión, medición por réplica y parada previa bajo D3. Las 62 muestras dan 72–81 % libre, salto máximo de 4 s y pico de 5.368.713.216 B. Los registros de 200 y 500 vecinos dan 2 y 30 descensos, con 5/5 coincidencias de los diez primeros en ambos ensayos. |
| `2f47a9c` | El cierre de #0090–0092 se sostiene en el parche integrado y las sondas C/D. HEAD conserva las dos omisiones de #0089 al comparar la referencia de 105 casos v1.1 con la salida del filtro. |
| `c770e23` | La devolución de FECHAS se sostiene. Tanto el vencimiento como el intervalo de setiembre devuelven 2021-04-12 y el complemento «artículo del texto» devuelve null. El protocolo de pilotos da 10 plazas, 20 hojas y cuatro semanas de diez filas. No acredita captación ni resultados comerciales. |
| `8a9b038` | El encargo B aborda los tres contrastes anteriores. B devuelve null, null y 2021-04-12, pero la comparación con «ahora» acepta 2023-05-17 y el complemento «presentación de cuentas» se rechaza. |
| `0fe8494` | El encargo C exige una sola referencia independiente de la materia. La corrección de esos dos ejemplos se observa. El patrón sugerido de sustantivo en «ción» y plural sigue admitiendo «reprogramación de pagos». El rechazo posterior está fundado. |
| `dbf14b6` | Pedir trazabilidad por réplica sin sustituir el libro es coherente con D3. La primera entrega E permite que la etapa elegida antes de esperar sea distinta de la emitida. Con cliente y cobro simulados cambia de 4.000 a 2.000 tokens y emite el sistema del plan, pero informa `redactor 4 true positiva []`. |
| `6fe63b3` | Reproduje en jsdom sobre A los siete 503 con DELETE al cancelar. En alta permanecen campo, clave y cancelación. Tras cerrar y reabrir, quedan 10 códigos y 10 nodos con texto. Es fundada la retirada inmediata y el control por apertura exigidos en B. |
| `f636e8e` | Manifiesto y lockfile fijan uqr 0.1.3. El módulo instalado declara MIT sin dependencias de ejecución y su SHA-256 es `7f0e61c2f13bb3724edee7bfb876e13c54ac9ee4fcfa283c9fa93cfb1241c325`. No se conectó la interfaz. |
| `35d9ecf` | La base QR separa generación local y conexión. Repetí el bloque con el módulo instalado. Correos ficticios de 23, 21 y 254 caracteres producen lados 57, 57 y 85 con 1.248, 1.270 y 2.950 módulos negros, borde y reconstrucción exactos. El correo ligado al reto sigue pendiente de la conexión. |
| `35fa2b3` | La tabla y las definiciones pasan la comprobación. El QR depende de B y BASE. Falta el enlace posterior de A17-04. |
| `18bc5fd` | Distingue la decisión provisional de las obligaciones legales. El servidor actual impide restablecerse a sí mismo o a miembros con varias pertenencias en `web/lib/cuenta/recuperacion.ts:51-85`. El certificado, NIF previo, espera de 24 h y avisos son diseño pendiente. Ver A17-09. |
| `e46a692` | EB exige cotejar el sistema en cada emisión, incluida la vía de reintento. El caso de E justifica la reparación. En FECHASC los pagos devuelven 2024-06-30, el intervalo «de entonces a» devuelve 2023-05-17 y cambiar permiso por licencia pasa de fecha a null. Se sostiene la devolución aun pasando las 105 referencias de evaluación. |
| `5c4b6f1` | El plan concreta mínimo cifrado por despacho, permisos, aviso de posible conflicto, invalidación y purga. Configuración de 5 a 10 años y 6 por defecto es decisión de producto. La ponderación del tratamiento activo queda pendiente de la puerta legal. |

**Observaciones y límites.** La ficha de conservación, líneas 24–26 y 58–62, atribuye los diez años a documentación de diligencia y operaciones, con acceso restringido tras cinco. Esa evidencia por sí sola no acredita mantener diez años de cotejo ordinario. La página distingue el índice activo por interés legítimo del expediente bloqueado. Conservar esa separación y justificar finalidad, necesidad y accesos en la revisión legal. No afirmo un tratamiento ilícito observado. También quedan pendientes el soporte de certificados y la identidad previa de miembros sin NIF. El ejemplo de portada y los dos contratos comerciales son entregas locales. Las cifras de la batería miden el filtro con la referencia propuesta, sin comprobar vigencia jurídica, generación real del plan o exactitud de la respuesta.

## Órdenes ejecutadas

El diario `tmp_codex/salidas/ordenes.txt` incluye los bloques de inspección y prueba, órdenes literales y rc de cada bloque. Los guiones citados contienen las órdenes individuales de cada tanda. La escritura del diario y de este recibo se hace con `cat` en las rutas permitidas. Las lecturas de AGENTS, mapa, D33, encargos, auditoría cruzada, skills, fuentes, planes y recibos se hicieron mediante `head`, `tail`, `sed`, `rg` y `grep`. Las búsquedas iniciales sin coincidencia para un módulo de carriles separado, un glob de fechas, decodificadores externos y una ruta antigua de Next se resolvieron leyendo las rutas del checkout. No se usaron como pruebas favorables.

| Orden desde la raíz | rc y salida resumida |
| --- | --- |
| `git rev-parse HEAD`, `git status --short`, `git log --reverse --format=%H "$a..$b"` | 0 cada una. HEAD fijado, limpio, 36 commits. Variables a y b en verificar.sh. |
| `while read -r h; do git show "$h" > "$s/${h:0:7}.txt" || exit 1; done < "$s/pendientes.txt"` | 0 en cada uno de los 22 OID. Segunda pasada con `cmp` idéntica en los 22. |
| `git diff --check "$a..$b" -- herramientas docs/conocimiento web/package.json web/pnpm-lock.yaml` | 0 en esas rutas. |
| `node herramientas/tarjetas.mjs comprobar`, `node herramientas/tarjetas.mjs siguientes`, `node herramientas/saber.mjs lint` | 0 cada una. 26 páginas, avisos por CLAUDE.md 40/40 y DECISIONES 30/30. |
| `python3 -B "$s/cotejo.py"` | 0. 11 huellas de encargo y diff contrastadas, cinco parches iguales al diff íntegro del commit de integración. En cotejo.txt los booleanos indican si la revisión imprime literalmente la huella de RESULTADO y la de codex.diff. |
| `/bin/bash "$s/correr.sh"` | 0. `node --test` de ganchos, normas, reloj y auditar-claude 65/65. Selección de codex, tarjetas y pesado 9/9. Otras 65/65 y 9/9 con `GIT_DIR=/nonexistent`. `pruebas.mjs` y `residuo.sh` rc 0 en ambos entornos. Los 11 ENCARGO pasan el comprobador estático sin ocupaciones externas. |
| `/bin/bash "$s/contrastes.sh"` | 0. `node "$s/contrastes.cjs" <fechas, web, F4-PALANCASC, F4-PALANCASD o F4-PALANCASE>` rc 0 en cada ejecución y salidas idénticas con y sin Git. Tipos transpilados en memoria, índice, cliente y libro simulados. |
| `/bin/bash "$s/web.sh"` | 0. QR, portada y estados rc 0. Reapertura rc **1 esperado** dos veces sobre A devuelta, por redirección, lote y diálogo. Salidas de cada par idénticas. |
| `/bin/bash "$s/evidencias.sh"` | 0. Cierres, dos configuraciones de Compose, cálculo de costes y emisor de tres filas rc 0 en ambas modalidades. 18.615 bytes, SHA-256 `92dabaaeb89a9e5ea41df7ca8bd136d2c6452141c0b48649d6ed346ff9f689c3`. |
| `shasum -a 256 docker-compose.yml`, `shasum -a 256 web/node_modules/uqr/dist/index.mjs` | 0 cada una. Coinciden con las huellas citadas en los ensayos. |
| `/bin/bash -n docs/evidencia/2026-12-14-pgvector-carga.sh`, `node --check` de pgvector-carga.mjs, palancas-t57.mjs y palancas-gasto.mjs, `node "$s/carga.mjs"` | 0 por orden y modalidad. Recálculo de muestras y vecinos en `carga-aislado.txt`. |
| `/bin/bash "$s/verificar.sh" > "$s/verificacion.txt" 2>&1` | 0. Recaptura, cotejo, cuatro tandas, sintaxis, recálculos y comparaciones correctos. `git diff --exit-code HEAD -- .` y `git status --short --untracked-files=all` rc 0, salida vacía. |

Incidencias de instrumentación registradas en el diario. Primer intento de `pruebas.mjs` rc 1 por omitir el directorio personal del contexto simulado. Primer `web.sh` rc 1 por un array vacío bajo Bash con `set -u`. Ambos se corrigieron solo en salidas. En la primera exploración de fechas y gasto, rc 0, el reloj fijo también desplazaba preguntas sin fecha y la petición pequeña no activaba el contador. Descarté esas mediciones, usé el reloj por caso con historial de usuario y cambié la petición antes de esperar la promesa según la revisión de E. Las salidas comparadas de las sondas llevan sufijo `-normal` y `-aislado`.

El control final de estructura con `python3 -B` y la comparación de salidas con `cmp` dieron rc 0. Se comprobaron los cinco apartados, las 22 filas en orden, los nueve hallazgos y la última línea.

Siguiente paso: Coordinación puede avanzar D33 hasta 5c4b6f1 tras revisar, asignar los nueve hallazgos a Claude sin duplicar incidencias y pedir su verificación independiente en la siguiente auditoría.
