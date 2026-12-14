# F4-PALANCASE · Observación del gasto de cada réplica

Base local `0fe8494da5b2be92e2a48205b574b9bac753823f`. Solo ensayo local. Gasto real 0 €, cero peticiones a Anthropic, a fuentes externas o al BOE. Sin lanzar el evaluador de pago, activar Sonnet, leer secretos ni cambiar Git.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las instrucciones y `superpowers:test-driven-development` para las dos sondas y los ciclos de pruebas.
- `claude-api` para el contrato TypeScript del cliente y los errores. Cotejo local con SDK 1.19.0, `resources/messages/messages.d.ts` líneas 3896 y 4897–4909. El adaptador permite que falten los campos de caché.
- `superpowers:verification-before-completion` para los resultados efectivos, la identidad de las fuentes y los límites.
- Revisé la aplicabilidad de `encargo-codex`. Excluye expresamente al ejecutor. La integración, el cierre de sesión de coordinación y las decisiones de gasto quedan en la mesa.

## Bloqueado

Sin bloqueos en el alcance local. Las 297 pruebas focales se ejecutaron. La verificación general omitió cuatro pruebas de adaptadores ajenas al encargo. En la repetición detallada fueron una del llavero temporal de macOS (security create-keychain, rc 50) y tres de trabajador-aislado (una fuera de Darwin y dos sujetas a sandboxAplicable). La mutación completa de run agotó la tanda. Los dos tramos posteriores cubren el conjunto íntegro de su instrumentación estática. Cinco mutantes agotados siguen sin acreditarse como eliminados.

## Cambiado

- `eval/gasto.ts` crea una observación aislada por ejecución, sigue las reservas y emisiones y concilia cada fila con su notificación. Proyecta el detalle y los grupos sin conservar cuerpos ni errores.
- `eval/run.ts` atribuye las cuatro etapas por igualdad de sistema, numera casos y reintentos, espera los trabajos en vuelo y adjunta opcionalmente el gasto contrastado a cada informe.
- `eval/cli.ts` valida la clave antes del SDK, deja el contador de tokens fuera de la observación y comparte el cliente adaptado, el libro y el contador exacto entre general y redactor.
- `tests/eval/gasto.test.ts` prueba concurrencia, integridad, privacidad, consultas, redondeo, reintentos HTTP y fallos del libro.
- `tests/eval/run.test.ts` prueba el recorrido de los casos, los informes en disco y la conciliación frente a dos pools del mismo esquema temporal.
- `tests/eval/cli.test.ts` aísla la entrada, Git, SDK, Postgres y conector. Prueba proveedores reales sobre dobles locales, redactor compartido o propio y claves inválidas.
- `tmp_codex/RESULTADO.md` reúne esta evidencia.

## Encontrado

- La sonda sintética da cinco usos y dos proyecciones distintas en el libro. Plan con lectura de 512 y redacción con escritura de 41 cuestan 55 µ€ cada uno. Los otros tres cargos suman 9 µ€. El total sigue en 119 µ€. Cero, ausente y nulo se distinguen en origen. Ausente y nulo se informan como desconocidos y dejan la lectura indeterminada.
- La sonda de coordinación hace cuatro visitas locales (429, 200, 500, 200), cuatro reservas, dos liberaciones y dos cargos de 3 µ€. El vector observado es `[true,false,false,false]`. Los fallos de transporte se cuentan solo tras terminar la solicitud sin estado. El proveedor conserva sus propias esperas y el bloqueo común del libro.
- Solo se asigna un importe confirmado por una liquidación correcta, una fila compatible y una notificación verificable. Un callback cero tampoco acredita una inserción. Los importes sin atribución permanecen en el total y en el desfase. Permutar 3 y 4 µ€ deja 7 µ€ sin asignar aunque cuadre el total. La suma de tokens conocida se serializa como cadena si excede el entero seguro.
- Una consulta copia claves y agregados. El desfase provisional y las reservas abiertas se vuelven a comprobar al cerrar. Las incidencias de la ejecución persisten. Un código técnico 2 invalida la lectura incluso con caché positiva. La instrumentación no cambia la puerta, huella ni código de salida.
- El esquema efímero de T20 recibe una importación inicial de 0,10 €, una liquidación previa de 92 µ€, dos nuevas de 91,5 µ€ redondeadas individualmente a 92 y dos adiciones externas de 0,01 €. Saldo final 0,120276 €, coste propio de la réplica 0,000184 €, una reserva visible en cada solicitud y cero al terminar. El test cierra los pools y elimina su esquema en `finally`.
- El evento `evt_f4fab0eff04d4955a18b` y la mesa de las 11:58 confirman los límites de la inferencia histórica. Los 755 cargos compatibles con redacción carecen de etiqueta. Ningún ensayo aquí demuestra la lectura real del prefijo de Sonnet. #0009 queda aparte. Sin cambios en D3, tarifas, prompts, juez, baterías o datos del producto.
- Siguen a cargo de coordinación el mando de una réplica, el cribado, el control compartido bajo revisión y configuración congeladas, el sello D33 y la parada temprana con lo peor de tres. Se conservan el máximo global de 170 € y los máximos de 10/60/15 €. La híbrida queda limitada a preguntas públicas de desarrollo sin historial ni datos personales y requiere acreditar residencia europea antes de G. Tarifas, contadores, controles y adopción de Sonnet corresponden al propietario.

## Órdenes ejecutadas

Directorio asignado, `TMPDIR="$PWD/tmp_codex"`, salidas en `tmp_codex/salidas/`. Una verificación cada vez, límite externo de 280 s con 6 s de margen para terminación. Las sondas conservan el entorno mínimo de sus guiones. Los nombres de evidencia de la tabla son relativos a esa carpeta.

| Orden o grupo de inspecciones | rc | Evidencia |
| --- | --- | --- |
| `pwd`, `git status --short`, `git rev-parse HEAD`, `rg`, `sed`, `head`, `tail`, `paste`, `wc`, `ls`, `cat` y consultas de versiones | 0 | Reglas, skills, guía Vitest de Next, plan, D3/7/9/12/22/27/30/33, páginas indicadas, mesa y corrección, T20, fuentes y tipos. Extractos en reglas.txt, contexto.txt, mesa.txt, tdd.txt, claude.txt y verificacion.txt |
| `pjm brief`, `pjm search llm_spend`, `pjm precheck eval/run.ts` desde el principal | 0 cada una | brief.txt, search.txt y precheck.txt |
| `rg -i 'llm_spend\|cache_read_input_tokens\|cache_creation_input_tokens' docs/` | 0 | busqueda.txt |
| `docker compose ps --services --status running`, `which timeout gtimeout` | 1 | No se admite esa forma de Compose y falta gtimeout. Se dispone de timeout |
| `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps --services --status running` y `port db 5432` con los mismos parámetros | 0 | db activo, puerto 5433. El envoltorio valida 127.0.0.1:5433 y genera verif_* local. No existe .env.local en este árbol |
| `shasum -a 256 "$f/429.sh"` | 0 | 3ed903ff718fdb23e1c8f6b4560b4e97bc402368fe87eeba0455a12b3517ae2c. En esta tabla f es el directorio tmp_codex/salidas/coord-relevo/coste-replica del principal |
| `/bin/zsh -e "$f/sonda.sh"` y `/bin/zsh -e "$f/429.sh"` antes | 1 cada una | sonda-antes.txt y 429-antes.txt, cero cargos observados y vector vacío |
| Ediciones de los seis archivos y del recibo mediante heredoc y Python local | 0 | Sin cambios de rama, índice ni commits |
| Focal solicitada, rojo y rojo2 | 1, 1 | Falta el módulo y dos fallos de CLI. Con el módulo antes del cableado fallan 29 pruebas y pasan 250 |
| Focal solicitada, focal1 | 1 | 276 pasan y tres pruebas mezclaban contador inválido con precio incompatible. Aislé el contador con una fila de importe fijo |
| Sondas tras el cableado | 0 ambas | sonda-despues1.txt y 429-despues1.txt |
| `pnpm typecheck`, `pnpm exec eslint eval/gasto.ts eval/run.ts eval/cli.ts tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts` | 0, 1 | tipos1.txt, lint1.txt. Complejidad 11 en conciliar, corregida |
| Focal solicitada, focal2 | 0 | 280 pasan |
| Mutación de CLI, intento 1 | 0 | mut-cli-1.txt y .json. Dos consultas auxiliares de catálogo fallaron por escape de comillas. Se repitieron correctamente durante la ejecución y al salir, con base temporal presente y luego ausente |
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, verificar1 | 0 | 1994 pasan y cuatro omitidas |
| Focal solicitada, rojo3 y focal3 | 1, 0 | Cuatro rojos por emisión en vuelo, ordinal libre, llamada sin reserva y cierre anticipado ante fallo de cola. Después 288 pasan |
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, verificar2 | 0 | 87 archivos, 2002 pasan y cuatro omitidas. Tipos, lint, cobertura y duplicados terminan correctamente |
| Mutación de gasto, intento 1 | 0 | mut-gasto-1.txt y .json. 188 eliminados de 215 puntuables. Es una versión intermedia |
| Mutación de run completo, intento 1 | 124 | mut-run-1.txt. Tiempo agotado tras 978/1125 según el último avance. Sin JSON nuevo. Se descarta el intento |
| Consulta de procesos con `ps` | 1 | El entorno no permite listar procesos. Se comprobó la base propia en el catálogo local |
| Consulta de pg_stat_database y `DROP DATABASE` solo de verif_64252_1797256003016bace955cde16a3f9 | 0 | Apareció durante ese intento, seguía tras el límite y tenía cero conexiones. mut-run-1-limpieza.txt vacío. Se eliminó su sandbox v1SRFp tras cotejar la fuente sin la cabecera de Stryker y el mutante 1124 |
| Mutación de run, intento 2, tramos 1–395 y 396–801 | 0 cada uno | mut-run-2-1-395 y mut-run-2-396-801, ambos .txt y .json |
| Focal solicitada, rojo4 | 1 | Dos contraejemplos con argumentos mutables. Una solicitud fallida ocultaba la discordancia de modelo y una fila cambiada durante settle podía cuadrar después. Capturo el contraste del modelo al emitir y el importe esperado antes de liquidar. Solo asigno al confirmar la liquidación |
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, verificar3 y verificar4 | 1 cada una | Complejidad 11 en create. Extraer la lectura HTTP anidada no bastó. Separé la selección de la única reserva abierta |
| Focal solicitada, focal4 y focal5 | 0 cada una | 297 de 297 en siete archivos. Incluyen el esquema temporal y la prueba de terminación en orden inverso dentro de dos ejecuciones |
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, verificar5 | 0 | 87 archivos, 2011 pasan y cuatro omitidas. Identificadas en la repetición detallada. Cobertura de ramas de gasto 97,14 % y de run 96,43 %. CLI excluida de cobertura por configuración |
| Ambas sondas con los bytes finales | 0 cada una | sonda-final.txt y 429-final.txt. Se reconfirmó el SHA del guion de 429 |
| Mutación de gasto y de CLI, intento 2 | 0 cada una | mut-gasto-2 y mut-cli-2, ambos .txt y .json. Se pidió explícitamente la CLI excluida por defecto |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test --reporter=verbose` | 0 | omitidos.txt identifica las cuatro omisiones y confirma ejecución de la prueba de coste de Postgres |
| `awk 'END { print NR }' eval/run.ts`, instrumentación estática local y cotejo por Node con `assert` | 0 | 801 líneas. estatica-*.txt, cotejo.txt, puntuaciones.txt y *.json.ubicaciones.txt |
| `cmp` sobre listados sin ordenar, después `LC_ALL=C sort` y `cmp` | 1, después 0 | El orden de los mutantes del informe no es el de generación. La igualdad se comprueba por contenido y multiplicidad |
| Consultas del catálogo local con `docker-compose ... exec -T db` y `psql`, comparación de listas antes y después | 0 tras corregir el escape inicial | Evidencia *-pre.txt, *-durante.txt y *-post.txt de focal5, verificar5, las cuatro tandas finales de mutación y omitidos. Una verif_* propia durante cada orden y ninguna al terminar |
| `shasum -a 256` sobre las seis fuentes y pruebas, `shasum -c`, `git diff --check` y `git status --short` | 0 | huellas.txt. Solo los seis archivos autorizados visibles en Git. La inspección final de .stryker-tmp devuelve ausencia del directorio |

La orden focal de todas las tandas fue

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts
```

Las órdenes de mutación fueron las siguientes, cada una por separado. Se repitieron gasto y CLI y se guardó cada JSON nuevo, sin reutilizar el que ya existía cuando expiró run.

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/gasto.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:1-395
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:396-801
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cli.ts
```

### Mutación sobre los bytes finales

Se comparó `files[ruta].source` en cada JSON con el fichero leído de nuevo. Gasto tiene 12.888 bytes y 323 líneas, run 39.472 y 801, CLI 6.292 y 125. Los dos tramos de run terminan e inician entre funciones antes de validarBateria. Cada mutante está contenido en su intervalo. Los informes de run corresponden a sus bytes finales y preceden a las últimas pruebas de argumentos mutables y al ajuste interno de gasto. Después se repitieron las pruebas integradas y la mutación de gasto y CLI.

Usé `Instrumenter` instalado junto a `@stryker-mutator/core` con las rutas absolutas, el contenido completo, mutate verdadero, sin exclusiones de mutadores ni ignoradores adicionales y los valores predeterminados del esquema local. Antes del comprobador, los conjuntos esperados son 425, 1125 y 126. Comparé el multiconjunto de línea y columna iniciales y finales (base uno), mutador y sustitución, y comprobé la unicidad. Sin faltantes, sobrantes ni duplicados. Solo puntúan los informes ejecutados.

La primera tasa es 100 × Killed / (Killed + Survived + NoCoverage). La segunda añade Timeout y RuntimeError solo al denominador. Ambas superan 85 % por fuente. En run se suman los dos últimos informes completos. Los cinco Timeout del segundo tramo afectan al bucle de trabajadores y al de réplicas (líneas 614 y 779, detalle en cotejo.txt).

| Informe | Total | Killed | Timeout | Survived | NoCoverage | Ignored | CompileError | RuntimeError | % | % con agotados y errores |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| mut-gasto-2 | 425 | 211 | 0 | 18 | 1 | 0 | 195 | 0 | 91.739 | 91.739 |
| mut-run-2-1-395 | 502 | 297 | 0 | 32 | 3 | 0 | 170 | 0 | 89.458 | 89.458 |
| mut-run-2-396-801 | 623 | 308 | 5 | 43 | 1 | 0 | 266 | 0 | 87.500 | 86.275 |
| run completo | 1125 | 605 | 5 | 75 | 4 | 0 | 436 | 0 | 88.450 | 87.808 |
| mut-cli-2 | 126 | 70 | 0 | 8 | 1 | 0 | 47 | 0 | 88.608 | 88.608 |

Siguiente paso: auditar e integrar por coordinación antes de preparar el mando y sellar las reglas de medición con D33.
