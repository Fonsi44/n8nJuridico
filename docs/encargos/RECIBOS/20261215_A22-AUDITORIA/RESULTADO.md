corregir

# A22-AUDITORIA · Dictamen D33

**Recomiendo mantener la marca en `5797053`.** Un devuelto puede superar la comprobación previa al borrado aunque el parche haya perdido bytes de los archivos originales. La prueba reproduce la diferencia en una copia desechable y se detiene antes de retirar ningún worktree. El criterio de D33 figura en `docs/DECISIONES.md:35`.

Revisé el intervalo `579705314179245a02b3a2abcf563848805874f7..9d856a078c12f09eac55b761aa611b9f5dc95162`. Los 81 commits del encargo coinciden en orden con los seleccionados por el generador entre 122. Se excluyeron los otros 41. En `fc5096d` examiné solo `herramientas/lib/codex.test.mjs`. En `0419255` examiné ese test y `docs/conocimiento/paginas/encargos-codex.md`. El detalle de cada decisión y su evidencia está en `tmp_codex/salidas/dictamenes.txt` e `indice.txt`, respectivamente. Las líneas citadas corresponden al corte salvo indicación expresa.

## Skills usadas

- **superpowers:requesting-code-review** para organizar la revisión por rango, contrastar H19 de forma independiente y evaluar el resultado frente al código.
- **superpowers:verification-before-completion** para repetir la batería local, comprobar el alcance, revisar las salidas y verificar el árbol al terminar.
- Leí las reglas del repo, el mapa documental, D33, la página de encargos y las pautas de auditoría. La skill local de preparación de encargos excluye al ejecutor. No hubo implementación, integración ni cierre de sesión.

## Bloqueado

- La acreditación de la tanda queda pendiente de A22-01. Corresponde al autor reparar y al auditor verificar. No cambié la marca ni registré incidencias.
- La cifra privada de 2408 controles no se puede reproducir desde el corte (A22-06). La sonda de EUR-Lex, la ejecución real de los modelos, el aislamiento de la cuenta de custodia y el piloto H19 quedan fuera de la evidencia local. No usé APIs, secretos, datos de la mitad ciega ni la base del proyecto.
- Verifiqué los datos publicados, los generadores con datos sintéticos y los recibos. No reconstruí el censo desde el corpus privado ni repetí los trabajos de producto, la mutación global o la integración. Los ensayos de A22 se limitan a lectura y fixtures. La excepción de TDD del encargo aplica a toda la auditoría.

## Cambiado

- `tmp_codex/RESULTADO.md` — dictamen, pruebas, límites y órdenes.
- `tmp_codex/salidas/indice.txt` — orden exacta, retorno, motivación y rutas por commit.
- `tmp_codex/salidas/dictamenes.txt` — una conclusión por cada uno de los 81 commits, en el orden recibido.
- `tmp_codex/salidas/<hash corto>.txt` — un fichero por diff acotado, identificados individualmente en el índice.
- `tmp_codex/salidas/revisar.py`, `sintesis.py` y `rango.mjs` — extracción, lectura por tandas y cotejo de alcance.
- `tmp_codex/salidas/cotejo.py`, `cotejo.txt` y `revisiones.txt` — contraste de recibos, mutantes, rutas y denominadores.
- `tmp_codex/salidas/pg.sh`, `negativos.py`, `*.sql`, `*.jsonl` y `pg.txt` — ensayo de los dos generadores y controles negativos.
- `tmp_codex/salidas/cierre.mjs`, `anexos.mjs` e `identidad.sh` — reproducciones en copias temporales, sus directorios de prueba y salidas por modalidad.
- `tmp_codex/salidas/tests.sh` y `{normal,aislado}-*.txt` — selección y resultados de las pruebas de herramientas.
- `tmp_codex/salidas/final.sh` y `final.txt` — repetición y registro de órdenes con retorno.
- `tmp_codex/salidas/inventario.txt` — relación por fichero del material de auditoría, incluidos los fixtures de Git.

## Encontrado

Las órdenes parten de la raíz del worktree con `S=tmp_codex/salidas`. El retorno 0 de una reproducción indica que se ejecutó y obtuvo la observación descrita. La prioridad atiende al efecto de esa observación. En incidencias ya abiertas corresponde añadir evidencia al registro existente.

### A22-01 · P1 · Un cierre forzoso puede perder los finales de línea originales

`20bbca0` y `be33d3c` · `herramientas/codex.mjs:337-339,358-359,374-387`, `herramientas/lib/codex.mjs:243-246`, `docs/conocimiento/paginas/trampas-encargos.md:59`.

El recibo y la comprobación usan el mismo diff del índice. Con `core.autocrlf=input`, Git normaliza CRLF al añadir el archivo. Esa conversión ocurre antes de ambas lecturas. El índice y el parche coinciden, pero ya no permiten reconstruir los bytes del archivo de partida. Es relevante, por ejemplo, para un fixture cuyo contenido se coteje por hash. Lo clasifico P1 por la pérdida irreversible posible al ejecutar `worktree remove --force` bajo una garantía expresa de conservación byte a byte. El contenido normalizado del índice sí se recupera.

**Prueba.** `git config --show-origin --get core.autocrlf` (0) dio `input`. `node "$S/cierre.mjs"` (0), también con `GIT_DIR=/nonexistent`, configura ese valor explícitamente. Crea el archivo, lo añade, obtiene el parche, consulta el predicado de producción y lo aplica en otra copia. Resultado `crlf A  dato 0 610d0a620d0a 610a620a motivo null`. Hay cero cambios fuera del índice, el predicado permite cerrar y faltan dos bytes 0d. Si el cambio se hace después de añadirlo, se obtiene `AM dato 1` y se bloquea. Latin-1 devuelve `636166e90a` intacto, el recibo antiguo convertido a texto se rechaza y el binario con NUL también. Así queda verificada la reparación específica de #0207. El caso nuevo ocurre antes de la comparación de buffers. No ejecuté el borrado ni observé una pérdida real en el proyecto.

**Corrección y verificación.** El autor de `cerrar` debe comprobar que los archivos afectados se reconstruyen con los bytes originales o conservar aparte las diferencias antes de permitir el cierre. Repetir con CRLF anterior y posterior a `add`, Latin-1, UTF-8 y NUL. El caso anterior a `add` debe bloquear o recuperar exactamente `610d0a620d0a`.

### A22-02 · P2 · La justificación de la marca anterior excede la aceptación acreditada

`590b452`, `518c545` y `002bf87` · `docs/encargos/AUDITADO_HASTA:1`, `docs/encargos/RECIBOS/20261214_A19-AUDITORIA/RESULTADO.md:3` y `REVISION.md:11-15`, `.projectmem/issues/0162-*.md:4-5`.

A19 recomendaba mantener la marca en 5c4b6f1. La revisión atribuye al propietario la aceptación para lanzamientos desde Claude. El registro limita el descarte al uso directo de la CLI y luego confirma que tres encargos usaron el perfil. La autorización posterior para reforzarlo no acredita la aceptación histórica de ese uso. D22E estaba encargado al corte. La deficiencia probada es documental. Una fuga efectiva sigue siendo una **sospecha** y no se ensayó.

**Prueba.** `sed -n '11,15p' docs/encargos/RECIBOS/*A19*/REVISION.md` y `tail -2 .projectmem/issues/0162*` (0) dieron «Riesgo aceptado por el propietario en ese uso» frente a «Sigue abierto». `pjm search "0162"` desde el repo principal (0) aporta los eventos `evt_876dcbb2df0f47cdb2d4` y `evt_ff672a0fd4dd49eab330`. El coordinador debe conciliar la atribución y verificar D22E en #0162, sin duplicar A20-02.

### A22-03 · P2 · Dos archivos diferentes producen la misma lista de cambios

`518c545` y `be33d3c` · `herramientas/auditar-claude.mjs:81-83,93-96`, `herramientas/lib/auditar-claude.mjs:125-127`.

Comparar con la copia actual corrige la elección del árbol de #0208. La instrucción sigue afirmando que los archivos ausentes están iguales. `git diff --stat` abrevia las rutas y el recorte también puede alcanzar a la lista. Un auditor sin acceso a Git puede tomar como idéntico un archivo modificado.

**Prueba.** `node "$S/anexos.mjs"` (0) distingue con `--name-only` dos rutas bajo `uno/` y `dos/`. Ambas dan `stat idéntico true .../ejemplo.txt | 1 +`. `python3 -B "$S/cotejo.py"` (0) dio `stat 669 561` para 5797053 frente a la copia. De las 669 rutas, 561 carecen de su nombre completo literal en el resumen. No implica que falten 561 cambios. El autor de la petición debería usar nombres completos escapados, por ejemplo desde `--name-status -z --no-renames`, e indicar explícitamente si la lista está incompleta.

### A22-04 · P2 · H19 permite acreditar una revisión sin identificar el contenido aprobado

`9d856a0` · `docs/encargos/RECIBOS/20261215_H19-OPENCLAW/ENCARGO.md:74-76,80-83,99-100` y `herramientas/codex.mjs:411-413,430-449,465-467`.

HEAD y el hash de ensayos habilitan escrituras. La revisión afirmativa debe estar en HEAD y el hash del encargo rige el lanzamiento. Ninguna de esas condiciones identifica los bytes que se añaden al integrar. Un cambio posterior en la misma ruta puede dejar intactas todas las identidades exigidas. El control de rutas de T49-INTEGRARB tampoco distingue esos contenidos.

**Prueba.** `sh "$S/identidad.sh"` (0) construye dos índices temporales para F0-CHATB. Mantiene HEAD `9d856a0`, revisión `eaf442d`, `integrar la rama: SÍ` y `src/server/chat.ts`, con blobs distintos `85d156d` y `03c65c7`. `node herramientas/codex.mjs comprobar H19-OPENCLAW` (0) devuelve «encargo listo». Está demostrada la laguna de la especificación. Una integración indebida en el futuro es un riesgo, sin evidencia de que se haya producido. El responsable de H19 debería vincular la revisión al árbol candidato, comprobar el índice efectivo y ensayar el cambio de contenido posterior al visto bueno.

### A22-05 · P3 · El denominador de vigencias admite cifras incompatibles con la señal

`8ecc8c1` y `48ac093` · `docs/evidencia/2026-12-15-vigencias.py:52` · #0210.

**Prueba.** `python3 -B "$S/cotejo.py"` (0) sustituye en memoria los 1792 elegibles del lote 4 por sus 12 vacíos. El validador acepta 12 de 12 vacíos y tres bloques estables con señal, con un total de 52 504 elegibles. La publicación sin alterar da 54 284. El máximo de dos mínimos permite solapamiento imposible. El responsable del censo debería exigir al menos los vacíos más las filas disjuntas con señal y añadir este caso negativo.

### A22-06 · P3 · Los controles privados citados no se reconstruyen con el recibo

`109f686`, `1362799` y encargos relacionados · `docs/encargos/RECIBOS/20261215_F0-CONTEXTO/ENCARGO.md:8,31,40` y `RESULTADO.md:21,48`, `20261215_F0-PERIODOSB/ENCARGO.md:34-36`, `20261215_F0-VIGILANCIAH/ENCARGO.md:35` y `20261215_F0-CUERPOH/ENCARGO.md:35` · #0211.

**Prueba.** `git ls-files '*regla-anios*' '*regla-separador*' '*regla-periodos*' '*regla-estado*' '*regla-vigilancia*'` (0) no devolvió rutas. `git check-ignore -v tmp_codex/mesa/coordinador/regla-anios.cjs` (0) dio `.gitignore:10:tmp_codex/`. El 2408/2408 es un resultado declarado. El coordinador debería conservar un generador sintético reproducible o identificar versión, huella y procedimiento de custodia de la prueba privada.

### A22-07 · P3 · Un contador mal tipado acredita al asesor

`37d9f1a` · `herramientas/lib/auditar-claude.mjs:107`.

**Prueba.** `node "$S/anexos.mjs"` (0) devolvió `1 true`, `0 false`, `true true`, `"1" true` y `1.5 true`. La comparación con cero admite booleanos, cadenas y fracciones en JSON sintético. Se exigen las dos claves de modelo. No se observó una respuesta real defectuosa. El autor del lector debería exigir un entero seguro positivo en cada contador.

### A22-08 · P3 · El recorte elimina un carácter completo y rebasa el límite con el aviso

`be33d3c` · `herramientas/lib/auditar-claude.mjs:153-157`, `docs/conocimiento/paginas/criterio-auditor.md:16-19` · #0209 y #0254.

**Prueba.** `node "$S/anexos.mjs"` (0) coloca U+FFFD legítimo tras 409 597 bytes ASCII. Sus tres bytes caben íntegros. Resultado `salida 409635 cuerpo 409597 conserva U+FFFD false`. El autor debería recortar únicamente secuencias incompletas y reservar espacio para el aviso dentro de 409 600 bytes. `pjm search "recortarAnexo"` (0) confirma #0254 en la memoria principal. Es contexto posterior al corte.

### A22-09 · P3 · La instrucción de modelo de H19 queda sin conciliar con D24

`9d856a0` · `docs/encargos/RECIBOS/20261215_H19-OPENCLAW/ENCARGO.md:30,61`, `docs/DECISIONES.md:26`, `herramientas/lib/codex.mjs:67`.

**Prueba.** `git grep -n -F 'gpt-6.3-astra' 9d856a0 -- docs/DECISIONES.md herramientas/lib/codex.mjs` (0) confirma el modelo de coordinación. `grep -n 'gpt-6' /Users/fonsi/.cache/n8njuridico/direccion-openclaw/node_modules/openclaw/docs/providers/openai/setup.md` (0) muestra en la línea 123 la ruta de suscripción `openai/gpt-6-astra` usada en H19. Ambas grafías tienen respaldo en su contexto. Falta acreditar que designan el mismo modelo para el gestor o documentar la excepción de D24. Una diferencia efectiva de ejecución es solo **sospecha**. Corresponde al responsable de H19 verificar el modelo resuelto antes de habilitar escrituras.

### Evidencia que sí se sostiene

- **Recibos.** En los diffs hay 75 cambios de ENCARGO, 43 de REVISION con 9 sí y 34 no, y 40 META con hash de encargo coincidente. Son apariciones por commit. Las tres salidas anómalas de JUEZ, CUERPOG y LECTORC corresponden a devoluciones. Los dos últimos carecen de resultado. No se atribuye aprobación a una tarea por haberse redactado.
- **Fase 0.** La enmienda de cero errores técnicos concuerda con `eval/judge.ts:252` y `eval/run.ts:710`. La fuente de 15d7174 coincide con la huella registrada. De 302 mutantes, 36 quedan excluidos por compilación. Pasan de superviviente a muerto 192 y uno a error de ejecución. Hay 256 muertos de 266 puntuables, 96,24 %. Es un cotejo del informe conservado.
- **Censo.** Los dos validadores aceptan los datos públicos. La huella SHA-256 de vigencias es `99e85bf721dcf6feb81ccb970e1924b5f5a62adea78f88d7d7547e5bc65def83`. Hay 1695 vacíos de 54 284 elegibles, tres bloques estables y cinco solo parciales. Uno estable tiene varios inicios. El SQL generado funcionó en una base propia de Postgres y se rechazaron seis alteraciones sintéticas. La propuesta penal y procesal mantiene 80 respondibles y 20 abstenciones por mitad. Ni los recuentos ni la cuenta designada autorizan generar la mitad ciega.
- **Herramientas.** Los hashes de solo dígitos se reconocen. La revisión de los dos commits con restricción de rutas se limita a las expectativas de los tests y al texto permitido. La aprobación de H16-GANCHOSB y los encargos sucesivos deben leerse con los límites descritos en sus recibos. D7 condiciona el relevo a los ensayos. La tarjeta H19 y su encargo pasan las comprobaciones formales.

## Órdenes ejecutadas

El registro reproducible está en `salidas/final.sh` y `salidas/final.txt` (rutas relativas a este informe). `salidas/indice.txt` enumera las 81 órdenes `git show <hash>` con sus restricciones y códigos individuales. Los scripts de prueba conservan los argumentos de las subórdenes, el filtro de tests, la preparación de fixtures y las consultas. Los códigos de la ejecución final son los siguientes.

| Orden desde la raíz | Salida resumida | Código |
| --- | --- | --- |
| `sh "$S/final.sh" > "$S/final.txt" 2>&1` | 20 pasos con retorno 0 | 0 |
| `python3 -B "$S/revisar.py"` y cada `git show` del índice | 81 inspecciones | 0 cada una |
| `node "$S/rango.mjs"` | 81, 41, true | 0 |
| `python3 -B "$S/cotejo.py"` | Metadatos, plan, A22-03 y A22-05 | 0 |
| `sh "$S/pg.sh"` | Puerto 5433 verificado, CREATE DATABASE desde template0, dos SQL, seis rechazos y DROP al salir | 0 |
| `python3 -B docs/evidencia/2026-12-15-vigencias.py validar 0 < docs/evidencia/2026-12-15-vigencias.jsonl` | 3 estables, 5 parciales | 0 |
| `python3 -B docs/evidencia/2026-12-15-lotes-procesal.py validar 0 < docs/evidencia/2026-12-15-recuento-corregido.jsonl` | 3 estables, 5 parciales | 0 |
| `shasum -a 256 docs/evidencia/2026-12-15-*.jsonl` | Tres huellas en final.txt | 0 |
| `sh "$S/tests.sh"` | `node --test` de auditar-claude 15/15 y selección de codex 11/11, repetidos con `GIT_DIR=/nonexistent`. Total 52 ejecuciones, cero fallos | 0 en las cuatro |
| `node "$S/cierre.mjs"`, `node "$S/anexos.mjs"`, `sh "$S/identidad.sh"` | Hallazgos anteriores, normal y con `GIT_DIR=/nonexistent`. Los fixtures de Git fijan su propio entorno, identidad lee objetos del corte | 0 cada una |
| `node herramientas/saber.mjs lint` | 28 páginas, avisos de capacidad en CLAUDE y DECISIONES | 0 |
| `node herramientas/tarjetas.mjs comprobar` y `node herramientas/codex.mjs comprobar H19-OPENCLAW` | Tarjetas válidas y encargo listo | 0 cada una |
| `git diff --check`, `git diff --cached --check`, `git status --short --branch` | Sin cambios versionados, rama codex/auditoria-a22 | 0 cada una |

**Preparación y diagnóstico.** Las lecturas locales con `git status`, `git log`, `git show -s`, `git rev-list`, `git diff --stat`, `git ls-files`, `git config`, `git grep`, `git check-ignore`, `sed`, `awk`, `nl`, `head`, `tail` y `grep` dieron 0 para las coincidencias indicadas arriba. Las búsquedas sin coincidencia dieron 1, incluida `ls docs/encargos | grep A22`. Se tomó la lista del encargo. `python3 "$S/sintesis.py" 0 41` y `python3 "$S/sintesis.py" 41 81` dieron 0. Desde `/Users/fonsi/Documents/n8nJuridico`, `pjm search "0162"`, `pjm search "anexos"`, `pjm search "openclaw"` y `pjm search "recortarAnexo"` dieron 0. Las consultas adicionales de cada hallazgo figuran junto a la observación.

**Reintentos.** `psql -XwAt -h 127.0.0.1 -p 5433 -U chat -d postgres -c 'SELECT 1'` dio 2 por falta de credencial. `docker port n8njuridico-db-1 5432` y la consulta equivalente con `docker exec` en el mismo Postgres dieron 0 y devolvieron el puerto 5433 y 1, respectivamente. El primer `node "$S/cierre.mjs"` dio 1 porque `git apply` omitió una ruta en un subdirectorio. Se inicializó la copia de restauración como repositorio propio con `git init -q` (0) y se repitió la prueba (0). Las conclusiones usan la ejecución final.

**Control del informe.** `python3 -B "$S/verificar.py"` (0) coteja los 81 dictámenes con los diffs, recuenta prioridades y retornos, comprueba el árbol y escribe el inventario.

VEREDICTO: P1=1 P2=3 P3=5

Siguiente paso: El autor debe impedir el cierre cuando la restauración pierda bytes y devolver la reparación para que el auditor repita A22-01 antes de avanzar la marca.
