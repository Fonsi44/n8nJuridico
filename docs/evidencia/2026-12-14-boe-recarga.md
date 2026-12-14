# Recarga diaria del índice histórico del BOE · F1-RECARGA

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
El 14/12 el propietario autorizó temporalmente la revisión independiente de Codex para D32.

## Alcance autorizado

El 14 de diciembre el propietario autorizó encadenar la copia, el índice del chat y el
histórico en la sincronización ya instalada. Autorizó también que el aviso incluya las tres
etapas y que el proceso devuelva al planificador el primer código de error. Pidió guardar el
original, ejecutar una vez a mano fuera de las 12:00 y anotar antes de instalar la duración y
el código de la carga histórica. Se conserva el trabajo de las 12:00 de Madrid.

| Elemento | SHA-256 |
| --- | --- |
| `sincronizar.sh` original y respaldo | `ab93f129f05e0fa938f26f10e3af785a2c63da3208863afd681aee315cee839e` |
| Propuesta con el histórico | `643d5b23d0ca02246bc845fe1357ebb77d180172c7d583b7d1f13e2879afd53d` |
| `es.n8njuridico.sincronizar-boe.plist` | `88a29ea7c0f4f515bdf8b4ac28e8df70eff1be08697f8c3bfa53471cfa1a6802` |

La carpeta es `~/.local/state/n8njuridico/sync/`. Antes de la ejecución guardé el original
con `cp -p` en `respaldo-20261214T011447Z.t6LheO/sincronizar.sh` a las 02:14:47 de Madrid.
Comparé los bytes y los permisos (0700) y comprobé la sintaxis con `/bin/zsh -n`.
El servicio de usuario estaba inactivo, con dos ejecuciones y último código 0.
El plist tiene una única hora (12:00). No hay cambios en los ganchos del repositorio.

## Qué se comprobó en una copia

`d32_recarga_propuesta` pidió distinguir la ausencia de la orden de carga y comprobar el
efecto real de una versión atrasada en el proveedor. `d32_recarga_final` revisó la propuesta
identificada arriba, el plan 5, el contrato de consulta y el ensayo aislado. Dio su visto bueno
técnico antes de la autorización del propietario. La propuesta llama al nuevo cargador solo si
los dos pasos anteriores devuelven 0. La omisión por evaluación ocurre antes de tocar la copia.
Se mantienen las paradas de la CLI por 403/429. Si la orden del chat no existe, el paso falla.

Usé un archivo de Git de `c2113fd`, el fixture de la LAU y una versión sintética con un término
nuevo desde el 01/01/2099. La CLI y ambas cargas se ejecutaron con Postgres temporal del
proyecto. Se sustituyeron el transporte al BOE, el detector de evaluación y la notificación
del sistema. El script de ensayo solo adaptó las rutas del entorno aislado. No se usaron
documentos privados. La referencia con el script anterior dio 85 fragmentos del chat, 0
históricos. La primera pasada nueva mantuvo la huella de los 85 y cargó 244 históricos.

| Escenario en orden de ejecución | Copia / chat / historia | Proceso | Aviso en disco | Resultados para el término al 01/01/2099 |
| --- | --- | ---: | --- | ---: |
| Éxito | 0 / 0 / 0 | 0 | No | 1 |
| Restricción de prueba en histórico | 0 / 0 / 1 | 1 | Sí | 0 |
| Evaluación activa | — / — / — | 0 | Conservado | 0 |
| Recuperación | 0 / 0 / 0 | 0 | Retirado | 1 |
| Copia incompleta por 404 | 1 / — / — | 1 | Sí | 1 |
| Parada por 403 | 2 / — / — | 2 | Sí | 1 |
| Restricción de prueba en chat | 0 / 1 / — | 1 | Sí | 0 |
| Recuperación | 0 / 0 / 0 | 0 | Retirado | 1 |
| Falta la orden del chat | 0 / 1 / — | 1 | Sí | 0 |
| Recuperación final | 0 / 0 / 0 | 0 | Retirado | 1 |

La consulta mediante `buscarEnIndice` dio cero el 31/12/2098 en las diez ejecuciones. En el
segundo caso se mantuvo la huella de las 244 filas anteriores. Las 244 ya tenían una marca
distinta a la copia, por lo que el proveedor las excluyó. La carga histórica usa una transacción
de lectura repetible que incluye el borrado y las inserciones, y descarta la conexión si falla
(`src/indice/cargar-versiones.ts:10-47`). La conservación se comprobó después del fallo.
No se midió a un lector concurrente. El chat y el histórico confirman en transacciones distintas.
Por tanto una avería puede dejar temporalmente una norma fuera de la consulta por fecha.

El indicador `ULTIMO_FALLO` y la invocación a la notificación simulada se verificaron en las
cinco filas con error. No se provocó un fallo en el equipo de trabajo. Para la auditoría local,
en `~/.cache/n8njuridico/coord-recarga.cF36SG/` quedan los siguientes archivos.

| Archivo | SHA-256 |
| --- | --- |
| `arbol/prueba.mjs` | `8e31de357f2d793193504368278da861dd0f8492437be0e029117f56f613cab1` |
| `arbol/doble.mjs` | `8d8a7dbfd993ce1a7346db3cdbaaf242df886ed9e76fb677dd343fefdf2071fe` |
| `ensayo.zsh` | `8b7599022feafddce385e8b7286a017af16cdce69009b39b10fefe5c5d9ad639` |
| `laboratorio/base.leodqR` | `bc8a936a6e849143517a0cbbeb245fa7acf236e1ed0eaad38467cfb5f5e95708` |
| `laboratorio/ensayo.ex5i62` | `163e295f4c635b7611d22a3b6afad2c7ed093281b344237b7013b1ce134b0492` |

## Pasada manual única antes de instalar

El 14/12/2026 ejecuté una sola vez la propuesta, entre las 02:22:22 y las 02:27:29 de
Madrid (01:22:22 a 01:27:29 UTC). Se ejecutó sobre `19794c4` con el servicio inactivo,
sin evaluación en curso. El original y el plist seguían intactos al finalizar. No había
cambios respecto a la copia de ensayo en `src/indice`, `src/sources/boe`, `src/cache`,
las migraciones, el manifiesto ni el fichero de bloqueo.

**`pnpm indice:cargar-versiones` tardó 172,839 segundos y terminó con rc 0** (2 min 52,839 s).
El proceso completo devolvió 0. No quedó `ULTIMO_FALLO`.

| Etapa | Resultado observado | Código de salida |
| --- | --- | ---: |
| Copia incremental | Completa, 2 peticiones, 1 omitida, 0 fallidas, 0 normas y 0 bloques nuevos | 0 |
| `pnpm indice:cargar` | 528.303 fragmentos en el índice del chat | 0 |
| `pnpm indice:cargar-versiones` | 673.221 fragmentos en el índice histórico | 0 |

La orden de medición tomó la cola exclusiva, arrancó `/bin/zsh -f` con entorno acotado y
ejecutó la propuesta por `source` sin editarla. Un observador de zsh anotó el instante anterior
a la invocación de pnpm y el anterior a la captura de su código. Con `EPOCHREALTIME`,
1797211649.5664629936 menos 1797211476.7278349400 dio 172.8386280536 segundos.
El intervalo incluye el arranque de pnpm. Su precisión efectiva no se infiere de los decimales.
El observador y la línea de resultado del script coinciden en el 0. La espera en cola queda
fuera de la medida. Se conservan en la carpeta de auditoría `medicion-manual.zsh`
(SHA-256 `b4ff91f842073943a470467235a5eb4a286e0fe00c6ddaf373dd900f31d51c45`) y
`laboratorio/reloj-manual.txt` (`24b686eb4993ec0dac2ed3533b39a64d2d1f67652062525a7b3d7568972de411`).

### Contraste con la referencia

A las 02:27:59 de Madrid repetí la [consulta de solo lectura](2026-12-14-boe-cobertura.sql)
en una instantánea repetible, con salida sin cabecera y separador `|`. La copia y el índice
del chat tenían el mismo punto de avance, 14/12/2026 a las 02:22:22.252 de Madrid.
El histórico se contrastó fila a fila por la marca de la norma. No tiene ese punto de avance
global. La marca máxima de las fichas fue `20261212T061523Z`.

| Conjunto | Normas | Filas | Marcas ausentes o discordantes | Filas sin ficha |
| --- | ---: | ---: | ---: | ---: |
| Copia | 12.504 | 12.504 | 0 | — |
| Chat | 12.436 | 528.303 | 0 | 0 |
| Histórico | 12.464 | 673.221 | 0 | 0 |

La salida `laboratorio/manual.psv` tiene SHA-256
`ed279133fee813c1403d6947999770e48be39dff250051284a80a6683cbe984d`.
Tomé las líneas `BLOQUES|` sin el primer campo y comparé sus bytes con los del
[corte de referencia del mismo día](2026-12-14-boe-cobertura.md). Coincidieron las 68
fichas, SHA-256 `6868e0eff762a33768af391c1c6181444a4f8004e22d83050cd4e7a0c6380a3e`.
Persisten los 28 casos solo con texto futuro y los 40 sin versiones guardadas de #0013.
La búsqueda SQL de «salario mínimo interprofesional» en BOE-A-2026-24189, con fecha y
marca contrastadas, dio 0 bloques el 31/12/2026 y 10 el 01/01/2027. BOE-A-2026-24701
sigue ausente. No se repitió la descarga individual de #0015.

## Reversión

Con el servicio inactivo y fuera de su hora, comprobar que el script instalado y el respaldo
tienen las huellas de esta tabla. Ante una diferencia hay que revisar la versión presente.
Para restaurar la anterior, copiar el respaldo con `cp -p` a un fichero temporal propio de
la misma carpeta, validar la sintaxis con `/bin/zsh -n`, comparar los bytes y el modo 0700,
sustituir `sincronizar.sh` por renombrado atómico y verificar de nuevo la huella. Conservar
el respaldo. El procedimiento restaura el script y conserva los índices ya construidos.

## Comprobación del servicio

Tras guardar en este recibo la duración y el código de la pasada manual, la instalación
se hizo a las 02:29:07 de Madrid del 14/12. Se preparó un fichero temporal propio en la
misma carpeta, con el propietario, grupo y modo del original. Se comparó con la propuesta,
se validó con `/bin/zsh -n` y se instaló por renombrado atómico. La primera orden de
instalación se rechazó antes de ejecutarse por incluir un borrado preventivo del temporal.
La orden utilizada prescindió del borrado. No se repitió la pasada manual.

Se verificaron de nuevo los bytes de la propuesta, el modo 0700, el respaldo y la huella
del plist frente a la tabla. El servicio seguía inactivo con dos ejecuciones y último código
0. Ese código antecede a la instalación. No se recargó el servicio ni se cambió su horario.

El 14/12 observé la primera ejecución ordinaria tras el cambio. Antes de las 12:00
de Madrid figuraban dos ejecuciones y el servicio estaba inactivo. Durante la
tercera, `launchctl print` mostró `state = running` y `runs = 3`. Tras su fin,
`state = not running`, `runs = 3` y `last exit code = 0`. Se conservaron las tres
huellas de la tabla y los permisos 0700 del script instalado. No lancé una segunda
pasada manual ni cambié el servicio.

El registro de la tercera ejecución en `2026-12-14.log` va de 11:00:04 a 11:05:54
UTC, 350 s en total. La sincronización declaró 38 normas, 3.264 bloques, cero
omitidas y cero fallidas. Registró `sincronizar rc=0`, `indice:cargar rc=0` con
528.315 trozos e `indice:cargar-versiones rc=0` con 673.234. El SHA-256 del
registro completo al terminar fue
`56b90042d196d751d7afb9e4276ed16cbefb7a9daee74fc4906ae9b76ee116ab`.

Dos consultas repetibles de solo lectura a las 11:06:19 y 11:07:31 UTC dieron
la misma marca de las 11:00:04,705 UTC, las 12.505 fichas del BOE con fechas de
origen y copia coincidentes y ambos recuentos del registro. Se comprobaron los
identificadores y las huellas SHA-256 del texto de todas las filas, sin desfase
de marca en los dos índices. Se sumaron 12 filas al índice del chat y 13 al
histórico. El cambio de contenido se contrasta por separado para F4-PALANCAS.
La marca acredita la actualización de la copia, sin pronunciarse sobre vigencia.
