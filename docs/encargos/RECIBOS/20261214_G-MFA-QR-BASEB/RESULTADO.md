# G-MFA-QR-BASEB · 02518af

## Skills usadas

- superpowers:test-driven-development para reproducir los dos defectos en BASE y comprobar los controles antes de modificar el componente.
- accessibility-inclusive-design para comprobar el orden de lectura, la definición etiquetada, la alternativa manual, la recuperación de la imagen con nombre y el foco.
- superpowers:verification-before-completion para cotejar el alcance, los códigos de salida y cada informe con su fuente.
- cierre-de-sesion reserva a Codex este recibo. encargo-codex e integrar-encargo son de coordinación.

## Bloqueado

Sin bloqueos en BASEB. Las ocho órdenes exigidas dieron rc 0 en sus pasadas aceptadas y ambas fuentes superan el 85 %. La autorización de conexión, la decodificación independiente y el recorrido en navegador quedan fuera de esta entrega.

## Cambiado

- `web/componentes/cuenta/ClaveTotp.tsx` separa la duración de la escucha de la visibilidad y vacía las hojas antes de desprenderlas.
- `web/pruebas/cuenta-clave-totp.test.tsx` reproduce la pausa, salida, reanudación, sustitución y retirada en StrictMode y comprueba las referencias, el observador y la independencia entre instancias.
- `web/lib/cuenta/uri-totp.ts` conserva la versión del índice de BASE.
- `web/pruebas/cuenta-uri-totp.test.ts` conserva las pruebas del índice de BASE.
- `tmp_codex/RESULTADO.md` documenta la reparación y su verificación.

## Encontrado

- Rama `codex/qr-mfa-base-b`, HEAD `02518af`. Las cuatro altas indicadas estaban en el índice y el árbol coincidía con él. SHA-256 del parche acumulado `8ff58f8f75d931e01cd32bc4f8f50413b3ac6be75764effdbc3dee37bea2e923`.
- React y React DOM 19.3.1, Next 16.5.1, uqr 0.1.3, Node 24.22.2, pnpm 12.8.1. SHA-256 de dist/index.mjs en el árbol y en el control `7f0e61c2f13bb3724edee7bfb876e13c54ac9ee4fcfa283c9fa93cfb1241c325`. Sonda retirada.sh verificada con SHA-256 `2353e7409b551626f289510889a601a1e896b725b098ed0351c501ae94876d6b`.
- #0111. La escucha de pagehide de cada instancia se instala en useInsertionEffect. En esta versión sigue activa mientras React desconecta los efectos de disposición. Se quita al salir, sustituir la semilla o desmontar. La referencia de descarte bloquea el dibujo incluso antes de que React procese el estado. Cambiar solo el correo no rehabilita la clave. En la primera pasada ESLint rechazó reiniciar el estado a un literal desde el efecto de disposición. Ahora se sincroniza solo si difiere del descarte registrado.
- #0112. Las limpiezas de disposición conservan el elemento del montaje correspondiente. Vacían el valor del Text y del Attr antes de retirarlos, también al ocultar. La salida visible los limpia sincrónicamente. El alcance es el DOM del componente y sus referencias propias, sin garantías de borrado físico de cadenas de JavaScript, copias externas ni registros con oldValue.
- TDD. La sonda previa encontró seis grupos con fallo. Cambio, invalidación, desmontaje y salida dieron 11001, 11000, 11001 y 11001. Ambas pausas con evento dieron 11 00 11. El control estable dio 11110 y la salida visible 11 11 00. Sobre BASE pasaron 17 de 28 pruebas y fallaron 11 por reaparición tras ambas pausas, falta de reactivación con otra semilla y persistencia de hojas. Pasaron los controles sin salida, la representación idéntica y los contratos anteriores. Tras la reparación pasaron las 28. Se reforzaron después la comprobación de escuchas en pausa y la del observador.
- La sonda de la pantalla en este árbol dio el rc 1 histórico con una preparación, cero peticiones adicionales, clave manual y cero QR o SVG. El componente sigue autónomo. El servidor de preparación no devuelve el correo. La decisión evt_99a5c936c2654bcc8d1e y el encargo dejan la conexión para autorización posterior. Hará falta el correo de la cuenta del reto vigente, también en frío, sin inferirlo ni pasarlo desde un componente de servidor al payload de React. La marca Cotejo es provisional.
- La sonda sintética del módulo de control para longitudes 23, 21 y 254 dio versiones 8, 8 y 15, lados 57, 57 y 85 y 1248, 1270 y 2950 módulos negros. Coincidieron el borde de cuatro módulos y la reconstrucción. Las opciones predeterminadas y L con borde 4 dieron matrices diferentes. Las pruebas del componente reconstruyen el path entero por posición, orden y celda contra encode real y una URI independiente, también al cambiar solo el correo o solo la semilla. No es una lectura con autenticador.
- Quedan a coordinación la revisión independiente de uqr y la decodificación local del SVG de esta entrega. En la conexión autorizada corresponderán las comprobaciones en navegador de ambos temas, móvil, foco, ampliación, clave manual, alta en frío, diálogo, reinscripción, verificación sin QR y recorridos. Solo se usaron datos inventados.

### Mutación por fuente

Cifras de una sola pasada por fuente, sin sumar repeticiones. La tasa solicitada es 100 × Killed / (Killed + Survived + NoCoverage). La ampliada añade Timeout y RuntimeError solo al denominador.

| Fuente y pasada | Total | Killed | Timeout | Survived | NoCoverage | Ignored | CompileError | RuntimeError | Solicitada | Ampliada |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| uri-totp.ts · uri | 25 | 17 | 0 | 1 | 0 | 0 | 7 | 0 | 94,44 % | 94,44 % |
| ClaveTotp.tsx · svgExclusivo | 102 | 66 | 0 | 6 | 0 | 0 | 30 | 0 | 91,67 % | 91,67 % |

- URI. Sobrevive L14:18 MethodExpression (17), cambio de caja del escape hexadecimal. El apóstrofo de las entradas admitidas se escapa con dos cifras.
- Componente. Sobreviven L29:11 BlockStatement (15, catch vacío), L58:19 ConditionalExpression (37, montaje siempre verdadero), L59:6 ArrayDeclaration (40, dependencia constante), L63:40 y L64:29 BooleanLiteral (41 y 42, indicadores iniciales verdaderos) y L91:9 ConditionalExpression (71, omite el retorno cuando la vista está retirada). Las pruebas no distinguen estas seis variantes.

## Órdenes ejecutadas

Desde la raíz asignada, con TMPDIR en tmp_codex y registros largos en tmp_codex/salidas. Cada ejecución de la lista cronometrada lleva el prefijo `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0`. Se conserva el rc de timeout antes del filtro de tiempos. Los tres intervalos en segundos son hasta la primera línea, entre primera y última línea y desde la última hasta terminar. Aproximan cola más arranque, ejecución con salida y cierre. Si la orden solo imprime al arrancar, el último intervalo incluye todo el trabajo en silencio.

- rc 0 en pwd, git branch --show-current, git rev-parse --short HEAD, git diff --quiet, git diff --cached --name-only y git diff --cached --binary HEAD | shasum -a 256. Sin operaciones de escritura en el índice.
- rc 0 en mkdir -p de salidas, command -v, node -v, pnpm -v, comprobaciones de versión y shasum -a 256 de la sonda y ambos módulos. Las consultas de existencia con ls encontraron inicialmente ausentes salidas y mutation.json (rc 1 de ls en cada caso). Las búsquedas de configuración con el nombre vitest.config.ts y el patrón *setup* no resolvieron (rc 1). Se leyó vitest.config.mts y pruebas/entorno.ts.
- rc 0 en las lecturas agrupadas con rg, grep, sed, head, tail y wc de las reglas, skills, mapa, plan, diseño, decisiones, trampas, mesa y recibos citados, guías Next instaladas, referencias de cuenta, estilos, pruebas, configuración de cola y mutación. Incluye la búsqueda de otpauth, código QR, semilla Base32 y clave manual en docs.
- rc 0 cada una en el principal para pjm search de G-MFA-QR, otpauth, #0111 y #0112 y pjm precheck de cada una de las cuatro rutas web. Las consultas numéricas directas no dieron coincidencias. G-MFA-QR recuperó las dos incidencias y la decisión. Cuatro prechecks sin avisos.
- rc 1 en la sonda previa `/bin/zsh -e "$sonda" "$PWD"` (2 s). Al componer la primera anotación de la orden, el shell repitió la sonda por sustitución de comando con los mismos seis fallos, sin rc separado. Se corrigió el registrador con printf. rc 1 esperado en el control de pantalla con node --import tsx desde web y transporte simulado (1,2 s). rc 0 en el control independiente de la librería con node --input-type=module desde el principal (0,11 s).
- rc 0 en las ediciones con apply_patch, python3 y sed, en las pasadas de web/node_modules/.bin/prettier --write de los dos archivos modificados y en las consultas de node herramientas/pesado.mjs estado.

- control · `node -v` · rc 0 · 0 s (0/0/0)
- rojo · `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx` · rc 1 · 38 s (37/1/0)
- focal1 · `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx` · rc 0 · 2 s (1/1/0)
- sonda1 · `/bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/qr-mfa/retirada.sh /Users/fonsi/Documents/n8nJuridico-trabajo/qr-mfa-base-b` · rc 0 · 1 s (1/0/0)
- tipos1 · `pnpm -C web typecheck` · rc 0 · 7 s (0/0/7)
- lint1 · `pnpm -C web lint` · rc 1 · 6 s (0/6/0)
- mfa · `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx` · rc 0 · 2 s (1/1/0)
- lint2 · `pnpm -C web lint` · rc 0 · 7 s (0/0/7)
- focal2 · `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx` · rc 0 · 9 s (7/2/0)
- uri · `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/uri-totp.ts` · rc 0 · 111 s (4/106/1)
- focal3 · `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx` · rc 0 · 90 s (88/2/0)
- tipos · `pnpm -C web typecheck` · rc 0 · 1 s (0/0/1)
- lint · `pnpm -C web lint` · rc 1 · 5 s (0/5/0)
- tiposFinal · `pnpm -C web typecheck` · rc 0 · 3 s (0/0/3)
- lintFinal · `pnpm -C web lint` · rc 0 · 7 s (1/0/6)
- sondaFinal · `/bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/qr-mfa/retirada.sh /Users/fonsi/Documents/n8nJuridico-trabajo/qr-mfa-base-b` · rc 0 · 1 s (1/0/0)
- rc 0 en el cotejo Node del informe de URI previo a su sustitución. Se contrastaron la fecha de generación frente al arranque, la presencia de una sola fuente, los bytes exactos y los mutantes puntuables. Se conservaron identificadores, estados, líneas, columnas y mutadores en `tmp_codex/salidas/uri-resumen.txt`. SHA-256 `ef96ea5fd93a7d9f939b7342b643f5967c944dbc33940f0059ba6a145287da24`. Se ejecutaron 28 pruebas iniciales en Stryker antes del refuerzo de las comprobaciones del componente. Sin cambios en la URI ni en sus pruebas. rc 0 en la búsqueda booleana con Node de direcciones, formas escapadas, semillas y marca de excepción en los registros de ejecución y en el JSON.
- El lint posterior al refuerzo marcó complejidad 13 en la prueba de retirada. Se comprueba ahora el tipo de Text y la presencia de Attr en el punto de captura, con error neutro. Pasaron lintFinal y tiposFinal. Las dos pasadas de Prettier --check de las cuatro rutas dieron rc 0.
- La sonda final dio 00000 en las cuatro retiradas y mantuvo 11110 en el control estable. Suspense y Activity dieron 11 00 11 sin evento y 11 00 00 con evento. Control visible 11 11 11 y 11 11 00, cero grupos fallidos.
- suite · `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` · rc 0 · 149 s (52/97/0)
- focalFinal · `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx` · rc 0 · 121 s (120/1/0)
- Control ampliado a todos los temporales de salidas mediante Node, rc 1. La búsqueda documental guardó líneas de un ejemplo histórico en docs.txt. Se sustituyó esa lista por las rutas coincidentes con rg -il (rc 0). Nuevo control de todas las salidas y el informe de URI, rc 0. No se modificaron los registros de pruebas.
- Focal final 30/30 en 2 archivos. Interfaz vigente 58/58. Suite general 883/883 en 67 archivos, 96,86 s de Vitest. No había directorio de esquemas al inicio. Se observó uno temporal de esta suite durante la ejecución y cero al terminar mediante find en web/.cache/almacenes. Sin incidencias de limpieza en la salida. No consulté directamente la base compartida ni retiré recursos.
- svg · `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/cuenta/ClaveTotp.tsx` · rc 0 · 180 s (85/94/1)
- build · `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` · rc 0 · 98 s (87/11/0)
- Build con 27/27 páginas estáticas generadas. No se conectó el componente ni se inició un servidor.
- rc 0 del cotejo Node de la primera pasada de ClaveTotp antes de sustituir el JSON y de la comprobación de literales en las salidas. Se conserva `svg-resumen.txt` con SHA-256 `bad15ea48041732e7e63b19a083bcd4dcc3a84609b22384dbddf4de51d5bf089`. Stryker comunicó 91,67 % contando como detectados cuatro agotados. El encargo exige excluirlos. Resultado de esta pasada de 102 mutantes en el orden Killed, Timeout, Survived, NoCoverage, Ignored, CompileError, RuntimeError = 62, 4, 6, 0, 0, 30, 0. Tasa solicitada 91,18 %, ampliada 86,11 %. Sobrevivieron L29 BlockStatement, L58 ConditionalExpression, L59 ArrayDeclaration, L63 y L64 BooleanLiteral y L91 ConditionalExpression. Los agotados fueron 95 L113 ConditionalExpression y 96, 97, 98 L116, dos ConditionalExpression y un LogicalOperator. La orden terminó dentro del límite. Repetí en exclusiva para contrastar los cuatro agotados sin contarlos como éxitos ni mezclar pasadas.
- svgExclusivo · `node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate componentes/cuenta/ClaveTotp.tsx` · rc 0 · 240 s (188/51/1)

- rc 0 en el cotejo Node de `svgExclusivo-resumen.txt` frente al JSON reciente con una única fuente y los bytes finales de ClaveTotp. Misma huella que la primera pasada. rc 0 al comparar ambos resúmenes con python3. Coinciden los 102 identificadores, ubicaciones y mutadores. Solo cambian los cuatro Timeout, todos Killed en exclusiva, tras unos 188 s hasta la primera salida, 51 s de ejecución y 1 s de cierre. rc 0 en la comprobación booleana final de salidas y JSON.
- rc 0 en las consultas de cierre con git diff --check, git diff --cached --check, git status --short, git diff --cached --binary HEAD | shasum -a 256, shasum de las dos fuentes y find de los directorios temporales de esquemas. Misma huella del índice que al inicio. Solo ClaveTotp y su prueba difieren del índice. Sin commit. rc 0 en la escritura y comprobación del recibo.

Siguiente paso: coordinación debe auditar el acumulado y las dos modificaciones de BASEB y decodificar el SVG localmente con datos ficticios, manteniendo la conexión aparcada.
