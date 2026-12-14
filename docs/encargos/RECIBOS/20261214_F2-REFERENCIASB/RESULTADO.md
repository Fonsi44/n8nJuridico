# F2-REFERENCIASB · Consumo de referencias sobre el escrito original

## Skills usadas

- Superpowers `using-superpowers` para seleccionar el flujo y `systematic-debugging` para contrastar la reproducción de coordinación con el recorrido del lector.
- Superpowers `test-driven-development` para fijar las salidas exactas antes de cambiar la fuente y repetir el ciclo con los casos adicionales.
- Superpowers `verification-before-completion` para cotejar la reproducción, las pruebas, el informe de mutación, las bases temporales y la huella del índice.
- Leí la cabecera de `encargo-codex`. Reserva la preparación y el lanzamiento a coordinación. Tampoco correspondía integrar ni cerrar la sesión del coordinador.

## Bloqueado

- La base histórica del recibo es `76d9e67`. Al abrir este worktree, HEAD ya era `10818191a606ea935bd1294600ce39e2b98fb27a`, descendiente de aquella base. Verifiqué el parche recibido antes de trabajar y mantuve HEAD y el índice intactos. Los resultados corresponden al árbol actual con la reparación sin preparar.
- La auditoría independiente, la integración y el banco ciego quedan en manos de coordinación.

## Cambiado

- `src/comprobador/referencias.ts` consume leyes y designaciones por su final real, distingue las siglas de los nombres y lee ambos extremos con la misma gramática.
- `tests/comprobador/referencias.test.ts` conserva la entrega previa y añade 48 casos con localizadores sintéticos, listas completas, elecciones, orden, cortes y permutaciones.
- `tmp_codex/RESULTADO.md` recoge alcance, evidencia y límites.

## Encontrado

### Reproducción y corrección

La primera ejecución focal con las pruebas nuevas y la fuente original dio 21 fallos y 143 aciertos. La reproducción de observación terminó con rc 0 tanto antes como después. Ese código solo indica que el programa se ejecutó. Las aserciones son las que prueban el cambio.

| Hallazgo de REVISION.md | Rojo observado | Resultado comprobado |
| --- | --- | --- |
| 1. Número de ley | El barrido independiente de indicadores releía LEY y añadía [11,12) o [4,5). | La ley sola da [] y «art. 9 LEY 9/2020» solo [5,6) sin opciones. La ley conocida 29/1994 identifica el primer 9. |
| 2. Sigla mixta | La grafía LECrim tras «de la» dejaba elegir L/a9 y antepuesta daba [] aun con M/b. | Sin esa norma, LECrim y LECRIM tras nexo dejan [5,6) sin ids ni opciones y la elección lanza «Selección de referencia no válida». Con alias mixto, las variantes en ambos órdenes identifican M/b. |
| 3. Palabra tras número | El lector tomaba «ter» de «termina» y descartaba todo. | «termina» y «tiene efectos» conservan [5,6) pendiente, igual que el punto final. 9a, 9bisx y 9.0 dan []. |
| 4. Intervalos | El segundo extremo admitía menos formas que el primero. Se cortaba en [6,12) y se perdía el 10, o desaparecía el singular. | «9 a 12 bis» ocupa [6,16) y el 10 [19,21). Con apartados ocupan [6,20) y [23,25). El 10 se identifica con L/a10. «9-12bis» singular ocupa [5,12) sin iniciar lista. |
| 5. Sufijo tras punto | «9.º bis» y «9. BIS» ofrecían el bloque simple en [5,6). | Se conserva «9 bis» en [5,12) y [5,11). Solo el bloque de 9 bis puede identificarse. Sin él quedan sin localizar. |

El segundo ciclo rojo dio 3 fallos y 166 aciertos. «9.ª bis» y «9. º bis» también ofrecían el entero y las mayúsculas convertían alias comunes como «Sin» en siglas antepuestas. Amplié los ordinales con sufijo completo y distinguí las grafías declaradas en catálogo. La comprobación de complejidad obligó a separar la lectura de un extremo del recorrido del intervalo.

### Gramática y límites

- Los índices son unidades UTF-16 del original. Se prueban las frases sin prefijo y con emoji, acento descompuesto y espacio no separable, con el catálogo en ambos órdenes. El lector conserva el final del último token original del alias completo más largo antes de filtrar por artículo. La comparación usa NFC, espacios reducidos y minúsculas.
- Indicadores art, arts, sus abreviaturas con punto y artículo o artículos con o sin tilde. Solo el plural admite listas con coma, y, e, o, u. El extremo admite dígitos, sufijo completo del normalizador, punto u ordinal antes del sufijo y apartado positivo. Los intervalos con guion o «a» y las expresiones como 9.1.2 conservan el literal completo sin apartado, ids ni candidatas.
- Una ley numerada tiene prioridad sobre los alias cortos. La sigla antepuesta exige presencia en catálogo y grafía de sigla en el alias o, para alias en minúsculas, en el escrito. Una marca mixta desconocida con al menos dos mayúsculas iniciales seguidas de minúsculas bloquea alternativas tras de, de la o del. Sin nexo, XXnombre deja la mención pendiente. Los alias compartidos mantienen la elección y la ausencia de norma la exige incluso con un solo par.
- El catálogo sigue siendo externo. No se infieren nombres libres, efectos, fechas, literalidad, vigencia ni alcance. Los ejemplos sintéticos y los fixtures locales no miden la detección del banco ciego ni acreditan cobertura jurídica.

## Órdenes ejecutadas

Directorio de trabajo `/Users/fonsi/Documents/n8nJuridico-wt-referencias`. TMPDIR apunta a `$PWD/tmp_codex`. Salidas largas en `tmp_codex/salidas/`. Las comprobaciones largas llevan límite de 275 o 280 segundos con `timeout`. Ninguna instalación, cambio de rama, escritura en el índice ni commit.

| Orden o grupo de operaciones repetidas | rc y evidencia |
| --- | --- |
| `pwd`, `mkdir -p tmp_codex/salidas`, `ls`, `wc`, `which`, `command -v`, `node -v`, `pnpm -v` | 0. Node 24.22.2 y pnpm 12.8.1. |
| `git rev-parse --short HEAD`, `git log`, `git rev-parse --verify 76d9e67`, `git merge-base HEAD 76d9e67`, `git diff --stat 76d9e67 HEAD`, `git diff --name-status` y variante `--cached` | 0. Dos altas preparadas y ningún cambio sin preparar al inicio. |
| `shasum -a 256 docs/encargos/RECIBOS/20261214_F2-REFERENCIAS/codex.diff` en el principal y `git diff --cached --binary \| shasum -a 256` aquí | 0. SHA-256 coincidente antes y después, `9f24c5fef494becd72097374086026c4b8b85d79089a2ef68e8e6f8c83266b7d`. |
| `cat`, `cp`, `sed`, `head`, `tail`, `grep`, `rg`, `git show 76d9e67:docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md` | 0 en las lecturas de reglas, skills, guía Vitest de Next, recibos completos del principal, plan, empresa, conocimiento, código, pruebas y controles. Buscar las decisiones como encabezados dio 1, leer las filas de la tabla dio 0. |
| `rg -ni 'F2-REFERENCIAS\|referencias explícitas' docs/` | 0, búsqueda local. |
| `cd /Users/fonsi/Documents/n8nJuridico` y consultas `pjm brief`, `pjm search "F2-REFERENCIAS"`, `pjm precheck src/comprobador/referencias.ts` | 0 cada una. Lanzamiento y revisión previos, sin avisos de precheck. |
| `TSX_DISABLE_CACHE=1 node --import tsx -` con el bloque de REVISION.md, sondas sintéticas adicionales y repeticiones finales | 0 cada una. `repro-antes.txt`, `repro-despues.txt` y `reproduccion-final.txt`. `cmp` de las dos últimas dio 0. |
| `node -` y `node -e` para posiciones y comprobación del modo local, `cat >>` y `python3 -` para ediciones acotadas | 0 cada una. |
| `GIT_DIR=/nonexistent pnpm test tests/comprobador/referencias.test.ts tests/core/normalize.test.ts tests/pipeline/select.test.ts` | 1 en `rojo.txt`, luego 0 en `verde1.txt`, `verde2.txt` y `verde3.txt` con 164/164. 1 en `rojo2.txt` y 0 en `verde4.txt` con 169/169 en tres archivos, ninguna omitida. |
| `pnpm exec eslint src/comprobador/referencias.ts tests/comprobador/referencias.test.ts` | 1 por complejidad 12 y después 0 al separar la lectura. |
| `pnpm verificar --sin-mutantes` | 1 en `producto1.txt` por complejidad 11. Tras extraer el recorrido de intervalos, 0 en `producto2.txt` con 1822 aprobadas y 4 omitidas de 1826. |
| `pnpm verificar --sin-mutantes` sobre la versión final | 0 en `producto3.txt`. TypeScript, lint, cobertura y duplicados a cero. 81 archivos aprobados, 1827 pruebas aprobadas y 4 omitidas de 1831. La salida agregada no identifica individualmente las omitidas. En los adaptadores existen tres guardas de plataforma y sandbox y una prueba condicional del llavero. La suite excluye las pruebas en vivo. |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/referencias.ts` | 0, solo esa fuente. 124 pruebas en el arranque de Stryker. Duración 1 min 43 s. |
| `node --input-type=module -` con `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql` y consulta de nombres verif_* en pg_database antes, durante y después | 0 en los controles de catálogo. Los archivos de cada fase se conservan en salidas. |
| `node -` para cotejar fuente, cobertura, estados, tiempos y supervivientes del informe, `sort -u` de nombres temporales y `shasum -a 256` de fuente, prueba e informe | 0. La fuente del JSON coincide byte por byte con la reparada. |
| `git diff --check`, `git diff --numstat`, `git status --short`, `git diff --cached --binary \| shasum -a 256` | 0. Solo las dos rutas AM previstas. Índice idéntico al recibido. |

### Mutación y cobertura finales

`reports/mutation/mutation.json` tiene SHA-256 `1063b5392132959e23aa5346b2c1c4a31310075c8bfcfb7dd06733f0cfff85e0`. La fuente tiene SHA-256 `bb60e0e2ffd82d4acf41a031c80b256299123b81e2e26bf5fe691c956f5072ec` y las pruebas `9c241d716b89915b08fc05c1f179d87eb80ec725809e36cff31838c941aeed17`.

- De 486 mutantes, 109 se descartaron por compilación, 346 se eliminaron, 25 sobrevivieron, 6 agotaron el tiempo y 0 quedaron sin cobertura. Ningún eliminado menciona espera agotada en su motivo. Los seis tiempos corresponden a las líneas 50, 51, 69, 98, 174 y 178.
- El resultado sin tiempos es **346/371 = 93,26 %**. Si se penalizan los seis tiempos en el denominador da 346/377 = 91,78 %. Ambos superan el 85 %. Stryker informa 93,37 % con su convención. Los supervivientes incluyen variaciones de límites de las expresiones regulares y del comparador, detalladas en `salidas/supervivientes.txt`.
- En `coverage/coverage-final.json`, la fuente reparada cubre 165/165 sentencias, 24/24 funciones y 128/128 ramas. Estas cifras y las pruebas locales dejan pendiente la medición independiente del plan 5.

### Aislamiento y limpieza

El verificador opera en modo local con el Docker del proyecto en 127.0.0.1:5433. Comprobé la guarda del destino y la generación de un nombre temporal por proceso. Las consultas de control solo leyeron nombres temporales desde la base administrativa. Se observaron las siguientes altas y su posterior desaparición.

| Tanda | Base temporal observada | Al terminar |
| --- | --- | --- |
| producto1, fallo de lint | `verif_12595_1797209087028f9e9f48a1a1972d5` | Ausente |
| producto2 | `verif_17660_17972091131715f622d1261abd792` | Ausente |
| mutacion | `verif_33178_1797209161666bba071cefec1eca2` | Ausente |
| producto3 | `verif_42193_1797209238712e20809c684696fa4` | Ausente |

Las dos últimas coincidieron durante parte de la ejecución con bases distintas. Tras la mutación seguía visible la de producto3. Al concluir producto3 y en la consulta final no quedó ninguna verif_*. No modifiqué la base de trabajo, controles, datos de clientes ni recibos anteriores.

Siguiente paso: coordinación debe auditar el cambio sin preparar sobre la entrega conservada en el índice antes de decidir su integración.
