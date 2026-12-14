# F2-CATALOGOC · Reparación del catálogo BOE v1

## Skills usadas

- Superpowers `using-superpowers` para seleccionar las instrucciones aplicables. La ficha local `encargo-codex` se reserva a quien encarga el trabajo y excluye al ejecutor.
- `superpowers:systematic-debugging` para contrastar el índice, reproducir B, localizar las cuatro causas y examinar los informes.
- `superpowers:test-driven-development` para fijar el comportamiento en rojo con el producto B, pasar a verde y separar responsabilidades tras el lint.
- `superpowers:verification-before-completion` para comprobar los seis archivos, los positivos, la suite, las omisiones, los estados de Stryker y la limpieza.

## Bloqueado

Sin bloqueos de la reparación. El intento completo de mutación de catalogo.ts llegó al tope de 285 s. Se completaron y cotejaron los tres tramos previstos. Permanecen cuatro omisiones de plataforma ajenas al catálogo y tres mutantes agotados del contador, detallados abajo.

El catálogo real sigue pendiente. Coordinación tiene reservados el script compartido, el recuento autorizado sobre la copia pública y la propuesta y generación de la lista. El propietario revisará la lista antes de medir. No se consultó la copia de trabajo ni se usaron modelos, APIs externas o datos reales.

## Cambiado

- `src/comprobador/catalogo.ts` comparte los límites de guion, deriva las claves obligatorias de la tabla única y valida cada prefijo entre todos los títulos del documento.
- `src/comprobador/contar-citas.ts` registra ids estatales por clave obligatoria antes de descartar títulos sin número y antes de seleccionar.
- `src/comprobador/catalogo-cli.ts` rechaza los seis modos heredados no vacíos antes del Pool en el modo de fecha.
- `tests/comprobador/catalogo.test.ts` comprueba las contradicciones en recuento, creación y carga, las formas nulas, la igualdad literal y los cuatro caminos de lectura de guiones.
- `tests/comprobador/contar-citas.db.test.ts` contrasta las cuatro obligatorias, ámbito, orden, frescura, frecuencias, huella y liberación en PostgreSQL.
- `tests/comprobador/catalogo-cli.test.ts` prueba la herencia con Pool interceptado, la edición sin BD y la publicación real con control positivo y rechazo.
- `tmp_codex/RESULTADO.md` reúne el recibo y remite a los registros propios con prefijo `c-` en `tmp_codex/salidas/`.

## Encontrado

### Identidad del acumulado

- HEAD efectivo inicial y final de C `b0003bc3ddcb1aff1db54d45c4b7dcf22b0b7aa4`. La base histórica de B fue `e3c616c470cf84ca6148493a9591073a40834d25`.
- El recibo binario de B del principal y el índice inicial y final dan SHA-256 `a0df5b6c6928041e74f98a789673cee7b7229a6f6ef4e220eca435b90bc66198`. Seis altas previas. Antes de editar no había diferencias sin preparar. Al cierre solo figuran las seis rutas AM. Sin preparar índice, commit ni cambio de rama.
- SHA-256 de `git diff --binary HEAD` final `435e1f8bc2b53c121126d73796dbee8a1f35c8118e3d9f395d23c2751d00a571`. Las seis huellas individuales están en `c-fuentes.txt`.
- Los tres precheck de projectmem advirtieron de los asuntos abiertos de estas rutas. La revisión de B halló un Penal entre 12.504 metadatos frescos. Es un antecedente de coordinación y no permite inferir la frecuencia de errores en texto. No repetí esa consulta.

### TDD y decisiones

El primer contraste sin conexión de B dio rc 1 con 10 desviaciones. La focal sobre el producto B con pruebas nuevas dio rc 1, 16 fallidas y 52 aprobadas. Evidencias en `c-contraste-rojo.txt` y `c-rojo.txt`. Tras el primer verde de 68, el lint señaló complejidad 15, 13 y 15 en validación, lectura y conexión. Separé los controles y ejecuté de nuevo la verificación. Tras la primera medición reforcé la prueba literal y los controles de orden y puntuación, sin alterar los bytes de producto.

| Hallazgo | Rojo reproducido en B | Verde de C |
| --- | --- | --- |
| #0078 | La larga del 7 de enero daba LEC única en seis combinaciones de grafía y vía. El esquema aceptó el conflicto y los ficheros publicaron JSON. | Las tres grafías se rechazan en esquema, creación, carga y ficheros. También se rechazan al invertir el null o declarar ambas. Con ambas nulas la corta es ambigua y la larga queda sin reconocer. El día 8 conserva el día 7 único. |
| #0079 | Con las 96 leyes y las cuatro reservas, la promesa resolvió con dos destinos del Penal con y sin cita, y con duplicaciones de las otras tres. La CLI devolvió JSON. | El control de 100 tiene cero ambiguas y cero sin destino, Penal con frecuencia 1 o 0 y marca externa falsa. Ambas resoluciones devuelven BOE-A-1995-25444. El segundo estatal provoca exactamente `Designación obligatoria ambigua`, con cliente liberado. Se comprueba antes y después del id reservado, con cambios de caja, NFD, espacios y punto. |
| #0080 | U+2010, U+2011 y U+00AD dejaron nueve colas en contraste2. La prueba de bloques registró 9 ambiguas y 9 sin destino indebidas. | Los doce casos de la sonda adicional dan cero. En los cinco bloques de control hay 102 normas, dos apariciones de Ley, una de Real Decreto-ley, cero ambiguas y cero sin destino, con mismo orden y huella al repetir. |
| #0081 | Entró en el constructor con cada modo aislado y con los cuatro juntos. La sonda observó réplica, aplicación, TLS y negociación activados. | Cero construcciones con cada variable, incluso con esquema y negociación postgres o direct. Variables sustituidas, vacías y PGCLIENTENCODING sin guion bajo conservan los positivos. El plazo efectivo es de diez segundos. |

- La coherencia común valida ids distintos antes de contar una vez por título identificable, incluso con null. Solo una larga literal no nula y única da autoridad. Una clave aportada por otra propuesta se resuelve como ambigua con ids distintos en orden binario. El veto externo conserva el número desnudo sin reconocer. Un duplicado externo del mismo día mantiene null. Se mantiene la lista estatal provisional de 100 a 200, sin nuevos campos ni cambios a las firmas existentes.
- El auxiliar `clavesObligatorias` deriva el índice de rango y designación con la tabla de cuatro títulos de v1. El control de la vista fresca comprueba el Penal por número identificado y los otros títulos completos de igual rango por clave normalizada, con punto final opcional. Se aborta al segundo id estatal, incluso sin apariciones. La validación estricta del id reservado impide sustituirlo. Se conservan el hash sobre originales, la lectura repetible de solo lectura, el cursor y la reversión con liberación en finally.
- Los cuatro guiones bloquean fragmentos, incluido el salto con sangría. Solo el ASCII participa en palabras y cortes admitidos. No se cambió la gramática de artículos.
- pg usa PGREPLICATION y PGAPPNAME en los campos de inicio. PGSSLMODE y PGSSLNEGOTIATION configuran el transporte. PGBINARY y PGCLIENT_ENCODING llegan a parámetros de cliente. No se probó negociación TLS. Se conserva la función de contraseña y la prioridad de options explícito válido frente a PGOPTIONS. Los dobles se restauran tras cada prueba. No se enumeró el entorno de producción.
- El modo de ficheros funciona con entorno conflictivo sin Pool. El hijo real conserva la LAU y el control de 91 bloques con comparación de bytes. Tras la colisión, el modo público y el hijo devuelven rc 1, stdout vacío y únicamente `No se pudo generar el catálogo.` con LF en stderr. Se verificó el cierre del Pool también ante error.
- Las pruebas con BD mantienen la guarda previa y cotejan base y esquema t61_ tras el montaje y antes del hijo. Se usó el verificador con Docker local en 127.0.0.1:5433 y bases verif_ propias. Sin simular CI. La sonda histórica contraste-cp.mts presupone un segundo recuento y no distingue el motivo del rechazo. Se usó la prueba real con error exacto en su lugar.

### Comprobación final

Las sondas intactas de A y B se ejecutaron con directorios nuevos. `c-sondaA2.txt` registra cero discrepancias y controles de LEC, veto y forma larga. `c-contraste2.txt` registra seis rechazos, día distinto correcto, guiones y cero desviaciones. `c-guiones2.txt` y `c-cliente2.txt` dan cero. Los positivos se exigieron además en pruebas independientes.

Focal final 69/69 en tres archivos. Verificación sin mutantes con tipos, lint, cobertura y duplicados a cero de salida, 86 archivos aprobados, 1.913 pruebas aprobadas y 4 omitidas de 1.917. La ejecución detallada `c-omisiones.txt` anterior al refuerzo confirmó las 68 focales de entonces y localizó cuatro omisiones en expediente. Una de llavero por security create-keychain rc 50, una reservada a sistemas distintos de Darwin y dos sujetas a disponibilidad de sandbox-exec. La focal final no omite ninguna prueba. Los dos bloques de duplicación indicados por jscpd están fuera de las seis rutas.

### Mutación por fuente

Solo cuentan los últimos informes completos de C. Ordinario = 100 × Killed / (Killed + Survived + NoCoverage). Conservador añade Timeout y RuntimeError únicamente al denominador. No se cuentan errores ni tiempos como eliminaciones. El antecedente conservador de B era 257/278, 67/74 y 85/93 en este mismo orden.

| Fuente | Total | Killed | Timeout | Survived | NoCoverage | Ignored | CompileError | RuntimeError | Ordinario | Conservador |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| catalogo.ts | 376 | 265 | 0 | 14 | 1 | 0 | 88 | 8 | 265/280 = 94,64 % | 265/288 = 92,01 % |
| contar-citas.ts | 140 | 93 | 3 | 4 | 0 | 0 | 40 | 0 | 93/97 = 95,88 % | 93/100 = 93,00 % |
| catalogo-cli.ts | 141 | 98 | 0 | 6 | 2 | 0 | 35 | 0 | 98/106 = 92,45 % | 98/106 = 92,45 % |

- El intento completo de catalogo.ts acabó con rc 124 y último progreso 198/376, sin JSON fresco. Se excluyó. awk dio 217 líneas. Se suman 160 + 88 + 128 = 376, desde 1 hasta 217 por funciones completas, incluidos tipos y módulo. Informes finales `c-catalogo-1-88-2.json`, `c-catalogo-89-140-2.json`, `c-catalogo-141-217-3.json`, `c-contar-citas-completa-2.json` y `c-catalogo-cli-completa-3.json`.
- Antes de otra orden se preservó cada JSON más reciente que la marca de arranque. Los cotejos verifican única ruta exacta, fuente idéntica por bytes, instrumentación, estados, extremos contiguos sin huecos ni solapes, posiciones dentro del tramo y unicidad por ruta, inicio, fin, mutador y sustitución. Se compararon esas claves entre intentos. Ver `c-catalogo-cotejo-3.txt`, `c-contar-citas-cotejo-2.txt`, `c-catalogo-cli-cotejo-3.txt` y `c-comparacion.txt`.
- Los ocho RuntimeError del primer tramo son sustituciones StringLiteral que dejan una expresión regular inválida al importar en líneas 24, 25, 29, 31 y 32. Se verificó Invalid regular expression en ambos informes. Los dos de línea 29 afectan al nuevo borde. El control literal adicional eliminó el mutante de línea 119 que sustituía la condición por false.
- En 141–217 el segundo intento tuvo cinco agotados en 157 y 160. Al repetir, cuatro quedaron eliminados y uno vivo en 157, columnas 57–80. En CLI el agotado de la segunda pasada, Regex de línea 13 sin ancla inicial, quedó vivo en la tercera. No se infiere la causa de la demora. NoCoverage corresponde a la URL predeterminada en 196 y al punto de entrada en 99–100, probado en otro proceso.
- En el contador los tres agotados se repitieron con las mismas sustituciones. El 87 fuerza false en el fin de cursor de 98. Los 141 y 144 vacían los bloques de limpieza de 144–151 y 148–150. Coinciden con el texto, columnas, mutador y reemplazo de los 56, 110 y 113 de B desplazados 18 líneas. No se acredita la causa temporal exacta. Los controles de puntuación y orden reforzados eliminaron cuatro supervivientes de 34–35. CompileError recoge mutaciones rechazadas por el comprobador de tipos de Stryker.

### Limpieza

El intento interrumpido dejó `verif_56334_1797239910415d43fe240f779e0aa` y `.stryker-tmp/sandbox-Mww74v`. Se cotejaron el segundo de inicio, los PID de verificador y Stryker con ESRCH, la ausencia previa, cero conexiones y el módulo instrumentado del sandbox. Se eliminó únicamente esa base mediante postgres administrativo del contenedor sin FORCE y el directorio propio. Inventarios de bases verif_ inicial y final vacíos e idénticos. No quedó .stryker-tmp. Los registros y las muestras sintéticas de las sondas se conservan en tmp_codex. Ningún cambio en sondas de coordinación.

## Órdenes ejecutadas

Desde la raíz con `TMPDIR="$PWD/tmp_codex"`, una orden cada vez. Las largas llevan límite de 285 s con margen de terminación de 5 s. En producto se pasó `env GIT_DIR=/nonexistent` al hijo. `tmp_codex/salidas/c-ordenes-detalle.txt` contiene las órdenes por nombre, incluidos los programas en línea. Cada fila remite a `tmp_codex/salidas/c-<nombre>.txt`. Los tiempos de reloj en segundos enteros incluyen colas y arranque. Los ceros indican menos de una unidad entre marcas.

- rc 0 en `git rev-parse HEAD`, `git diff --cached --binary | shasum -a 256`, `shasum -a 256` del diff de B, `git diff --cached --name-status`, `git diff --name-status`, `git status --short`, `git diff --stat`, `git diff --check`, `git diff --cached --check` y `git diff --binary HEAD | shasum -a 256`.
- rc 0 en consulta de T67, AGENTS, mapa, recibos A/B y devolución, spec, plan, D5/D7/D22/D34/D35, trampas, guía Next de Vitest, skills, fuentes, pruebas, sondas, pg instalado, verificador, configuración de CI, cobertura y mutación mediante rg, grep, sed, head y tail. El primer sondeo de un RESULTADO.md anterior no encontró el fichero. La consulta de .stryker-tmp tras la limpieza también encontró ausencia, comprobada con test.
- Desde el principal, `pjm brief`, `pjm search "F2-CATALOGOB"` y `pjm precheck src/comprobador/<fuente>.ts` para catalogo, contar-citas y catalogo-cli, todos rc 0.
- rc 0 en parches de pruebas y producto, docker ps, node herramientas/pesado.mjs estado, comprobaciones de PID y marcas, awk por fuente, preservación de informes, cmp de inventarios, comprobación de ausencia de sandbox y shasum -a 256 -c de los seis archivos. El listado de órdenes y el recibo se generaron en tmp_codex.

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/catalogo.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/contar-citas.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/catalogo-cli.ts
```

Para los tramos se usó la misma orden de catálogo con sufijos `:1-88`, `:89-140` y `:141-217`.

| Nombre | rc | s |
| --- | ---: | ---: |
| `bases-antes` | 0 | 0 |
| `contraste-rojo` | 1 | 0 |
| `rojo` | 1 | 6 |
| `verde1` | 0 | 8 |
| `lint1` | 1 | 1 |
| `verificar1` | 0 | 76 |
| `sondaA` | 0 | 0 |
| `contraste` | 0 | 0 |
| `guiones` | 0 | 1 |
| `cliente` | 0 | 0 |
| `focal` | 0 | 4 |
| `catalogo-completa-1` | 124 | 285 |
| `bases-tope` | 0 | 0 |
| `limpieza-1` | 0 | 2 |
| `catalogo-1-88-1` | 0 | 146 |
| `catalogo-89-140-1` | 0 | 39 |
| `catalogo-141-217-1` | 0 | 44 |
| `contar-citas-completa-1` | 0 | 56 |
| `catalogo-cli-completa-1` | 0 | 42 |
| `catalogo-cotejo-1` | 0 | 0 |
| `contar-citas-cotejo-1` | 0 | 0 |
| `catalogo-cli-cotejo-1` | 0 | 0 |
| `omisiones` | 0 | 9 |
| `comparacion` | 0 | 0 |
| `focal2` | 0 | 5 |
| `sondaA2` | 0 | 0 |
| `contraste2` | 0 | 1 |
| `guiones2` | 0 | 0 |
| `cliente2` | 0 | 0 |
| `verificar2` | 0 | 13 |
| `catalogo-1-88-2` | 0 | 54 |
| `catalogo-89-140-2` | 0 | 40 |
| `catalogo-141-217-2` | 0 | 67 |
| `contar-citas-completa-2` | 0 | 55 |
| `catalogo-cli-completa-2` | 0 | 111 |
| `catalogo-cotejo-2` | 0 | 0 |
| `contar-citas-cotejo-2` | 0 | 0 |
| `catalogo-cli-cotejo-2` | 0 | 0 |
| `catalogo-141-217-3` | 0 | 118 |
| `catalogo-cli-completa-3` | 0 | 172 |
| `catalogo-cotejo-3` | 0 | 0 |
| `catalogo-cli-cotejo-3` | 0 | 1 |
| `bases-despues` | 0 | 0 |

Siguiente paso: coordinación audita el acumulado C antes de incorporar el script y preparar el recuento autorizado y la propuesta para revisión del propietario.
