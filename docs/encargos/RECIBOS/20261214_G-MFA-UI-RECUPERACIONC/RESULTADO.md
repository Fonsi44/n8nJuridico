# G-MFA-UI-RECUPERACIONC · Carril E

Trabajo en `codex/mfa-ui-recuperacion-c` sobre `a0cca13f18995dc9abd400bfb1fe5dc7c417417a`. El índice recibido de B sigue intacto. Los cambios de C están fuera del índice. Sin commit ni operaciones de integración.

## Skills usadas

- `superpowers:systematic-debugging` para separar las carreras de entrega, la vida de las referencias DOM, las desconexiones de React y la omisión de jsdom.
- `superpowers:test-driven-development` para las sondas iniciales y los ciclos de rojo y verde antes de modificar cada fuente.
- `superpowers:verification-before-completion` para repetir las comprobaciones sobre los bytes finales y cotejar los informes de mutación.
- Leí el ámbito de `encargo-codex`. Está dirigido a quien prepara el encargo y excluye al ejecutor. No lancé otro encargo, integración ni cierre de sesión del coordinador.

## Bloqueado

- La orden monolítica de mutación de SegundoFactor agotó dos veces el límite de 280 segundos con cola. La comprobación completa se acreditó mediante dos tramos disjuntos. El diagnóstico adicional de los agotados de esa fuente dio rc 1 por el umbral del subconjunto. Más abajo figuran ambos resultados.

- En jsdom queda un caso de seis en `transitorio.sh`, `dos_contenedores`. Si se retira el padre y después se vacía antes de recibir los registros, el observador del diálogo deja de recibir la retirada de la lista. El control aislado, sin datos, dio tres registros en cada orden y una frente a cero retiradas de la lista. Inferirla por la desaparición de un contenedor vacío también marcaría el control negativo. La comprobación decisiva queda en Chrome.
- PENDIENTE DEL COORDINADOR conforme al encargo. Ejecutar `/bin/zsh -e "$c/transitorio-chrome.sh"` sin red y exigir 0 fallos de 18, build en base efímera y puertos reservados, Playwright de cuenta y completo sin trazas, control sintético nativo, entrada en frío y cruces de promesas y diálogos de B. Solo listé los recorridos. No abrí puertos ni lancé servidores. Siguen D7 y D33 y la revisión independiente de Codex indicada en sustitución de D32.

## Cambiado

- `web/componentes/cuenta/Equipo.tsx` reúne la apertura por integrante y la entrega aplazable de la invitación en un estado común, con prioridad para restablecer y recuperación expresa.
- `web/componentes/cuenta/SegundoFactor.tsx` vacía cada Text antes de retirarlo, distingue pausa de desmontaje y mantiene la invalidación de cada apertura mientras está oculta.
- `web/pruebas/cuenta-equipo-mfa.test.tsx` cubre órdenes independientes de clic, entrega y reset bajo StrictMode, foco, exclusión, recuperación y descarte.
- `web/pruebas/cuenta-mfa-ui.test.tsx` comprueba hojas retenidas, salida, pausas, escucha, revocación, trabajo asíncrono y nuevo montaje con datos sintéticos.
- `web/recorridos/cuenta.spec.ts` inspecciona adiciones y retiradas, añade el control nativo de 18 combinaciones y conserva las tres comprobaciones de fuentes y anchura y las de accesibilidad sin las capturas manuales.

## Encontrado

### Procedencia y alcance

El HEAD, la rama, el SHA-256 de `git diff --cached --binary HEAD` y los cinco nombres coincidieron. `git diff --quiet` inicial dio 0 y no había otros archivos sin seguimiento. La huella del índice antes y después fue `d73001bd9acb9396016fab3bd86134ca97a94736edf4b2747938e95e0688e23f`. Se cotejaron las siete sondas, el encargo y la revisión negativa de B. Los informes de B sirven solo de referencia. Los cinco precheck del principal no señalaron avisos.

Leí AGENTS.md, docs/README.md, Plan 3 (82-106), spec (240-245), D7, D27, D33, D35, trampas-encargos (43-55), el recibo de B, las guías locales de componentes de cliente y navegación de Next, los puntos de transacción y sesión y las referencias de diálogo, invitaciones y utilidades del recorrido. No cambié servidor, comprobaciones de origen, permisos, respuestas ajenas, sesiones, QR, dependencias ni el resto de la web. Sin fuentes externas, API de pago ni lectura del fichero de entorno.

### Evidencia y decisiones

- #0108. Al resolver antes del render, consultar el DOM dejaba pasar dos diálogos. Las actualizaciones funcionales de Equipo conservan la invitación aunque cambie el orden de procesamiento. La apertura del miembro impide insertar la invitación y la deja para «Mostrar invitación creada». La identidad incluye un turno nuevo incluso para la misma persona. Se comprueba que sigue siendo el recurso elegido y se impide apilar desde el fondo. Al iniciar explícitamente otra emisión se descarta la anterior. La entrega se encola antes de reset para que una invalidación síncrona durante reset gane.
- #0109. La función serializable comprueba el estado inicial, los nodos añadidos y retirados y sus descendientes con el selector de la lista del reto. Conserva solo el indicador del hallazgo. Drena pendientes y desconecta al terminar. El recorrido descarta el handle incluso si falla. Los controles cubren notificación normal y drenaje inmediato, contenedores vacíos, listas distintas, ajenas y ausencia. Sin capturas, vídeo, trazas ni volcado del árbol.
- #0110. Quitar hijos dejaba texto legible en referencias antiguas. Cada conexión crea una hoja propia que vacía antes de desvincularla. La reaparición válida crea hojas nuevas. Se conserva la selección en el alta y la reinscripción, la copia explícita y el acuse. El alcance es el DOM, sin garantía de borrado de cadenas en memoria de JavaScript.
- #0122. En la versión local de React, al ocultarse se desconectan los efectos de disposición y se pueden desconectar los pasivos. El de inserción se limpia al eliminar de verdad, también si estaba oculto. Lo contrasté en `react-dom-client.development.js` (eliminación, desaparición y desconexión pasiva) y con las pruebas. Registro por instancia al disponer de la raíz, retirada definitiva en la limpieza de inserción sin actualizar estado ahí. La escucha de teclado sigue la visibilidad. Antes de reponer hojas o foco se drenan las mutaciones de open, incluso si se repuso en la misma tarea. Pagehide o pérdida de open invalidan esa apertura y abortan el trabajo pendiente. Pageshow no la reactiva.
- En una pausa válida se conserva el lote sin guardar y se inicia la preparación una sola vez. La preparación puede terminar oculta. Un rechazo de sesión durante la pausa concluye localmente. Una operación con posible efecto ya aplicado y sin entrega segura queda incierta, sin repetirla ni borrar la sesión. La copia pendiente no publica el aviso de una conexión anterior. No se cancela una escritura que el navegador ya haya aceptado.

### TDD y verificación

- Primer rojo de las dos suites de interfaz, 62 fallos y 335 aciertos. Cinco de exclusión, cinco de hojas al continuar, 26 de retirada de clave y 26 de pausas y entregas tardías. Las sondas de reentrada también fallaron antes de cambiar el observador. Primer verde de interfaz, 397 de 397. El primer lint detectó complejidad y uso de refs. Se corrigieron sin desactivar reglas.
- Segundo rojo, cuatro fallos de 401 con reconexión inmediata y pausa antes del inicio. Tras drenar los registros antes de escribir y diferenciar inicio y conexión, 401 de 401.
- El primer foco dejó 529 de 530. La guarda de la invitación impedía la reemisión explícita ya probada. El rojo de reset dejó dos fallos de 72 incluyendo salida durante reset. Tras corregir ambos escenarios, 443 de 443 en los tres archivos de interfaz. No se relajaron expectativas anteriores.
- Sobre la entrega final, foco de cinco archivos 533 de 533 y suite de 66 archivos 1199 de 1199. Typecheck, lint y build locales dieron 0. La compilación generó 27 páginas estáticas.
### Mutación por fuente

Stryker en exclusiva, sin cambiar la configuración de web. El intento completo de SegundoFactor alcanzó 364 de 565 al vencer el límite de la orden, rc 124. Se conserva `mut-SegundoFactor.txt` y se excluye ese intento. Antes de que Stryker escribiera el informe siguiente se comprobó el campo `source` byte a byte y se guardó cada JSON válido con nombre distinto bajo `tmp_codex/salidas`. El informe que seguía en disco al agotar el primer intento pertenecía a Equipo. No se reutilizó.

Instrumentación estática de cada TSX final con `@stryker-mutator/instrumenter` 10.1.1, `mutate: true`, opciones de mutador de `web/stryker.config.json` y valores por defecto para ignorers, excludedMutations y plugins. Comparé por multiconjunto los extremos de ubicación, nombre de mutador y SHA-256 de la sustitución. Único ajuste de base, sumar uno a líneas y columnas del Instrumenter. La huella del archivo también coincide con la de la instrumentación. Equipo 261 de 261 y SegundoFactor 296 de las líneas 1–436 más 269 de 437–621, 565 de 565. En ambos casos, cero ausencias y cero extras. Los tramos no se solapan. Se conservan `estatica-Equipo.json` y `estatica-SegundoFactor.json`.

| Fuente o tramo | Killed | Survived | NoCoverage | Timeout | RuntimeError | CompileError | Ignored | K/(K+S+NC) | K/(K+S+NC+T+R) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Equipo | 181 | 16 | 1 | 2 | 0 | 61 | 0 | 91,41 % | 90,50 % |
| SegundoFactor 1–436 | 188 | 18 | 0 | 0 | 1 | 89 | 0 | 91,26 % | 90,82 % |
| SegundoFactor 437–621 | 152 | 8 | 0 | 19 | 0 | 90 | 0 | 95,00 % | 84,92 % |
| SegundoFactor completo por tramos | 340 | 26 | 0 | 19 | 1 | 179 | 0 | 92,90 % | 88,08 % |

El umbral de D27 y 8g se comprueba por archivo. Ambas fuentes superan el 85 % con las dos fórmulas. No se suman los agotados al numerador. No se mezclan informes de repeticiones ni se descartan supuestas equivalencias.

- `estados-Equipo.txt` y `estados-SegundoFactor.txt` contienen los siete recuentos por línea de inicio, seguidos de columna, estado, mutador, tramo e ID de los supervivientes, sin cobertura, agotados y errores de ejecución.
- Equipo conserva supervivientes en 38, 56, 136, 227, 232–233, 237, 244, 288, 296, 311, 321–322 y 351. Sin cobertura en 56. Variar la dirección del contador en 311 mantiene turnos distintos en el uso normal, posible equivalencia. Las guardas de fondo, identidad y avisos merecen revisión, sin asumir equivalencia.
- SegundoFactor conserva supervivientes en 65, 102, 106, 113, 150, 152, 177, 183, 195, 227, 328, 344, 347, 404–405, 420, 452, 494, 506, 508, 565, 574 y 594. El error de ejecución de la línea 20 afecta al discriminante del esquema. Entre los supervivientes hay cambios de foco, atributos, avisos y guardas. Una ref estable o el vaciado al desmontar pueden enmascarar cambios en dependencias o en el orden de limpieza. No acredité equivalencias.
- Repetición diagnóstica en exclusiva de los agotados de Equipo, líneas 13 y 174. Ambos pasaron a Killed. Otros dos mutantes incluidos también dieron Killed, rc 0.
- Repetición diagnóstica en exclusiva de los 19 agotados de SegundoFactor y de la línea 20, rc 1. Por clave exacta reaparecieron los 19, con 13 Killed y 6 Survived en 442, 446, 550, 559, 572 y 590. Se incluyeron además 8 Killed, 4 CompileError y 1 RuntimeError. El subconjunto aislado dio 21/27 (77,78 %) y 21/28 (75,00 %). No acredita una fuente completa. Queda como riesgo la sensibilidad de las pruebas a las inicializaciones, las dependencias de efectos y la desconexión del observador, aunque las pruebas de comportamiento sí verifican la invalidación y la retirada de escuchas.

### Entorno y comprobaciones finales

Playwright listó 10 pruebas de cuenta y 160 en total en 32 archivos, rc 0 en ambos listados. Los dos diff --check dieron 0. El estado final solo presenta las cinco rutas permitidas en Git.

Inventario de PostgreSQL, solo consulta de nombres temporales. Antes y después hay 52 esquemas con el prefijo del proyecto, 52 comunes, cero nuevos y cero desaparecidos. Las listas `antes-db.txt` y `despues-db.txt` son idénticas. Las instantáneas no permiten descartar actividad concurrente intermedia. No se atribuyen al encargo los esquemas preexistentes y no se retiró ninguno. No hay residuo nuevo de BD observable.

Quedaron dos directorios locales ignorados de Stryker en `web/.stryker-tmp/`, `sandbox-Eyzjb9` y `sandbox-3aSr0s`. Ambos son de fonsi y las horas coinciden con las dos interrupciones. Informo a coordinación sin retirarlos. El segundo intento completo llegó a 81 de 565, rc 124. Se conserva `mut-SegundoFactor-completo.txt`. El JSON previo de la repetición diagnóstica no se aceptó como informe de ese intento.


### Sondas

Cada columna de rc corresponde a una ejecución separada en zsh. Las huellas se comprobaron de nuevo antes de la serie final.

| Guion | Antes | Intermedia | Final | Recuentos |
|---|---:|---:|---:|---|
| previa-1 | 0 | 0 | 0 | 12 inciertos con 00010 y 0 DELETE. Dos rechazos definidos con 10100 y una cancelación expresa cada uno |
| previa-2 | 0 | 0 | 0 | 8 abortos, 0 filas al continuar, reapertura del mismo integrante en ambos órdenes |
| previa-3 | 0 | 0 | 0 | 4 controles de sensibilidad |
| transitorio | 1 | 1 | 1 | 2 de 6 fallos al inicio, 1 de 6 al final. Pasan vaciada y controles |
| avisos-nodos | 1 | 0 | 0 | 10 grupos con fallo al inicio, 0 al final. Una solicitud, de dos diálogos y un campo a un diálogo y cero campos en las carreras. Cero hojas con valor tras la salida |
| pausa-segundo | 1 | 0 | 0 | 8 grupos con fallo al inicio, 0 al final. De diez hojas retenidas a cero y de diez filas restauradas tras invalidar a cero |

### Huellas SHA-256

Los nombres sin directorio de las sondas corresponden a los guiones del principal y los del recibo a la carpeta de B. El fichero de detalle es `tmp_codex/salidas/huellas-inicio.txt`.

| Archivo | Entrada | Final |
|---|---|---|
| `web/componentes/cuenta/Equipo.tsx` | `507c2336e9e45621e76b61f55d4ec4b16075c1ea018c3aece0bc284186c21bd3` | `45302725a18317583bc3f3298c8f69ea9744f2f9cc7651ef4abe0f70efe505f6` |
| `web/componentes/cuenta/SegundoFactor.tsx` | `7714be719f23a14a0d669cf1747f073a9b2fa9c1d3a0fbf225f4aacb7db56777` | `ab44409fe7af3ab5fa8b43abc5ae6923757eb3be56a9b30a78b682fdbdd34592` |
| `web/pruebas/cuenta-equipo-mfa.test.tsx` | `eb450248a6fa7771a823b5408bbccd889d39706979501c045ca0ec16c3bad069` | `305edb276c6767f7b93c275d147f9486f62874fb95cc8d5c40b99dcbb8ce7b16` |
| `web/pruebas/cuenta-mfa-ui.test.tsx` | `d92bc76a118f963079a1fc4ba022fa4b379fc200d235c11ab70850c10322e71f` | `dcda1865a362cce362bec5fb9276c4a7178f2307b821adb56bbe3e76c96c0111` |
| `web/recorridos/cuenta.spec.ts` | `7c7a49b5f63bd6ec7c461d2538aff484ca58c9bbb8184a5648c914d462ac08b7` | `c5cf0b69979e7417b5a6d4398c800506b9c245e6a50b5a4256a3c0f596a4a032` |

~~~text
aaf72339aa0fdcf5bb2331223ca84f46d3e2d3af2a8149dc8bb077888d85ef3d  previa-1.sh
e5a9a367f529613876cd3e4652a228c350b2bbd033c2bee9d0962f30ca7c4fc1  previa-2.sh
d0154283c0046a72bc19a145a0646efbeccce0baf1a5c603963a2122a9d67b94  previa-3.sh
e13070dc0bd70cf37621ee6e2e843ddc52c7fb43801116004ee53bc6df7823b9  transitorio.sh
c4ac00c0f193f085c061b9223bdcc13cf3cdd4674ee105a97417248e940de655  avisos-nodos.sh
34a95048ad35fee450897b57985e6772ce847d27c8b910eeaa3677837dc01bd6  pausa-segundo.sh
579575a7353a3d38a109d994b411875609da6bcbd69c0c5d69b5809f1bd6bb9a  transitorio-chrome.sh
311d11fb731345b094a6e1add050e58f13af438eca60319415096f7abbac18c2  ENCARGO.md
1aec7ce067a3ccabff2318ed064699ec89e6d1d0d8fdbd812ced4abc46e3d8fe  RESULTADO.md
9ceaeebb7f7873757fbf266318e7f95ed884dbe189e9044421a219077a3f0ffe  REVISION.md
38ad627974f062b046b0a9011e2d6994462e526e0a4ba75c61672e6c171314d3  mutacion-B-equipo.json
b420fbafe477b05aeb48d3d6cb7c43ea6b5b1b71c25c824a87c0089d27358a0e  mutacion-B-factor.json
685a60b6a403f7a04f4d9f863bdb08b5a2fbff5a8c1d9b56bb86bed66a57da32  mut-Equipo-agotados.json
7572c22607323b673903b88066da5c2976cbddcb20c7336cc38130088ed84b36  mut-Equipo.json
94d6a7d0fa27e9d0971d41502fe9aa511caf82f19207efb142caa96b924db984  mut-SegundoFactor-ab.json
26ec5c07224cb13812e908348754a2620472a64f20bef80891ff814b66ccf03b  mut-SegundoFactor-agotados.json
d7808a137684c3980f0ea0c46f3a678e80214e87685fea628e2d0c384b53fd79  mut-SegundoFactor-c.json
~~~

## Órdenes ejecutadas

Desde la raíz asignada, `export TMPDIR="$PWD/tmp_codex"`. El directorio de salidas es `s=$PWD/tmp_codex/salidas`. Órdenes separadas, con 280 segundos de límite más 8 de gracia por verificación, incluida la cola. Las comprobaciones de Node y pnpm emplearon el Git inexistente y N8N_LIVE=0. Las consultas Git usaron el repositorio real. Context-mode fue el único MCP, con extracción de recuentos y conclusiones de las salidas grandes.

- Consulta local con `rg`, `awk`, `sed`, `head`, `tail`, `wc` y `python3` de las rutas indicadas, sondas, ficheros permitidos, fuentes de React y Stryker e informes, rc 0 en las lecturas válidas. La búsqueda inicial de guías en `01-app` dio 1, se localizaron bajo `app` con rc 0. Ediciones locales mediante parches y formateo restringido a las rutas del encargo. Restauré el formato original de secciones ajenas con la lectura `git show :<ruta>`, rc 0, sin escribir el índice.
- Desde `/Users/fonsi/Documents/n8nJuridico`, `pjm brief`, `pjm search "G-MFA-UI-RECUPERACIONB"` y `pjm precheck <ruta>` para cada una de las cinco rutas de la tabla, rc 0. Consultados los eventos 1601c3e2c8034e4abc1e, 340441d90b8e4e529b7c, fd0d1327d3b54b8dae74 y 16e70a72fc4b4defba2b.
- Un bucle inicial pasó las subórdenes de Git como un solo argumento en zsh. Los seis intentos fallaron, se descartó la huella de entrada vacía y se repitieron correctamente por separado antes de editar. Los resultados válidos se detallan abajo. Un filtro auxiliar de recuento en awk al repetir brief dio 2. La repetición directa redirigida a fichero dio 0.
- `shasum -a 256` sobre las siete sondas, recibo B, informes B y cinco archivos de entrada y sobre los cinco finales, rc 0. `head -7 "$s/huellas-inicio.txt" | shasum -a 256 -c`, rc 0.
- `d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo`, `b=$d/recuperacion-b`, `c=$d/mfa-ui-recuperacion-c`. Para cada uno de los seis guiones de la tabla de sondas, en el orden indicado, `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 /bin/zsh -e "$f" .`. Los primeros cuatro están en b y los demás en c. Rc individual de las tres series en la tabla. Salidas en `$s/{antes,intermedia,despues}-<guion>.txt`.
- Desde web, `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node -` con jsdom para la retirada anidada, rc 0. Crear diálogo observado con childList y subtree, insertar dos contenedores anidados con lista, separar o mantener el interior antes de quitar la lista y vaciar el diálogo. Contar registros y las apariciones de esa lista en removedNodes con takeRecords y desconectar.
- Desde la raíz, `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node --input-type=module -` con Instrumenter para las dos fuentes completas, rc 0. Comparaciones por bytes, estados y multiconjuntos con `python3`, rc 0.
- El primer intento de rojo desde el entorno de context-mode dio 1 por falta de acceso de la cola a su caché. Se repitió la misma orden por CLI con la cola y se analizaron los resultados con context-mode. El rojo de comportamiento es `rojo-cli`. Los nombres de ensayo de la lista siguiente identifican sus ficheros de salida bajo `$s`.

~~~text
rc ensayo orden
1 rojo timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx
1 rojo-cli timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx
0 verde1 timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx
0 tipos1 timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web typecheck
1 lint1 timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web lint
1 rojo-inmediato timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx
1 rojo-conexion timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx
0 verde-conexion timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx
0 lint2 timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web lint
0 tipos2 timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web typecheck
1 foco1 timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-mfa.test.ts pruebas/cuenta-recuperacion.test.ts
1 rojo-reset timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-equipo-mfa.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx
0 formato timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web exec prettier --write componentes/cuenta/Equipo.tsx componentes/cuenta/SegundoFactor.tsx pruebas/cuenta-equipo-mfa.test.tsx pruebas/cuenta-mfa-ui.test.tsx recorridos/cuenta.spec.ts
0 verde-reset timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx
0 formato100 timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web exec prettier --print-width 100 --write componentes/cuenta/Equipo.tsx componentes/cuenta/SegundoFactor.tsx pruebas/cuenta-equipo-mfa.test.tsx pruebas/cuenta-mfa-ui.test.tsx recorridos/cuenta.spec.ts
0 foco timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-mfa.test.ts pruebas/cuenta-recuperacion.test.ts
0 suite timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web test
0 typecheck timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web typecheck
0 lint timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web lint
0 build timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar -- pnpm -C web build
0 mut-Equipo timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx
124 mut-SegundoFactor timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/SegundoFactor.tsx
0 mut-SegundoFactor-c timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/SegundoFactor.tsx:437-621
0 mut-SegundoFactor-ab timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/SegundoFactor.tsx:1-436
0 mut-Equipo-agotados timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx:13:25-13:48,componentes/cuenta/Equipo.tsx:174:9-178:9
1 mut-SegundoFactor-agotados timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/SegundoFactor.tsx:20-20,componentes/cuenta/SegundoFactor.tsx:442:40-442:44,componentes/cuenta/SegundoFactor.tsx:446:25-446:30,componentes/cuenta/SegundoFactor.tsx:511:8-511:37,componentes/cuenta/SegundoFactor.tsx:518:10-518:38,componentes/cuenta/SegundoFactor.tsx:550:54-550:56,componentes/cuenta/SegundoFactor.tsx:555:17-558:5,componentes/cuenta/SegundoFactor.tsx:559:5-559:7,componentes/cuenta/SegundoFactor.tsx:561:8-561:23,componentes/cuenta/SegundoFactor.tsx:572:61-572:66,componentes/cuenta/SegundoFactor.tsx:584:6-584:50,componentes/cuenta/SegundoFactor.tsx:585:13-585:63,componentes/cuenta/SegundoFactor.tsx:588:28-593:5
124 mut-SegundoFactor-completo timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/SegundoFactor.tsx
0 lista-cuenta timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web exec playwright test cuenta.spec.ts --list
0 lista-todo timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm -C web exec playwright test --list
0 inventario-antes timeout -k 8 280 env N8N_LIVE=0 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -U web -d web -c "select nspname from pg_namespace where nspname ~ '^web_prueba_' order by 1"
0 inventario-despues timeout -k 8 280 env N8N_LIVE=0 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -U web -d web -c "select nspname from pg_namespace where nspname ~ '^web_prueba_' order by 1"
0 inicio timeout -k 8 280 env N8N_LIVE=0 git rev-parse HEAD
0 inicio timeout -k 8 280 env N8N_LIVE=0 git branch --show-current
0 inicio timeout -k 8 280 env N8N_LIVE=0 git diff --cached --binary HEAD | shasum -a 256
0 inicio timeout -k 8 280 env N8N_LIVE=0 git diff --quiet
0 inicio timeout -k 8 280 env N8N_LIVE=0 git diff --cached --name-only
0 inicio timeout -k 8 280 env N8N_LIVE=0 git ls-files --others --exclude-standard
0 final timeout -k 8 280 env N8N_LIVE=0 git diff --check
0 final timeout -k 8 280 env N8N_LIVE=0 git diff --cached --check
0 final timeout -k 8 280 env N8N_LIVE=0 git rev-parse HEAD
0 final timeout -k 8 280 env N8N_LIVE=0 git diff --cached --binary HEAD | shasum -a 256
0 final timeout -k 8 280 env N8N_LIVE=0 git diff --name-only
0 final timeout -k 8 280 env N8N_LIVE=0 git status --short
~~~

Siguiente paso: coordinación debe comprobar el control nativo y los recorridos reservados en el entorno efímero, revisar los residuos locales y completar la revisión independiente antes de integrar.
