# F2-CATALOGOB · Formas, cortes y destino del recuento

## Skills usadas

- `superpowers:using-superpowers` para elegir las guías de ejecución.
- `superpowers:systematic-debugging` para reproducir los tres fallos sobre A, rastrear la normalización y contrastar el destino efectivo en pg.
- `superpowers:test-driven-development` para fijar primero el rechazo por campo, los cortes, el recuento PostgreSQL y el constructor interceptado.
- `superpowers:verification-before-completion` para contrastar rc, bytes, informes y limpieza antes del cierre.
- Revisé la aplicabilidad de las guías del repositorio. `encargo-codex` e `integrar-encargo` corresponden a coordinación. `cierre-de-sesion` remite al ejecutor Codex a este recibo.

## Bloqueado

No se ha generado ni aprobado un catálogo real. Quedan reservados a coordinación el script compartido, el recuento autorizado y la propuesta y generación de la lista. Su revisión por el propietario precede a cualquier medición. No se usaron datos de trabajo, red externa, modelos ni APIs de pago.

## Cambiado

- `src/comprobador/catalogo.ts` comparte el corte tipográfico, comprueba primero las fichas y restringe las formas editoriales a claves oficiales verificadas o al repertorio positivo.
- `src/comprobador/contar-citas.ts` conserva los bytes de A. La lectura y la agrupación ya llaman a las funciones comunes.
- `src/comprobador/catalogo-cli.ts` valida la URL original, contrasta campos con Zod y entrega los valores explícitos a pg. Mantiene los 10 s de conexión y el cierre en finally.
- `tests/comprobador/catalogo.test.ts` cubre creación y carga, controles intactos, colisiones, grafías y equivalencia entre título, aparición y consulta.
- `tests/comprobador/contar-citas.db.test.ts` añade 60 bloques aislados y contrasta dos fichas con cortes, la consulta y el cambio de huella.
- `tests/comprobador/catalogo-cli.test.ts` comprueba rechazos previos al constructor, parámetros efectivos sintéticos, publicación y protección adicional del Pool real durante mutación.
- `tmp_codex/RESULTADO.md` recoge evidencia y decisiones. Los registros temporales de B se distinguen en `tmp_codex/salidas/` por el prefijo `b-`.

## Encontrado

### Procedencia y reproducción

Base histórica de A `584f68289894eff206d3992751cca279f51f7009`, ancestro del HEAD de trabajo `e3c616c470cf84ca6148493a9591073a40834d25`. Las seis altas del índice y el parche del recibo de A coinciden en SHA-256 `798bc432e8078481b617aef6145a554fdf94eb011e1c70eca70723cf3042d99e`. Antes de editar no había diferencias sin preparar. B conserva ese índice. Para auditar B hay que incluir las diferencias del árbol de trabajo. No se hizo commit ni se cambió de rama.

El dictamen de A en `3ff61f9` y los eventos `evt_0e53213e55994443b040` y `evt_c0b7f15142b540f892ef` distinguen la revisión independiente de coordinación del control editorial. No se consultó a un modelo.

- Sonda sobre A, rc 1, 59 discrepancias. Hubo 36 atribuciones falsas al inyectar seis fechas en tres campos por ambas entradas, 20 discrepancias de corte y tres llegadas al doble de Pool. La tercera conexión conservaba la base y admitía parámetros contradictorios.
- Con solo las pruebas ampliadas sobre A, la focal dio 12 fallos y 40 aciertos. Fallaron las tres vías editoriales, cuatro sangrías, dos pruebas de BD y tres de CLI. La publicación de una propuesta con número indebido también pasaba. Los fallos alcanzaron las aserciones.
- En la primera implementación pasaron 51 de 52. La prueba asumía que toda función de contraseña devolvería vacío incluso con contraseña explícita. Corregí el control para comparar el valor sintético esperado en cada caso. Pasaron 52 de 52.
- La primera verificación completa encontró complejidad 17 frente al máximo 10 en la CLI. Separé la validación de campos en el esquema Zod. La siguiente verificación pasó. Después reforcé la prueba con IPv6 y la vigilancia del destino efectivo durante mutación.

### Decisiones

1. Comprobar la consistencia antes de construir el conjunto oficial impide que una propuesta se acredite a sí misma. Una forma larga nula carece de autoridad aunque el título contenga una fecha. La propuesta debe coincidir literalmente con el recuento. Se preserva la posibilidad de colisión contra una clave oficial completa de otro id y la ambigüedad se decide antes del veto externo.
2. El repertorio usa NFC, espacios uniformes y cambio de caja de las letras españolas. Así se evita convertir, por ejemplo, ß en SS. Admite palabras simples, iniciales individuales con los separadores acordados y los seis nombres completos del encargo. No añade alias. Los puntos, espacios entre iniciales y tildes distinguen claves. Las grafías originales se conservan.
3. El mismo corte tras guion con LF o CRLF y sangría de tabuladores o Zs cubre composición, frontera izquierda y normalización. La corrección solo se aplica dentro de los rangos fijos. Se conservan el guion léxico de Real Decreto-ley y la exclusión íntegra de Decreto-ley. La huella usa el original. En la matriz de BD las frecuencias por texto, en orden Real Decreto-ley, Ley y Ley Orgánica, fueron [0,0,0], [1,0,0], [0,0,0], [0,1,0] y [0,0,1] con cero ambiguas y cero sin destino.
4. Se valida la ruta sin normalizar para evitar que URL oculte segmentos. Se rechazan claves de consulta codificadas, opciones repetidas, controles y destinos incompletos. Solo se permite `options` con el esquema indicado, decodificado una vez. Si falta y PGOPTIONS tiene contenido, la CLI rechaza antes del Pool porque pg hereda ese valor aun con opción vacía. Con opción válida prevalece la explícita. La contraseña se entrega mediante una función que devuelve vacío si falta. Evita la búsqueda en el entorno y en .pgpass. No se cambia el entorno global de producción.
5. Se mantuvieron las guardas previas al esquema, el cotejo con la base y esquema propios y la excepción exclusiva de los servicios de GitHub. Las pruebas puras usan un constructor interceptado y pg.Client en memoria. Las de BD y el hijo usan PostgreSQL real desechable del verificador, sin simular CI. El camino de ficheros funciona sin URL. El error público exige rc 1, stdout vacío y únicamente `No se pudo generar el catálogo.` con LF en stderr.

### Verificación de B

- Sonda final en directorio nuevo `sonda-b.ploxaNuT`, rc 0, `discrepancias 0`. Las siete cadenas quedaron sin reconocer y con 0 admisiones por creación y carga. Las seis filas coinciden. LEC y su forma larga dan el id correcto, la numérica con homónimo queda vetada. Ninguna entrada inválida llegó al constructor.
- Focal final con PostgreSQL, rc 0, 3 archivos y 52/52, sin omisiones. Verificación final sin mutantes, rc 0, 86 archivos, 1.890 pruebas aprobadas y 4 omitidas de 1.894. El resumen agregado no identifica esas cuatro y no las doy por aprobadas. Pasaron tipos, lint, cobertura y duplicación. La última comprobación informa dos clones dentro del umbral.
- Las tres fuentes superan el 85 % en los dos cálculos. Las únicas mutaciones ejecutadas son las de estas fuentes, sin alterar puertas. El cálculo ordinario usa 100 × Killed / (Killed + Survived + NoCoverage). El conservador añade Timeout y RuntimeError al denominador. Ninguna espera ni error se contabiliza como eliminación.

| Fuente de B | Total | Killed | Timeout | Survived | NoCoverage | Ignored | CompileError | RuntimeError | Ordinario | Conservador |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| catalogo.ts | 353 | 257 | 0 | 14 | 1 | 0 | 75 | 6 | 257/272 = 94,49 % | 257/278 = 92,45 % |
| contar-citas.ts | 110 | 67 | 3 | 4 | 0 | 0 | 36 | 0 | 67/71 = 94,37 % | 67/74 = 90,54 % |
| catalogo-cli.ts | 127 | 85 | 0 | 6 | 2 | 0 | 34 | 0 | 85/93 = 91,40 % | 85/93 = 91,40 % |

Para contraste, las cifras de A son 237/251 y 237/257, 67/71 y 67/74, 49/53 y 49/53 en ese orden. Comprobé los informes históricos contra los bytes del índice. Las puntuaciones de B proceden exclusivamente de los JSON nuevos siguientes, copiados antes de otra orden y contrastados con el marcador inicial de cada ejecución.

| Informe en tmp_codex/salidas | Líneas inclusivas | Mutantes | Segundos de Stryker |
| --- | --- | ---: | ---: |
| `b-catalogo-1-75-2.json` | 1–75 | 153 | 51 |
| `b-catalogo-76-118-1.json` | 76–118 | 72 | 29 |
| `b-catalogo-119-196-1.json` | 119–196 | 128 | 39 |
| `b-contar-citas-completa-1.json` | 1–134 | 110 | 45 |
| `b-catalogo-cli-completa-1.json` | 1–95 | 127 | 118 |

El intento completo de catalogo.ts agotó el límite de 285 s, rc 124, con 320/353 en el último avance y sin JSON nuevo. Queda excluido. Los tramos cubren el módulo, tipos, auxiliares y funciones completas. El último termina en la línea 196 determinada con awk. El cotejo por ruta, posición inicial y final, mutador y sustitución verificó unicidad, ausencia de huecos o solapes entre tramos, bytes idénticos, estados conocidos, ubicaciones dentro de rango y recuentos iguales a la instrumentación. Se sumaron estados sin promediar. Evidencias en `b-inventario.txt`, `b-catalogo-cotejo-2.txt`, `b-contar-citas-cotejo-1.txt`, `b-catalogo-cli-cotejo-1.txt` y `b-repeticion.txt`.

- Tramo 1–75, primer intento completo de 51 s de Stryker. Los seis Timeout de Regex, ids 59, 79, 86, 89, 91 y 95 en líneas 34, 49 y 54, pasaron a Survived al repetir con los mismos bytes y sustituciones. El primer informe se conserva y se excluye del total.
- Los seis RuntimeError son mutaciones StringLiteral a cadena vacía que dejan una expresión regular inválida al importar el módulo. Los pares de A 33/34 en línea 21 y 38/39 en 22 corresponden en B a 38/39 en 24 y 43/44 en 25. Los de las fronteras 44 y 49 de A, líneas 26 y 27, corresponden a 49 y 54 en 29 y 30. El cotejo guarda los literales originales y sustituciones. El código sin mutar sí cargó. CompileError cuenta mutantes que no compilan.
- En contar-citas.ts se repiten los tres agotados de A. El 56 cambia a false la condición de fin del cursor en línea 80. Los 110 y 113 sustituyen por {} los bloques de limpieza de líneas 126 y 130 y eliminan la liberación del cliente. El cotejo confirma la identidad de las mutaciones. El mecanismo preciso de espera no figura en todos los JSON. No se acredita su eliminación.
- La falta de cobertura instrumental corresponde a la ruta predeterminada de catalogo.json y al punto de entrada de la CLI. El hijo se verifica por su código y bytes de salida. Se mantuvo la ruta de carga con URL temporal, sin crear el catálogo del producto.

### Limpieza

El intento interrumpido dejó una base temporal y un directorio de Stryker. La base no existía al iniciar, coincidía con el segundo de inicio del intento, tenía cero conexiones y su PID devolvió ESRCH. Se eliminó únicamente `verif_31433_1797237325714b6849fe19aa8bfde` sin FORCE, mediante el contenedor db y la base administrativa postgres. Se comprobó también la creación del directorio propio `.stryker-tmp/sandbox-qqP0I5` y se retiró. Los inventarios de verif_* antes y después están vacíos e idénticos. No quedó .stryker-tmp. Las seis huellas y el diff del índice se comprobaron de nuevo al cerrar. Sin cambios en la base de trabajo.

## Órdenes ejecutadas

Trabajé en la raíz con `TMPDIR="$PWD/tmp_codex"` y `TSX_DISABLE_CACHE=1`. Las órdenes largas se limitaron a 285 s y margen de terminación de 5 o 6 s. Los tiempos de la tabla de registros incluyen espera en cola y arranque. `tmp_codex/salidas/b-ordenes-detalle.txt` contiene las órdenes por tanda, su rc y duración. Es un registro histórico, incluida la limpieza ya hecha. Los logs se consultaron con head, tail, sed y grep.

- rc 0 en las consultas de base e índice con `git rev-parse HEAD`, `git merge-base --is-ancestor 584f682 HEAD`, `git diff --cached --name-status`, `git diff --name-status`, `git diff --cached --binary | shasum -a 256`, `git status --short`, `git show 3ff61f9:docs/encargos/RECIBOS/20261214_F2-CATALOGO/REVISION.md`, `shasum -a 256` sobre el parche y los controles `git diff --check` con y sin --cached.
- rc 0 en la consulta del registro local de T67, lectura de AGENTS, mapa, trampas, encargo, revisión y resultado de A, mensaje del principal, plan, spec, decisiones, sonda, fuentes, pruebas, configuración de verificación, CI, pg y guías. El primer lote acabó con rc 1 al buscar la guía Next en una ruta antigua. `find node_modules/next/dist/docs -iname '*vitest*'` ubicó `app/guides/testing/vitest.md`, leída con rc 0. En el principal se ejecutó `pjm search "F2-CATALOGO"` con rc 0. El brief llegó en el arranque.
- rc 0 en las escrituras de pruebas, implementación, refactorización y ajustes de pruebas. Los cambios directos por parche están en el diff del worktree. `docker ps` y `node herramientas/pesado.mjs estado` dieron rc 0. Una consulta auxiliar de procesos mediante ps no estuvo permitida por el entorno. La comprobación de PID se hizo con process.kill(pid, 0). El primer cierre devolvió 1 al buscar con find un directorio ya ausente. El segundo comprobó explícitamente su ausencia con rc 0.
- La sonda se ejecutó en directorios nuevos con `mktemp -d "$PWD/tmp_codex/salidas/sonda-b.XXXXXXXX"` y `env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent PGPORT=1234 PGUSER=usuarioSintetico node --import tsx tmp_codex/salidas/coord-catalogo-1/sonda.mts "$destino"`. Los rc fueron 1, 0 y 0.
- La focal y las puertas se ejecutaron con las órdenes siguientes. Para los tramos se sustituyó el argumento de --mutate por la ruta con sufijo :1-75, :76-118 o :119-196 según la tabla.

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/comprobador/catalogo.test.ts tests/comprobador/contar-citas.db.test.ts tests/comprobador/catalogo-cli.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/catalogo.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/contar-citas.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/comprobador/catalogo-cli.ts
```

| Registro en tmp_codex/salidas | rc | Tiempo |
| --- | ---: | ---: |
| `b-lecturas.txt` | 1 | 0s |
| `b-pjm.txt` | 0 | 0s |
| `b-docs.txt` | 0 | 0s |
| `b-sonda-rojo.txt` | 1 | 0s |
| `b-bases-antes.txt` | 0 | 0s |
| `b-pruebas-catalogo.txt` | 0 | 0s |
| `b-pruebas-bd.txt` | 0 | 0s |
| `b-pruebas-cli.txt` | 0 | 0s |
| `b-rojo.txt` | 1 | 4s |
| `b-cli.txt` | 0 | 0s |
| `b-verde-1.txt` | 1 | 4s |
| `b-verde-2.txt` | 0 | 4s |
| `b-verificar-1.txt` | 1 | 6s |
| `b-sonda-1.txt` | 0 | 1s |
| `b-refactor-cli.txt` | 0 | 0s |
| `b-verificar-2.txt` | 0 | 29s |
| `b-verde-3.txt` | 0 | 19s |
| `b-catalogo-cli-completa-1.txt` | 0 | 131s |
| `b-catalogo-cli-cotejo-1.txt` | 0 | 0s |
| `b-inventario.txt` | 0 | 0s |
| `b-catalogo-completa-1.txt` | 124 | 285s |
| `b-post-tope.txt` | 0 | 0s |
| `b-limpieza-tope.txt` | 0 | 0s |
| `b-catalogo-1-75-1.txt` | 0 | 54s |
| `b-catalogo-76-118-1.txt` | 0 | 32s |
| `b-catalogo-119-196-1.txt` | 0 | 43s |
| `b-catalogo-cotejo-1.txt` | 0 | 0s |
| `b-contar-citas-completa-1.txt` | 0 | 47s |
| `b-contar-citas-cotejo-1.txt` | 0 | 0s |
| `b-catalogo-1-75-2.txt` | 0 | 54s |
| `b-catalogo-cotejo-2.txt` | 0 | 0s |
| `b-repeticion.txt` | 0 | 0s |
| `b-sonda-final.txt` | 0 | 0s |
| `b-final.txt` | 0 | 14s |
| `b-focal-final.txt` | 0 | 4s |
| `b-bases-despues.txt` | 0 | 0s |
| `b-cierre.txt` | 1 | 0s |
| `b-cierre-2.txt` | 0 | 1s |

### Pendientes de coordinación y del propietario

Tras incorporar el script compartido y con autorización para el recuento, coordinación dispone de estas órdenes de A. No se ejecutaron aquí. Deben usarse rutas libres.

```sh
pnpm --silent comprobador:catalogo --fecha 2026-12-14 > tmp_codex/recuento.json
pnpm --silent comprobador:catalogo --recuento tmp_codex/recuento.json --propuestas tmp_codex/propuestas.json > tmp_codex/catalogo-candidato.json
```

Comprobar ambos rc, repetibilidad por bytes sobre la misma copia y fecha, carga, procedencia, huella, homónimos, inclusiones obligatorias y correspondencia editorial. Conservar propuestas, recuento y huellas. Solo coordinación publica atómicamente el candidato comprobado. La validación local acredita coherencia estructural. La frecuencia real, la unicidad fuera de la lista, la calidad de la selección y la aprobación editorial siguen pendientes.

Siguiente paso: auditar el acumulado de B incluido el diff sin preparar y dejar a coordinación la generación autorizada antes de la revisión del propietario.
