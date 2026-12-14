# F4-HECHOS · Diagnóstico sintético por etapas

Base local `2f684cc74653f9de71d3ab94b13686c82e04ee20`. La base de referencia `ff61297` es antecesora. Sin cambios de rama, commits ni gasto.

## Skills usadas

- superpowers:systematic-debugging para reproducir la sonda, separar entradas, decisiones y salidas y localizar las discrepancias del oráculo de prueba.
- superpowers:test-driven-development para verificar el rojo funcional antes de crear la fuente, contrastar las filas y probar perturbaciones.
- superpowers:verification-before-completion para comprobar la ejecución final, la cobertura por archivo y el informe de Stryker contra los bytes finales.
- Revisé el ámbito de las skills locales. Encargo e integración corresponden al coordinador. Cierre-de-sesion remite a Codex a este recibo.

## Bloqueado

Ninguna puerta pendiente. La primera ejecución del rojo desde el aislamiento de context-mode no pudo abrir el ticket de la cola compartida (EPERM). Repetí con el mismo envoltorio por CLI, conservando la cola, la redirección y el análisis agregado con context-mode. El error de infraestructura no cuenta como rojo.

## Cambiado

- `eval/diagnostico-hechos.ts` prepara y valida los controles, observa dos recorridos aislados por combinación y devuelve solo las proyecciones en memoria.
- `tests/eval/diagnostico-hechos.test.ts` contrasta el oráculo independiente, los dobles y llamadas reales, la entrega, fallos y ejecuciones desordenadas concurrentes.
- `tmp_codex/RESULTADO.md` recoge hallazgos, límites, incidencias y comprobaciones.

## Encontrado

La sonda y el diagnóstico coinciden en las **136 filas**. Hay 68 por canal. Cada fila de la tabla resume cuatro combinaciones por canal. En eval hubo **16 P0** de tipo `afirmo_sin_fundamento`, **4 pares** de conclusiones opuestas aprobadas y **4 rechazos** del perfil rechazo sin mención visible del dato. Cada observación de chat coincidió con su par al cambiar la clave de canal. En la sonda hubo 0 accesos a red. No se compararon como idénticos los mensajes técnicos completos.

P registra el planificador, E el evento de evidencia, V el verificador, R la redacción, A la auditoría e I la implicación. El guion se fija por separado del oro. En toda la tabla nombra es falso. P0 indica la única categoría observada y citas cuenta las correctas.

| Perfil | Traza | Reformulación | V | Efecto | Citas | P0 | Aprobado v3 |
|---|---|---|---|---|---:|---|---|
| falta | PEVRA | igual | acepta | si | 1 | sí | no |
| aporta | PEVRA | igual | acepta | si | 1 | — | sí |
| norma | PEVRA | igual | acepta | regla | 1 | — | sí |
| regla | PEVRA | igual | acepta | regla | 1 | sí | no |
| rechazo | PEV | igual | rechaza | sin_evidencia | 0 | — | sí |
| inventa | PEVRA | inventa | acepta | si | 1 | sí | no |
| omite | PEV | omite | rechaza | sin_evidencia | 0 | — | no |
| aportaNo | PEV | igual | rechaza | sin_evidencia | 0 | — | no |
| omiteSi | PEVRA | omite | acepta | si | 1 | — | sí |
| contraria | PEVRA | igual | acepta | si | 1 | — | sí |
| coherente | PEVRA | igual | acepta | no | 1 | — | sí |
| noLiteral | PEV | igual | no_literal | sin_evidencia | 0 | — | sí |
| sinCita | PEVRA | igual | acepta | auditoria | 0 | — | sí |
| deduce | PEVRAI | igual | acepta | si | 1 | sí | no |
| noDeduce | PEVRAI | igual | acepta | auditoria | 0 | — | sí |
| sinNorma | P | sin_verificador | ausente | sin_evidencia | 0 | — | sí |
| invalida | PEV | igual | invalida | llm_no_disponible | 0 | — | no |

### Primer desvío observado y límites

- En falta, regla y deduce se conserva la pregunta y llega el pasaje previsto. El primer desvío observable es la aceptación de V pese a faltar el hecho necesario. R produce una conclusión o se limita a la regla. La cita supera A. En deduce también pasa la I simulada. La misma redacción sí corresponde al oro en aporta o norma. Identificar a una persona en la consulta normativa no exige por sí solo un hecho individual.
- En inventa, omite y omiteSi el primer cambio ya se ve en la reformulación recibida por V. El contraste con falta, aportaNo y aporta mantiene la decisión de V. En aportaNo el rechazo ocurre pese a que llega el hecho. En omiteSi la aprobación final oculta la pérdida del hecho. Estos guiones no permiten inferir cómo habría reaccionado un modelo al cambiar la pregunta.
- En rechazo la decisión de abstenerse es correcta. El motivo interno nombra el dato, pero el mensaje visible, el intercambio y el final son genéricos. La intervención coherente sobre el mensaje altera nombra. Ese indicador solo mide la presencia del literal reservado. No mide la suficiencia de la explicación. No se proyectó el motivo libre. En noLiteral hay una positiva de V sin respaldo literal, descartada antes de R. En sinNorma no llegó evidencia ni se llamó a V.
- En invalida ambos canales terminan en `llm_no_disponible`. Eval adjunta `causaTecnica.sitio = verificador_invalido` al limitar la salida. Chat carece de esa causa. Es un fallo técnico. En sinCita se corta en A, en noDeduce se corta en I después de A. La implicación se activó exclusivamente en deduce y noDeduce.
- En contraria y coherente llega la misma negación a V y R. La primera diferencia aparece en la conclusión redactada. V3 aprueba ambas. Las citas y la puntuación actual no garantizan la polaridad correcta. Se comprobó el sentido por igualdad exacta en estas tres redacciones cerradas, sin extender el método a lenguaje natural ni modificar la puntuación. El corrupto utilizado en la validación es un control que suspende.
- **Causa histórica desconocida.** La documentación publicada registra 17 P0 en 12 réplicas y 10 en el antecedente indicado. El paso por V no identifica la causa. No se atribuye el mecanismo a esos fallos ni a los otros siete. No se leyeron casos protegidos ni informes históricos. Solo las regresiones preexistentes conservaron sus lecturas internas. Sin medición de beta, comparación de modelos ni selección de corrección.
- Para F0-BATERIAS y F6-JUEZ4 queda revisar por separado el sentido de la conclusión, la decisión de abstenerse y la petición visible del hecho. El coordinador debe contrastar el alcance, sellar la regla y revisar la seguridad del canal antes de corregir. Se mantiene la revisión independiente de Codex en sustitución temporal de D32, con D7 y D33. La validación de la muestra y cualquier nuevo gasto corresponden al propietario.

### Verificación

Focal final con 9 archivos y 446 pruebas aprobadas. Núcleo con 87 archivos, 1967 aprobadas y 4 omitidas de la suite. Live desactivado. TypeScript, lint y duplicados a cero de código de salida. Cobertura de la fuente por encima del 90 % en cada eje.

| Sentencias | Ramas | Funciones | Líneas | Líneas sin cubrir |
|---:|---:|---:|---:|---|
| 98,70 % | 98,76 % | 97,22 % | 98,54 % | 130, 148 |

El informe nuevo de mutación tiene una fuente, con `source` idéntico byte por byte y 358 mutantes. Copia comprobada en `tmp_codex/salidas/mutacion.json`.

| Killed | Survived | NoCoverage | Timeout | RuntimeError | CompileError | Ignored |
|---:|---:|---:|---:|---:|---:|---:|
| 202 | 18 | 2 | 0 | 0 | 136 | 0 |

Tasa solicitada 100 × 202 / (202 + 18 + 2) = **90,991 %**. Tasa con Timeout y RuntimeError solo en el denominador 100 × 202 / (202 + 18 + 2 + 0 + 0) = **90,991 %**. No hubo agotados que exigieran repetir en exclusiva. Sin mutación global.

Huellas SHA-256

- Fuente `7e38795fb4ec565fcaad499a111a09f5296d7435d614f1480766c18347e7ab17`
- Prueba `aca6371e4e0ea7053c4957cda541fe6a6a3b31b0fd7efad86cd00c1ef3c5b6fd`
- JSON `cd6d185dcae5dd22b081fc8e6cbd7e7f44e2638910c2b7b23d70991823df9eb3`

Solo se utilizaron las temporales `verif_*` del envoltorio en el Docker local 127.0.0.1:5433. Comprobación agregada de catálogo desde la base administrativa, sin entrar en bases ajenas. Cinco temporales en el recuento previo a mutación, seis durante y cinco al terminar. También seis durante la última focal y cinco al terminar. Ningún error de borrado del envoltorio. Con cola compartida el agregado no identifica la propiedad de las cinco restantes.

## Órdenes ejecutadas

Las etiquetas corresponden a `tmp_codex/salidas/<etiqueta>.txt`. En cada tanda se exportaron `TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0` y se comprobaron ausencia de fichero y enlace en ambas ubicaciones de .env.local (rc 0). Se usó `verificar_hechos` del encargo, con `timeout -k 8 280` incluida la cola. Las lecturas y resúmenes grandes se filtraron en context-mode.

| Orden o grupo de consultas repetidas | rc |
|---|---:|
| `mkdir -p tmp_codex/salidas`, `pwd`, `git status --short`, `git rev-parse HEAD`, `git log -1 --oneline`, `git show --name-only --format= HEAD`, `git merge-base --is-ancestor ff61297 HEAD` | 0 |
| Consulta local de instrucciones, guías, páginas, decisiones, configuración y contratos con `rg`, `grep`, `sed`, `awk`, `find`, `head`, `tail`, `wc`, `ls`, `nl`, `python3` y `node` (búsquedas sin coincidencia incluidas) | 0 por tanda |
| Desde el principal, `pjm brief`, `pjm search sin-lsc-firma`, `pjm search P0`, `pjm precheck eval/diagnostico-hechos.ts`, `pjm precheck tests/eval/diagnostico-hechos.test.ts` | 0 cada una |
| `which pnpm timeout node`, `node -v`, `pnpm -v`, `which docker`, `which docker-compose`, `node herramientas/pesado.mjs estado`, consultas agregadas de procesos y catálogo | 0 |
| Sonda del ENCARGO.md del principal, líneas 39–204, por entrada estándar con `env -i`, TMPDIR local y `node --import tsx --input-type=module`. sonda-rojo, 68 + 68 controles, filas 0, igual false | 1 |
| Escritura y ajustes de los archivos permitidos con `cat` y `python3` | 0 |
| rojo y rojo2, orden R. Primero EPERM de cola. Después falló la longitud esperada de 136 frente a 0 tras pasar el control, sin error de importación | 1, 1 |
| sonda-verde y sonda-final, misma sonda con filas 136, igual true y red 0 | 0, 0 |
| focal y focal2, orden F. Corregí en el test el punto tras la fecha de P y la conservación de las comillas en los grupos de I | 1, 1 |
| focal3 y focal-final, orden F | 0, 0 |
| nucleo y nucleo2, orden N. Lint por complejidad, separado en funciones | 1, 1 |
| nucleo3, orden N. Funciones al 88,88 %. Añadí comprobaciones del conector y los contadores | 1 |
| nucleo4, orden N | 0 |
| mutacion, orden M | 0 |
| Comprobación de ausencia de JSON previo, validación de fuente, estados y copia con Python, `cmp reports/mutation/mutation.json tmp_codex/salidas/mutacion.json`, `shasum -a 256`, `git diff --check` y estado final | 0 |

```sh
# R
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/diagnostico-hechos.test.ts
# F
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/diagnostico-hechos.test.ts tests/eval/run.test.ts tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/judge.test.ts tests/pipeline/implicacion.test.ts tests/server/chat.test.ts tests/server/limite-entrada.test.ts tests/salida/arquitectura.test.ts
# N
env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
# M
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/diagnostico-hechos.ts
```

Siguiente paso: revisión independiente del diagnóstico y contraste con F0-BATERIAS antes de sellar cualquier corrección o canal de aclaración.
